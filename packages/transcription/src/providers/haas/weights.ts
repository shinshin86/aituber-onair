// Adapted from StudioYebisu's packing.py (Apache-2.0) for browser loading and
// 2-bit repacking. See THIRD_PARTY_NOTICES.md for sources and changes.
import { Reader } from 'protobufjs/minimal';
import type { TranscriptionProgress } from '../../types';

// Studio Yebisu v1.5, based on third-intelligence/Haas-ja-v1.5 at
// 47249ad0723ee1c8863f5c992325f7e83c69c6d0. Source hashes: THIRD_PARTY_NOTICES.md.
const FILE = 'haas-ja-ternary.safetensors';
const REVISION = 'fcf26b08e09086a101995644c6d29cfc28cf9563';
const MODEL_URL = `https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit/resolve/${REVISION}/output/${FILE}`;
const SIZE = 176211094;
const SHA256 =
  '7336e3c5430803d504587f0365b16488f444116f6c6b8f087c57ceb62f0ab1c7';

export const checkpoint = { size: SIZE, sha256: SHA256, url: MODEL_URL };

export async function readCheckpoint(
  response: Response,
  progress?: (p: TranscriptionProgress) => void,
  cache?: Cache
) {
  if (!response.ok || !response.body)
    throw new Error(`Haas model download failed (HTTP ${response.status}).`);
  const data = new Uint8Array(SIZE);
  const reader = response.body.getReader();
  let loaded = 0;
  let percent = -1;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (loaded + value.length > SIZE) {
      await reader.cancel();
      await cache?.delete(MODEL_URL).catch(() => false);
      throw new Error('Unexpected Haas model size.');
    }
    data.set(value, loaded);
    loaded += value.length;
    const next = Math.floor((loaded * 100) / SIZE);
    if (progress && next !== percent) {
      percent = next;
      progress({
        phase: 'download',
        file: FILE,
        loadedBytes: loaded,
        totalBytes: SIZE,
        progress: loaded / SIZE,
      });
    }
  }
  return data.subarray(0, loaded);
}

export async function loadWeights(
  progress: (p: TranscriptionProgress) => void
) {
  let cache: Cache | undefined;
  try {
    cache = await globalThis.caches?.open('aituber-haas-v1.5');
  } catch {
    // Some browser privacy settings block access to the cache itself.
  }
  const hit = await cache?.match(MODEL_URL).catch(() => undefined);
  const response = hit ?? (await fetch(MODEL_URL, { credentials: 'omit' }));
  const data = await readCheckpoint(
    response,
    hit ? undefined : progress,
    cache
  );
  progress({ phase: 'initialize' });
  const hash =
    data.length === SIZE
      ? new Uint8Array(await crypto.subtle.digest('SHA-256', data))
      : [];
  if (
    Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('') !== SHA256
  ) {
    await cache?.delete(MODEL_URL).catch(() => false);
    throw new Error('Haas model integrity check failed. Please retry.');
  }
  // Keep the old offline copy until the replacement passes verification.
  if (cache)
    await globalThis.caches.delete('aituber-haas-v1').catch(() => false);
  if (!hit && cache)
    await cache.put(MODEL_URL, new Response(data)).catch(() => undefined);
  return new Weights(data);
}

// Five base-3 digits per byte. MatMulNBits uses unsigned codes centered at 2.
const codes = Uint16Array.from({ length: 243 }, (_, byte) => {
  let code = 0;
  for (let i = 0; i < 5; i++)
    code |= (1 + (Math.floor(byte / 3 ** i) % 3)) << (2 * i);
  return code;
});

export function repack2Bit(input: Uint8Array, count: number) {
  const result = new Uint8Array(count / 4);
  let bits = 0;
  let buffer = 0;
  let offset = 0;
  for (let i = 0; i < input.length; i++) {
    buffer |= codes[input[i]] << bits;
    bits += 10;
    while (bits >= 8 && offset < result.length) {
      result[offset++] = buffer & 255;
      buffer >>>= 8;
      bits -= 8;
    }
  }
  return result;
}

function half(bits: number) {
  const exp = (bits >> 10) & 31;
  const mantissa = bits & 1023;
  return (
    (bits & 32768 ? -1 : 1) *
    (exp ? (1024 + mantissa) * 2 ** (exp - 25) : mantissa * 2 ** -24)
  );
}

interface TensorHeader {
  data_offsets: [number, number];
  dtype: string;
}

// This reader only accepts the pinned, hash-verified checkpoint above.
export class Weights {
  private readonly offset: number;
  private readonly header: Record<string, TensorHeader>;
  constructor(private data: Uint8Array) {
    this.offset =
      8 + new DataView(data.buffer, data.byteOffset).getUint32(0, true);
    this.header = JSON.parse(
      new TextDecoder().decode(data.subarray(8, this.offset))
    );
  }

  release() {
    // Encoder closures can outlive the loader. Drop the source checkpoint
    // once every tensor has been converted into its runtime representation.
    this.data = new Uint8Array();
  }

  bytes(key: string) {
    const [start, end] = this.header[key].data_offsets;
    return this.data.subarray(this.offset + start, this.offset + end);
  }

  floats(key: string): Float32Array {
    const bytes = this.bytes(key);
    const h = this.header[key];
    // Copy out of the checkpoint so release() can free its backing buffer.
    if (h.dtype === 'F32') return new Float32Array(bytes.slice().buffer);
    if (h.dtype === 'I8') {
      const scales = this.floats(`${key}_scale`);
      const width = bytes.length / scales.length;
      const codes = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
      const values = new Float32Array(bytes.length);
      for (let row = 0; row < scales.length; row++) {
        for (let i = row * width; i < (row + 1) * width; i++)
          values[i] = codes[i] * scales[row];
      }
      return values;
    }
    const words = new Uint16Array(
      bytes.buffer,
      bytes.byteOffset,
      bytes.length / 2
    );
    const result = new Float32Array(words.length);
    if (h.dtype === 'BF16') {
      const bits = new Uint32Array(result.buffer);
      for (let i = 0; i < words.length; i++) bits[i] = words[i] << 16;
    } else if (h.dtype === 'F16') {
      for (let i = 0; i < words.length; i++) result[i] = half(words[i]);
    } else throw new Error(`Unexpected weight type for ${key}`);
    return result;
  }

  vocabulary() {
    const reader = Reader.create(this.bytes('vocab'));
    const pieces: string[] = [];
    while (reader.pos < reader.len) {
      const tag = reader.uint32();
      if (tag !== 10) {
        reader.skipType(tag & 7);
        continue;
      }
      const piece = Reader.create(reader.bytes());
      if (piece.uint32() !== 10)
        throw new Error('Invalid SentencePiece vocabulary.');
      pieces.push(piece.string());
    }
    if (pieces.length !== 3072)
      throw new Error('Unexpected Haas vocabulary size.');
    return pieces;
  }
}
