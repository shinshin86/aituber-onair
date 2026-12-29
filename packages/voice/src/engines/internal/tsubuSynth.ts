/*! @license
 * Derived from src/engine.js and sasayaki.tsubu. Copyright 2026 852wa.
 * https://github.com/852wa/tsubu-tts/tree/aff8c6dca8f4094919c431901ad62fe468e97e73
 * Apache-2.0. See THIRD_PARTY_NOTICES.md for the license and upstream notices.
 * Ported to TypeScript with named stages, English errors, embedded voice and no tracing.
 */
const SASAYAKI_BASE64 =
  'L1DQACLNCAFJFigRD0ByqPYhNbnfSs7uCurbXRe2hZgEFsk7KQxzEuj3QkIEkvIcoBq3xcxjXheXo24/h0ziJggX/azdm4Q6O5BPnzlU1BmMoHTZI0tHYIygvBp+e64Rk+ivqBsO22u4pbRDn63DC9208FpOBe6HmB2mkTg7ZegAFTHLc/vwjTv6zLilTmEXBZ4xOKC+ljGCDBO0Jv9lm8b/BbCW8n18DW7uPIELECoDozT80U2VWkEnHk8+KZIkWHC7VbDekC3Bx1zUMGoWo91D75RxTVQMBjYldhPkR1hUjCchB9SxO9SmvRT6ps/9dWRNlA7DMWXz8I+FEpGA9Vplxj6YhIyIjUopXGlWusCJCP5bNiutR3+8e30QRP9DQqg0uh5VrSoe+BppTDuUvHUibSww1KgvIXcXNNIa5VRL3nosBwR6Nx4gBnw/RtC07bLKKBtab5NfE8iPH+YjlGERNM4whZXF979DHVOZSIuo5pGK6S03YjQvWGtVtlxg+t3bDhgz6InQSFng79HAy8xpDE8D0hR7XxJ80YzqTGPPheiU6v8bB41As/Lb0DglkMTI/0xWkwZAIKzHyjMVWXbWhyon7Ft5oeggJPTriHDrF2QdyuVnxO03lRZAVSWu1GoiHUBGs8d/BZ7gBRg0LVM/quyoaZFseA==';
// phoneme tables (features of each phoneme, kana to phonemes, sizes of the voice model)
const featureValues = [
  1, 0,
  // biome-ignore lint/suspicious/noApproximativeNumericConstant: preserve the trained feature table exactly.
  0.7071068,
  0.5773503, 0.5, 0.4719292, 0.3303504, 0.5688801, 0.170664, 0.4944682,
  0.1483405, 0.4472136, 0.4850713, 0.2425356, -0.4850713, 0.6666667, -0.3333333,
  0.5547002, 0.2773501,
];
const tables = {
  art: '011111111111111111111111221111111111111111111111212111111111111111111111211211111111111111111111011111111111111111111111111011111111111111111111111221111111111111111111111212111111111111111111111111311311113111111111111111414141114111111111111111515115615111111111111111711871117111111111111111911a19919111111111111111331311111111111111111111444141111111111111111111555115611111111111111111771871111111111111111111991a199111111111111111111111111313111111311111111111111444111111411111111111111311311113111111111111111441411114111111111111111313111113111111111111111444111114111111111111111441114114111111111111111211211111111111111111111444111141111111111111111313111131111111111111111441114141111111111111111bb1111b11bb1111111111111441111414111111111111111cc1111cc11d1111111111111311311131111111111111111bb11b1111bb1111111111111441411141111111111111111cc111c111de1111111111111f1f1111111g1111111111111411411111441111111111111411141111441111111111111311131113111111111111111414111111441111111111111bbb111111bb1111111111111411411111441111111111111bbb1111b11b1111111111111414111141141111111111111bb111b1b11b1111111111111bb111b11b1b1111111111111bb1111b1b1b1111111111111411411141141111111111111414111114141111111111111bbb11111b1b1111111111111h1h111111hi1111111111111ccc111111cd111111111111111111111111111111111111111111111111111111111111111111111111'
    .match(/.{24}/g)!
    .map((r) => [...r].map((c) => featureValues[Number.parseInt(c, 36)])),
  b0: [
    2, 0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 11, 12,
    18, 19, 20, 21, 17, 23, 25, 15, 16, 11, 12, 2, 2, 2,
  ],
  d1: [
    -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 33, 33, 33, 33, 33, -1,
    -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
    -1, -1, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 35, 35, -1, -1, -1,
  ],
  c1: [
    8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 18, 19, 18, 19, 18, 19, 18, 19, 18, 19,
    20, 21, 37, 33, 20, 21, 20, 21, 20, 21, 22, 23, 38, 33, 36, 39, 21, 22, 23,
    22, 23, 24, 24, 24, 24, 24, 25, 26, 27, 25, 26, 27, 32, 26, 27, 25, 26, 27,
    25, 26, 27, 28, 28, 28, 28, 28, 29, 29, 29, 29, 29, 29, 30, 30, 30, 30, 30,
    31, 31, 9, 11, 12, 35, 34, 18, 18, 34, 34, 34, 34,
  ],
  c2: [
    -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12,
    8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 8, 8, 9, 9, -1, 10, 10, 11, 11, 12, 12,
    8, 9, 10, 11, 12, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 8,
    9, 10, 11, 12, 8, 8, 10, 10, 12, 12, 8, 9, 10, 11, 12, 8, 8, -1, -1, -1, -1,
    10, 8, 11, 8, 9, 11, 12,
  ],
  rng: [4.0, 6.0, 1.0, 4.0, 4.0, 1.5],
};
const sampleRate = 24000;
const HOP = 256;
const PI = Math.PI;
const SHRINK = 5;
const U32 = 4294967296;

