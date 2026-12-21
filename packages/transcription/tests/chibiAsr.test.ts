// @vitest-environment node
import { resolve } from 'chibi-runtime';
import { load } from 'chibi-runtime/asr';
import { createRecognizer } from '../src/providers/chibi/recognizer';

vi.mock('chibi-runtime/asr', () => ({ load: vi.fn() }));

it.each(['chibi-asr', 'chibi-asr:int4'] as const)(
  'maps %s progress and recognizes clipped PCM',
  async (model) => {
    const progress = vi.fn();
    const recognize = vi
      .fn()
      .mockReturnValueOnce('{"sel":"選択","ctc":"候補"}')
      .mockReturnValueOnce('{"sel":"","ctc":"候補"}')
      .mockReturnValueOnce('{"ctc":"音声"}');
    vi.mocked(load).mockImplementationOnce(async (_, options) => {
      options?.progress?.(0.5);
      return { recognize } as unknown as Awaited<ReturnType<typeof load>>;
    });
    const transcribe = await createRecognizer(model, progress);
    const { file } = resolve(model);
    expect(load).toHaveBeenCalledWith(model, expect.any(Object));
    expect(progress).toHaveBeenCalledWith({
      phase: 'download',
      file: file.file,
      totalBytes: file.size,
      loadedBytes: file.size / 2,
      progress: 0.5,
    });
    expect(progress).toHaveBeenLastCalledWith({ phase: 'ready' });
    const audio = new Float32Array([-2, -1, -0.5, 0, 0.5, 1, 2]);
    expect(transcribe(audio)).toBe('選択');
    expect(recognize).toHaveBeenCalledWith(
      new Int16Array([-32768, -32768, -16384, 0, 16384, 32767, 32767])
    );
    expect(transcribe(audio)).toBe('候補');
    expect(transcribe(audio)).toBe('音声');
  }
);

it('returns a worker error with the failing request ID', async () => {
  const postMessage = vi.fn();
  const addEventListener = vi.fn();
  vi.stubGlobal('self', { addEventListener, postMessage });
  try {
    vi.mocked(load).mockResolvedValueOnce({
      recognize: () => {
        throw new Error('inference failed');
      },
    } as unknown as Awaited<ReturnType<typeof load>>);
    await import('../src/providers/chibi-asr.worker');
    const handle = addEventListener.mock.calls[0][1];
    await handle({ data: { type: 'load', model: 'chibi-asr' } });
    await handle({
      data: {
        type: 'transcribe',
        model: 'chibi-asr',
        requestId: 'turn',
        audio: new Float32Array(16),
      },
    });
    expect(postMessage).toHaveBeenLastCalledWith({
      type: 'error',
      model: 'chibi-asr',
      requestId: 'turn',
      message: 'inference failed',
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
