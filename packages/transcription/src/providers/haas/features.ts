// Adapted from StudioYebisu's haas.py (Apache-2.0) to use fft.js and typed arrays.
// See THIRD_PARTY_NOTICES.md for sources and changes.
import FFT from 'fft.js';

// NeMo speech features: centered 25 ms windows every 10 ms at 16 kHz.
export function logMel(
  audio: Float32Array,
  window: Float32Array,
  bank: Float32Array
) {
  // v1.5 pads short input to 480 samples before applying pre-emphasis.
  const samples = Math.max(480, audio.length);
  const frames = Math.floor(samples / 160);
  const padded = Math.ceil((frames + 1) / 16) * 16;
  const mel = new Float32Array(padded * 128);

  const fft = new FFT(512);
  const buffer = new Float32Array(512);
  const spectrum = new Float32Array(1024);
  const power = new Float32Array(257);
  for (let t = 0; t < frames; t++) {
    for (let j = 0; j < 400; j++) {
      const i = t * 160 + j - 200;
      buffer[j + 56] =
        i < 0 || i >= samples
          ? 0
          : window[j] * ((audio[i] ?? 0) - 0.97 * (audio[i - 1] ?? 0));
    }
    fft.realTransform(spectrum, buffer);
    for (let j = 0; j < 257; j++)
      power[j] = spectrum[j * 2] ** 2 + spectrum[j * 2 + 1] ** 2;
    for (let f = 0; f < 128; f++) {
      let energy = 2 ** -24;
      for (let j = 0; j < 257; j++) energy += bank[f * 257 + j] * power[j];
      mel[t * 128 + f] = Math.log(energy);
    }
  }
  for (let f = 0; f < 128; f++) {
    let sum = 0;
    for (let i = f; i < frames * 128; i += 128) sum += mel[i];
    const mean = sum / frames;
    let variance = 0;
    for (let i = f; i < frames * 128; i += 128)
      variance += (mel[i] - mean) ** 2;
    const std = Math.sqrt(variance / (frames - 1)) + 1e-5;
    for (let i = f; i < frames * 128; i += 128) mel[i] = (mel[i] - mean) / std;
  }
  return { mel, steps: Math.ceil(frames / 8) };
}

export function positions(steps: number) {
  const values = new Float32Array((2 * steps - 1) * 1024);
  for (let i = 0; i < 1024; i += 2) {
    const frequency = 10000 ** (-i / 1024);
    for (let t = 0; t < 2 * steps - 1; t++) {
      const angle = (steps - 1 - t) * frequency;
      values[t * 1024 + i] = Math.sin(angle);
      values[t * 1024 + i + 1] = Math.cos(angle);
    }
  }
  // Each query selects a contiguous window in the relative attention scores.
  const indices = new Int32Array(8 * steps * steps);
  for (let i = 0; i < indices.length; i++)
    indices[i] = steps - 1 - (Math.floor(i / steps) % steps) + (i % steps);
  return { values, indices };
}
