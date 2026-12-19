import { LocalWorkerClient } from '../src/providers/LocalWorkerClient';
import type {
  LocalWorkerRequest,
  LocalWorkerResponse,
} from '../src/providers/localWorkerProtocol';

interface PostedMessage {
  message: LocalWorkerRequest;
  transfer: Transferable[];
}

class MockWorker {
  static instances: MockWorker[] = [];

  readonly postedMessages: PostedMessage[] = [];
  readonly terminate = vi.fn();
  onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;

  constructor(
    readonly url: string | URL,
    readonly options: WorkerOptions
  ) {
    MockWorker.instances.push(this);
  }

  postMessage(message: LocalWorkerRequest, transfer: Transferable[]) {
    const cloned = structuredClone(message, { transfer });
    this.postedMessages.push({ message: cloned, transfer });
  }

  emit(response: LocalWorkerResponse): void {
    this.onmessage?.(new MessageEvent('message', { data: response }));
  }

  fail(message: string): void {
    this.onerror?.(new ErrorEvent('error', { message }));
  }
}

function currentWorker(): MockWorker {
  const worker = MockWorker.instances.at(-1);
  if (!worker) throw new Error('Expected a worker instance.');
  return worker;
}

async function createLoadedClient(): Promise<LocalWorkerClient> {
  const client = new LocalWorkerClient('/local-whisper.worker.js');
  const loadPromise = client.load('tiny');
  currentWorker().emit({ type: 'ready', model: 'tiny' });
  await loadPromise;
  return client;
}

describe('LocalWorkerClient', () => {
  beforeEach(() => {
    MockWorker.instances = [];
    vi.stubGlobal('Worker', MockWorker);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends Haas mode with the audio rather than the model load', async () => {
    const client = new LocalWorkerClient('/worker.js');
    const worker = currentWorker();
    const loading = client.load('haas-ja');
    worker.emit({ type: 'ready', model: 'haas-ja' });
    await loading;
    const result = client.transcribe({
      model: 'haas-ja',
      mode: 'intended',
      audio: new Float32Array(160),
    });
    await vi.waitFor(() => expect(worker.postedMessages).toHaveLength(2));
    const { message } = worker.postedMessages[1];
    expect(message).toMatchObject({
      type: 'transcribe',
      mode: 'intended',
      model: 'haas-ja',
    });
    if (message.type === 'transcribe')
      worker.emit({
        type: 'result',
        requestId: message.requestId,
        text: 'はい',
      });
    await expect(result).resolves.toBe('はい');
    client.dispose();
  });

  it('loads the model once and resolves on ready', async () => {
    const client = new LocalWorkerClient('/worker.js');

    const firstLoad = client.load('tiny');
    const secondLoad = client.load('tiny');
    const worker = currentWorker();
    worker.emit({ type: 'ready', model: 'tiny' });
    await Promise.all([firstLoad, secondLoad]);

    expect(worker.url).toBe('/worker.js');
    expect(worker.options).toEqual({ type: 'module' });
    expect(worker.postedMessages.map(({ message }) => message)).toEqual([
      { type: 'load', model: 'tiny' },
    ]);
  });

  it('loads and retains a separate transcriber for each model size', async () => {
    const client = new LocalWorkerClient('/worker.js');
    const worker = currentWorker();

    const tinyLoad = client.load('tiny');
    const baseLoad = client.load('base');
    const repeatedTinyLoad = client.load('tiny');
    worker.emit({ type: 'ready', model: 'tiny' });
    worker.emit({ type: 'ready', model: 'base' });
    await Promise.all([tinyLoad, baseLoad, repeatedTinyLoad]);

    expect(worker.postedMessages.map(({ message }) => message)).toEqual([
      { type: 'load', model: 'tiny' },
      { type: 'load', model: 'base' },
    ]);
  });

  it('forwards normalized progress messages and lets listeners unsubscribe', () => {
    const client = new LocalWorkerClient('/worker.js');
    const listener = vi.fn();
    const unsubscribe = client.onProgress(listener);
    const progress = {
      phase: 'download' as const,
      file: 'model.onnx',
      loadedBytes: 25,
      totalBytes: 100,
      progress: 0.25,
    };

    currentWorker().emit({ type: 'progress', progress });
    unsubscribe();
    currentWorker().emit({
      type: 'progress',
      progress: { phase: 'initialize' },
    });

    expect(listener).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledWith(progress);
  });

  it('resolves transcription by request ID and transfers audio ownership', async () => {
    const client = await createLoadedClient();
    const worker = currentWorker();
    const audio = new Float32Array([0.1, -0.1]);

    const resultPromise = client.transcribe({
      audio,
      model: 'tiny',
      language: 'ja',
    });
    await vi.waitFor(() => {
      expect(worker.postedMessages).toHaveLength(2);
    });
    const posted = worker.postedMessages[1];
    const request = posted?.message;
    if (!request || request.type !== 'transcribe') {
      throw new Error('Expected a transcription request.');
    }
    worker.emit({
      type: 'result',
      requestId: request.requestId,
      text: 'こんにちは',
    });

    await expect(resultPromise).resolves.toBe('こんにちは');
    expect(posted.transfer).toHaveLength(1);
    expect(audio.byteLength).toBe(0);
    expect(request.model).toBe('tiny');
  });

  it('posts multiple inference requests sequentially', async () => {
    const client = await createLoadedClient();
    const worker = currentWorker();

    const first = client.transcribe({
      audio: new Float32Array([0.1]),
      model: 'tiny',
    });
    const second = client.transcribe({
      audio: new Float32Array([0.2]),
      model: 'tiny',
    });
    await vi.waitFor(() => {
      expect(worker.postedMessages).toHaveLength(2);
    });

    const firstRequest = worker.postedMessages[1]?.message;
    if (!firstRequest || firstRequest.type !== 'transcribe') {
      throw new Error('Expected the first transcription request.');
    }
    worker.emit({
      type: 'result',
      requestId: firstRequest.requestId,
      text: 'first',
    });
    await first;
    await vi.waitFor(() => {
      expect(worker.postedMessages).toHaveLength(3);
    });
    const secondRequest = worker.postedMessages[2]?.message;
    if (!secondRequest || secondRequest.type !== 'transcribe') {
      throw new Error('Expected the second transcription request.');
    }
    worker.emit({
      type: 'result',
      requestId: secondRequest.requestId,
      text: 'second',
    });

    await expect(second).resolves.toBe('second');
  });

  it('rejects pending work when the worker fails', async () => {
    const client = await createLoadedClient();
    const resultPromise = client.transcribe({
      audio: new Float32Array([0.1]),
      model: 'tiny',
    });
    await Promise.resolve();

    currentWorker().fail('WebGPU device lost');

    await expect(resultPromise).rejects.toThrow('WebGPU device lost');
    await expect(
      client.transcribe({ audio: new Float32Array([0.2]), model: 'tiny' })
    ).rejects.toThrow('WebGPU device lost');
  });

  it('rejects loading and queued inference when disposed', async () => {
    const client = new LocalWorkerClient('/worker.js');
    const loadPromise = client.load('small');
    const resultPromise = client.transcribe({
      audio: new Float32Array([0.1]),
      model: 'small',
    });

    client.dispose();

    await expect(loadPromise).rejects.toThrow('disposed');
    await expect(resultPromise).rejects.toThrow('disposed');
    expect(currentWorker().terminate).toHaveBeenCalledOnce();
  });
});
