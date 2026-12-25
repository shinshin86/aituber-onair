# @aituber-onair/transcription

![@aituber-onair/transcription ロゴ](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/transcription/images/aituber-onair-transcription.png)

[English](./README.md)

AITuber OnAir 向けの、プロバイダーに依存しないマイク入力と PCM 音声の文字起こしパッケージです。

> このパッケージはα版です。安定版になるまでに公開 API が変更される可能性が
> あります。

プロバイダー名にはモデル名やサービス名を使います。
同名のクラウド API と区別が必要な場合だけ、名前に接頭辞を付けます。
現在は OpenAI の Whisper API と区別する `local-whisper` が該当します。

Web Speech、ブラウザ WebRTC を利用する OpenAI Realtime、ブラウザ WebSocket を
利用する Gemini Live、WebGPU でローカル推論する Whisper Tiny、Base、Small、
日本語認識の Haas（WebGPU または WASM）と chibi-asr（WASM）、OpenAI 互換サーバーへの
バッチ文字起こしに対応しています。どのプロバイダーも発話ごとに同じ形式で結果を返します。
マイク入力の API では、音声ファイルやサーバーからの WebSocket 入力、チャットへの自動送信、
別のプロバイダーへの自動切り替えには対応していません。

## createTranscriber

| プロバイダー | ブラウザのマイク入力（`createRealtimeTranscriptionSession`） | ブラウザの PCM 入力（`createTranscriber`） | Node.js の PCM 入力（`createTranscriber`） |
| --- | --- | --- | --- |
| `local-whisper` | WebGPU が必要 | WebGPU が必要 | Node.js 18 以上と `@huggingface/transformers` |
| `haas` | 対応 | 対応 | Node.js 18 以上と `onnxruntime-node` |
| `chibi-asr` | 対応 | 対応 | Node.js 22 以上 |
| `openai-compatible` | 対応 | 対応 | 対応 |
| `web-speech`、`openai-realtime`、`gemini-live` | 対応 | 非対応 | 非対応 |

モノラルの PCM 音声を1発話ずつ、`Float32Array` または `Int16Array` で渡します。
`transcribe()` が Promise を返した時点で元のバッファーを再利用できます。
`Float32Array` の値が −1〜1 を超えた場合は、コピーした音声の振幅をこの範囲に収めてから
再サンプリングします。NaN や無限大を含む場合は Promise が拒否されます。
`sampleRate` には元の音声のサンプリング周波数を Hz で指定します。次の例では 48 kHz の音声を使います。

```ts
import { createTranscriber } from '@aituber-onair/transcription';

const transcriber = createTranscriber({ provider: 'chibi-asr' });
transcriber.onProgress(({ phase }) => console.log(phase));
try {
  const { text } = await transcriber.transcribe(pcm, { sampleRate: 48000 });
  console.log(text);
} finally {
  await transcriber.dispose();
}
```

元のバッファーはそのままに、内部で 16 kHz に変換します。マイクの許可は不要です。
発話の区切りは呼び出し側で決めてください。呼び出した順に処理し、確定したテキストだけを返します。
入力が空の場合や音声を認識できなかった場合は空文字列を返します。
モデルは最初に音声を渡したときに読み込みます。`await transcriber.load()` で事前に読み込むこともできます。
[WAV ファイルを使う CLI の例](./examples/node-basic/README.md)もあります。

- **Local Whisper** は日本語や英語などに対応しています。
  `createTranscriber({ provider: 'local-whisper', language: 'ja-JP' })` のように言語を指定できます。
  言語の自動判定には対応しておらず、`language` を省略すると英語として処理します。`model` は `tiny`（初期設定、約117 MiB）、
  `base`（約199 MiB）、`small`（約561 MiB）から選べます。
  30秒を超える音声は、前後を重ねながら20秒ずつ処理します。
  ブラウザでは WebGPU が必要で、マイク入力と同じ Worker を使います。
  Node.js では CPU のみを使います。`npm install @huggingface/transformers` で実行環境を追加してください。
  ネイティブライブラリの対応状況を考慮し、Node.js 22 を推奨します。
  macOS arm64 の Node.js 22 でキャッシュを使って4〜5秒の音声を認識したところ、
  メモリ使用量のピーク（RSS）はモデルが小さい順に約1.0、1.5、2.2 GiB でした。
  推論中にイベントループが止まった時間は最長でそれぞれ約65、145、420ミリ秒でした。
  日本語の音声を試したところ、Haas と chibi-asr が「天気」と認識した箇所を `tiny` は「点記」と書き起こしました。
