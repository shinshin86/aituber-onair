// Adapted from StudioYebisu's haas.py (Apache-2.0) for ONNX Runtime Web.
// See THIRD_PARTY_NOTICES.md for sources and changes.
import { onnx } from 'onnx-proto';
import { InferenceSession, Tensor } from 'onnxruntime-web/webgpu';
import { logMel, positions } from './features';
import { repack2Bit, type Weights } from './weights';

type Shape = (number | string)[];
type Feeds = Record<string, Tensor>;
const { FLOAT, UINT8, INT32, INT64 } = onnx.TensorProto.DataType;
const { INT, INTS } = onnx.AttributeProto.AttributeType;

function value(name: string, shape: Shape, elemType = FLOAT) {
  const dim = shape.map((d) =>
    typeof d === 'string' ? { dimParam: d } : { dimValue: d }
  );
  return { name, type: { tensorType: { elemType, shape: { dim } } } };
}

type CompileGraph = (
  bytes: Uint8Array,
  output: string
) => Promise<(feeds: Feeds) => Promise<Tensor>>;

export function browserCompiler(preferGPU: boolean): CompileGraph {
  return async (bytes, output) => {
    const cpu = () =>
      InferenceSession.create(bytes, { executionProviders: ['wasm'] });
    let gpu = preferGPU;
    let session: InferenceSession;
    try {
      session = gpu
        ? await InferenceSession.create(bytes, {
            executionProviders: ['webgpu', 'wasm'],
          })
        : await cpu();
    } catch (error) {
      if (!gpu) throw error;
      gpu = false;
      session = await cpu();
    }
    return async (feeds: Feeds) => {
      try {
        return (await session.run(feeds))[output] as Tensor;
      } catch (error) {
        // Some adapters reject a shader only when it is first dispatched.
        if (!gpu) throw error;
        gpu = false;
        await session.release().catch(() => undefined);
        session = await cpu();
        return (await session.run(feeds))[output] as Tensor;
      }
    };
  };
}

// Only the graph topology is serialized. Passing weights as feeds allows all
// 24 FastConformer layers to share a session and the same WASM scratch space.
class Graph {
  constructor(private readonly compileGraph: CompileGraph) {}
  private readonly inputs: onnx.IValueInfoProto[] = [];
  private readonly nodes: onnx.INodeProto[] = [];
  private readonly constants: onnx.ITensorProto[] = [];
  input(name: string, shape: Shape, type = FLOAT) {
    this.inputs.push(value(name, shape, type));
    return name;
  }
  constant(values: number[], type = INT64) {
    const name = `constant${this.constants.length}`;
    this.constants.push({
      name,
      dataType: type,
      dims: [values.length],
      ...(type === FLOAT ? { floatData: values } : { int64Data: values }),
    });
    return name;
  }
  op(
    opType: string,
    input: string[],
    attrs: Record<string, number | number[]> = {}
  ) {
    const output = `out${this.nodes.length}`;
    const attribute = Object.entries(attrs).map(([name, v]) =>
      Array.isArray(v)
        ? { name, type: INTS, ints: v }
        : { name, type: INT, i: v }
    );
    this.nodes.push({
      opType,
      input,
      attribute,
      output: [output],
      domain: opType === 'MatMulNBits' ? 'com.microsoft' : '',
    });
    return output;
  }
  compile(output: string) {
    const bytes = onnx.ModelProto.encode({
      irVersion: 9,
      opsetImport: [
        { domain: '', version: 17 },
        { domain: 'com.microsoft', version: 1 },
      ],
      graph: {
        name: 'Haas',
        input: this.inputs,
        output: [value(output, ['time', 1024])],
        initializer: this.constants,
        node: this.nodes,
      },
    }).finish();
    return this.compileGraph(bytes, output);
  }
}

async function subsampler(w: Weights, compileGraph: CompileGraph) {
  const g = new Graph(compileGraph);
  const feeds: Feeds = {};
  function weight(name: string, shape: number[]) {
    feeds[name] = new Tensor(
      'float32',
      w.floats(`encoder.pre_encode.${name}`),
      shape
    );
    return g.input(name, shape);
  }
  let x = g.input('mel', [1, 1, 'frames', 128]);
  for (const j of [0, 2, 3, 5, 6]) {
    const down = j === 0 || j === 2 || j === 5;
    const size = down ? 3 : 1;
    const conv = weight(`conv.${j}.weight`, [256, down ? 1 : 256, size, size]);
    const bias = weight(`conv.${j}.bias`, [256]);
    x = g.op('Conv', [x, conv, bias], {
      strides: down ? [2, 2] : [1, 1],
      pads: down ? [1, 1, 1, 1] : [0, 0, 0, 0],
      group: j === 2 || j === 5 ? 256 : 1,
    });
    if (j === 0 || !down) x = g.op('Relu', [x]);
  }
  x = g.op('Transpose', [x], { perm: [0, 2, 1, 3] });
  x = g.op('Reshape', [x, g.constant([-1, 4096])]);
  x = g.op(
    'Gemm',
    [x, weight('out.weight', [1024, 4096]), weight('out.bias', [1024])],
    { transB: 1 }
  );
  const run = await g.compile(g.op('Mul', [x, g.constant([32], FLOAT)]));
  return async (mel: Float32Array, steps: number) => {
    const result = await run({
      ...feeds,
      mel: new Tensor('float32', mel, [1, 1, mel.length / 128, 128]),
    });
    return new Tensor(
      'float32',
      (result.data as Float32Array).subarray(0, steps * 1024),
      [steps, 1024]
    );
  };
}

