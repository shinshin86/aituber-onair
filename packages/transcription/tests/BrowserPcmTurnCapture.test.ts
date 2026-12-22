import { BrowserPcmTurnCapture } from '../src/providers/BrowserPcmTurnCapture';

class MockAudioNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class MockAudioWorkletNode extends MockAudioNode {
  readonly port = {
    onmessage: null as ((event: MessageEvent<Float32Array>) => void) | null,
  };
}

class MockAudioContext {
  readonly sampleRate = 48_000;
  readonly state: AudioContextState = 'running';
  readonly destination = new MockAudioNode();
  readonly audioWorklet = { addModule: vi.fn(async () => undefined) };
  readonly sourceNode = new MockAudioNode();
  readonly gainNode = Object.assign(new MockAudioNode(), {
    gain: { value: 1 },
  });

  createMediaStreamSource = vi.fn(() => this.sourceNode);
  createGain = vi.fn(() => this.gainNode);
  resume = vi.fn(async () => undefined);
  close = vi.fn(async () => undefined);
}

class MockBlob {
  constructor(readonly parts: BlobPart[]) {}
}

const createObjectURL = vi.fn((_blob: Blob) => 'blob:worklet');
const revokeObjectURL = vi.fn((_url: string) => undefined);

describe('BrowserPcmTurnCapture', () => {
  beforeEach(() => {
    vi.stubGlobal('AudioContext', MockAudioContext);
    vi.stubGlobal('AudioWorkletNode', MockAudioWorkletNode);
    vi.stubGlobal('Blob', MockBlob);
    createObjectURL.mockClear();
    revokeObjectURL.mockClear();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(URL, 'createObjectURL');
    Reflect.deleteProperty(URL, 'revokeObjectURL');
  });

  const frameSamples = 1_536;

  async function startCapture() {
    const worklet = new MockAudioWorkletNode();
    vi.stubGlobal(
      'AudioWorkletNode',
      vi.fn(() => worklet)
    );
    const turns: Float32Array[] = [];
    const capture = new BrowserPcmTurnCapture(
      { getTracks: () => [] } as unknown as MediaStream,
      {
        silenceDurationMs: 500,
        onTurn: ({ audio }) => turns.push(audio),
      }
    );
    await capture.start();

    function feed(amplitude: number, frames: number) {
      for (let i = 0; i < frames; i++) {
        const data = new Float32Array(frameSamples).fill(amplitude);
        worklet.port.onmessage?.(new MessageEvent('message', { data }));
      }
    }
    return { capture, feed, turns };
  }

  it('keeps the entire first sound across gaps before sustained speech', async () => {
    const { capture, feed, turns } = await startCapture();

    feed(0.125, 4);
    feed(0, 3);
    feed(0.25, 4);
    feed(0, 1);
    feed(0.5, 6);
    feed(0, 16);

    expect(turns).toHaveLength(1);
    expect(turns[0].findIndex((sample) => sample !== 0.125)).toBe(
      4 * frameSamples
    );
    expect(turns[0][7 * frameSamples]).toBe(0.25);
    expect(turns[0][12 * frameSamples]).toBe(0.5);
    await capture.stop();
  });

  it('keeps the quiet onset before louder speech', async () => {
    const { capture, feed, turns } = await startCapture();

    feed(0.01, 13);
    feed(0.5, 6);
    feed(0, 16);

    expect(turns).toHaveLength(1);
    expect(turns[0].findIndex((sample) => sample !== Math.fround(0.01))).toBe(
      13 * frameSamples
    );
    expect(turns[0][13 * frameSamples]).toBe(0.5);
    await capture.stop();
  });

  it('does not repeat the previous utterance after a 576ms pause', async () => {
    const { capture, feed, turns } = await startCapture();

    feed(0.125, 6);
    feed(0, 18);
    feed(0.5, 6);
    feed(0, 16);

    expect(turns).toHaveLength(2);
    expect(turns[0].includes(0.125)).toBe(true);
    expect(turns[1].includes(0.5)).toBe(true);
    expect(turns[1].includes(0.125)).toBe(false);
    await capture.stop();
  });

  it('ignores an isolated 128ms noise burst', async () => {
    const { capture, feed, turns } = await startCapture();

    feed(0.25, 4);
    feed(0, 16);
    await capture.stop();

    expect(turns).toHaveLength(0);
  });

  it('batches 128-frame worklet blocks into approximately 32ms messages', async () => {
    const stream = {
      getTracks: () => [],
    } as unknown as MediaStream;
    const capture = new BrowserPcmTurnCapture(stream, {
      silenceDurationMs: 500,
      onTurn: vi.fn(),
    });
    await capture.start();
    const blob = createObjectURL.mock.calls[0]?.[0] as unknown as
      | MockBlob
      | undefined;
    const source = blob?.parts.join('');
    if (!source) throw new Error('Expected the AudioWorklet source.');

    const postMessage = vi.fn();
    class TestAudioWorkletProcessor {
      readonly port = { postMessage };
    }
    let Processor:
      | (new () => {
          process(inputs: Float32Array[][]): boolean;
        })
      | undefined;
    const evaluateWorklet = new Function(
      'AudioWorkletProcessor',
      'registerProcessor',
      'sampleRate',
      source
    );
    evaluateWorklet(
      TestAudioWorkletProcessor,
      (_name: string, RegisteredProcessor: typeof Processor) => {
        Processor = RegisteredProcessor;
      },
      48_000
    );
    if (!Processor) throw new Error('Expected a registered processor.');
    const processor = new Processor();

    for (let block = 0; block < 11; block += 1) {
      processor.process([[new Float32Array(128)]]);
    }
    expect(postMessage).not.toHaveBeenCalled();

    processor.process([[new Float32Array(128)]]);

    expect(postMessage).toHaveBeenCalledOnce();
    const [chunk, transfer] = postMessage.mock.calls[0] ?? [];
    expect(chunk).toBeInstanceOf(Float32Array);
    expect(chunk).toHaveLength(1_536);
    expect(transfer).toEqual([chunk.buffer]);
    await capture.stop();
  });
});