- **Haas と Local Whisper を同じ Node.js プロセスで使う場合**は、`onnxruntime-node` のバージョンを揃えてください。
  `npm install @huggingface/transformers@4.3.2 onnxruntime-node@1.30.0` または
  `npm install @huggingface/transformers@4.2.0 onnxruntime-node@1.24.3`
  を実行し、Node.js を再起動します。
- **Haas** は日本語専用です。`createTranscriber({ provider: 'haas' })` で話したとおりに
  書き起こします。言いよどみや言い直しを減らすには `mode: 'intended'` を指定します。
  ブラウザではマイク入力と同じ Worker と `device` 設定を使います。
  Node.js では `device` と `workerUrl` の指定にかかわらず CPU で処理します。
  `npm install onnxruntime-node` で実行環境を追加してください。
  macOS arm64 でのインストール容量は 1.24.3 が約211 MiB、1.31.1 が約293 MiB でした。
  初回に約168 MiB のモデルをダウンロードします。
  同じ環境の Node.js 22 で7秒の音声を認識したとき、メモリ使用量のピーク（RSS）は
  キャッシュ利用時で約635〜650 MiB、初回で最大約700 MiB でした。
  特徴抽出とデコードは同期処理で、それぞれ約30ミリ秒と約150ミリ秒、イベントループが止まりました。
  読み込み時の重みの変換もメインスレッドで実行します。処理時間は端末や音声によって変わります。
- **chibi-asr** は日本語専用です。int8（初期設定）と int4 を選べます。
  ブラウザでは同梱の Worker を使います。配信先は `workerUrl` で変更できます。
  Node.js では 22 以上が必要で、同期処理のため推論中はイベントループが止まります。
- **Node.js のキャッシュ** はローカルの3方式で共通です。モデルは、
  macOS では `~/Library/Caches`、Windows では `%LOCALAPPDATA%`、
  その他の環境では `$XDG_CACHE_HOME`（未設定なら `~/.cache`）の下にある
  `aituber-onair/transcription` に保存します。`cacheDir` で保存先を指定でき、
  `false` にすると次回のために保存しません。Haas と chibi-asr はファイルのハッシュ値を検証します。
  Local Whisper は固定したリビジョンごとにモデルを保存し、保存を無効にした場合や
  キャッシュを読み込めない場合は一時フォルダーを使います。
  Transformers.js はキャッシュの読み込み時にもダウンロードを通知するため、
  Node.js の Local Whisper では `initialize` と `ready` だけを通知します。
- **openai-compatible** は fetch と FormData で音声を `baseUrl` に送ります。
  マイク入力の設定から `silenceDurationMs` を除いた項目を使えます。
  Node.js では `auth: { type: 'api-key', getApiKey }` を指定し、非同期関数でキーを渡せます。
  ブラウザでキーを使うには `type: 'browser-api-key'` と `acknowledgeBrowserKeyRisk: true` が必要です。
  ブラウザから接続する場合はサーバー側で CORS を許可してください。

## ブラウザサンプル

AITuber OnAir Core に依存せず、7つのプロバイダーを試せるフレームワーク非依存の
ブラウザサンプルが含まれています。リポジトリルートで依存関係をインストールした後、
サンプルのディレクトリから起動できます。

```sh
cd packages/transcription/examples/browser-basic
npm run dev
```

リポジトリルートからワークスペースコマンドで起動することもできます。

```sh
npm -w @aituber-onair/transcription run example:dev
```

表示された localhost の URL を開き、セッション開始時にマイクの使用を許可して
ください。Web Speech、Local Whisper、Haas、chibi-asr にキーは不要です。OpenAI または Gemini を
利用する場合は、エンドユーザー自身が所有する API キーを画面に入力します。サンプルは
選択したサービスへブラウザから直接接続するため、共有端末での利用は避けてください。
Local Whisper には WebGPU が必要で、初回開始時にモデルとランタイムをダウンロード
してブラウザにキャッシュします。画面は日本語・英語を切り替えられ、初期表示には
ブラウザの言語設定が使われます。詳細は
[サンプルの README](https://github.com/shinshin86/aituber-onair/blob/main/packages/transcription/examples/browser-basic/README.md)
を参照してください。OpenAI 互換サーバーでは接続先 URL と任意の API キーを指定します。
ローカルの speech.cpp サーバーにキーは不要です。

サーバーを起動せずにサンプルをビルドするには、次のコマンドを実行します。

```sh
npm -w @aituber-onair/transcription run example:build
```

## 使用方法

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'web-speech',
  language: 'ja-JP',
});

