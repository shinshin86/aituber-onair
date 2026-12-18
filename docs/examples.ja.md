# サンプル一覧

[English version](./examples.md)

<p align="center">
  <img src="./images/examples-cover-miko.png" alt="AITuber OnAir サンプル一覧" width="840" />
</p>

AITuber OnAir には、フル機能のアプリサンプルと、より小さなパッケージ別
サンプルがあります。初めて使う場合は、まずフル機能の AI VTuber アプリを
1つ動かし、その後で必要に応じてパッケージ別サンプルを確認してください。

## おすすめの始め方

- 初めての AITuber OnAir プロジェクトなら
  [`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app)
  から始めてください。
- 3D アバターを使いたい場合は
  [`packages/core/examples/react-vrm-app`](../packages/core/examples/react-vrm-app)
  を使います。
- 小さなアニメーション Pet をチャット状態に反応させたい場合は
  [`packages/core/examples/react-pet-app`](../packages/core/examples/react-pet-app)
  を使います。
- すでに Live2D モデルアセットを持っている場合は
  [`packages/core/examples/react-live2d-app`](../packages/core/examples/react-live2d-app)
  を使います。
- トラッキングや 3D アセットなしで、よく動く 2D アバターを使いたい場合は
  [`packages/core/examples/react-purupuru-app`](../packages/core/examples/react-purupuru-app)
  を使います。
- 実験的な Inochi2D アバター（ビルド済みランタイム）を試したい場合は
  [`packages/core/examples/react-inochi2d-app`](../packages/core/examples/react-inochi2d-app)
  を使います。
- 1つの PSD ファイルから PSDTool 風または Anime2.5DRig 互換の 2D 立ち絵
  アバターを使いたい場合は
  [`packages/core/examples/react-psd-app`](../packages/core/examples/react-psd-app)
  を使います。
- 1枚の画像をTTS音声に合わせて動かしたい場合は
  [`packages/core/examples/react-single-image-avatar-app`](../packages/core/examples/react-single-image-avatar-app)
  を使います。
- 感情別に画像・GIF・動画を切り替えたい場合は
  [`packages/core/examples/react-media-avatar-app`](../packages/core/examples/react-media-avatar-app)
  を使います。
- 1枚絵をメッシュ変形で Live2D 風に動かしたい場合は
  [`packages/core/examples/react-mesh-avatar-app`](../packages/core/examples/react-mesh-avatar-app)
  を使います。
- 既存アプリにチャット、音声、メモリ、配信連携を組み込みたい場合は、
  パッケージ別サンプルを参照してください。

## フル機能の AI VTuber アプリ

### PNGTuber App

<p align="center">
  <img src="../packages/core/examples/react-pngtuber-app/images/react-pngtuber-app.png" alt="PNGTuber サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app)

最初のローカルセットアップに向いています。2D PNG のアバター状態を使い、
実際の音声出力ボリュームからリップシンクを駆動します。

```bash
cd packages/core/examples/react-pngtuber-app
npm install
npm run dev
```

### ぷるぷるPNGTuber App

<p align="center">
  <img src="../packages/core/examples/react-purupuru-app/images/react-purupuru-app.png" alt="ぷるぷるPNGTuber サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-purupuru-app`](../packages/core/examples/react-purupuru-app)