// Arithmetic decoding of the sparse, quantized voice tensors.
function decodeVoice(data: Uint8Array) {
  let cursor = 0;
  let low = 0;
  let high = U32 - 1;
  let code = 0;
  const globalCounts: Record<number, number[]> = {};
  const contextCounts: Record<string, number[]> = {};
  const readByte = () => {
    code = ((code * 256) % U32) + (cursor < data.length ? data[cursor] : 0);
    cursor++;
  };
  readByte();
  readByte();
  readByte();
  readByte();
  const readBit = (p: number) => {
    const m = low + Math.floor(((high - low) * p) / 65536);
    const bit = code <= m ? 1 : 0;
    if (bit) high = m;
    else low = m + 1;
    while ((low ^ high) >>> 24 === 0) {
      low = (low * 256) % U32;
      high = ((high * 256) % U32) + 255;
      readByte();
    }
    return bit;
  };
  const readBits = (count: number) => {
    let r = 0;
    for (let i = 0; i < count; i++) r = r * 2 + readBit(32768);
    return r;
  };
  const readContextBit = (k: number, tensorIndex: number) => {
    const g = globalCounts[k] || (globalCounts[k] = [0.5, 0.5]);
    const c =
      contextCounts[k + ',' + tensorIndex] ||
      (contextCounts[k + ',' + tensorIndex] = [0, 0]);
    const pg = g[1] / (g[0] + g[1]);
    const p = (c[1] + SHRINK * pg) / (c[0] + c[1] + SHRINK);
    const v = readBit(Math.min(65500, Math.max(36, Math.floor(p * 65536))));
    g[v]++;
    c[v]++;
    return v;
  };
  const arch = readBits(3);
  if (arch !== 6) throw Error('tsubu-tts: unsupported voice format');
  // Channel width, hidden sizes, layer counts, kernels, rank and output sizes.
  const [D, eh, dh, el, dl, ek, dk, r, ch, cn, nph] = [
    14, 0, 36, 3, 6, 5, 7, 4, 18, 8, 12,
  ];
  const sc = tables.rng.map((values) => ((readBits(8) - 127) / 127) * values);
  // Tensor order is part of the bitstream format. The zero-width encoder
  // projections reuse decoder weights and consume no bits.
  const shapes = {
    mean: [1, ch + cn],
    phase: [1, nph],
    f0_lin: [16, 3],
    dur_lin: [16, 2],
    base_dur: [1, 36],
    in_proj: [40, D],
    edw: [D, ek],
    ew1: [D, eh],
    ew2: [eh, D],
    ddw: [D, dk],
    dw1: [D, dh],
    dw2: [dh, D],
    gb_u: [(el + dl) * 2, r],
    gb_v: [r, D],
    pos: [4, D],
    out_v: [D, ch],
    out_n: [D, cn],
    dur_w: [D, 2],
    f0_h: [D, 3],
    f0_d: [1, D],
  };
  const weights = {} as Record<keyof typeof shapes, Float64Array>;
  let tensorIndex = 0;
  for (const name of Object.keys(shapes) as (keyof typeof shapes)[]) {
    const [rows, columns] = shapes[name];
    if (!rows || !columns) continue;
    const values = new Float64Array(rows * columns);
    if (readBits(1)) {
      const step = 2 ** ((readBits(6) - 40) / 4);
      for (let y = 0; y < rows; y++)
        for (let z = 0; z < columns; z++) {
          const index = y * columns + z;
          const neighbors =
            (z > 0 && values[index - 1] !== 0 ? 1 : 0) +
            (y > 0 && values[index - columns] !== 0 ? 1 : 0);
          if (readContextBit(neighbors, tensorIndex)) {
            const s = readBit(32768);
            let m = 1;
            while (m < 40 && readContextBit(3 + Math.min(m, 3), tensorIndex))
              m++;
            values[index] = s ? -m : m;
          }
        }
      for (let index = 0; index < values.length; index++) values[index] *= step;
    }
    weights[name] = values;
    tensorIndex++;
  }
  return { D, eh, dh, el, dl, ek, dk, r, ch, cn, sc, ...weights };
}
type Voice = ReturnType<typeof decodeVoice>;