session.onTranscript(({ utteranceId, text, isFinal }) => {
  console.log({ utteranceId, text, isFinal });
});

await session.start();
// Later:
await session.stop();
await session.dispose();
```

端末内で動くモデル（`local-whisper`、`haas`、`chibi-asr`）では、
初期化の進捗を `onProgress` で受け取れます。

### chibi-asr（日本語専用・試験対応）

話し終えると Web Worker が発話ごとに音声を認識し、確定結果だけを返します。
音声は端末の外に送信しません。英単語はカタカナになりやすい傾向があります。
初回に選択したモデルをダウンロードします。標準の int8 は 30.0 MB、int4 は 18.0 MB です。
ランタイムがモデルを検証し、Cache Storage が使える場合は保存します。WebGPU は不要です。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'chibi-asr',
  precision: 'int8', // or 'int4'
  silenceDurationMs: 500,
});
session.onTranscript(({ text }) => console.log(text));
await session.start();
```

Worker を別途配信する場合は、`dist/chibi-asr.worker.js` と2つの
`dist/chibi_asr_bg-*.wasm` を、ファイル名を変えずに同じ公開ディレクトリに置いてください。
`workerUrl` にはアプリと同じオリジンの Worker の URL を指定し、WASM は
`application/wasm` で配信します。Worker が実行時に SIMD の種類を選びます。
[第三者の著作権表示](./THIRD_PARTY_NOTICES.md)とライセンスも同梱してください。

### Haas（日本語専用・試験対応）

新しく書くコードでは `haas` と `HaasTranscriptionOptions` を使ってください。
従来の `local-haas` と `LocalHaasTranscriptionOptions` は非推奨ですが、引き続き使えます。
セッションとエラーの `provider`、発話 ID の接頭辞には、指定した名前がそのまま残ります。
どちらの名前でも `local-haas.worker.js` を使います。

ブラウザ内で日本語の音声を文字に変換します。音声は端末の外に送信しません。
API キーや文字起こし用のサーバーは不要です。

初回は Hugging Face から [Haas-ja v1.5 Ternary](https://huggingface.co/StudioYebisu-ship-it/Haas-ja-v1.5-Ternary-4bit)
（168.05 MiB）を取得します。これは StudioYebisu が Third Intelligence の
[Haas-ja-v1.5](https://huggingface.co/third-intelligence/Haas-ja-v1.5) を三値化した非公式版です。
元モデルと三値版の重み、付属の推論コードには [Apache License 2.0](./licenses/Apache-2.0.txt) が適用されます。
Worker は SHA-256 で内容を確認し、Cache Storage が使える場合は
次回のために保存します。Worker 内でエンコーダーの三値の重みを 2 ビットに詰め替え、
ONNX Runtime Web で計算します。npm パッケージには Worker と WASM（約 23 MiB）が含まれます。
モデルの重みは含まれません。v1.5 の検証後、同じサイトに残っている旧版のキャッシュを削除します。

`mode` を省略すると `verbatim` になり、「えーと」などの言いよどみも含めて書き起こします。
`intended` を選ぶと、言いよどみや言い直しを減らすように認識します。
音声によっては両モードで同じ結果になることもあります。

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'haas',
  mode: 'verbatim',
  device: 'auto',
  silenceDurationMs: 500,
});

