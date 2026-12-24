# Third-party notices for @aituber-onair/transcription

AITuber OnAir's own code is distributed under the [MIT License](./LICENSE).
The following components retain their respective licenses. When distributing
the browser workers, Node ASR bundle or WASM files, include this document, `LICENSE` and the
accompanying `licenses/` directory in your distribution.

## chibi-asr

- [chibi-runtime 0.4.0](https://www.npmjs.com/package/chibi-runtime/v/0.4.0)
  ([Apache License 2.0](./licenses/Apache-2.0.txt)). The worker and Node bundle include the
  ASR runtime and use rewritten URLs for the two WebAssembly builds.
- [simulacra-inc/chibi-asr](https://huggingface.co/simulacra-inc/chibi-asr/tree/bee9f64dd4298ae1edae0ddcab22ff058512387f)
  ([Apache License 2.0](./licenses/Apache-2.0.txt)), revision
  `bee9f64dd4298ae1edae0ddcab22ff058512387f`. The runtime downloads the
  selected weights separately. The npm package contains no model weights.

## Haas

The browser worker or Node.js runtime downloads the checkpoint directly from Hugging Face on first use.
Neither the npm package nor the browser example contains model weights.

- Original model and inference code by Third Intelligence, Inc. —
  [Haas-ja-v1.5](https://huggingface.co/third-intelligence/Haas-ja-v1.5/tree/47249ad0723ee1c8863f5c992325f7e83c69c6d0)
  ([Apache License 2.0](./licenses/Apache-2.0.txt)).
- Unofficial ternary conversion and Python inference scripts by StudioYebisu —
  [Haas-ja-v1.5-Ternary-4bit](https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit/tree/fcf26b08e09086a101995644c6d29cfc28cf9563)
  ([Apache License 2.0](./licenses/Apache-2.0.txt)). This is a community
  conversion, independent of Third Intelligence.

AITuber OnAir adapted the inference logic from StudioYebisu's
[`haas.py`](https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit/blob/fcf26b08e09086a101995644c6d29cfc28cf9563/haas.py)
and [`packing.py`](https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit/blob/fcf26b08e09086a101995644c6d29cfc28cf9563/packing.py)
for browsers and Node.js. The TypeScript implementation in `src/providers/haas/`
computes speech features with fft.js, repacks ternary weights in memory for
ONNX Runtime, builds the FastConformer graph and decodes tokens using
typed arrays. The offline decoder applies the checkpoint’s FP32 prediction
term in intended mode and removes spaces before punctuation. The cached
checkpoint remains unchanged. Only the ternary ASR checkpoint is used.
The separate speaker encoder and 4-bit weights are not included.

See Studio Yebisu’s [original NOTICE](./licenses/Haas-ja-v1.5-NOTICE.txt)
and [license with third-party notices](./licenses/Haas-ja-v1.5-LICENSE.txt).

Files at the Studio Yebisu revision above (bytes and SHA-256):

| Path | Bytes | SHA-256 |
| --- | ---: | --- |
| `README.md` | 4440 | `b523f4ee55f311b3adb887d0e988d4a90b0bcfa21e4b2a0f2cd81fc7fcd4fe36` |
| `haas.py` | 21834 | `dbb4a06104f0c1789639f15254cb89ee5fb2dd3f3021500aef6e5d13754ad3c2` |
| `packing.py` | 5867 | `858b44c081057354615eeabc9e32fe0e5f3bd1425d0da3924c1bca89ab233f44` |
| `output/haas-ja-ternary.safetensors` | 176211094 | `7336e3c5430803d504587f0365b16488f444116f6c6b8f087c57ceb62f0ab1c7` |

If you host or redistribute the checkpoint yourself, include the
[Apache License 2.0](./licenses/Apache-2.0.txt), retain the applicable
attributions and notices, and identify any files you modified. See section 4
of the license for the redistribution conditions.

The Node.js Haas bundle includes fft.js, onnx-proto and protobufjs.
The native `onnxruntime-node` package is installed separately.

## Libraries bundled in the browser workers

| Component | License and attribution |
| --- | --- |
| ONNX Runtime Web (including WASM) and ONNX Runtime Common | [MIT, Microsoft Corporation](./licenses/onnxruntime-MIT.txt) and [ONNX Runtime third-party notices](./licenses/onnxruntime-ThirdPartyNotices.txt) |
| fft.js | [MIT, Fedor Indutny](./licenses/fft.js-MIT.txt) |
| onnx-proto | [MIT, Christoph Koerner](./licenses/onnx-proto-MIT.txt) |
| ONNX schema used by onnx-proto | [Apache License 2.0](./licenses/Apache-2.0.txt), Copyright (c) Facebook, Inc. and Microsoft Corporation. All rights reserved. |
| protobufjs (6 and 7) and the @protobufjs helpers aspromise, base64, eventemitter, float, inquire, pool and utf8 | [BSD 3-Clause, Daniel Wirtz](./licenses/protobufjs-BSD-3-Clause.txt) |
| long.js | [Apache License 2.0](./licenses/Apache-2.0.txt), Copyright 2009 The Closure Library Authors. Copyright 2020 Daniel Wirtz / The long.js Authors. |
| @huggingface/transformers and @huggingface/tokenizers (Local Whisper) | [Apache License 2.0](./licenses/Apache-2.0.txt), Hugging Face |
| @huggingface/jinja (Local Whisper) | [MIT, Hugging Face](./licenses/jinja-MIT.txt) |

The ONNX Runtime notices reproduce the [upstream notice file](https://github.com/microsoft/onnxruntime/blob/b7804b056c30aa35c1748f8e4e239d0e2ff25d6d/ThirdPartyNotices.txt)
for the bundled Web build. It covers multiple platforms, so some entries
may not apply to the browser binaries.