// Japanese kana and phoneme classes.
const [A, I, U, E, O] = [8, 9, 10, 11, 12];
const CL = 36;
const NN = 35;
const voiceless = new Set([
  18, 20, 22, 25, 27, 32, 37, 38, 39, 40, 42, 44, 48, 49, 51,
]);
const fricatives = new Set([20, 37, 25, 32, 42, 48]);
const isVowel = (i: number) => i >= 8 && i <= 12;
const isDevoiced = (i: number) => i >= 13 && i <= 17;
const isBoundary = (i: number) => (i >= 1 && i <= 3) || (i >= 5 && i <= 7);
const isPause = (i: number) => i === 2 || (i >= 5 && i <= 7);
const smallGlides: Record<string, number> = { ャ: A, ュ: U, ョ: O };
const smallVowels: Record<string, number> = {
  ァ: A,
  ィ: I,
  ゥ: U,
  ェ: E,
  ォ: O,
};
const palatalized: Record<string, number> = {
  キ: 40,
  ギ: 41,
  シ: 37,
  ジ: 33,
  チ: 38,
  ヂ: 33,
  ニ: 46,
  ヒ: 42,
  ビ: 43,
  ピ: 44,
  ミ: 45,
  リ: 47,
};
function kanaPair(h: string, s: string) {
  const y = smallGlides[s];
  const v = smallVowels[s];
  if (palatalized[h] && (y || s === 'ェ')) return [palatalized[h], y || E];
  if (h === 'フ') return v && v !== U ? [32, v] : y ? [48, y] : 0;
  if (h === 'テ' || h === 'デ') {
    const k = h === 'デ' ? 1 : 0;
    return s === 'ィ' ? [22 + k, I] : y ? [49 + k, y] : 0;
  }
  if (s === 'ゥ' && (h === 'ト' || h === 'ド'))
    return [h === 'ト' ? 22 : 23, U];
  if (h === 'ウ' && (s === 'ィ' || s === 'ェ' || s === 'ォ')) return [31, v];
  if ((h === 'ヴ' || h === 'ツ') && v && v !== U)
    return [h === 'ヴ' ? 34 : 39, v];
  if (s === 'ィ' && (h === 'ス' || h === 'ズ'))
    return [h === 'ス' ? 20 : 21, I];
  if (h === 'イ' && s === 'ェ') return [29, E];
  if ((h === 'ク' || h === 'グ') && (v || s === 'ヮ'))
    return [h === 'ク' ? 51 : 52, v || A];
  return 0;
}
function moras(kana: string) {
  const result: number[][] = [];
  for (let i = 0; i < kana.length; i++) {
    const t = i + 1 < kana.length && kanaPair(kana[i], kana[i + 1]);
    if (t) {
      result.push(t);
      i++;
      continue;
    }
    if (kana[i] === 'ー') {
      const l = result.length ? result[result.length - 1] : null;
      if (l && l.length === 1 && l[0] === NN) result.push([NN]);
      else {
        const v = result.flat().reverse().find(isVowel);
        if (v) result.push([v]);
      }
      continue;
    }
    const c = kana.charCodeAt(i) - 0x30a1;
    if (c >= 0 && c < 90)
      result.push(
        tables.c2[c] >= 0 ? [tables.c1[c], tables.c2[c]] : [tables.c1[c]],
      );
  }
  return result;
}