session.onTranscript(({ text }) => console.log(text));
session.onProgress(({ phase, progress }) => console.log(phase, progress));
await session.start();
// Later:
await session.stop();
await session.dispose();
```

WebAssembly SIMD、Web Crypto、AudioWorklet が使えるブラウザで、HTTPS または
localhost から開いてください。`auto` は WebGPU を優先し、初期化や推論に失敗すると
WASM で再試行します。GPU をアバターの描画に使いたい場合は `wasm` を選べます。

初期化が済むとマイクが開きます。`listening` になってから話してください。
無音が指定した時間（最短 150 ミリ秒）続くか、発話が 30 秒に達すると、確定結果を返します。
`stop()` の後もモデルはメモリに残ります。使い終えたら `dispose()` で Worker を終了してください。

バンドラーが Worker の場所を変更する場合は、`dist/local-haas.worker.js` と
`dist/ort-wasm-simd-threaded.asyncify-*.wasm` を同じ公開ディレクトリに置き、
`workerUrl` に Worker の URL を指定してください。サンプルでは短い音声ファイルも試せます。

Worker と WASM を配布するときは、パッケージの [MIT ライセンス](./LICENSE)、
[第三者の権利表示](./THIRD_PARTY_NOTICES.md)、`licenses/` ディレクトリを一緒に配布してください。
第三者の権利表示には、モデルと推論コードの出典、ブラウザへの移植に伴う変更点、
モデルを自分のサーバーから配布する場合の注意事項を記載しています。

### Local Whisper

Local Whisper は選択した Whisper モデルをモジュールWorker内で実行し、確定結果のみを
発行します。

```ts
import { createRealtimeTranscriptionSession } from '@aituber-onair/transcription';

const session = createRealtimeTranscriptionSession({
  provider: 'local-whisper',
  model: 'tiny',
  language: 'ja-JP',
  silenceDurationMs: 500,
});

session.onTranscript(({ text, isFinal }) => {
  if (isFinal) {
    console.log(text);
  }
});

session.onProgress(({ phase, progress }) => {
  updateLoadingIndicator(phase, progress);
});

session.onError((error) => {
  console.error(error.code, error.message);
});

await session.start();

// Later:
await session.stop();
await session.dispose();
```

Local Whisper の認識精度は Web Speech / OpenAI Realtime より劣ります。APIキーが
不要で、マイク音声を外部サービスへ送信しないことを優先する用途向けです。認識品質が
必要な場合は `small` を選択してください。

| モデル | 進捗で報告された初回DL量 | 品質の目安 | 推論（日本語 / 英語） |
| --- | ---: | --- | ---: |
| `tiny`（既定） | 約122 MB | 低め | 237.3 ms / 203.0 ms |
| `base` | 約209 MB | 中間 | 255.9 ms / 311.2 ms |
| `small` | 約589 MB | 実用品質 | 574.7 ms / 551.6 ms |

Chrome/WebGPUで、同じ短い日本語・英語マイククリップを使って計測しました。推論時間は
音声取得/VADを含まず、GPUによって変わります。初回ダウンロード時間はネットワーク速度に
依存し、数百MBでは数分かかる場合があります。キャッシュ後の初期化は、Tinyで約0.9秒、
Baseで約1.2秒、Smallで約2.5秒でした。ダウンロード量はモデルファイルごとに最後に報告された
`totalBytes` の合計で、進捗を報告しない資産は含みません。

要件と動作は次のとおりです。

- 安全なブラウザコンテキスト（HTTPS または localhost）、マイク権限、Web Audio、
  AudioWorklet、モジュールWorker、WebGPU が必要です。
- API キーは不要です。WebGPU の初期化に失敗しても、リモートプロバイダーや WASM
  推論へ自動的にフォールバックしません。
- 初回利用時に、選択したモデル資産を Hugging Face Hub から、ONNX Runtime
  WebAssemblyファイルを jsDelivr からダウンロードし、ブラウザにキャッシュします。
  初回のダウンロードと推論は、大きいモデルほど時間がかかります。
- マイク音声はブラウザ内で処理され、ブラウザ外へ送信されません。このパッケージは
  音声や文字起こし結果を永続化しません。
- `language` には BCP 47 形式のヒントを指定できます。省略すると英語として処理します。発話終了を判定する
  `silenceDurationMs` の既定値は500msで、最小150msまで下げられます。
- `model` には `tiny`、`base`、`small` を指定でき、既定値は `tiny` です。すべての
  サイズで、モデルのdtypeはfp32 encoderとq4 merged decoderに固定されています。
- ダウンロード進捗には、`file`、`loadedBytes`、`totalBytes` と、0〜1に正規化した
  `progress` が含まれる場合があります。初期化・準備完了フェーズにバイト数は
  必須ではありません。

通常は ESM エントリからの相対URLで `dist/local-whisper.worker.js` を解決します。
パッケージを事前バンドルする環境でこの資産を解決できない場合は、高度な設定である
`workerUrl` に同じモジュールWorker資産または同等のビルドを指定してください。この
ブラウザサンプルでは、そのために Vite の `?worker&url` import を使っています。

### OpenAI 互換サーバー

multipart の音声文字起こしリクエストを受け付け、`{ text: string }` を返すサーバーには
`openai-compatible` を使います。マイクの発話ごとにモノラル 16 kHz PCM16 WAV を
`/v1/audio/transcriptions` へ送り、確定結果のみを発行します。WebGPU と WebSocket
ストリーミングは使いません。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-compatible',
  baseUrl: 'http://127.0.0.1:8080',
  language: 'ja-JP',
  silenceDurationMs: 500,
  timeoutMs: 30000,
});
```

