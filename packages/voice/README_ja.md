# AITuber OnAir Voice

![AITuber OnAir Voice - logo](https://github.com/shinshin86/aituber-onair/raw/main/packages/voice/images/aituber-onair-voice.png)

[@aituber-onair/voice](https://www.npmjs.com/package/@aituber-onair/voice)は、複数のTTS（Text-to-Speech）エンジンをサポートする独立した音声合成ライブラリです。[AITuber OnAir](https://aituberonair.com)プロジェクトのために開発されましたが、あらゆる音声合成のニーズに対して単独で使用できます。

[Click here for the English README](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README.md)

このプロジェクトはオープンソースソフトウェアとして公開されており、MITライセンスの[npmパッケージ](https://www.npmjs.com/package/@aituber-onair/voice)として利用可能です。

## 目次

- [概要](#概要)
- [インストール方法](#インストール方法)
- [主な機能](#主な機能)
- [基本的な使用方法](#基本的な使用方法)
- [対応TTSエンジン](#対応TTSエンジン)
- [感情表現対応の音声合成](#感情表現対応の音声合成)
- [ブラウザ互換性](#ブラウザ互換性)
- [高度な設定](#高度な設定)
- [エンジン固有の機能](#エンジン固有の機能)
- [AITuber OnAir Coreとの統合](#aituber-onair-coreとの統合)
- [APIリファレンス](#apiリファレンス)
- [使用例](#使用例)
- [テスト](#テスト)
- [貢献方法](#貢献方法)

## 概要

**@aituber-onair/voice**は、複数のTTSエンジンに対して統一されたインターフェースを提供する包括的な音声合成ライブラリです。感情表現を含む音声合成に特化しており、表現豊かなバーチャルキャラクター、AIアシスタント、インタラクティブアプリケーションの作成に最適です。

主な設計原則：
- **エンジン独立性**：コードを変更せずにTTSエンジンを切り替え可能
- **感情表現サポート**：組み込みの感情検出と合成機能
- **ブラウザ対応**：Webオーディオ再生の完全サポート
- **TypeScriptファースト**：完全な型安全性と優れたIDE支援
- **依存関係ゼロ**：最大限の互換性のための最小限の外部依存

## インストール方法

npmを使用してインストール：

```bash
npm install @aituber-onair/voice
```

yarnを使用してインストール：

```bash
yarn add @aituber-onair/voice
```

pnpmを使用してインストール：

```bash
pnpm install @aituber-onair/voice
```

## 主な機能

- **複数のTTSエンジン対応**  
  VOICEVOX、VoicePeak、OpenAI TTS、OpenRouter TTS（明示選択）、xAI TTS、Unreal Speech、ElevenLabs、Fish Audio、Cartesia、Deepgram Flux、Inworld、Gradium、Aniwaffle、Gemini TTS、MiniMax、AivisSpeech、Aivis Cloud、chibi-tts、mame-tts、kome-tts、awa-tts、tsubu-tts、Web Speech APIなどに対応
- **統一インターフェース**  
  すべての対応TTSエンジンに単一のAPI
- **感情表現対応の合成**  
  `[happy]`、`[sad]`などのテキストタグから感情を自動検出して適用
- **台本変換**  
  感情タグ付きテキストを構造化された台本形式に変換
- **ブラウザオーディオサポート**  
  HTMLAudioElementを使用したWebブラウザでの直接再生
- **カスタムエンドポイント**  
  セルフホストTTSサーバーのサポート
- **言語検出**  
  多言語エンジン向けの自動言語認識
- **柔軟な設定**  
  実行時のエンジン切り替えとパラメータ更新

## 基本的な使用方法

### シンプルな音声合成

```typescript
import { VoiceService, VoiceServiceOptions } from '@aituber-onair/voice';

// 音声サービスの設定
const options: VoiceServiceOptions = {
  engineType: 'voicevox',
  speaker: '1',
  // オプション：カスタムエンドポイントを指定
  voicevoxApiUrl: 'http://localhost:50021'
};

// 音声サービスインスタンスの作成
const voiceService = new VoiceService(options);

// テキストを話す
await voiceService.speak({ text: 'こんにちは、世界！' });
```

### VoiceEngineAdapterの使用（推奨）

```typescript
import { VoiceEngineAdapter, VoiceServiceOptions } from '@aituber-onair/voice';

const options: VoiceServiceOptions = {
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-openai-api-key',
  onPlay: async (audioBuffer) => {
    // カスタムオーディオ再生ハンドラー
    console.log('オーディオを再生中...');
  }
};

const voiceAdapter = new VoiceEngineAdapter(options);

// 感情を込めて話す
await voiceAdapter.speak({ 
  text: '[happy] あなたとお話しできてとても嬉しいです！' 
});
```

## 対応TTSエンジン

### VOICEVOX
複数のキャラクターボイスを備えた高品質な日本語音声合成エンジン。

```typescript
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1', // キャラクターID
  voicevoxApiUrl: 'http://localhost:50021' // オプション：カスタムエンドポイント
});
```

### VoicePeak
豊かな感情表現を持つプロフェッショナル音声合成。

```typescript
const voiceService = new VoiceService({
  engineType: 'voicepeak',
  speaker: 'f1',
  voicepeakApiUrl: 'http://localhost:20202',
  voicepeakEmotion: 'happy',
  voicepeakSpeed: 140,
  voicepeakPitch: 20
});
```

単一タグの `voicepeakEmotion` は従来どおり後方互換です。重み付き
emotion map を使う場合は `vpeakserver >= v0.2.0` が必要です。

```typescript
const weightedVoiceService = new VoiceService({
  engineType: 'voicepeak',
  speaker: 'f1',
  voicepeakApiUrl: 'http://localhost:20202',
  voicepeakEmotion: { happy: 40, fun: 60 },
});
```

- `neutral` は重み付き送信時に無視されます。
- 重み `0` は無視されます。
- `{}` は「emotion を送らない」を意味し、`Talk.style` へはフォールバックしません。
- `undefined` は override なしなので、従来どおり `Talk.style` が単一タグにマップされます。

### OpenAI TTS
複数の音声に対応した OpenAI のテキスト読み上げ API です。

Speech API の `tts-1`、`tts-1-hd`、`gpt-4o-mini-tts` は非推奨で、
**2027-01-06** に提供を終了します。後継の `gpt-realtime-2.1-mini` は
Realtime API 専用のため、このエンジンの `/v1/audio/speech` では使えません。
[公式の移行案内](https://developers.openai.com/api/docs/guides/text-to-speech)を参照してください。

音声カタログは組み込み音声13種を含みます。`tts-1` と `tts-1-hd` で使えるのは
alloy、ash、coral、echo、fable、onyx、nova、sage、shimmer です。
`gpt-4o-mini-tts` では ballad、verse、marin、cedar も使えます。
追加音声を使う場合は `openAiModel` を指定してください。React サンプルはモデルごとに
音声を絞り込み、モデル変更後に使えない音声は alloy に戻します。

```typescript
const voiceService = new VoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-openai-api-key'
});
```

### OpenRouter TTS（明示選択）

すべてのモデルと音声を明示的に選択します。自動選択はしません。
`elevenlabs/eleven-v4` と `elevenlabs/eleven-v4-turbo` は MP3 生成に対応し、
モデル別の `supported_voices` 一覧から `george` などの音声 ID を選びます。
[専用の speech API と MP3 応答仕様](https://openrouter.ai/docs/guides/overview/multimodal/tts)
に従い、`audio/mpeg` のバイナリーをそのまま再生に渡します。
直接接続する ElevenLabs エンジンの対応モデルとは区別してください。

[Qwen3 TTS 1.7B](https://openrouter.ai/qwen/qwen3-tts-1.7b/)
（`qwen/qwen3-tts-1.7b`、Together 経由）も同じエンドポイントで明示的に選べます。
日本語向けの `ono_anna` など、公開されている
[プリセット音声](https://openrouter.ai/api/v1/audio/speech/models/qwen/qwen3-tts-1.7b)
の ID を `speaker` に指定します。単発合成の MP3（`audio/mpeg`）に対応し、
参照音声・速度・指示文・ストリーミングは提供しません。

Voxtral TTS 3 を使うには、`openRouterModel` に `mistralai/voxtral-mini-tts-3-0` を指定します。
`speaker` には日本語の男性話者 Haruto の ID（`voice_3133`）や、一覧にある `en_paul_neutral` などを指定できます。
Mistral に保存した音声を使う場合は、Mistral API が返した ID を指定してください。
音声は MP3 で取得します。速度パラメーターは送信しません。[OpenRouter のモデル仕様](https://openrouter.ai/api/v1/audio/speech/models/mistralai/voxtral-mini-tts-3-0)・[Mistral の話者一覧](https://docs.mistral.ai/studio/audio/text-to-speech/voices)

次のモデルも明示選択で単発の MP3 合成に使えます。
`getVoiceEngineVoiceList('openRouter', { openRouterModel })` で
選択したモデルの音声一覧を取得し、そのモデルの音声 ID を指定してください。

| モデル | `openRouterModel` | 音声 ID の例 |
| --- | --- | --- |
| [Voxtral Mini TTS 3.1](https://openrouter.ai/mistralai/voxtral-mini-tts-3-1)（公開プレビュー） | `mistralai/voxtral-mini-tts-3-1` | `voice_3133`（Haruto、日本語） |
| [Inworld TTS-2](https://openrouter.ai/inworld/inworld-tts-2) | `inworld/inworld-tts-2` | `Aanya` |
| [Inworld TTS-2 Flash](https://openrouter.ai/inworld/inworld-tts-2-flash) | `inworld/inworld-tts-2-flash` | `Aanya` |
| [Chatterbox Turbo](https://openrouter.ai/resembleai/chatterbox-turbo)（英語専用） | `resembleai/chatterbox-turbo` | `default` |
| [Chatterbox Multilingual](https://openrouter.ai/resembleai/chatterbox-multilingual) | `resembleai/chatterbox-multilingual` | `default` |

Chatterbox の各モデルの公開音声は1種類ですが、モデルと音声は明示的な選択が必要です。
OpenRouter の API キーで利用し、Inworld 直接接続エンジンとは区別します。
速度・指示文・感情制御・参照音声・音声クローニング・リアルタイム再生は提供しません。
選択する音声に合った言語のテキストを入力してください。
OpenRouter の[モデル仕様](https://openrouter.ai/api/v1/audio/speech/models/resembleai/chatterbox-multilingual)では
Chatterbox Multilingual は日本語を含む23言語に対応しています。言語の上書きは送信せず、
言語判定と日本語の実発声品質は実 API で未確認です。

[AssemblyAI TTS 1.1](https://openrouter.ai/assemblyai/assemblyai-tts-1-1/)
（`assemblyai/assemblyai-tts-1-1`）は、明示選択で単発の MP3 合成に使えます。
OpenRouter のモデル別カタログにある `aai-antonioluis` などの `aai-...` 音声 ID を指定します。
25 言語に対応し、どの音声でも対応言語であれば話せます（クロスリンガル合成）。
言語の上書きや単語タイムスタンプには対応しません。
AssemblyAI の API キーは不要です。

互換性のために残しているプレビューモデルも明示選択が必要です。この専用
エンジンは `microsoft/mai-voice-2.1` と
`microsoft/mai-voice-2.1-flash` を OpenRouter の
[`POST /api/v1/audio/speech`](https://openrouter.ai/docs/api/api-reference/tts/create-speech)
経由で利用します。[OpenRouter TTS ガイド](https://openrouter.ai/docs/guides/overview/multimodal/tts)
には両モデルの ID、モデルごとの完全な音声 ID、24 kHz モノラル PCM 応答が記載されています。
Microsoft は両モデルを [SLA のないパブリックプレビューとし、本番利用を推奨していません](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-voices)。
2026 年 10 月 1 日に確認したカタログでは各モデルに 28 ロケール・97 音声があり、
日本語音声はありません。音声の提供状況は変わるため、選択したモデルの一覧を取得してください。

```typescript
import {
  VoiceEngineAdapter,
  getVoiceEngineVoiceList,
  type OpenRouterTtsModel,
} from '@aituber-onair/voice';

// Preview opt-in: no model is selected if this field is omitted.
const model: OpenRouterTtsModel = 'microsoft/mai-voice-2.1';
const voices = await getVoiceEngineVoiceList('openRouter', {
  openRouterModel: model,
  // Optional for the public catalog; required for synthesis.
  apiKey: 'your-openrouter-api-key',
});
const speaker = voices.find((voice) =>
  voice.id === 'en-US-Harper:MAI-Voice-2.1',
)?.id;
if (!speaker) throw new Error('Select an available voice for this model');

const voiceService = new VoiceEngineAdapter({
  engineType: 'openRouter',
  openRouterModel: model,
  speaker,
  apiKey: 'your-openrouter-api-key',
  // Optional full endpoint, not a base URL:
  // openRouterApiUrl: 'https://openrouter.ai/api/v1/audio/speech',
});
await voiceService.speakText('Hello! Welcome to the show.');
```

MAI モデルでは Bearer 認証と JSON `{ model, input, voice, response_format: 'pcm' }` を送ります。
音声 API の `audio/pcm` は 16-bit little-endian、MAI ルートは 24 kHz モノラルです。
既存の PCM ヘルパーで WAV ヘッダーを付け、ブラウザ / Node 音声プレイヤーと
`onPlay` コールバックに完全な WAV バッファーを渡します。MP3 やヘッダーなし PCM を
そのままプレイヤーには渡しません。Node での再生には後述の任意の再生依存パッケージが必要です。
PCM 以外、空、16-bit サンプルが途中で切れた応答は再生前に拒否します。
一括生成であり、リアルタイム音声ストリーミングではありません。感情タグは
音声スタイルに変換せず、速度・スタイル・音声クローンのパラメーターも送りません。
合成言語は音声 ID のロケールで決まります。

音声一覧は `GET https://openrouter.ai/api/v1/models?output_modalities=speech`
から取得し、`openRouterModel` と完全一致するモデルの `supported_voices` だけを
返します。一覧取得オプションの `openRouterModelsApiUrl`（または `voiceListApiUrl`）
で別の一覧エンドポイントを設定できます。音声生成側の `openRouterApiUrl` を変更しても
一覧の送信先は変わりません。ブラウザでは相対 URL、Node では絶対 HTTP(S) URL を使います。
API キーを指定すると設定した送信先に送られるため、信頼できる URL のみを設定してください。

実行中にモデルを変える場合は、新モデルの一覧から音声を選び、`openRouterModel` と
`speaker` を同時に更新してください。モデルだけの更新では以前の音声をクリアします。
MAI の音声 ID の末尾は `:MAI-Voice-2.1` または `:MAI-Voice-2.1-Flash` です。
モデルに合わない末尾は自動変換せず拒否します。ElevenLabs は MAI の末尾を付けず、
一覧の音声 ID を使います。React サンプルも初期状態ではモデル・音声を選択せず、
モデル別音声一覧、API キー、生成 / 一覧 URL を指定できます。

サンプルは OpenRouter に直接リクエストします。ブラウザのキーはページから
見えるため、共有アプリでは共通の秘密をクライアントに埋め込まず、キーを保護する
バックエンドを使用してください。直接アクセスの可否はプロバイダーの CORS 設定と
デプロイ環境に依存します。カスタム URL はアプリのオリジンを許可するか、
同一オリジンのバックエンドルートとして構成してください。

### xAI TTS
音声 ID、言語、出力形式を指定できる xAI のクラウド TTS API。

```typescript
const voiceService = new VoiceService({
  engineType: 'xai',
  speaker: 'eve',
  apiKey: 'your-xai-api-key',
  xaiLanguage: 'ja',
  xaiCodec: 'mp3',
  xaiSampleRate: 24000,
  xaiBitRate: 128000,
});
```

### Unreal Speech
Unreal Speech v8 の `/stream` エンドポイントを利用するクラウド TTS
です。音声バイト列を直接返すため、追加ダウンロードなしで
`VoiceEngineAdapter` の再生処理に渡せます。

```typescript
const voiceService = new VoiceService({
  engineType: 'unrealSpeech',
  speaker: 'af_bella',
  apiKey: 'your-unreal-speech-api-key',
  unrealSpeechBitrate: '192k',
  unrealSpeechSpeed: 0,
  unrealSpeechPitch: 1,
  unrealSpeechCodec: 'libmp3lame',
  unrealSpeechTemperature: 0.25,
});
```

既定の `https://api.v8.unrealspeech.com/stream` 以外を使う場合は
`unrealSpeechApiUrl` で上書きできます。

### ElevenLabs
ElevenLabs Text to Speech API を SDK なしの直接 `fetch` で利用する
クラウド TTS です。

```typescript
const voiceService = new VoiceService({
  engineType: 'elevenLabs',
  speaker: '6WwXjDDEMyNmFG95zycZ',
  apiKey: 'your-elevenlabs-api-key',
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsOutputFormat: 'mp3_44100_128',
  elevenLabsStability: 0.5,
  elevenLabsSimilarityBoost: 0.75,
  elevenLabsUseSpeakerBoost: true,
});
```

ElevenLabs の「Default voices」はすべて2026年12月31日に提供を終了します。この例では、George の移行先として案内されている Eldrin - Crisp British Baritone を使っています。声質や話し方は George と異なる場合があります。[ElevenLabs 公式の音声移行表](https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices)

既定の `https://api.elevenlabs.io/v1/text-to-speech` 以外を使う場合は
`elevenLabsApiUrl` で上書きできます。`speaker` は ElevenLabs の
`voice_id` として送信されます。

選択可能なモデルは、最高品質重視の `eleven_v4`、旧世代の表現力重視モデル
`eleven_v3`、多言語の高品質出力向け
`eleven_multilingual_v2`、低遅延向けで既定値の `eleven_flash_v2_5` です。
非推奨の `eleven_turbo_v2_5` は後方互換のため任意文字列として指定できますが、
推奨モデル一覧には表示しません。

モデル固有の設定制約はリクエスト構築時に適用します。`eleven_v4` では
Stability と Similarity のみ送信し、設定済みの Style・Speed・Speaker Boost
は他モデル用に保持しつつ v4 には送信しません。v4 は SSML 非対応なので、
通常のテキストまたは公式 audio tag を使用してください。このエンジンは
one-shot の [Create speech](https://elevenlabs.io/docs/api-reference/text-to-speech/convert)
を使い、音声全体の取得後に再生します。[公式 TTS ガイド](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech)
で同エンドポイントの v4 対応を確認できます。実装経路で確認できていないモデルは
対応一覧に含めません。`eleven_v4_turbo` は
[Text to Dialogue WebSocket](https://elevenlabs.io/docs/eleven-api/guides/how-to/websockets/realtime-tdd)
向けに案内されていますが、このパッケージでは同経路を実装していません。
Turbo はこのパッケージの HTTP 音声経路でも未検証です。プロバイダー側での
HTTP 利用が不可能という意味ではありません。

### Fish Audio

Fish Audio の one-shot TTS は `POST /v1/tts` を使用し、音声バイト列を
直接返します。

```typescript
const voiceService = new VoiceService({
  engineType: 'fishAudio',
  speaker: 'your-reference-id',
  apiKey: 'your-fish-audio-api-key',
  fishAudioModel: 's2-pro',
  fishAudioFormat: 'mp3',
  fishAudioLatency: 'normal',
});
```

`speaker` は `reference_id` として送信されます。
`getVoiceEngineVoiceList('fishAudio', { apiKey })` で利用可能な
model/voice を取得できます。この統合では `s2-pro` を安定版の既定値とし、
`s2.1-pro-free` は明示選択のみ可能です。SLA 付きの本番 tier としては扱わないで
ください。

[Fish Audio S3 Pro](https://fish.audio/blog/fish-audio-s3-pro/) は
`fishAudioModel: 's3-pro'` で選択できます。既存の単一話者向け HTTP 経由で
日本語に対応し、Fish Audio の参照 ID と API キーを使用します。
`s3-pro` は有料版です。Fish Audio が別途提供する無料版の `s3-pro-free`
（2026-12-31 まで）は、この統合では選択肢に含めていません。
既定値は `s2-pro` のままです。

演出を重視する公開済みモデルも明示的に選択します。
[2026年10月13日公開の Drama 3](https://fish.audio/blog/fish-audio-drama-3/) は
`fishAudioModel: 'drama-3'` で指定できます。
ネイティブの [TTS エンドポイント](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech)
は既存のリクエスト形式と音声バイト列レスポンスで `model: drama-3` を受け付けます。
既存の音声形式・速度・latency オプションも利用できます。

プレビューモデルは動作や提供状況が変わる可能性があるため、明示的に選択します。
Drama 3 Preview は `fishAudioModel: 'drama-3-preview'` で指定できます。
[2026年9月23日の変更履歴](https://docs.fish.audio/developer-guide/getting-started/changelog)で発表され、
[Drama 3 ガイド](https://docs.fish.audio/features/text-to-speech/drama-3)でも公開済みモデルとは別に記載されています。
この統合は単一の `reference_id` を送信し、one-shot の音声を返します。
複数話者の対話や `Talk.style` からモデル固有の演出指示への変換には対応していません。
既定値の `s2-pro` は変更しません。

`[laugh]` や `<whisper>小さな声</whisper>` など、プロバイダー固有の演出タグを
そのまま送る場合は `voiceService.speak({ text: script })` を使用してください。
`speakText()` は単純な角括弧の感情タグを解析・除去してから音声合成します。
この統合は対話的な音声編集や音声インペインティングには対応していません。

話者一覧は、公開 model catalog 全体を走査しないよう既定で最大100件を返します。
より多くの結果が必要な場合は `limit` と、必要に応じて `pageSize` を指定すると、
その上限内でページングします。

`s2.1-pro-free` の無料提供は **2026-11-30** までです。非推奨の `s1` は
**2026-12-31** に提供を終了します。以降、`s1` を指定したリクエストは
Fish Audio 側で `s3-pro` により処理されます。
移行時は `(parenthesis)` 形式の感情タグを `[bracket]` 形式に変更してください。
このエンジンはタグを自動変換しません。出力音量も変わる場合があります。
詳しくは [Fish Audio の移行ガイド](https://docs.fish.audio/developer-guide/models-pricing/migrate-from-s1)を参照してください。

### Cartesia

Cartesia の同期 TTS は `POST /tts/bytes` を使用し、音声バイト列を直接返します。

```typescript
const voiceService = new VoiceService({
  engineType: 'cartesia',
  speaker: 'your-cartesia-voice-id',
  apiKey: 'your-cartesia-api-key',
  cartesiaModel: 'sonic-3.6',
  cartesiaLanguage: 'ja',
  cartesiaOutputContainer: 'wav',
  cartesiaSampleRate: 44100,
});
```

`getVoiceEngineVoiceList('cartesia', { apiKey, language: 'ja' })` で
voice 一覧を取得できます。エンジンは公式仕様の
`Cartesia-Version: 2026-03-01` ヘッダーと `voice: { id }` の形式を維持します。
既定値は安定版の `sonic-3.6` です。固定スナップショットの
`'sonic-3.6-2026-08-27'` や、従来の `sonic-3.5` も明示指定できます。
公式の [`POST /tts/bytes`](https://docs.cartesia.ai/api-reference/tts/bytes) と
[変更履歴](https://docs.cartesia.ai/changelog/2026) で Sonic 3.6 対応と固定 API
バージョンの後方互換性が説明されています。既存 voice ID と WAV/MP3 出力を
同じ経路で利用できます。

### Deepgram Flux

Deepgram Flux は [one-shot `POST /v2/speak`](https://developers.deepgram.com/docs/flux-tts/batch)
を使用し、`Authorization: Token ...` で認証して MP3 音声バイト列を返します。
この実装は英語（`flux-{voice}-en`）と日本語（`flux-{voice}-ja`）の Flux voice に
対応し、それ以外の言語の Flux voice は拒否します。Aura (`/v1/speak`)、WebSocket
ストリーミング、割り込み、callback、ベータ版 expressivity は未実装です。

```typescript
const voiceService = new VoiceService({
  engineType: 'deepgram',
  speaker: 'flux-haley-en',
  apiKey: process.env.DEEPGRAM_API_KEY,
  deepgramSpeed: 1.0,
});
```

`speaker` は必須で、完全な voice ID を `model` クエリとして送信します。
サンプルの既定値は `flux-haley-en` です。公式に記載された日本語 voice は
`flux-ayumi-ja`、`flux-hayato-ja`、`flux-nozomi-ja`、`flux-sayaka-ja` で、
日本語のテキストと組み合わせて使います。`deepgramSpeed` は任意指定で 0.5〜1.5
（0.05 刻み）です。Deepgram は話速がすべての model/言語で使えるわけではなく、
未対応の組み合わせでは `SPEED_NOT_SUPPORTED` を返すと記載しています。
日本語 voice は公式 voice 一覧と公開 model カタログで確認済み（docs-verified）
ですが、このパッケージ経由での日本語 voice の MP3 出力と話速指定は実 API で未検証です。
`getVoiceEngineVoiceList('deepgram')` は API key 不要の
公開 v2 カタログ（`GET /v2/models`）から英語と日本語の Flux voice を抽出します。
`language: 'en'` または `language: 'ja'` で絞り込めます。
v1 カタログ（`/v1/models`）には Aura の voice しか含まれません。React 例では
カタログに依存しない公式の Haley 固定プリセットを常に選べます。任意のカタログ更新でも現在の選択を維持し、
空の結果や取得エラーでは既存の一覧も保持します。
[公式 voice 一覧](https://developers.deepgram.com/docs/flux-tts/voices) も参照してください。

Node.js/backend から呼び出すか、ブラウザでは `deepgramApiUrl` を同一 origin の
音声 proxy に、`voiceListApiUrl` を一覧 proxy に設定してください。本番の API key
はサーバーで管理します。ブラウザからの直接 CORS 通信は実 API では未検証です。
React 例には `/api/deepgram` の Vite 開発/preview proxy があり、本番では同等の
backend route が必要です。

### Inworld
Inworld TTS の非ストリーミング音声合成を、SDK なしの直接 `fetch` で
利用するクラウド TTS です。このエンジンは REST エンドポイントのみを
使用し、WebSocket や HTTP ストリーミングは実装していません。

```typescript
const voiceService = new VoiceService({
  engineType: 'inworld',
  speaker: 'Ashley',
  apiKey: process.env.INWORLD_API_KEY,
  inworldModel: 'inworld-tts-2',
  inworldAudioEncoding: 'MP3',
  inworldSampleRateHertz: 48000,
});
```

既定の `https://api.inworld.ai/tts/v1/voice` 以外を使う場合は
`inworldApiUrl` で上書きできます。`apiKey` には Inworld の Basic
Base64 認証値を指定します。Basic 認証情報をブラウザ側コードへ露出しないで
ください。ブラウザアプリではバックエンドプロキシまたは Inworld の JWT 認証を
使用してください。

現行の TTS-2 系では、品質重視の `inworld-tts-2` が既定値で、低遅延・低コスト向けの
`inworld-tts-2-flash` を明示的に選択できます。
`inworldModel: 'inworld-tts-2-flash'` を指定するか、実行中に
`voiceService.updateOptions({ inworldModel: 'inworld-tts-2-flash' })` で切り替えます。
両モデルとも同じ REST エンドポイントと話者一覧を利用します。このエンジンは音声全体の
受信後に再生するため、プロバイダーのストリーミング遅延値は再生開始までの時間とは異なります。

`inworldDeliveryMode` は通常の TTS-2 専用で、Flash には送信しません。
従来のモデルIDは互換性のため文字列として指定できますが、非推奨の TTS 1.5 系は
React サンプルの選択肢から外しています。
[モデル一覧](https://docs.inworld.ai/tts/tts-models)と
[音声API仕様](https://docs.inworld.ai/api-reference/ttsAPI/texttospeech/synthesize-speech)を参照してください。

### Gradium
Gradium の one-shot REST TTS を SDK なしの直接 `fetch` で利用する
クラウド TTS です。raw audio response mode（`only_audio: true`）を
使用します。

`gradiumModel: 'default'` または省略時は、本番モデルを使います。
[2026年9月30日の公式リリースノート](https://docs.gradium.ai/guides/release-notes)によると、
`gradium-tts-beta` は現在の本番モデルと同じモデルを指し、今後は新しいベータ版に追従します。
将来のベータ更新を受け取りたい場合のみ、明示的に選択してください。
React サンプルでも両方を選択できます。
`updateOptions({ gradiumModel: 'default' })` で安定版に戻せます。
`undefined` はモデル指定を解除します。`cfg_coef` は非推奨で、現在のモデルでは
無視されるため、新しい設定では `gradiumVoiceSimilarity` を省略してください。

`gradiumModel` は REST JSON 本文のトップレベルの `model_name` に送信され、
`json_config` とは別の項目です。公式の
[REST ガイド](https://docs.gradium.ai/guides/text-to-speech-rest) と
[モデル選択ガイド](https://docs.gradium.ai/guides/text-to-speech#model-selection)
に基づきます。既存の one-shot 生音声レスポンスと出力形式の処理は変わりません。
ストリーミング音声合成や新しい感情制御を追加するものではありません。

```typescript
const voiceService = new VoiceService({
  engineType: 'gradium',
  speaker: 'YTpq7expH9539ERJ',
  apiKey: process.env.GRADIUM_API_KEY,
  gradiumOutputFormat: 'wav',
  gradiumTemperature: 0.7,
  gradiumPaddingBonus: 0,
  gradiumRewriteRules: 'en',
});
```

既定の `https://api.gradium.ai/api/post/speech/tts` 以外を使う場合は
`gradiumApiUrl` で上書きできます。`speaker` は Gradium の `voice_id`
として送信されます。React デモでは Gradium の flagship voice プリセットを
fallback として表示し、API キーがある場合は `getVoiceEngineVoiceList()`
経由で Gradium の voice list 取得を試せます。Gradium API がブラウザからの
直接 CORS アクセスを許可していない場合は失敗するため、production の
browser UI で動的な Gradium voice 選択を行う場合は backend proxy を
使用してください。

### Aniwaffle
[Aniwaffle](https://aniwaffle.com) の TTS（Waffle モデル）を、one-shot REST
エンドポイント `POST https://aniwaffle.com/v1/tts` に直接 `fetch` して利用します。
48 kHz・16-bit の PCM を取得して WAV に包むため、ブラウザでも Node.js でも
追加のデコーダーなしで再生できます。

```typescript
const voiceService = new VoiceService({
  engineType: 'aniwaffle',
  speaker: 'builtin_voice_051',
  apiKey: process.env.ANIWAFFLE_API_KEY,
  // 任意: 既定の Waffle Mono の代わりに Waffle Stereo を使う
  aniwaffleModel: 'waffle:0.1-stereo-preview',
});
```

- `speaker` は `voice_id` として送信されます。`builtin_voice_051` などの
  内蔵ボイスはすべてのワークスペースで使えます。
  `getVoiceEngineVoiceList('aniwaffle', { apiKey })` は内蔵ボイスと、
  ワークスペースでクローンしたボイスを返します。
- `aniwaffleModel` を省略すると Waffle Mono（`waffle:0.1-preview`）です。
  `waffle:0.1-flash-preview` は話し始めがより速いモデルです。
  `waffle:0.1-stereo-preview`
  は 2 チャンネルの音声を返し、`<left:near>` などの位置タグに対応します。
  [モデル](https://aniwaffle.com/docs/models)と
  [ステレオ](https://aniwaffle.com/docs/stereo)を参照してください。
- 感情: `happy`、`sad`、`angry`、`surprised` は対応する Waffle タグで文を
  囲みます。たとえば `[happy] こんにちは！` は `<happy>こんにちは！</happy>`
  として送信されます。`talk` と `neutral` はそのまま送信します。
  `<whispering>` や `<left:near>` などの Waffle タグをすでに含む文は変更しません。
  [感情・サウンドタグ](https://aniwaffle.com/docs/emotion-tags)を参照してください。
- `[laughing]` などの角括弧のサウンドタグは、エンジンに届く前にパッケージの
  感情パーサーが取り除くため、読み上げには反映されません。
- API はクロスオリジンのリクエストを受け付けるため、エンジンとボイス一覧は
  ユーザー自身の API キーでブラウザから直接利用できます。
- 既定のエンドポイントを変える場合は `aniwaffleApiUrl` を指定します。

### OpenAI互換 TTS
Kokoro FastAPI などの OpenAI 互換エンドポイントを利用するための TTS プロバイダーです。

```typescript
const voiceService = new VoiceService({
  engineType: 'openaiCompatible',
  openAiCompatibleApiUrl: 'http://localhost:8880/v1/audio/speech',
  openAiCompatibleModel: 'your-model-id'
});
```

`speaker` は省略可能です。未指定の場合、リクエストボディに `voice`
フィールドは含まれません。
`openAiCompatibleModel` は、接続先エンドポイントが受け付けるモデル名を
明示的に指定してください。
`openAiCompatibleApiUrl` は加工せずにそのまま使うため、`/audio/speech` まで
含む完全な URL を指定してください。
`openAiCompatibleInstructions` と `openAiCompatibleResponseFormat` は任意です。
空でない場合だけ、`instructions` / `response_format` として送信します。
`instructions` に対応したサーバーでは、声のスタイル指示として使われるのが
一般的です。
リクエストが失敗すると `VoiceEngineError` が throw されます。`kind` は
`'api'` で、`statusCode` に HTTP ステータス、メッセージにレスポンス本文が
入ります。

#### エンドポイント設定用ヘルパー

設定 UI を作りやすくするためのヘルパーです。オリジン、API ベース URL、
`/audio/speech` までの完全な URL のどれでも受け付けます。

```typescript
import {
  resolveOpenAICompatibleSpeechEndpoint,
  listOpenAICompatibleSpeechModels,
  listOpenAICompatibleSpeechVoices,
  getOpenAICompatibleSpeechServerInfo,
  testOpenAICompatibleSpeech,
} from '@aituber-onair/voice';

const endpoint = 'http://localhost:8880/v1';
const { speechUrl } = resolveOpenAICompatibleSpeechEndpoint(endpoint);
// -> http://localhost:8880/v1/audio/speech

const models = await listOpenAICompatibleSpeechModels({ endpoint });
const voices = await listOpenAICompatibleSpeechVoices({ endpoint }); // または null
const info = await getOpenAICompatibleSpeechServerInfo({ endpoint }); // または null

const result = await testOpenAICompatibleSpeech({
  endpoint,
  model: models[0],
  voice: voices?.defaultVoice,
});
if (result.ok) {
  // result.audio は再生できる ArrayBuffer
} else {
  console.error(result.error.code, result.error.status, result.error.detail);
}
```

- `listOpenAICompatibleSpeechModels` は標準の `GET /models` を使います。
- OpenAI の API には voice 一覧のエンドポイントがありません。そのため
  `listOpenAICompatibleSpeechVoices` は取得できた場合だけ使う扱いです。
  `GET /audio/voices`（Kokoro-FastAPI など）、`GET /voices` の順に試し、
  どちらからも一覧を読み取れなければ `null` を返します。
- `getOpenAICompatibleSpeechServerInfo` も取得できた場合だけ使う扱いです。
  サーバーのルートが `engine` フィールドを含む JSON を返した場合に限り、
  `{ engine, model?, defaultVoice? }` を返します。それ以外は `null` です。
- `testOpenAICompatibleSpeech` は短い文を 1 回合成します。例外は投げずに、
  結果をオブジェクトで返します。エラーには `code`（`invalid-url`、
  `network`、`aborted`、`timeout`、`http`、`invalid-response`）が入り、
  HTTP エラーの場合は `status` と `detail` も入ります。
- ブラウザから呼び出す場合は、サーバー側で CORS が許可されている必要が
  あります。ブラウザで `network` エラーになる場合は、CORS で拒否されているか、
  サーバーが起動していないことがほとんどです。

### MiniMax
HD品質で24言語をサポートする多言語TTS。

```typescript
const voiceService = new VoiceService({
  engineType: 'minimax',
  speaker: 'Japanese_IntellectualSenior',
  apiKey: 'your-minimax-api-key',
  minimaxModel: 'speech-2.8-turbo',
  groupId: 'legacy-group-id', // 旧アカウント向けの任意項目
  endpoint: 'global' // または 'china'
});
```

**注意**：現在の MiniMax T2A v2 endpoint は Bearer 認証を必要としますが、
`GroupId` は必須ではありません。`groupId` は query parameter を要求する旧アカウント
または旧 endpoint との互換用に残しています。既定は Speech 2.8 Turbo で、
品質優先時は Speech 2.8 HD を選択できます。

`speaker` には `Japanese_IntellectualSenior` などの MiniMax system voice ID
を指定してください。MiniMax は公式の
[System Voice ID List](https://platform.minimax.io/docs/faq/system-voice-id)
でこれらの ID を公開しています。リンクされている動的な Get Voice API は
現在利用できないため、`getVoiceEngineVoiceList()` では MiniMax の
voice list 取得を扱っていません。

### AivisSpeech
自然な音声品質を持つAI駆動の音声合成。

```typescript
const voiceService = new VoiceService({
  engineType: 'aivisSpeech',
  speaker: '888753760',
  aivisSpeechApiUrl: 'http://localhost:10101'
});
```

### Aivis Cloud

SSML対応とストリーミング機能を備えた高品質なクラウドベースTTSサービス。

```typescript
const voiceService = new VoiceService({
  engineType: 'aivisCloud',
  speaker: 'unused', // モデルUUIDが指定されている場合は使用されません
  apiKey: 'your-aivis-cloud-api-key',
  aivisCloudModelUuid: 'a59cb814-0083-4369-8542-f51a29e72af7', // 必須
  
  // オプションの高度な設定
  aivisCloudSpeakerUuid: 'speaker-uuid', // マルチスピーカーモデル用
  aivisCloudStyleId: 0, // または aivisCloudStyleName: 'ノーマル'
  aivisCloudUseSSML: true, // SSMLタグを有効化
  aivisCloudSpeakingRate: 1.0, // 0.5-2.0
  aivisCloudEmotionalIntensity: 1.0, // 0.0-2.0
  aivisCloudOutputFormat: 'mp3', // wav, flac, mp3, aac, opus
  aivisCloudOutputSamplingRate: 44100, // Hz
});
```

**主な機能**：
- **SSML対応**: 韻律、間、エイリアス、感情の豊富なマークアップ
- **ストリーミング音声**: リアルタイム音声生成と配信
- **複数形式**: WAV、FLAC、MP3、AAC、Opus出力
- **感情制御**: きめ細かな感情強度設定
- **高品質**: プロフェッショナルグレードの音声合成

`getVoiceEngineVoiceList('aivisCloud')` は Aivis Cloud の model search API
（`GET https://api.aivis-project.com/v1/aivm-models/search`）を使い、
`speaker` または `aivisCloudModelUuid` に渡せる model UUID の選択肢を返します。
ただし、ブラウザから直接 model/list 系 endpoint を呼び出すと CORS で失敗する
場合があります。動的に model / speaker / style を取得したい browser app では、
Node.js backend や backend relay/proxy 側でこの helper を呼び出してください。
React example は、ブラウザから model search endpoint を直接呼ばず、手入力の
model UUID を使う形を維持しています。

### Gemini TTS
`gemini-3.8-flash-lite-tts` と `gemini-3.8-flash-tts` に対応しています。
3.8 の2モデルは Interactions API で音声を生成し、WAV を返します。
既定値は `gemini-3.8-flash-tts` です。従来の `gemini-3.1-flash-tts-preview`、
`gemini-2.5-flash-preview-tts`、`gemini-2.5-pro-preview-tts` は非推奨です。
これらのモデルは互換性のため `generateContent` 経由で選択できます。
提供終了は最も早くて **2026-12-18** です。Google は移行先として
3.8 のいずれかのモデルを推奨しています。[公式の提供終了予定](https://aistudio.google.com/docs/deprecations)

```typescript
const voiceService = new VoiceService({
  engineType: 'geminiTts',
  speaker: 'Zephyr',
  apiKey: 'your-google-api-key',
  geminiTtsModel: 'gemini-3.8-flash-tts',
  geminiTtsPrompt: '明るく親しみやすい話し方', // オプション：3.8 では speech_metadata.style に設定
  geminiTtsApiUrl:
    'https://generativelanguage.googleapis.com/v1beta', // オプション：Gemini API のベース URL
});
```

**注意**：通常の Google API キーを利用します。`apiKey` は Gemini
API に `x-goog-api-key` として送信されます。`speaker` には Zephyr や Kore
などのプリセット音声を指定できます。3.8 では Google AI Studio で作成した
`voice_...` ID も指定できます。3.8 は入力言語を自動判定するため、
`geminiTtsLanguageCode` が適用されるのは preview モデルだけです。
`geminiTtsPrompt` は 3.8 では読み上げ本文に含めず、スタイル指定として送信します。
このエンジンは音声全体を返し、分割配信には対応していません。
音声の作成や複製は Google AI Studio または Gemini Voices API で行います。

### ブラウザ内で音声を合成するエンジンの選び方

mame-tts、kome-tts、awa-tts、tsubu-tts は呼び出し元のスレッドで音声を合成します。ブラウザのメインスレッドで長文をまとめて合成すると、画面が一時的に固まることがあります。1 文ずつ送ってください。

いずれもブラウザと Node.js で動き、API キーは不要です。1 回の合成で 24 kHz モノラルの WAV を返します。絵文字だけの入力は無音で終了します。感情指定、ストリーミング出力、話者一覧 API には対応していません。初回の取得量は既定モデルの圧縮前の目安です。mame、kome、awa は実行コードを含みます。

| エンジン | 初回の取得量 | 話者・モデル | 言語 | 調整できる項目 | 用途 |
| --- | --- | --- | --- | --- | --- |
| chibi-tts | 約 10 MB | yamato、mio | 日本語 | 話速、モデル、配信元 | モデルを選んで日本語で会話する |
| [mame-tts](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8) | 約 634 KB | yamato、mio、heart、michael | 日本語・英語 | 話速、音高、抑揚 | 日英を切り替える、声の高さを変える |
| [kome-tts](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) | 約 775 KB | voice-16kb | 日本語 | 話速 | 米の声で日本語を読む |
| [awa-tts](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web) | 約 72 KB | 2kb、754b、500b | 日本語 | 音声モデル、配信元 | 通信量を抑えて短いかな文を読む |
| [tsubu-tts](https://github.com/852wa/tsubu-tts/tree/aff8c6dca8f4094919c431901ad62fe468e97e73) | 約 23 KB（読み変換用） | sasayaki | 日本語 | 話速、高さ、読み変換用ファイルの配信元 | 短いささやき声の演出 |

### mame-tts

ここで使う [shunmoridev/mame-tts](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8) は、Kizuna Intelligence の MameTTS とは別のプロジェクトです。アプリに次の固定版をインストールし、読み込み関数を渡します。モデルはランタイムに付属しています。Node.js では 20.12 以降を使ってください。

```bash
npm install @aituber-onair/voice https://codeload.github.com/shunmoridev/mame-tts/tar.gz/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8
```

npm 12 は、既定では URL を指定したパッケージをインストールしません。npm 12 を使う場合は、先にプロジェクトの `.npmrc` へ `allow-remote=root` を追加してください。許可されるのは、自分の `package.json` に書いた URL だけです。

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'mameTts',
  speaker: 'yamato',
  mameTtsLoader: () => import('mame-tts'),
  mameTtsSpeed: 1.1,
  mameTtsPitch: -2,
  mameTtsIntonation: 1,
});

await voice.speak({ text: 'こんにちは、今日はいい天気ですね。' });
```

**インストールせずに自分のサイトから配信する場合**は、[固定したコミット](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8)にある次の 8 ファイル（合計 633,509 バイト）の内容を確認して配置します。モデルは相対パスで読み込まれるため、`src` と `models` は同じ階層に置いてください。`NOTICE`、`LICENSES`、`LICENSE` も一緒に配信します。

`src/index.js`、`src/mame-yomi.js`、`src/chibi-tts-looped-cnn.js`、`src/english.js`、`src/matmul.js`、`models/mame-yomi.bin`、`models/chibi-tts-looped-cnn.bin`、`models/english.bin`

この例では `/mame-tts/` の下に置いています。アプリをサブパスで公開している場合は、URL にそのパスも含めてください。この方法では、上記の npm の設定も、下記の Vite の設定も不要です。

```ts
const moduleUrl = new URL('/mame-tts/src/index.js', location.href).href;
const mameTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);
```

- `MAME_TTS_VOICES` のうち、日本語向けは `yamato` と `mio`、英語向けは `heart` と `michael` です。未登録の話者名は `yamato` に戻ります。
- 話速は 0.25〜4 倍（既定は 1 倍）です。音高は 0 半音を基準に、このアダプターでは上下 12 半音（1 オクターブ）まで調整できます。抑揚は 0 以上の倍率で、既定は 1、0 で平坦になります。
- Vite では `optimizeDeps: { exclude: ['mame-tts'] }` を設定してください。設定しないと、開発サーバーがモデルを見つけられません。
- ランタイムやモデルを再配布するときは、配布元の [NOTICE](https://github.com/shunmoridev/mame-tts/blob/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/NOTICE)、[LICENSES](https://github.com/shunmoridev/mame-tts/tree/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/LICENSES)、[LICENSE](https://github.com/shunmoridev/mame-tts/blob/f44c29d238e4d8ee122990a276c34e3d9fbbbfb8/LICENSE) を残してください。

### kome-tts

[米（kome-tts）](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) は独自の声で日本語を読み上げます。[配布元の NOTICE](https://github.com/satoru-net/kome-tts/blob/6025327e574325dda3394d908d334de88925778c/NOTICE) によると、音声モデル `voice-16kb` は chibi-tts の mio の声に似せて学習したものです。音声モデルは小さくても、ブラウザ版には mame-tts と同じ読み変換モデルや WASM も含まれるため、ダウンロード量は mame-tts より大きくなります。

WebAssembly SIMD が必要です。話者は 1 種類で、別の名前を指定しても同じ声で話します。話速は 0.25〜4 倍（既定値 1）です。声の高さは変更できません。合成中は呼び出し元のスレッドが止まるため、短い文に分けて送ってください。

**本番では自分のサイトから配信することをおすすめします。** [standalone フォルダー](https://github.com/satoru-net/kome-tts/tree/6025327e574325dda3394d908d334de88925778c/standalone) の次の 7 ファイル（合計 774,945 バイト）を確認し、同じフォルダーに置いてください。配布元のルートにある `LICENSE` と `NOTICE`、standalone の `LICENSE-ipadic.txt` も一緒に配信してください。

`index.js`、`mame-yomi.js`、`matmul.js`、`kome.wasm`、`mame-yomi.lzma`、`voice-16kb.lzma`、`words.lzma`

この例では配信先を `/kome-tts/` としています。Vite の開発サーバーは `public` フォルダーのファイルを `/` で始まるパスでは読み込めないため、絶対 URL を使います。Vite と webpack が読み込み先を書き換えないように、下記のコメントも残してください。アプリをサブパスで公開している場合は、URL にそのパスも含めてください。

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const moduleUrl = new URL('/kome-tts/index.js', location.href).href;
const komeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);

const voice = new VoiceEngineAdapter({
  engineType: 'komeTts',
  speaker: 'voice-16kb',
  komeTtsLoader,
  komeTtsSpeed: 1,
});

await voice.speak({ text: 'こんにちは。今日はいい天気ですね。' });
```

**試用する場合**は、上の `moduleUrl` と `komeTtsLoader` を次の定義に置き換えられます。固定コミットを指定していますが、jsDelivr から取得した第三者の JavaScript がページ内で実行されます。

```ts
const moduleUrl =
  'https://cdn.jsdelivr.net/gh/satoru-net/kome-tts@6025327e574325dda3394d908d334de88925778c/standalone/index.js';
const komeTtsLoader = () =>
  import(/* @vite-ignore */ /* webpackIgnore: true */ moduleUrl);
```

Node.js の標準の `import()` では HTTPS URL を直接読み込めません。`package.json` を含む `standalone` フォルダーをスクリプトの隣に置き、ファイルを指定します。

```js
const komeTtsLoader = () => import('./standalone/index.js');
```

### awa-tts

[awa-tts](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web) は小ささを優先しており、**漢字の読み間違いが多い**ため、ひらがなでの入力をおすすめします。ひらがなでも発音が不明瞭なことがあります。配信前に試聴してください。話速は変更できません。`AWA_TTS_VOICES` に音声モデルが 3 つあります。話者名が空文字列または未登録の名前なら `2kb` を使います。

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'awaTts',
  speaker: '2kb',
});

await voice.speak({ text: 'こんにちは、きょうはいいてんきですね。' });
```

初回に jsDelivr の固定 URL（`AWA_TTS_BASE_URL`）から、2 つの WASM、約 6 KB の読み変換モデル、選んだ音声モデルを取得します。読み上げる文章は外部へ送信しません。自分で配信する場合は、[配布元の web ディレクトリ](https://github.com/sizumita/awa-tts/tree/cb7086c5cc52079a0382aaed4d91ced353202828/web) と同じ構成で `awa_g2p.wasm`、`awa_tts.wasm`、`models/awa-g2p.ag2u`、使う `models/awa-voice-*` を配置し、信頼できる配信先の URL を `awaTtsBaseUrl` に指定します。URL はクエリ文字列のないフォルダーの URL とし、Node.js では絶対 URL を使ってください。awa-tts のライセンスは Apache-2.0 です。ファイルを再配布するときは [LICENSE](https://github.com/sizumita/awa-tts/blob/cb7086c5cc52079a0382aaed4d91ced353202828/LICENSE) を添えてください。

### tsubu-tts

粒（[tsubu-tts](https://github.com/852wa/tsubu-tts/tree/aff8c6dca8f4094919c431901ad62fe468e97e73)）は、内緒話などの短い演出に使える日本語のささやき声です。普段の会話には、通常の声で話すエンジンをおすすめします。漢字をよく読み間違えるので、ひらがなで入力し、配信前に試聴してください。

```ts
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voice = new VoiceEngineAdapter({
  engineType: 'tsubuTts',
  speaker: 'sasayaki',
  tsubuTtsSpeed: 1,
  tsubuTtsPitch: 0,
});

await voice.speak({ text: 'ここだけの、ひみつだよ。' });
```

話者は `sasayaki` のみで、別の名前を指定してもこの声で話します。話速は 0.6〜1.6 倍（既定値 1）、高さは −6〜+6 半音（既定値 0）です。合成中は呼び出し元のスレッドが止まります。長文は自動で分割し、区切りごとに音量を調整してから 1 つの WAV にまとめます。

505 バイトの音声データはパッケージに含まれます。漢字の読み変換には awa-tts と同じファイルを使い、初回に jsDelivr から取得します。tsubu-tts の公開ページより少し大きい 6 KB の読み変換モデルを使うため、漢字の読みが公開ページと異なることがあります。自分で配信する場合は、`awa_g2p.wasm` と `models/awa-g2p.ag2u` を置いたフォルダーの URL を `tsubuTtsReaderBaseUrl` に指定します。Node.js では絶対 URL を使ってください。

移植した合成コードと音声データのライセンスは [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) をご覧ください。

### chibi-tts
[chibi-tts](https://github.com/simulacra-inc/chibi-tts) は、WebAssembly を使って
ブラウザの中で動く小さな日本語の音声合成モデルです。サーバーも API キーも不要で、
入力したテキストを外部に送信しません。

使う場合は `chibi-runtime` を追加でインストールし、それを読み込む関数を渡します。
`@aituber-onair/voice` は `chibi-runtime` に依存しないため、ほかのエンジンだけを
使う場合はインストール不要です。

```bash
npm install @aituber-onair/voice chibi-runtime
```

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'chibiTts',
  speaker: 'mio', // または 'yamato'
  chibiTtsLoader: () => import('chibi-runtime/tts'),
  chibiTtsSpeed: 1.1, // オプション：0.5〜2.0
});

await voiceService.speak({ text: 'こんにちは' });
```

- 最初の発話時に、約10 MBのモデルを Hugging Face からダウンロードします。
  ブラウザでは Cache Storage に保存され、次回以降はダウンロードしません。
  Node.js（22以降）では保存されず、プロセスごとにダウンロードします。
- ページは https または localhost で配信してください。`chibi-runtime` が
  ファイルの検証に `crypto.subtle` を使うためです。
- Vite では `optimizeDeps: { exclude: ['chibi-runtime'] }` を設定してください。
  設定しないと、開発サーバーが `.wasm` ファイルを見つけられません。
- モデルを自分のサーバーから配信する場合は、`chibiTtsBaseUrl` にフォルダーの URL を
  指定します。フォルダーの構成は
  [chibi-runtime の README](https://github.com/simulacra-inc/chibi-runtime#quick-start)
  を参照してください。
- `chibiTtsModel` には `chibi-tts:int8` のほか、自分で変換した声を置いた
  Hugging Face リポジトリ（例: `you/your-chibi-tts`）を指定できます。
  リポジトリを指定する場合、`chibiTtsBaseUrl` は併用できません。
- 出力は 24 kHz モノラルの WAV です。対応言語は日本語のみで、英単語はカタカナ読みに
  なり、`1/4` のような分数は正しく読めません。感情タグを付けても声は変わりません。
- 音声合成は呼び出し元のスレッドで動くため、長い文章では画面が一時的に止まることが
  あります。1文ずつ渡してください。
- 絵文字だけの返答のように文字や数字を含まないテキストは、音声なしで完了します。

コードとモデルの重みのライセンスは Apache-2.0 です。`chibi-runtime` 0.1.0 で動作を
確認しています。

### Web Speech API
`window.speechSynthesis` を使うブラウザ標準の音声合成です。この engine は
音声バイト列を返さず、ブラウザが直接再生します。

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'webSpeech',
  speaker: '', // オプション：SpeechSynthesisVoice の name または voiceURI
  webSpeechLanguage: 'ja-JP',
  webSpeechRate: 1.1,
  webSpeechPitch: 1.0,
  webSpeechVolume: 1.0,
});

await voiceService.speak({ text: 'こんにちは' });
```

ブラウザ上で `getVoiceEngineVoiceList('webSpeech')` を呼ぶと、利用可能な
`SpeechSynthesisVoice` を取得できます。一部ブラウザでは voice list が非同期に
読み込まれるため、この helper は短時間 `voiceschanged` を待ちます。
`ArrayBuffer` が存在しないため、この engine では `onPlay(audioBuffer)` は
呼ばれません。utterance 終了時の `onComplete` は呼ばれます。実行環境は
ブラウザのみです。

### None（サイレントモード）
音声出力なし - テストやテキストのみのシナリオに便利。

```typescript
const voiceService = new VoiceService({
  engineType: 'none'
});
```

## 感情表現対応の音声合成

ライブラリは、より表現豊かな音声のためにテキスト内の感情タグをサポートしています：

```typescript
// 感情タグは自動的に検出されて処理されます
await voiceService.speak({ 
  text: '[happy] 今日お会いできて嬉しいです！' 
});

await voiceService.speak({ 
  text: '[sad] お別れするのは寂しいです...' 
});

await voiceService.speak({ 
  text: '[angry] これは許せません！' 
});

// サポートされる感情はエンジンによって異なります
// 一般的な感情：happy、sad、angry、surprised、neutral
```

感情システムの動作：
1. テキストから感情タグを抽出
2. 感情メタデータを含む台本形式にテキストを変換
3. サポートするエンジンに感情情報を渡す
4. 感情サポートがないエンジンでは適切にフォールバック

## ブラウザ互換性

ライブラリには組み込みのブラウザオーディオ再生サポートが含まれています：

```typescript
// オプション1：デフォルトのブラウザ再生
const voiceService = new VoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'your-api-key'
  // オーディオはブラウザで自動的に再生されます
});

// オプション2：カスタムオーディオ処理
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  onPlay: async (audioBuffer: ArrayBuffer) => {
    // カスタムオーディオ再生ロジック
    const audioContext = new AudioContext();
    const audioBufferSource = audioContext.createBufferSource();
    // ... オーディオ再生の処理
  }
});

// オプション3：HTMLオーディオ要素を指定
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'http://localhost:50021',
  audioElementId: 'my-audio-player' // <audio>要素のID
});
```

## 高度な設定

### 動的エンジン切り替え

```typescript
const voiceAdapter = new VoiceEngineAdapter({
  engineType: 'voicevox',
  speaker: '1'
});

// 同じエンジン内でパラメーター更新
voiceAdapter.updateOptions({
  speaker: '3',
  voicevoxSpeedScale: 1.1,
});

// 実行時に別のエンジンに切り替え
voiceAdapter.switchEngine({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: 'your-openai-api-key'
});

// 後方互換:
// engineType を含む updateOptions も引き続き利用可能です
voiceAdapter.updateOptions({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: 'your-openai-api-key'
});
```

### カスタムエンドポイント

```typescript
// セルフホストまたはカスタムTTSサーバー用
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'https://my-custom-voicevox-server.com'
});
```

### エンジンごとのパラメーターについて

`VoiceServiceOptions` から実行時に細かいパラメーターを上書きできます。Reactデモの新しいスライダーUIはこれらのフィールドをそのまま利用しているため、コードでもUIでも同じ値を扱えます。

```typescript
const voiceService = new VoiceService({
  engineType: 'voicevox',
  speaker: '1',
  openAiSpeed: 1.1,
  openAiCompatibleModel: 'your-model-id',
  openAiCompatibleSpeed: 1.1,
  openAiCompatibleTimeoutMs: 300_000, // Optional; default: 30_000 ms; 0 disables the timeout
  unrealSpeechBitrate: '192k',
  unrealSpeechSpeed: 0,
  unrealSpeechPitch: 1,
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsStability: 0.5,
  elevenLabsSimilarityBoost: 0.75,
  inworldModel: 'inworld-tts-2',
  inworldAudioEncoding: 'MP3',
  inworldSampleRateHertz: 48000,
  gradiumOutputFormat: 'wav',
  gradiumTemperature: 0.7,
  voicevoxSpeedScale: 1.05,
  voicevoxPitchScale: 0.02,
  voicevoxQueryParameters: {
    pauseLength: 0.25,
    outputSamplingRate: 44100,
  },
  minimaxVoiceSettings: { speed: 1.05, vol: 1.1, pitch: 2 },
  minimaxAudioSettings: { sampleRate: 44100, format: 'mp3' },
  aivisSpeechSpeedScale: 1.05,
  aivisCloudSpeakingRate: 1.1,
  aivisCloudVolume: 1.05,
});
```

ヒント: `packages/voice/examples/react-basic` の React デモでは、折りたたみカードとスライダーで同じ項目を調整してからコードに反映できます。

> `VoiceServiceOptions` 本体の型定義は [API リファレンス](#voiceserviceoptions) 内にまとめています。以下はその主要項目をエンジン別に整理した早見表です。

#### エンジン別パラメーター一覧

- **OpenAI TTS**
  - `openAiModel`
  - `openAiSpeed`

- **OpenAI互換 TTS**
  - エンドポイント: `openAiCompatibleApiUrl`
  - 任意の voice: `speaker`
  - `openAiCompatibleModel`
  - `openAiCompatibleSpeed`
  - `openAiCompatibleTimeoutMs`
  - `openAiCompatibleInstructions`
  - `openAiCompatibleResponseFormat`

- **OpenRouter TTS（明示選択）**
  - 必須モデル: `openRouterModel`（既定値なし）
  - 音声: `speaker` に選択したモデルの音声 ID を指定
  - 生成先: `openRouterApiUrl`。MAI の 24 kHz モノラル PCM は WAV に変換し、ElevenLabs、Qwen3 TTS、Voxtral TTS 3 の MP3 はそのまま返します。
  - 一覧取得オプション: `openRouterModel`、任意の `openRouterModelsApiUrl`

- **xAI TTS**
  - `xaiLanguage`
  - `xaiCodec`
  - `xaiSampleRate`
  - `xaiBitRate`

- **Unreal Speech**
  - エンドポイント: `unrealSpeechApiUrl`
  - 出力: `unrealSpeechBitrate`, `unrealSpeechCodec`
  - 音声調整: `unrealSpeechSpeed`, `unrealSpeechPitch`, `unrealSpeechTemperature`

- **ElevenLabs**
  - エンドポイント: `elevenLabsApiUrl`
  - 識別子・出力: `speaker`, `elevenLabsModel`, `elevenLabsOutputFormat`, `elevenLabsLanguageCode`
  - 音声設定: `elevenLabsVoiceSettings`, `elevenLabsStability`, `elevenLabsSimilarityBoost`, `elevenLabsStyle`, `elevenLabsUseSpeakerBoost`, `elevenLabsSpeed`
  - 文脈・正規化: `elevenLabsSeed`, `elevenLabsPreviousText`, `elevenLabsNextText`, `elevenLabsApplyTextNormalization`, `elevenLabsApplyLanguageTextNormalization`, `elevenLabsEnableLogging`

- **Fish Audio**
  - エンドポイント: `fishAudioApiUrl`
  - 識別子・出力: `speaker`, `fishAudioModel`, `fishAudioFormat`, `fishAudioSampleRate`, `fishAudioMp3Bitrate`
  - 音声調整: `fishAudioLatency`, `fishAudioSpeed`

- **Deepgram Flux**
  - エンドポイント: `deepgramApiUrl`
  - voice/model: `speaker`（英語または日本語の Flux ID）、任意の `deepgramSpeed`
  - 出力: MP3

- **Cartesia**
  - エンドポイント: `cartesiaApiUrl`
  - 識別子・出力: `speaker`, `cartesiaModel`, `cartesiaLanguage`, `cartesiaOutputContainer`, `cartesiaSampleRate`, `cartesiaMp3Bitrate`

- **Inworld**
  - エンドポイント: `inworldApiUrl`
  - 識別子・出力: `speaker`, `inworldModel`, `inworldAudioEncoding`, `inworldSampleRateHertz`, `inworldBitRate`
  - 音声調整: `inworldSpeakingRate`, `inworldLanguage`, `inworldDeliveryMode`, `inworldTemperature`

- **Gradium**
  - エンドポイント: `gradiumApiUrl`
  - 識別子・出力: `speaker`, `gradiumModel`, `gradiumOutputFormat`
  - 音声調整: `gradiumTemperature`, `gradiumPaddingBonus`, `gradiumRewriteRules`
  - 互換用の非推奨オプション: `gradiumVoiceSimilarity`（`cfg_coef`）。現在の TTS モデルでは無視されます

- **Aniwaffle**
  - エンドポイント: `aniwaffleApiUrl`
  - 識別子・モデル: `speaker`, `aniwaffleModel`
  - 出力: 48 kHz の WAV（モノラル・ステレオはモデルで決まります）

- **VOICEVOX**
  - エンドポイント: `voicevoxApiUrl`
  - スカラー: `voicevoxSpeedScale`, `voicevoxPitchScale`, `voicevoxIntonationScale`, `voicevoxVolumeScale`
  - タイミング: `voicevoxPrePhonemeLength`, `voicevoxPostPhonemeLength`, `voicevoxPauseLength`, `voicevoxPauseLengthScale`
  - 出力: `voicevoxOutputSamplingRate`, `voicevoxOutputStereo`
  - フラグ: `voicevoxEnableKatakanaEnglish`, `voicevoxEnableInterrogativeUpspeak`
  - バージョン: `voicevoxCoreVersion`
  - 低レベル上書き: `voicevoxQueryParameters`

- **AivisSpeech**
  - エンドポイント: `aivisSpeechApiUrl`
  - スカラー: `aivisSpeechSpeedScale`, `aivisSpeechPitchScale`, `aivisSpeechIntonationScale`, `aivisSpeechTempoDynamicsScale`, `aivisSpeechVolumeScale`
  - タイミング: `aivisSpeechPrePhonemeLength`, `aivisSpeechPostPhonemeLength`, `aivisSpeechPauseLength`, `aivisSpeechPauseLengthScale`
  - 出力: `aivisSpeechOutputSamplingRate`, `aivisSpeechOutputStereo`
  - 低レベル上書き: `aivisSpeechQueryParameters`

- **Aivis Cloud**
  - 識別子: `aivisCloudModelUuid`, `aivisCloudSpeakerUuid`, `aivisCloudStyleId`, `aivisCloudStyleName`, `aivisCloudUserDictionaryUuid`
  - 設定: `aivisCloudUseSSML`, `aivisCloudLanguage`, `aivisCloudSpeakingRate`, `aivisCloudEmotionalIntensity`, `aivisCloudTempoDynamics`, `aivisCloudPitch`, `aivisCloudVolume`
  - 無音: `aivisCloudLeadingSilence`, `aivisCloudTrailingSilence`, `aivisCloudLineBreakSilence`
  - 出力: `aivisCloudOutputFormat`, `aivisCloudOutputBitrate`, `aivisCloudOutputSamplingRate`, `aivisCloudOutputChannels`
  - ログ: `aivisCloudEnableBillingLogs`

- **VoicePeak**
  - エンドポイント: `voicepeakApiUrl`
  - 感情: `voicepeakEmotion`（単一タグまたは重み付き map）
  - スカラー: `voicepeakSpeed`, `voicepeakPitch`

- **MiniMax**
  - 識別子: `groupId`, `endpoint`, `minimaxModel`, `minimaxLanguageBoost`
  - 音声: `minimaxVoiceSettings` または `minimaxSpeed`, `minimaxVolume`, `minimaxPitch`
  - オーディオ: `minimaxAudioSettings` または `minimaxSampleRate`, `minimaxBitrate`, `minimaxAudioFormat`, `minimaxAudioChannel`

- **mame-tts**
  - `speaker`, `mameTtsLoader`, `mameTtsSpeed`, `mameTtsPitch`, `mameTtsIntonation`
- **tsubu-tts**
  - `speaker`, `tsubuTtsSpeed`, `tsubuTtsPitch`, `tsubuTtsReaderBaseUrl`
- **kome-tts**
  - `speaker`, `komeTtsLoader`, `komeTtsSpeed`
- **awa-tts**
  - `speaker`, `awaTtsBaseUrl`
- **chibi-tts**
  - ランタイム: `chibiTtsLoader`（必須）
  - 識別子・モデル: `speaker`, `chibiTtsModel`, `chibiTtsBaseUrl`
  - 音声調整: `chibiTtsSpeed`

### エラーハンドリング

```typescript
try {
  await voiceService.speak({ text: 'こんにちは！' });
} catch (error) {
  if (error.message.includes('API key')) {
    console.error('無効なAPIキー');
  } else if (error.message.includes('network')) {
    console.error('ネットワークエラー - 接続を確認してください');
  } else {
    console.error('TTSエラー:', error);
  }
}
```

## エンジン固有の機能

### VOICEVOXの機能
- 独自の個性を持つ複数のキャラクターボイス
- 調整可能な音声パラメータ（速度、ピッチ、イントネーション）
- プライバシーのためのローカルサーバーサポート

### OpenAI TTSの機能
- 高品質な多言語サポート
- 複数の音声パーソナリティ
- 会話型AIに最適化

### xAI TTSの機能
- Bearer トークン認証のクラウド TTS エンドポイント
- 指定した `speaker` をそのまま `voice_id` として送信
- codec、sample rate、MP3 bitrate の調整に対応

### Unreal Speech の機能
- Bearer トークン認証のクラウド TTS エンドポイント
- 指定した `speaker` をそのまま `VoiceId` として送信
- bitrate、codec、speed、pitch、temperature の調整に対応
- 音声バイト列を直接返す v8 `/stream` API を使用

### ElevenLabs の機能
- `xi-api-key` 認証のクラウド TTS エンドポイント
- 指定した `speaker` をそのまま `voice_id` として送信
- model、output format、language code、voice settings の調整に対応
- 任意の text context、seed、text normalization、logging flag に対応

### Fish Audio の機能

- Bearer 認証の one-shot TTS と音声バイト列の直接レスポンス
- S2/S1 model、format、sample rate、MP3 bitrate、latency、speed を設定可能
- 正規化 helper を通じたページング対応の model/voice 一覧取得

### Cartesia の機能

- Bearer 認証の同期 `/tts/bytes` request
- Sonic 3.6 の alias/固定 snapshot を明示選択可能、既定値は Sonic 3.5
- 日本語を含む公式 language code に対応
- ページング対応 voice 一覧取得と WAV/MP3 出力設定

### Deepgram Flux の機能

- Token 認証の one-shot `/v2/speak` とバイナリ MP3 出力
- 公開 v2 model カタログから英語と日本語の Flux voice を取得
- 任意の話速と endpoint 設定。emotion/style の自動変換は非対応

### Inworld の機能
- Basic 認証のクラウド TTS エンドポイント
- 指定した `speaker` をそのまま `voiceId` として送信
- model、audio encoding、sample rate、bit rate、speaking rate、language、delivery mode、temperature の調整に対応
- 非ストリーミング REST API を使用し、返却された `audioContent` をデコード

### Gradium の機能
- `x-api-key` 認証のクラウド TTS エンドポイント
- 指定した `speaker` をそのまま `voice_id` として送信
- output format と、temperature / speed / rewrite rules 用の `json_config` 調整に対応
- flagship voice プリセットの読みやすい音声名を Speaker セレクターに表示
- provider が直接 CORS アクセスをブロックする場合、browser app での動的な voice list 取得には backend proxy が必要

### Aniwaffle の機能
- Bearer API キー認証のクラウド TTS エンドポイント
- `happy`、`sad`、`angry`、`surprised` を Waffle の感情タグに変換
- `aniwaffleModel` で Waffle Mono と Waffle Stereo を切り替え
- ボイス一覧は内蔵ボイスとワークスペースのボイスを含み、ブラウザから取得可能

### MiniMaxの機能
- 自動検出付き24言語サポート
- HD品質のオーディオ出力
- デュアルリージョンエンドポイント（global/china）
- 高度な感情合成
- 動的な voice list 取得ではなく、公式 system voice ID を指定

### Gemini TTS の機能
- Gemini API ベースの高品質音声合成
- 30以上のボイスオプション（星・月をテーマにした名前）
- プロンプトベースのスタイル・トーン制御
- `x-goog-api-key` によるシンプルな API キー認証
- Gemini API ベース URL の切り替えに対応
- 日本語を含む24以上の言語サポート

### chibi-tts の機能
- サーバーも API キーも使わず、ブラウザの中で日本語音声を生成
- 声は `yamato` と `mio` の2種類（`CHIBI_TTS_VOICES` として export）
- 話速の変更、モデルの自前配信、独自モデルの指定に対応

### Web Speech API の機能
- API キー不要のブラウザ標準 `speechSynthesis` 再生
- ブラウザ専用。Node.js / server runtime では音声バイト列を出力しません
- `SpeechSynthesisVoice.name` または `voiceURI` による話者選択
- ブラウザ voice が対応する範囲で rate、pitch、volume、language を指定可能

## AITuber OnAir Coreとの統合

このパッケージは独立して使用できますが、[@aituber-onair/core](https://www.npmjs.com/package/@aituber-onair/core)とシームレスに統合されます：

```typescript
import { AITuberOnAirCore } from '@aituber-onair/core';

const core = new AITuberOnAirCore({
  apiKey: 'your-openai-key',
  voiceOptions: {
    engineType: 'voicevox',
    speaker: '1',
    voicevoxApiUrl: 'http://localhost:50021'
  }
});

// 音声合成は自動的に処理されます
await core.processChat('こんにちは！');
```

## APIリファレンス

### VoiceServiceOptions

```typescript
type VoiceServiceOptions =
  | VoiceVoxVoiceServiceOptions
  | VoicePeakVoiceServiceOptions
  | OpenAiVoiceServiceOptions
  | XaiVoiceServiceOptions
  | UnrealSpeechVoiceServiceOptions
  | ElevenLabsVoiceServiceOptions
  | FishAudioVoiceServiceOptions
  | DeepgramVoiceServiceOptions
  | CartesiaVoiceServiceOptions
  | InworldVoiceServiceOptions
  | GradiumVoiceServiceOptions
  | GeminiTtsVoiceServiceOptions
  | OpenAiCompatibleVoiceServiceOptions
  | AivisSpeechVoiceServiceOptions
  | AivisCloudVoiceServiceOptions
  | MinimaxVoiceServiceOptions
  | PiperPlusVoiceServiceOptions
  | ChibiTtsVoiceServiceOptions
  | WebSpeechVoiceServiceOptions
  | NoneVoiceServiceOptions;
```

`VoiceServiceOptions` は `engineType` を判別キーにした union 型です。  
同一エンジン内の更新は `updateOptions(...)`、エンジン切替は
`switchEngine(...)` を使用してください。
後方互換のため、`updateOptions(...)` へエンジン切替用フィールドを
渡す使い方も引き続き受け付けます。

### エンジン capabilities

```typescript
import {
  getAllVoiceEngineCapabilities,
  getVoiceEngineCapabilities,
} from '@aituber-onair/voice';

const gradium = getVoiceEngineCapabilities('gradium');
console.log(gradium.supportsVoiceList); // true

const allEngines = getAllVoiceEngineCapabilities();
```

capabilities は静的な metadata だけを返します。API キー、endpoint、ユーザー
設定、その他の機密値は含みません。

### ボイス一覧

```typescript
import { getVoiceEngineVoiceList } from '@aituber-onair/voice';

const voices = await getVoiceEngineVoiceList('elevenLabs', {
  apiKey: process.env.ELEVENLABS_API_KEY,
});

// [{ id: '...', label: 'Rachel (premade)' }, ...]
```

`getVoiceEngineVoiceList()` は、一覧 API を持つ engine について
正規化済みの `{ id, label }` を返します。対象は VOICEVOX、AivisSpeech、
Aivis Cloud、xAI、ElevenLabs、Fish Audio、Cartesia、Deepgram Flux、Inworld、Gradium、
Aniwaffle、Web Speech API です。
VOICEVOX 互換サーバーには local `apiUrl`、API key が必要な cloud engine には
`apiKey`、Fish Audio、Cartesia、Inworld の絞り込みには `language` を渡します。

browser app では、cloud provider の voice list endpoint が CORS を許可している
必要があります。provider がブラウザからの直接リクエストをブロックする場合は、
backend 側で `getVoiceEngineVoiceList()` を呼ぶか、小さな relay/proxy を
用意してください。

Aivis Cloud の voice-list 対応は、model search endpoint に対する
package-level の対応です。ブラウザから Aivis Cloud の model/list 系 endpoint を
直接呼び出すと CORS でブロックされる場合があります。production UI で動的な
Aivis Cloud model 選択を行う場合は、Node.js/backend 側で helper を呼ぶか
backend proxy を用意してください。

MiniMax もこの helper の対象外です。リンクされている動的な Get Voice API は
現在利用できないため、公式 system voice ID を直接指定してください。

### VoiceServiceメソッド

```typescript
interface VoiceService {
  speak(screenplay: ChatScreenplay, options?: AudioPlayOptions): Promise<void>;
  speakText(text: string, options?: AudioPlayOptions): Promise<void>;
  isPlaying(): boolean;
  stop(): void;
  updateOptions(
    options: VoiceServiceOptionsUpdate | Partial<VoiceServiceOptions>
  ): void;
  switchEngine?(options: VoiceServiceOptions): void;
}
```

### 台本形式

```typescript
interface Screenplay {
  emotion?: string;
  text: string;
  speechText?: string;
}
```

## 使用例

### React統合

完全な実装については[Reactの例](./examples/react-basic)を参照してください：

```typescript
import { useState } from 'react';
import { VoiceService } from '@aituber-onair/voice';

function VoiceDemo() {
  const [voiceService] = useState(
    () => new VoiceService({
      engineType: 'openai',
      speaker: 'alloy',
      apiKey: 'your-api-key'
    })
  );

  const handleSpeak = async (text: string) => {
    await voiceService.speak({ text });
  };

  return (
    <button onClick={() => handleSpeak('[happy] こんにちは！')}>
      感情を込めて話す
    </button>
  );
}
```

### Node.jsでの使用

音声パッケージは、環境の自動検出によりNode.js環境を完全にサポートするようになりました：

```typescript
import { VoiceEngineAdapter } from '@aituber-onair/voice';

const voiceService = new VoiceEngineAdapter({
  engineType: 'openai',
  speaker: 'nova',
  apiKey: process.env.OPENAI_API_KEY
});

// 利用可能なNode.jsオーディオライブラリを使用して音声が再生されます
await voiceService.speak({ text: 'Node.jsからこんにちは！' });
```

#### Node.jsでのオーディオ再生

Node.jsでオーディオを再生するには、以下のオプション依存関係のいずれかをインストールします：

```bash
# オプション1：speaker（ネイティブバインディング、高品質）
npm install speaker

# オプション2：play-sound（システムオーディオプレーヤーを使用、インストールが簡単）
npm install play-sound
```

どちらもインストールされていない場合でも、パッケージは正常に動作しますが、音声は再生されません。`onPlay`コールバックを使用してオーディオデータを処理できます：

```typescript
const voiceService = new VoiceEngineAdapter({
  engineType: 'voicevox',
  speaker: '1',
  voicevoxApiUrl: 'http://localhost:50021',
  onPlay: async (audioBuffer) => {
    // ファイルに保存またはオーディオデータを処理
    writeFileSync('output.wav', Buffer.from(audioBuffer));
  }
});
```

パッケージは環境を自動的に検出し、適切なオーディオプレーヤーを使用します：
- **ブラウザ**：HTMLAudioElementを使用
- **Node.js**：利用可能な場合はspeakerまたはplay-soundを使用、それ以外はサイレント

## テスト

テストスイートを実行：

```bash
# すべてのテストを実行
npm test

# ウォッチモードでテストを実行
npm run test:watch

# カバレッジレポートを生成
npm run test:coverage
```

## 貢献方法

コントリビューションは歓迎します！お気軽にプルリクエストを送信してください。

1. リポジトリをフォーク
2. フィーチャーブランチを作成（`git checkout -b feature/amazing-feature`）
3. 変更をコミット（`git commit -m 'Add some amazing feature'`）
4. ブランチにプッシュ（`git push origin feature/amazing-feature`）
5. プルリクエストを作成

## ライセンス

このプロジェクトはMITライセンスの下でライセンスされています - 詳細はLICENSEファイルを参照してください。