トラッキングや 3D アセットを用意せずに、よく動く 2D アバターを使いたい場合に
最適です。`.purupuru` 形式のアバターパッケージ（1ファイル）を読み込み、
アイドルモーション・まばたき・音声リップシンク・髪のバネ物理・振り向き・
感情リアクションを駆動します。AITuber OnAir 公式キャラクター「ミコ」を
デフォルトアバターとして同梱しています。`.purupuru` アバター形式は
rotejin さんが開発された [ぷるぷるPNGTuber](https://github.com/rotejin/PuruPuruPNGTuber)
によるもので、このサンプルはその AITuber 向け移植です。

```bash
cd packages/core/examples/react-purupuru-app
npm install
npm run dev
```

### Inochi2D App（実験的）

<p align="center">
  <img src="../packages/core/examples/react-inochi2d-app/images/react-inochi2d-app.png" alt="Inochi2D サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-inochi2d-app`](../packages/core/examples/react-inochi2d-app)

Inochi2D アバターを試したい場合に向いています。ビルド済みの Inochi2D
ランタイムを使って Inochi2D モデルを WebGL ステージに描画し、音声出力
ボリュームから口元を動かします。初回表示用に Aka Inochi2D モデルを同梱しています。
ローカルの `.inx` / `.inp` ファイルを読み込むか、`public/inochi2d/manifest.json`
に別モデルを登録することもできます。

```bash
cd packages/core/examples/react-inochi2d-app
npm install
npm run dev
```

### Pet App

<p align="center">
  <img src="../packages/core/examples/react-pet-app/images/react-pet-app.jpg" alt="Pet サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-pet-app`](../packages/core/examples/react-pet-app)

軽量なアニメーション companion を使いたい場合に向いています。Codex Pet 互換
スプライトシートを描画し、チャット状態、応答の雰囲気、実際の音声出力
ボリュームに応じて Pet がステージ内を動きます。

```bash
cd packages/core/examples/react-pet-app
npm install
npm run dev
```

### VRM App

<p align="center">
  <img src="../packages/core/examples/react-vrm-app/images/react-vrm-app.png" alt="VRM サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-vrm-app`](../packages/core/examples/react-vrm-app)

3D アバタープロジェクトに向いています。VRM モデルを描画し、任意の
アイドル VRMA アニメーションとカメラ操作に対応しています。

```bash
cd packages/core/examples/react-vrm-app
npm install
npm run dev
```

### Live2D App

<p align="center">
  <img src="../packages/core/examples/react-live2d-app/images/react-live2d-app-hiyori.png" alt="桃瀬ひよりを使用した Live2D サンプルアプリ" width="720" />
</p>

<p align="center">
  <small>
    Live2D サンプルモデル: 桃瀬ひより。イラスト: かにビーム、
    モデリング: Live2D Inc. このコンテンツは Live2D Inc. が著作権を
    有するサンプルデータを使用しています。詳細:
    <a href="https://www.live2d.com/learn/sample/">Live2D サンプルデータ集</a>。
  </small>
</p>

パス:
[`packages/core/examples/react-live2d-app`](../packages/core/examples/react-live2d-app)

すでに Live2D アセットを持っている場合に向いています。ローカルの Live2D
モデルフォルダを読み込み、音声出力ボリュームから口元を動かします。
Live2D モデルアセットは同梱していません。

```bash
cd packages/core/examples/react-live2d-app
npm install
npm run dev
```

### PSD 立ち絵 App

<p align="center">
  <img src="../packages/core/examples/react-psd-app/images/react-psd-app.webp" alt="PSD 立ち絵サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-psd-app`](../packages/core/examples/react-psd-app)

1つの PSD ファイルから PSDTool 風または Anime2.5DRig 互換の 2D 立ち絵
アバターを読み込みたい場合に向いています。PSD レイヤーを canvas に合成し、
口・目レイヤーをリップシンクやまばたきで動かします。追加設定なしで動く
ミコの motion sample も同梱しています。

```bash
cd packages/core/examples/react-psd-app
npm install
npm run dev
```

### Single Image Avatar App

<p align="center">
  <img src="../packages/core/examples/react-single-image-avatar-app/images/react-single-image-avatar-app.png" alt="Single Image Avatar サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-single-image-avatar-app`](../packages/core/examples/react-single-image-avatar-app)

PNGまたはJPGを1枚だけ使い、TTSの実音声に合わせて画像全体を動かします。
跳ねて着地する「Bounce」と、小さく左右へ揺れる「Puppet Wobble」を設定画面で
切り替えられます。イラスト版とフェルト製パペット風のMiko画像を同梱しています。
APIキーやTTS設定がなくても「動きをプレビュー」から確認できます。

```bash
cd packages/core/examples/react-single-image-avatar-app
npm install
npm run dev
```

### Media Avatar App

<p align="center">
  <img src="../packages/core/examples/react-media-avatar-app/images/react-media-avatar-app.png" alt="Media Avatar サンプルアプリ" width="720" />
</p>

返答の6種類の感情に合わせて、画像・GIF・ミュートのループ動画を切り替えます。
4種類のGIFを同梱し、アップロードはIndexedDBに保存します。
詳しくは
[`packages/core/examples/react-media-avatar-app`](../packages/core/examples/react-media-avatar-app)を参照してください。

```bash
cd packages/core/examples/react-media-avatar-app
npm install
npm run dev
```

### Mesh Avatar App

<p align="center">
  <img src="../packages/core/examples/react-mesh-avatar-app/images/react-mesh-avatar-app.png" alt="Mesh Avatar サンプルアプリ" width="720" />
</p>

パス:
[`packages/core/examples/react-mesh-avatar-app`](../packages/core/examples/react-mesh-avatar-app)

1枚のイラストを WebGL2 のメッシュ変形で Live2D 風に動かします。顔の向き、
呼吸、まばたき、視線、髪の揺れ、アイドル／リアクションモーション、TTS 音声に
合わせた口パク、感情タグに合わせた表情切り替えに対応しています。
チャイナドレス姿のミコを同梱しており、
[Mesh Avatar Studio](https://github.com/shinshin86/mesh-avatar-studio) で
書き出した `.mavatar` も読み込めます。API キーなしで話し方をプレビューできます。

```bash
cd packages/core/examples/react-mesh-avatar-app
npm install
npm run dev
```

## Core サンプル

- [`packages/core/examples/react-basic`](../packages/core/examples/react-basic):
  複数 LLM プロバイダー、TTS エンジン、ツール呼び出し、MCP、画像チャット
  に対応した React チャット統合。
- [`packages/core/examples/coding-agent`](../packages/core/examples/coding-agent):
  コーディングエージェント風ワークフローで AITuber OnAir Core を使う例。
- [`packages/core/examples/node-newsdesk`](../packages/core/examples/node-newsdesk):
  元のテキストから Core のチャット・音声を通して、チャプター付き縦型
  ニュース動画を作る Node.js パイプライン。1つのフォルダーで`--avatar`を使い、
  PNGTuber・Purupuru・Mesh・VRM・Live2D・Inochi2D・PSDの7種類を
  切り替えられます。PSDは静止・モーションの両モードに対応します。
- [`packages/core/examples/node-biim-explainer`](../packages/core/examples/node-biim-explainer):
  JSON台本から、1〜2人のキャラクター、映像・画像、情報欄、ページ切替字幕を
  配置したbiim形式のMP4を生成します。Schema検証、時刻表、PNGプレビュー、
  サーバー不要のsineサンプルを用意しています。
- [`packages/core/examples/node-yukkuri-explainer`](../packages/core/examples/node-yukkuri-explainer):
  JSON の掛け合い台本から、2キャラクターによる「ゆっくり解説」風の動画
  （1920x1080）を作る Node.js パイプライン。話者ごとに Core 経由の声、
  字幕の色、まばたき、口パクを持ちます。サンプルはサイン波の音、または
  aqtpserver 経由の AquesTalkPlayer で動かせます。

## Chat サンプル

- [`packages/chat/examples/node-basic`](../packages/chat/examples/node-basic):
  Node.js での基本チャット、プロバイダー別呼び出し、Vision、ツール呼び出し、
  ストリーミングの例。ブラウザから直接呼べないプロバイダーもここから試す
  （現状該当するのは、API がブラウザからの CORS リクエストを許可していない
  Sakana AI Fugu のみ。`sakana-example.js` を利用）。
- [`packages/chat/examples/react-basic`](../packages/chat/examples/react-basic):
  React ブラウザアプリでのチャット利用。ブラウザから直接呼べない
  プロバイダーは無効化して表示している（現状該当するのは Sakana AI のみ）。
  該当プロバイダーは node-basic か自前の backend proxy から試せる。
- [`packages/chat/examples/local-llm-cli`](../packages/chat/examples/local-llm-cli):
  ローカルまたはセルフホストの OpenAI 互換 LLM 向け対話 CLI。
  サーバーとブラウザの設定は[ローカル LLM ガイド](local-llm.ja.md)を参照。
- [`packages/chat/examples/agent-providers`](../packages/chat/examples/agent-providers):
  Codex、Claude、Copilot など Agent SDK ベースの provider 利用例。
  実験的な Codex キャラクターチャット CLI を含む。
- [`packages/chat/examples/character-agent`](../packages/chat/examples/character-agent):
  ツール、JSON ストレージ、テストを備えた秘書風キャラクターエージェント。
- [`packages/chat/examples/compat-probe`](../packages/chat/examples/compat-probe):
  OpenAI 互換チャットエンドポイントの互換性確認。
- [`packages/chat/examples/mock-openai-server`](../packages/chat/examples/mock-openai-server):
  ローカルテスト用の OpenAI 互換モックサーバー。
- [`packages/chat/examples/discord-bot`](../packages/chat/examples/discord-bot):
  Discord Bot サンプル。
- [`packages/chat/examples/slack-bot`](../packages/chat/examples/slack-bot):
  Slack Bot サンプル。
- [`packages/chat/examples/gas-basic`](../packages/chat/examples/gas-basic):
  Google Apps Script のチャットサンプル。OpenAI を使った
  Google Forms → Gmail 下書きレシピを含む。

## Voice サンプル

- [`packages/voice/examples/node-basic`](../packages/voice/examples/node-basic):
  OpenAI 互換音声、VOICEVOX、Aivis Speech、Aivis Cloud、VoicePeak、
  音声再生確認に対応した Node.js TTS 例。
- [`packages/voice/examples/react-basic`](../packages/voice/examples/react-basic):
  エンジン切り替えと provider 別設定に対応した React ブラウザ TTS アプリ。
- [`packages/voice/examples/bun-basic`](../packages/voice/examples/bun-basic):
  Bun ランタイムでの TTS 利用例。
- [`packages/voice/examples/deno-basic`](../packages/voice/examples/deno-basic):
  Deno ランタイムでの TTS 利用例。

## Bushitsu Client サンプル

- [`packages/bushitsu-client/examples/react-basic`](../packages/bushitsu-client/examples/react-basic):
  React での WebSocket チャットクライアント利用。
- [`packages/bushitsu-client/examples/node-basic`](../packages/bushitsu-client/examples/node-basic):
  Node.js での WebSocket チャットクライアント利用。
- [`packages/bushitsu-client/examples/gas-send-only`](../packages/bushitsu-client/examples/gas-send-only):
  Google Apps Script の送信専用サンプル。

## Manneri サンプル

- [`packages/manneri/examples/avatar-chat`](../packages/manneri/examples/avatar-chat):
  同じ質問に対するミコの返事を比べます。OFFではラーメンの話が続き、ONではミコが自分で話題を変えます。
- [`packages/manneri/examples/draft-review-basic`](../packages/manneri/examples/draft-review-basic):
  送信前に下書きの繰り返しを確認できます。

## Kizuna サンプル

- [`packages/kizuna/examples/kizuna-sample`](../packages/kizuna/examples/kizuna-sample):
  視聴者ごとのポイント、温かさ、継続、関係ステージ、時間経過、LLM
  コンテキスト出力を確認できるブラウザラボ。接触後は関係性バーと変更通知で
  数値の変化を確認できる。
- [`packages/kizuna/examples/chat-bond-sample`](../packages/kizuna/examples/chat-bond-sample):
  LLM・TTSを使わず、定型応答で1対1の会話を試せるブラウザサンプル。
  会話ごとにポイント、温かさ、関係ステージ、親密度バー、履歴グラフが更新される。
- [`packages/core/examples/react-pngtuber-app`](../packages/core/examples/react-pngtuber-app):
  フォーム入力、YouTube、Twitchの会話で任意に有効化できる Kizuna 統合。
  メッセージと応答感情を記録し、現在の関係性をシステムプロンプトへ追加して、
  画面右上に関係性の変更通知を表示する。
- [`packages/noise/examples/noise-session-sample`](../packages/noise/examples/noise-session-sample):
  Kizuna の正規化された関係値で Noise の関係性ゲートを制御し、診断用の
  手動上書きも備えたサンプル。

## Comment Intelligence サンプル

- [`packages/comment-intelligence/examples/avatar-chat-sample`](../packages/comment-intelligence/examples/avatar-chat-sample):
  コメントごとの判定理由と、アバターの表情やセリフを確認できるブラウザサンプル。
- [`packages/comment-intelligence/examples/live-comment-filter-sample`](../packages/comment-intelligence/examples/live-comment-filter-sample):
  LLM に送る前にライブコメントをフィルタリングするブラウザサンプル。

## スターターテンプレート

<p align="center">
  <img src="../packages/create-aituber-onair/images/create-aituber-onair.png" alt="create-aituber-onair" width="520" />
</p>

このモノレポの外にクリーンなプロジェクトを作りたい場合は
`create-aituber-onair` を使います。

```bash
npm create aituber-onair@latest my-aituber
```

CLI には 10 種類のテンプレートが含まれています。PNGTuber、VRM、Live2D、Pet、
PuruPuru、PSD、Inochi2D、Media Avatar、Mesh Avatar、Single Image Avatar から選べます。
最初の実行手順は [クイックスタート](./quickstart.ja.md) を参照してください。