`baseUrl` には Origin、`/v1` などの API ベース URL、または完全な
`/audio/transcriptions` エンドポイントを指定できます。公開関数
`resolveOpenAICompatibleTranscriptionEndpoint()` で実際の送信先を確認できます。
`model`、`language`、`prompt` は空でない場合だけ送信します。言語ヒントは `ja-JP`
から `ja` に変換されます。ロード済みモデルを既定で使うサーバーではモデルを省略でき、
モデル ID が必須のサーバーでは指定が必要です。

認証が必要な場合は `auth` に `type: 'browser-api-key'`、`getApiKey`、
`acknowledgeBrowserKeyRisk: true` を指定します。コールバックは送信ごとに呼び出されます。
音声とキーは指定したサーバーへ直接送られるため、信頼できる接続先を使ってください。
アプリケーション所有のキーはバックエンドで管理してください。

`stop()` は最後の発話を確定し、待機中の送信が終わるまで待ちます。`dispose()` は進行中の
通信を中断し、待機中の発話を破棄します。送信は発話順に実行します。通信失敗とタイムアウト
は `connection-failed` を通知して次の発話を受け付け、401/403 は
`authentication-failed` を通知して録音を停止します。その他の HTTP エラーは
`provider-error` です。空の結果と Local Whisper の既知の誤認識文は除外します。
タイムアウトは既定で 30 秒、発話終了の無音は既定で 500 ms、最小 150 ms です。

speech.cpp の接続例、CORS、任意の認証、エラーへの対処は
[ローカル STT ガイド](../../docs/local-stt.ja.md)を参照してください。

### OpenAI Realtime

OpenAI Realtime は `gpt-live-transcribe` とブラウザ WebRTC を使用します。この
文字起こしモデルはサーバー側のターン検出を受け付けないため、ブラウザの Web Audio
API で一定時間の無音を検出し、発話ごとに音声を明示的に確定します。推奨する認証方式
では、アプリケーションのバックエンドから短時間だけ有効なクライアントシークレットを
取得します。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-realtime',
  auth: {
    type: 'client-secret',
    getClientSecret: async () => {
      const response = await fetch('/api/openai/realtime/client-secret', {
        method: 'POST',
      });
      const data = await response.json();
      return data.value;
    },
  },
  languages: ['ja', 'en'],
  keywords: ['AITuber OnAir'],
  prompt: 'An AITuber livestream.',
  delay: 'low',
});
```

フロントエンドのみで動作するセルフホスト型アプリケーションでは、エンドユーザーが
所有する標準 API キーを明示的に使用し、ブラウザ内でクライアントシークレットを
発行することもできます。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'openai-realtime',
  auth: {
    type: 'browser-api-key',
    getApiKey: async () => readEndUserKeyAtRuntime(),
    acknowledgeBrowserKeyRisk: true,
  },
  languages: ['ja'],
});
```

### Gemini Live

Gemini Live は `gemini-3.5-transcribe-live` を使用し、16bit PCMの生音声をブラウザの
WebSocketからストリーミングします。低遅延の途中結果と、発話ごとの確定結果を発行します。
言語の自動判定、言語ヒント、カスタム語彙、逐語・スマート文字起こしモードに対応します。