function toIds(text: string) {
  // kana with optional ' (accent), / (phrase), _ (pause)
  const tail = text.trim().slice(-1);
  const ending = /[?？]/.test(tail)
    ? 6
    : /[!！]/.test(tail)
      ? 7
      : /[。.]/.test(tail)
        ? 5
        : 0;
  const phrases: { kana: string; boundary: number }[] = [];
  let current = '';
  const push = (boundary: number) => {
    if (!current) {
      if (phrases.length && boundary === 2)
        phrases[phrases.length - 1].boundary = 2;
      return;
    }
    phrases.push({ kana: current, boundary });
    current = '';
  };
  for (let c of text) {
    const k = c.charCodeAt(0);
    if (k >= 0x3041 && k <= 0x3096) c = String.fromCharCode(k + 0x60);
    if (/[\/ \u3000]/.test(c)) push(1);
    else if (/[_、,。.?？!！]/.test(c)) push(2);
    else if (c === "'" || /[ァ-ヺー]/.test(c)) current += c;
  }
  push(0);
  const units: {
    phonemes: number[];
    high: boolean;
    boundary: number;
    finalAccent: boolean;
  }[] = [];
  for (const p of phrases) {
    const at = p.kana.indexOf("'");
    const phraseMoras = moras(p.kana.replace(/'/g, ''));
    const n = phraseMoras.length;
    if (!n) continue;
    let accent = at > 0 ? moras(p.kana.slice(0, at)).length : n;
    if (accent >= n) accent = 0;
    phraseMoras.forEach((m, j) =>
      units.push({
        phonemes: m,
        high: accent === 1 ? j === 0 : j > 0 && (accent === 0 || j < accent),
        boundary: j === n - 1 ? p.boundary : 0,
        finalAccent: j === n - 1 && p.kana.endsWith("'"),
      }),
    );
  }
  if (!units.length) return null;
  units[units.length - 1].boundary = 0;
  const ids = [1];
  const accents = [0];
  const contexts: {
    firstOnset: number;
    lastOnset: number;
    vowelIndex: number;
    accent: number;
    followingBoundary: number;
  }[] = [];
  units.forEach((m, j) => {
    const last = m.boundary || j + 1 === units.length;
    const v = m.finalAccent
      ? 3
      : !m.high
        ? 1
        : !last && !units[j + 1].high
          ? 3
          : 2;
    for (const phoneme of m.phonemes) {
      ids.push(phoneme);
      accents.push(v);
    }
    if (m.boundary) {
      ids.push(m.boundary === 1 ? 3 : 5);
      accents.push(0);
    }
  });
  if (ending) {
    ids.push(ending);
    accents.push(0);
  }
  ids.push(2);
  accents.push(0);
  let firstOnset = -1;
  let lastOnset = -1;
  ids.forEach((s, i) => {
    if (s === 3 || isPause(s)) {
      const l = contexts[contexts.length - 1];
      if (l && (l.followingBoundary === 0 || l.followingBoundary === 3))
        l.followingBoundary = s;
    } else if ((s >= 8 && s <= 17) || s === NN || s === CL) {
      contexts.push({
        firstOnset,
        lastOnset,
        vowelIndex: i,
        accent: accents[i],
        followingBoundary: 0,
      });
      firstOnset = lastOnset = -1;
    } else if (s > 7) {
      if (firstOnset < 0) firstOnset = s;
      lastOnset = s;
    }
  });
  // Devoice eligible i/u vowels, avoiding consecutive devoicing.
  const candidate = (m: (typeof contexts)[number]) =>
    (ids[m.vowelIndex] === I || ids[m.vowelIndex] === U) &&
    voiceless.has(m.lastOnset);
  const canDevoice = (k: number) => {
    const m = contexts[k];
    const n = contexts[k + 1];
    return n && !isPause(m.followingBoundary)
      ? m.accent !== 3 &&
          ids[n.vowelIndex] !== CL &&
          voiceless.has(n.firstOnset)
      : m.lastOnset === 20 && ids[m.vowelIndex] === U;
  };
  const devoiced: number[] = [];
  for (let k = 0; k < contexts.length; ) {
    if (!candidate(contexts[k]) || devoiced[k - 1] || !canDevoice(k)) {
      k++;
      continue;
    }
    if (
      contexts[k + 1] &&
      !isPause(contexts[k].followingBoundary) &&
      fricatives.has(contexts[k + 1].firstOnset) &&
      candidate(contexts[k + 1]) &&
      canDevoice(k + 1)
    ) {
      devoiced[k + 1] = 1;
      k += 2;
      continue;
    }
    devoiced[k] = 1;
    k++;
  }
  contexts.forEach((m, k) => {
    if (devoiced[k]) ids[m.vowelIndex] = ids[m.vowelIndex] === I ? 14 : 15;
  });
  return { ids, accents };
}
const aspirated = new Set([20, 37, 25, 32, 38, 39, 22, 18, 27, 42, 40, 44, 49]);
// Encode accent, phrase position and phoneme class in 16 features.
function prosody(ids: number[], accents: number[]) {
  const L = ids.length;
  const F = ids.map(() => new Float64Array(16));
  const q = ids.includes(6) ? 1 : 0;
  let falls = 0;
  let i = 0;
  while (i < L) {
    if (isBoundary(ids[i])) {
      i++;
      continue;
    }
    const s = i;
    while (i < L && !isBoundary(ids[i])) i++;
    const n = i - s;
    let f = 0;
    for (let k = s; k < i; k++) {
      F[k][6] = n > 1 ? (k - s) / (n - 1) : 0;
      F[k][7] = Math.exp(-(i - 1 - k) / 2);
      F[k][8] = Math.min(falls / 4, 1);
      if (f && accents[k] === 1) F[k][9] = 1;
      if (accents[k] === 3) f = 1;
    }
    if (f) falls++;
    if (i < L && ids[i] === 5) falls = Math.max(0, falls - 2);
  }
  for (let k = 0; k < L; k++) {
    const f = F[k];
    const t = ids[k];
    const n = k + 1 < L ? ids[k + 1] : 2;
    f[accents[k]] = 1;
    f[4] = k / Math.max(1, L - 1);
    f[5] = Math.exp(-(L - 1 - k) / 4);
    f[10] = q * (0.2 + 0.8 * Math.exp(-(L - 1 - k) / 5));
    f[11] = isVowel(t)
      ? 1
      : t === NN
        ? 0.5
        : isDevoiced(t) || t === CL
          ? -0.5
          : isBoundary(t)
            ? -1
            : 0;
    if ((isVowel(t) || t === NN) && isPause(n)) f[12] = 1;
    if (k >= L - 3 && !isPause(t) && t !== 1) f[13] = 1;
    if (isPause(t) || t === 1) f[14] = 1;
    f[15] =
      isDevoiced(t) || aspirated.has(t)
        ? 1
        : t === 21 || t === 33 || t === 34
          ? 0.5
          : 0;
  }
  return F;
}
// ---------- network ----------
const multiply = (
  X: Float64Array,
  T: number,
  n: number,
  W: Float64Array,
  m: number,
) => {
  const Y = new Float64Array(T * m);
  for (let t = 0; t < T; t++)
    for (let i = 0; i < n; i++) {
      const x = X[t * n + i];
      if (x) for (let j = 0; j < m; j++) Y[t * m + j] += x * W[i * m + j];
    }
  return Y;
};
const normalize = (X: Float64Array, T: number, D: number) => {
  for (let t = 0; t < T; t++) {
    let s = 0;
    for (let i = 0; i < D; i++) s += X[t * D + i] ** 2;
    s = 1 / Math.sqrt(s / D + 1.2e-7);
    for (let i = 0; i < D; i++) X[t * D + i] *= s;
  }
  return X;
};
// Residual layers with dilated depthwise convolution and two projections.
function stack(
  model: Voice,
  h: Float64Array,
  T: number,
  H: number,
  kernelSize: number,
  offset: number,
  n: number,
  dw: Float64Array,
  w1: Float64Array,
  w2: Float64Array,
) {
  const D = model.D;
  const layers = model.el + model.dl;
  const gainBias = multiply(model.gb_u, layers * 2, model.r, model.gb_v, D);
  for (let layer = 0; layer < n; layer++) {
    const dilation = 1 << (layer % 3);
    const normalized = normalize(h.slice(), T, D);
    const convolved = new Float64Array(T * D);
    for (let t = 0; t < T; t++)
      for (let i = 0; i < D; i++)
        normalized[t * D + i] =
          normalized[t * D + i] * (1 + gainBias[(offset + layer) * D + i]) +
          gainBias[(layers + offset + layer) * D + i];
    for (let t = 0; t < T; t++)
      for (let k = 0; k < kernelSize; k++) {
        const s = t + (k - (kernelSize >> 1)) * dilation;
        if (s >= 0 && s < T)
          for (let i = 0; i < D; i++)
            convolved[t * D + i] +=
              normalized[s * D + i] * dw[i * kernelSize + k];
      }
    const a = multiply(convolved, T, D, w1, H);
    for (let i = 0; i < a.length; i++) if (a[i] < 0) a[i] = 0;
    const y = multiply(a, T, H, w2, D);
    for (let i = 0; i < h.length; i++) h[i] += y[i];
  }
  return normalize(h, T, D);
}
// ---------- DSP ----------
function fft(re: Float64Array, im: Float64Array, n: number, inv: boolean) {
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const an = ((inv ? 2 : -2) * PI) / len;
    const h = len >> 1;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(an * k);
      const s = Math.sin(an * k);
      for (let i = k; i < n; i += len) {
        const x = re[i + h] * c - im[i + h] * s;
        const y = re[i + h] * s + im[i + h] * c;
        re[i + h] = re[i] - x;
        im[i + h] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
  }
  if (inv)
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
}
// Apply the frame spectrum and reconstruct the signal by windowed overlap-add.
function filterSignal(
  src: Float64Array,
  frames: number,
  spectrum: (frame: number) => Float64Array,
  n: number,
  hop: number,
  phase: Float64Array | null,
  out: Float64Array,
) {
  const h = n >> 1;
  const window = Float64Array.from(
    { length: n },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * PI * i) / n),
  );
  const accumulated = new Float64Array((frames - 1) * hop + n);
  const windowPower = new Float64Array(accumulated.length);
  const filterReal = new Float64Array(n);
  const filterImag = new Float64Array(n);
  const signalReal = new Float64Array(n);
  const signalImag = new Float64Array(n);
  let last = null;
  for (let j = 0; j < frames; j++) {
    const logMagnitude = spectrum(j);
    if (logMagnitude !== last) {
      for (let k = 0; k <= h; k++) {
        filterReal[k] = Math.max(-14, Math.min(6, logMagnitude[k]));
        if (k && k < h) filterReal[n - k] = filterReal[k];
      }
      filterImag.fill(0);
      fft(filterReal, filterImag, n, true);
      for (let k = 1; k < h; k++) {
        filterReal[k] *= 2;
        filterReal[n - k] = 0;
      }
      filterImag.fill(0);
      if (phase)
        for (let k = 0; k < phase.length; k++) {
          const v = phase[k] / (1 + (k + 1) / 4);
          filterReal[1 + k] -= v;
          filterReal[n - 1 - k] += v;
        }
      fft(filterReal, filterImag, n, false);
      last = logMagnitude;
    }
    for (let k = 0; k < n; k++) {
      const s = j * hop + k - h;
      signalReal[k] = s >= 0 && s < src.length ? src[s] * window[k] : 0;
      signalImag[k] = 0;
    }
    fft(signalReal, signalImag, n, false);
    for (let k = 0; k < n; k++) {
      const g = Math.exp(filterReal[k]);
      const c = g * Math.cos(filterImag[k]);
      const s = g * Math.sin(filterImag[k]);
      const r = signalReal[k];
      signalReal[k] = r * c - signalImag[k] * s;
      signalImag[k] = r * s + signalImag[k] * c;
    }
    fft(signalReal, signalImag, n, true);
    for (let k = 0; k < n; k++) {
      accumulated[j * hop + k] += signalReal[k] * window[k];
      windowPower[j * hop + k] += window[k] * window[k];
    }
  }
  for (let i = 0; i < out.length; i++)
    out[i] += accumulated[i + h] / Math.max(1e-12, windowPower[i + h]);
}
const melCosines = (n: number, B: number) =>
  Array.from({ length: n }, (_, k) =>
    Float64Array.from({ length: B }, (_, b) =>
      Math.cos(
        (k * PI * Math.log1p((12000 * b) / (B - 1) / 700)) /
          Math.log1p(12000 / 700),
      ),
    ),
  );
