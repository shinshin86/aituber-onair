// @vitest-environment node
import { decodePieces } from '../src/providers/haas/decoder';
import { logMel, positions } from '../src/providers/haas/features';
import {
  repack2Bit,
  Weights,
  loadWeights,
} from '../src/providers/haas/weights';

describe('Haas-ja Ternary', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('preserves each ternary weight across byte and block boundaries', () => {
    const packed = Uint8Array.from({ length: 243 }, (_, i) => i);
    const bytes = repack2Bit(packed, 1212);
    expect(bytes).toHaveLength(303);
    const actual = Array.from(bytes).flatMap((b) =>
      [0, 2, 4, 6].map((shift) => ((b >> shift) & 3) - 2)
    );
    const expected = Array.from(packed).flatMap((b) =>
      [1, 3, 9, 27, 81].map((divisor) => (Math.floor(b / divisor) % 3) - 1)
    );
    expect(actual).toEqual(expected.slice(0, 1212));
  });

  it('decodes BF16, half scales and per-row signed weights', () => {
    const header = JSON.stringify({
      mode: { dtype: 'F32', data_offsets: [12, 16] },
      x: { dtype: 'BF16', data_offsets: [0, 4] },
      y_scale: { dtype: 'F16', data_offsets: [4, 8] },
      y: { dtype: 'I8', data_offsets: [8, 12] },
    });
    const padded = header.padEnd(Math.ceil(header.length / 8) * 8);
    const data = new Uint8Array(padded.length + 24);
    new DataView(data.buffer).setUint32(0, padded.length, true);
    data.set(new TextEncoder().encode(padded), 8);
    data.set(
      [0x80, 0x3f, 0, 0xc0, 0, 0x38, 0, 0x40, 2, 254, 2, 254],
      8 + padded.length
    );
    new DataView(data.buffer).setFloat32(padded.length + 20, -0.75, true);
    const weights = new Weights(data);
    const term = weights.floats('mode');
    expect([...term]).toEqual([-0.75]);
    expect(term.buffer).not.toBe(data.buffer);
    expect([...weights.floats('x')]).toEqual([1, -2]);
    expect([...weights.floats('y')]).toEqual([1, -1, 4, -4]);
  });

  it('rejects failed downloads and never sends credentials', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', fetch);
    await expect(loadWeights(vi.fn())).rejects.toThrow('503');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/huggingface.co\//),
      { credentials: 'omit' }
    );
  });

  it('discards a truncated cache entry before parsing any model tensors', async () => {
    const cache = {
      match: vi.fn(async () => new Response(new Uint8Array([1]))),
      delete: vi.fn(async () => true),
    };
    const storage = { open: vi.fn(async () => cache), delete: vi.fn() };
    vi.stubGlobal('caches', storage);
    const progress = vi.fn();
    await expect(loadWeights(progress)).rejects.toThrow('integrity');
    expect(storage.open).toHaveBeenCalledWith('aituber-haas-v1.5');
    expect(storage.delete).not.toHaveBeenCalled();
    expect(cache.delete).toHaveBeenCalledWith(
      expect.stringContaining(
        'Haas-ja-v1.5-Ternary-4bit/resolve/fcf26b08e09086a101995644c6d29cfc28cf9563/output/haas-ja-ternary.safetensors'
      )
    );
    expect(progress).toHaveBeenCalledWith({ phase: 'initialize' });
  });

  it('normalizes silence and pads the front end without adding encoder steps', () => {
    const { mel, steps } = logMel(
      new Float32Array(16000),
      new Float32Array(400),
      new Float32Array(128 * 257)
    );
    expect(steps).toBe(13);
    expect(mel.length).toBe(112 * 128);
    expect(mel.every((x) => Math.abs(x) < 0.001)).toBe(true);
  });

  it('aligns relative attention independently for all heads', () => {
    const { values, indices } = positions(3);
    expect([...indices]).toEqual(
      Array(8).fill([2, 3, 4, 1, 2, 3, 0, 1, 2]).flat()
    );
    expect(values[2 * 1024]).toBe(0);
    expect(values[2 * 1024 + 1]).toBe(1);
  });

  it('joins SentencePiece word boundaries and UTF-8 byte fallback tokens', () => {
    const pieces: string[] = [];
    pieces[257] = '▁こんにちは';
    pieces[258] = '▁AI';
    pieces[259] = '▁。';
    expect(decodePieces([257, 259, 258], pieces)).toBe('こんにちは。 AI');
    const bytes = [...new TextEncoder().encode('猫')].map((b) => b + 1);
    expect(decodePieces([257, ...bytes, 258, ...bytes], pieces)).toBe(
      'こんにちは猫 AI猫'
    );
  });
});