推奨するブラウザ認証方式では、アプリケーションのバックエンドから有効期間の短い
Ephemeral Tokenを取得します。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'gemini-live',
  auth: {
    type: 'ephemeral-token',
    getEphemeralToken: async () => {
      const response = await fetch('/api/gemini/ephemeral-token', {
        method: 'POST',
      });
      const data = await response.json();
      return data.name;
    },
  },
  languages: ['ja-JP', 'en-US'],
  keywords: ['AITuber OnAir'],
  mode: 'smart',
});
```

フロントエンドのみで動作するセルフホスト型アプリケーションでは、エンドユーザーが
所有する API キーを明示的に使って直接接続することもできます。

```ts
const session = createRealtimeTranscriptionSession({
  provider: 'gemini-live',
  auth: {
    type: 'browser-api-key',
    getApiKey: async () => readEndUserKeyAtRuntime(),
    acknowledgeBrowserKeyRisk: true,
  },
  languages: [], // 言語を自動判定
  mode: 'verbatim',
});
```

Gemini Live Transcribe の1接続は現在最大10分です。サーバーから予期せず切断された場合、
このプロバイダーは型付きの接続エラーを発行します。10分を超えて利用するアプリケーション
では、新しいセッションを開始してください。Liveストリーミングでは、話者分離と単語単位の
タイムスタンプを利用できません。現在のプレビュー状況、対応言語、制限、料金へのリンクは
[Gemini Live文字起こしの公式ドキュメント](https://ai.google.dev/gemini-api/docs/live-api/live-transcribe)
を参照してください。

## セキュリティ

OpenAI と Google は、標準 API キーをサーバーに保管し、有効期間の短いブラウザ用
認証情報を発行する方式を推奨しています。ブラウザ BYOK 方式は、信頼できる
フロントエンドのみのアプリケーションやセルフホスト環境向けです。この方式では、
エンドユーザー自身が所有・提供するキーを使用する必要があります。アプリケーション
所有者のキーを、ソースコードやビルド成果物に含めないでください。

リアルタイムプロバイダーは `start()` のたびに、OpenAI 互換サーバーは発話の送信ごとに、
`getApiKey()`、`getClientSecret()`、または `getEphemeralToken()` を通じて認証情報を
要求します。キーの保存、キャッシュ、返却、ログ出力は行いません。ただし、保存方法は利用側のアプリケーションが管理します。ブラウザにキーを
保存すると、XSS、拡張機能、ローカル端末へのアクセス、侵害された依存パッケージなどを
通じて漏洩する可能性があります。認証情報の取得に失敗した場合は型付きエラーを返し、
別の認証方式へ自動的にフォールバックすることはありません。

## プロバイダーの違い

| 機能 | Web Speech | OpenAI Realtime | Gemini Live | Local Whisper | Haas / chibi-asr | OpenAI 互換サーバー |
| --- | --- | --- | --- | --- | --- | --- |
| 途中経過のスナップショット | 対応 | 対応 | 対応 | 非対応 | 非対応 | 非対応 |
| 複数の想定言語 | 非対応 | 対応 | 対応 | 非対応 | 非対応 | 非対応 |
| キーワード / カスタム語彙 | 非対応 | 対応 | 対応 | 非対応 | 非対応 | 非対応 |
| スマート文字起こし | 非対応 | 非対応 | 対応 | 非対応 | 非対応 | 非対応 |
| 遅延の設定 | 非対応 | 対応 | 非対応 | 対応 | 対応 | 非対応 |
| 発話境界の判定 | ブラウザ実装 | ブラウザの音量検出 | GeminiのサーバーVAD | ブラウザのPCM/VAD | ブラウザのPCM/VAD | ブラウザのPCM/VAD |

マイク入力では、どのプロバイダーでも対応ブラウザとマイクの使用許可が必要です。OpenAI WebRTC、
Gemini Live、Local Whisper、Haas、chibi-asr、OpenAI 互換サーバーでは Web Audio API と HTTPS または localhost も必要です。
Gemini Live はさらに WebSocket、Local Whisper は WebGPU を必要とします。Web Speech の
利用可否と動作はブラウザによって異なります。OpenAI 互換サーバーには AudioWorklet、
fetch、FormData とサーバーの CORS 許可が必要ですが、ブラウザ側に WebGPU は不要です。リモートプロバイダーでは待機中も利用料金が
発生する可能性があるため、アプリケーションでは状態を明確に表示し、未使用時には
セッションを停止してください。
