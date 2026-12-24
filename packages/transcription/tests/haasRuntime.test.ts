// @vitest-environment node
import { createTranscriber } from '../src/node';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock('../src/haas-node');
  vi.resetModules();
});

it('requires Node 18 for built-in fetch', async () => {
  vi.stubGlobal('process', {
    versions: { node: '16.0.0' },
    version: 'v16.0.0',
  });
  const t = createTranscriber({ provider: 'haas' });
  await expect(t.load()).rejects.toMatchObject({
    code: 'unsupported-provider',
    message: expect.stringMatching(/18.*16\.0\.0/),
  });
});

it.each([true, false])(
  'distinguishes absent and broken native runtimes (missing: %s)',
  async (missing) => {
    const cause = Object.assign(
      new Error(
        missing
          ? "Cannot find package 'onnxruntime-node'"
          : "Cannot find package 'onnxruntime-common'"
      ),
      { code: 'ERR_MODULE_NOT_FOUND' }
    );
    vi.doMock('../src/haas-node', () => ({
      get loadHaas() {
        throw cause;
      },
    }));
    const t = createTranscriber({ provider: 'haas' });
    await expect(t.load()).rejects.toMatchObject({
      code: 'unsupported-provider',
      message: expect.stringMatching(
        missing ? /npm install onnxruntime-node/ : /native binary/
      ),
      cause,
    });
  }
);
