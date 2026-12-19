// Adapted from StudioYebisu's haas.py (Apache-2.0) for typed-array decoding.
// See THIRD_PARTY_NOTICES.md for sources and changes.
import type { LocalHaasTranscriptionOptions } from '../../types';
import type { Weights } from './weights';

const BLANK = 3072;

function linear(w: Weights, key: string, bias = false) {
  const matrix = w.floats(`${key}.weight`);
  const offset = bias ? w.floats(`${key}.bias`) : null;
  return (input: Float32Array) => {
    const output = new Float32Array(matrix.length / input.length);
    let k = 0;
    for (let row = 0; row < output.length; row++) {
      let sum = offset?.[row] ?? 0;
      for (let i = 0; i < input.length; i++) sum += matrix[k++] * input[i];
      output[row] = sum;
    }
    return output;
  };
}

function norm(w: Weights, key: string) {
  const scale = w.floats(`${key}.weight`);
  const bias = w.floats(`${key}.bias`);
  return (x: Float32Array) => {
    const mean = x.reduce((s, v) => s + v, 0) / x.length;
    const variance = x.reduce((s, v) => s + (v - mean) ** 2, 0) / x.length;
    const std = Math.sqrt(variance + 1e-5);
    return x.map((v, i) => ((v - mean) / std) * scale[i] + bias[i]);
  };
}

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

function causalProjection(w: Weights, key: string) {
  const project = linear(w, `${key}_proj`);
  const kernel = w.floats(`${key}_conv1d.weight`);
  const history = new Float32Array(320 * 4);
  return (x: Float32Array, reset: boolean) => {
    if (reset) history.fill(0);
    const out = project(x);
    for (let i = 0; i < 320; i++) {
      const start = i * 4;
      history.copyWithin(start, start + 1, start + 4);
      history[start + 3] = out[i];
      let value = 0;
      for (let j = start; j < start + 4; j++) value += history[j] * kernel[j];
      out[i] = value * sigmoid(value);
    }
    return out;
  };
}

// Kimi Delta Attention, one emitted token at a time. Each head has a 64x64
// recurrent state, reset together with the causal convolutions per utterance.
function predictorLayer(w: Weights, id: number) {
  const root = 'decoder.prediction.dec_rnn';
  const prefix = `${root}.layers.${id}`;
  const normalize = norm(w, `${root}.norms.${id}`);
  const query = causalProjection(w, `${prefix}.q`);
  const key = causalProjection(w, `${prefix}.k`);
  const value = causalProjection(w, `${prefix}.v`);
  const f0 = linear(w, `${prefix}.f_proj.0`);
  const f1 = linear(w, `${prefix}.f_proj.1`);
  const g0 = linear(w, `${prefix}.g_proj.0`);
  const g1 = linear(w, `${prefix}.g_proj.1`, true);
  const beta = linear(w, `${prefix}.b_proj`);
  const output = linear(w, `${prefix}.o_proj`);
  const rate = w.floats(`${prefix}.A_log`).map((a) => -Math.exp(a));
  const bias = w.floats(`${prefix}.dt_bias`);
  const gain = w.floats(`${prefix}.o_norm.weight`);
  const memory = new Float32Array(320 * 64);
  return (x: Float32Array, reset: boolean) => {
    if (reset) memory.fill(0);
    const h = normalize(x);
    const q = query(h, reset);
    const k = key(h, reset);
    const v = value(h, reset);
    const f = f1(f0(h));
    const gate = g1(g0(h));
    const b = beta(h);
    const y = new Float32Array(320);
    for (let head = 0; head < 5; head++) {
      const base = head * 64;
      const end = base + 64;
      for (const a of [q, k]) {
        let sum = 1e-6;
        for (let i = base; i < end; i++) sum += a[i] ** 2;
        const scale = 1 / Math.sqrt(sum);
        for (let i = base; i < end; i++) a[i] *= scale;
      }
      for (let i = base; i < end; i++) {
        const decay = Math.exp(
          rate[head] * Math.log1p(Math.exp(f[i] + bias[i]))
        );
        const row = i * 64;
        for (let j = 0; j < 64; j++) {
          memory[row + j] *= decay;
          v[base + j] -= memory[row + j] * k[i];
        }
      }
      const update = sigmoid(b[head]);
      for (let i = base; i < end; i++) {
        const row = i * 64;
        for (let j = 0; j < 64; j++) {
          memory[row + j] += update * k[i] * v[base + j];
          y[base + j] += memory[row + j] * q[i] * 0.125;
        }
      }
      let sum = 0;
      for (let i = base; i < end; i++) sum += y[i] ** 2;
      const scale = 1 / Math.sqrt(sum / 64 + 1e-5);
      for (let i = base; i < end; i++)
        y[i] *= scale * gain[i - base] * sigmoid(gate[i]);
    }
    const projected = output(y);
    return x.map((a, i) => a + projected[i]);
  };
}

function argmax(x: Float32Array, start: number, end: number) {
  let best = start;
  for (let i = start + 1; i < end; i++) if (x[i] > x[best]) best = i;
  return best - start;
}

export function decodePieces(ids: number[], pieces: string[]) {
  const bytes: number[] = [];
  const decoder = new TextDecoder();
  let result = '';
  for (const id of ids) {
    if (id >= 1 && id <= 256) {
      bytes.push(id - 1);
      continue;
    }
    if (bytes.length)
      result += decoder.decode(Uint8Array.from(bytes.splice(0)));
    result += pieces[id];
  }
  return (result + decoder.decode(Uint8Array.from(bytes)))
    .replace(/▁/g, ' ')
    .replace(/\s(?=\p{P})/gu, '')
    .trim();
}

export function createDecoder(w: Weights) {
  const pieces = w.vocabulary();
  const embedding = w.floats('decoder.prediction.embed.weight');
  const intended = w.floats('mode_tags.prednet_term');
  const layers = [predictorLayer(w, 0), predictorLayer(w, 1)];
  const normalize = norm(w, 'decoder.prediction.dec_rnn.final_norm');
  const project = linear(w, 'joint.pred', true);
  const encode = linear(w, 'joint.enc', true);
  const joint = linear(w, 'joint.joint_net.2', true);
  function predict(token: number, mode: LocalHaasTranscriptionOptions['mode']) {
    let x: Float32Array = embedding.subarray(token * 640, (token + 1) * 640);
    // Condition every prediction, including the initial blank, before KDA.
    if (mode === 'intended') x = x.map((value, i) => value + intended[i]);
    for (const layer of layers) x = layer(x, token === BLANK);
    return project(normalize(x));
  }

  // Greedy TDT decoding. Blank tokens always advance the audio cursor.
  return (
    audio: Float32Array,
    mode: LocalHaasTranscriptionOptions['mode'] = 'verbatim'
  ) => {
    const ids: number[] = [];
    let pred = predict(BLANK, mode);
    for (let t = 0; t < audio.length / 1024; ) {
      const frame = encode(audio.subarray(t * 1024, (t + 1) * 1024));
      for (let count = 1; ; count++) {
        const scores = joint(frame.map((x, i) => Math.max(0, x + pred[i])));
        const id = argmax(scores, 0, BLANK + 1);
        const duration = argmax(scores, BLANK + 1, scores.length);
        if (id !== BLANK) {
          ids.push(id);
          pred = predict(id, mode);
        }
        if (duration || id === BLANK || count >= 10) {
          t += Math.max(1, duration);
          break;
        }
      }
    }
    return decodePieces(ids, pieces);
  };
}