async function encoderBlock(compileGraph: CompileGraph) {
  const g = new Graph(compileGraph);
  const binders: ((feeds: Feeds, w: Weights, prefix: string) => void)[] = [];
  function weight(name: string, shape: number[]) {
    binders.push((feeds, w, prefix) => {
      feeds[name] = new Tensor('float32', w.floats(prefix + name), shape);
    });
    return g.input(name, shape);
  }
  function dense(x: string, key: string, k = 1024, n = 1024) {
    const name = `${key}.weight`;
    const scale = `${name}_scale`;
    const shape = [n, k / 32, 8];
    g.input(name, shape, UINT8);
    g.input(scale, [n, k / 32]);
    binders.push((feeds, w, prefix) => {
      feeds[name] = new Tensor(
        'uint8',
        repack2Bit(w.bytes(prefix + name), n * k),
        shape
      );
      feeds[scale] = new Tensor('float32', w.floats(prefix + scale), [
        n,
        k / 32,
      ]);
    });
    return g.op('MatMulNBits', [x, name, scale], {
      K: k,
      N: n,
      bits: 2,
      block_size: 32,
      accuracy_level: 1,
    });
  }
  const mul = (a: string, b: string) => g.op('Mul', [a, b]);
  const add = (a: string, b: string) => g.op('Add', [a, b]);
  const silu = (x: string) => mul(x, g.op('Sigmoid', [x]));
  const norm = (x: string, key: string) =>
    g.op('LayerNormalization', [
      x,
      weight(`${key}.weight`, [1024]),
      weight(`${key}.bias`, [1024]),
    ]);
  function feedForward(x: string, id: number) {
    const h = norm(x, `norm_feed_forward${id}`);
    const expanded = silu(dense(h, `feed_forward${id}.linear1`, 1024, 4096));
    return add(
      x,
      mul(
        dense(expanded, `feed_forward${id}.linear2`, 4096, 1024),
        g.constant([0.5], FLOAT)
      )
    );
  }
  function heads(x: string, id: string, transpose = false) {
    const projected = dense(x, `self_attn.linear_${id}`);
    const split = g.op('Reshape', [projected, g.constant([-1, 8, 128])]);
    return g.op('Transpose', [split], {
      perm: transpose ? [1, 2, 0] : [1, 0, 2],
    });
  }
  let x = feedForward(g.input('x', ['time', 1024]), 1);
  const h = norm(x, 'norm_self_att');
  const q = heads(h, 'q');
  const u = add(q, weight('self_attn.pos_bias_u', [8, 1, 128]));
  const v = add(q, weight('self_attn.pos_bias_v', [8, 1, 128]));
  const content = g.op('MatMul', [u, heads(h, 'k', true)]);
  const relative = g.op('MatMul', [
    v,
    heads(g.input('pos', ['relative', 1024]), 'pos', true),
  ]);
  const shift = g.op(
    'GatherElements',
    [relative, g.input('indices', [8, 'time', 'time'], INT32)],
    { axis: 2 }
  );
  const scores = g.op(
    'Softmax',
    [mul(add(content, shift), g.constant([128 ** -0.5], FLOAT))],
    { axis: 2 }
  );
  const attended = g.op('MatMul', [scores, heads(h, 'v')]);
  const merged = g.op('Reshape', [
    g.op('Transpose', [attended], { perm: [1, 0, 2] }),
    g.constant([-1, 1024]),
  ]);
  x = add(x, dense(merged, 'self_attn.linear_out'));

  const gate = dense(norm(x, 'norm_conv'), 'conv.pointwise_conv1', 1024, 2048);
  const slice = (i: number) =>
    g.op('Slice', [
      gate,
      g.constant([i]),
      g.constant([i + 1024]),
      g.constant([1]),
    ]);
  const glu = mul(slice(0), g.op('Sigmoid', [slice(1024)]));
  const channels = g.op('Reshape', [
    g.op('Transpose', [glu]),
    g.constant([1, 1024, -1]),
  ]);
  const conv = g.op(
    'Conv',
    [channels, weight('conv.depthwise_conv.weight', [1024, 1, 9])],
    { pads: [4, 4], group: 1024 }
  );
  const bn = g.op('BatchNormalization', [
    conv,
    ...['weight', 'bias', 'running_mean', 'running_var'].map((name) =>
      weight(`conv.batch_norm.${name}`, [1024])
    ),
  ]);
  const restored = g.op('Transpose', [
    g.op('Reshape', [bn, g.constant([1024, -1])]),
  ]);
  x = add(x, dense(silu(restored), 'conv.pointwise_conv2'));
  const run = await g.compile(norm(feedForward(x, 2), 'norm_out'));
  return {
    run,
    bind(w: Weights, layer: number) {
      const feeds: Feeds = {};
      for (const bind of binders) bind(feeds, w, `encoder.layers.${layer}.`);
      return feeds;
    },
  };
}

export async function createEncoder(w: Weights, compileGraph: CompileGraph) {
  const frontend = await subsampler(w, compileGraph);
  const block = await encoderBlock(compileGraph);
  // Offline v1.5 uses full attention and skips FiLM without a speaker vector.
  // The transcription mode only affects the prediction network.
  const layers = Array.from({ length: 24 }, (_, i) => block.bind(w, i));
  const window = w.floats('preprocessor.featurizer.window');
  const bank = w.floats('preprocessor.featurizer.fb');
  return async (audio: Float32Array) => {
    const { mel, steps } = logMel(audio, window, bank);
    let x: Tensor = await frontend(mel, steps);
    const { values, indices } = positions(steps);
    const pos = new Tensor('float32', values, [2 * steps - 1, 1024]);
    const index = new Tensor('int32', indices, [8, steps, steps]);
    for (const layer of layers)
      x = await block.run({ ...layer, x, pos, indices: index });
    return x.data as Float32Array;
  };
}