export class TsubuFrameLimitError extends Error {}
let voice: Voice | undefined;
export function synthesizeTsubu(text: string, speed = 1, pitch = 0) {
  const pr = toIds(text);
  if (!pr) return new Float32Array(0);
  voice ??= decodeVoice(
    Uint8Array.from(atob(SASAYAKI_BASE64), (c) => c.charCodeAt(0)),
  );
  return run(voice, pr.ids, pr.accents, speed, pitch);
}
// Predict phoneme durations, then expand the hidden states to audio frames.
function run(
  model: Voice,
  ids: number[],
  accents: number[],
  speed: number,
  pitch: number,
) {
  const phonemes = ids.length;
  const { D, sc, ch, cn } = model;
  const prosodyRows = prosody(ids, accents);
  const features = new Float64Array(phonemes * 40);
  const prosodyFeatures = new Float64Array(phonemes * 16);
  ids.forEach((t, i) => {
    features.set(tables.art[t], i * 40);
    features.set(prosodyRows[i], i * 40 + 24);
    prosodyFeatures.set(prosodyRows[i], i * 16);
  });
  const encoded = stack(
    model,
    normalize(multiply(features, phonemes, 40, model.in_proj, D), phonemes, D),
    phonemes,
    model.eh || model.dh,
    model.ek,
    0,
    model.el,
    model.edw,
    model.ew1 || model.dw1,
    model.ew2 || model.dw2,
  );
  const durationProjection = multiply(encoded, phonemes, D, model.dur_w, 2);
  const durationBias = multiply(
    prosodyFeatures,
    phonemes,
    16,
    model.dur_lin,
    2,
  );
  const durations = ids.map((t, i) => {
    const d0 =
      model.base_dur[tables.b0[t]] +
      (tables.d1[t] >= 0 ? model.base_dur[tables.d1[t]] : 0) +
      sc[0] +
      durationProjection[i * 2] +
      durationBias[i * 2];
    const d1 = sc[1] + durationProjection[i * 2 + 1] + durationBias[i * 2 + 1];
    return t <= 2 || t === 4 || t >= 8 || d1 > 0
      ? Math.max(
          1,
          Math.round(Math.expm1(Math.max(0, Math.min(6, d0))) / speed),
        )
      : 0;
  });
  const frames = durations.reduce((a, b) => a + b, 0);
  if (!(frames < 7000))
    throw new TsubuFrameLimitError(
      'tsubu-tts: expected fewer than 7000 frames',
    );
  const pitchBias = multiply(prosodyFeatures, phonemes, 16, model.f0_lin, 3);
  const pitchProjection = multiply(encoded, phonemes, D, model.f0_h, 3);
  const expanded = new Float64Array(frames * D);
  const contour = new Float64Array(frames);
  let c = 0;
  for (let i = 0; i < phonemes; i++)
    for (let o = 0; o < durations[i]; o++, c++) {
      const d = durations[i];
      const r = (o + 0.5) / d;
      const s = 1 - r;
      const position = [
        r,
        s,
        Math.log1p(d) * 0.25,
        Math.min(o, d - 1 - o, 8) * 0.125,
      ];
      for (let k = 0; k < D; k++) {
        let v = encoded[i * D + k];
        for (let q = 0; q < 4; q++) v += position[q] * model.pos[q * D + k];
        expanded[c * D + k] = v;
      }
      const f = (k: number) =>
        pitchBias[i * 3 + k] + pitchProjection[i * 3 + k];
      contour[c] = s * s * f(0) + 2 * r * s * f(1) + r * r * f(2);
    }
  const decoded = stack(
    model,
    normalize(expanded, frames, D),
    frames,
    model.dh,
    model.dk,
    model.el,
    model.dl,
    model.ddw,
    model.dw1,
    model.dw2,
  );
  const sp = (x: number) =>
    Math.max(0.15, Math.min(5, Math.log1p(Math.exp(x))));
  const tf = sp(sc[3]);
  const tb = sp(sc[4]);
  const kernel = Array.from({ length: 11 }, (_, k) =>
    k < 5 ? Math.exp(-(5 - k) / tf) : k > 5 ? Math.exp(-(k - 5) / tb) : 1,
  );
  const kernelSum = kernel.reduce((a, b) => a + b);
  // Smooth the pitch contour and apply the semitone shift.
  const logFrequency = new Float64Array(frames);
  for (let t = 0; t < frames; t++) {
    let v = sc[2] + (pitch * Math.LN2) / 12;
    for (let k = 0; k < 11; k++) {
      const s = t + k - 5;
      if (s >= 0 && s < frames) v += (contour[s] * kernel[k]) / kernelSum;
    }
    for (let k = 0; k < D; k++) v += decoded[t * D + k] * model.f0_d[k];
    logFrequency[t] = Math.log(Math.max(50, Math.min(1100, 200 * Math.exp(v))));
  }
  // Decode separate spectral envelopes for pulses and noise.
  const pulseCoefficients = multiply(decoded, frames, D, model.out_v, ch);
  const noiseCoefficients = multiply(decoded, frames, D, model.out_n, cn);
  const Bh = melCosines(ch, 257);
  const Bn = melCosines(cn, 129);
  const pulseSpectra: Float64Array[] = [];
  const noiseSpectra: Float64Array[] = [];
  for (let t = 0; t < frames; t++) {
    const v = new Float64Array(257);
    const n = new Float64Array(129);
    for (let k = 0; k < ch; k++) {
      const g =
        (pulseCoefficients[t * ch + k] + model.mean[k]) *
        (k ? 1.5 / (1 + 0.25 * k) : 3);
      for (let b = 0; b < 257; b++) v[b] += g * Bh[k][b];
    }
    for (let k = 0; k < cn; k++) {
      const g =
        (noiseCoefficients[t * cn + k] + model.mean[ch + k]) *
        (k ? 1.2 / (1 + 0.28 * k) : 2.5);
      for (let b = 0; b < 129; b++) n[b] += g * Bn[k][b];
    }
    for (let b = 0; b < 129; b++) n[b] += sc[5] * v[b * 2];
    pulseSpectra.push(v);
    noiseSpectra.push(n);
  }
  // Combine a harmonic pulse train with deterministic noise.
  const samples = frames * HOP;
  const pulses = new Float64Array(samples);
  const noise = new Float64Array(samples);
  const out = new Float64Array(samples);
  let p = 0;
  let seed = 1234567;
  for (let i = 0; i < samples; i++) {
    const t = (i / HOP) | 0;
    const f = Math.exp(
      logFrequency[t] +
        ((logFrequency[Math.min(frames - 1, t + 1)] - logFrequency[t]) *
          (i % HOP)) /
          HOP,
    );
    p += f / sampleRate;
    p -= Math.floor(p);
    const th = 2 * PI * p;
    const H = Math.max(1, (0.47 * sampleRate) / f);
    const nh = Math.floor(H);
    const d = 2 * Math.sin(th / 2);
    pulses[i] =
      ((Math.abs(d) < 1e-6 ? nh : Math.sin((nh + 0.5) * th) / d - 0.5) +
        (H - nh) * Math.cos((nh + 1) * th)) *
      Math.sqrt(2 / H);
  }
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / U32;
  };
  for (let i = 0; i < samples; i++)
    noise[i] =
      Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * PI * random());
  const avg = new Float64Array(257);
  const tick = [avg, new Float64Array(257)];
  filterSignal(
    pulses,
    (samples >> 7) + 3,
    (frame) => {
      const j = Math.min(frame, 2 * frames - 1);
      const a = pulseSpectra[j >> 1];
      const b = pulseSpectra[Math.min(frames - 1, (j + 1) >> 1)];
      tick.reverse();
      const o = tick[0];
      for (let k = 0; k < 257; k++) o[k] = 0.5 * (a[k] + b[k]);
      return o;
    },
    512,
    128,
    model.phase,
    out,
  );
  filterSignal(
    noise,
    (samples >> 6) + 3,
    (j) => noiseSpectra[Math.min(j, 4 * frames - 1) >> 2],
    256,
    64,
    null,
    out,
  );
  const a = Math.max(1, durations[0] * 64);
  const b = Math.max(1, durations[phonemes - 1] * 64);
  const fade = (v: number) =>
    0.5 - 0.5 * Math.cos(PI * Math.max(0, Math.min(1, v)));
  for (let i = 0; i < samples; i++)
    out[i] *= fade((i - a) / a) * fade((samples - b - i) / b);
  // Normalize each utterance using the louder 20 ms windows.
  const db: number[] = [];
  for (let i = 0; i + 480 <= samples; i += 480) {
    let s = 0;
    for (let k = 0; k < 480; k++) s += out[i + k] ** 2;
    db.push(10 * Math.log10(s / 480 + 1e-10));
  }
  const top = Math.max(...db);
  const loudWindows = db.filter((v) => v > top - 25);
  let g = Math.min(
    2.5,
    Math.max(
      0.5,
      10 **
        ((-18 - loudWindows.reduce((x, y) => x + y, 0) / loudWindows.length) /
          20),
    ),
  );
  let peak = 0;
  for (let i = 0; i < samples; i++) peak = Math.max(peak, Math.abs(out[i] * g));
  if (peak > 0.97) g *= 0.97 / peak;
  return Float32Array.from(out, (v) => v * g);
}
