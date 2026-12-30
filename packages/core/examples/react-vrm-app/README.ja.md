# VRM Chat

### Voice 0.37.0

音声設定で chibi-tts に加え、mame-tts、kome-tts、awa-tts、tsubu-tts を選べます。
いずれもブラウザ内で音声を合成し、音声用の API キーは不要です。

新しい4つのエンジンは、最初の発話時に、バージョンを固定した第三者のコードを jsDelivr から読み込んで実行します。
mame-tts と kome-tts は JavaScript、awa-tts と tsubu-tts は WebAssembly です。
本番では、内容を確認したファイルを自分のサイトから配信することをおすすめします。
[各エンジンの特徴と配信手順](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README_ja.md#ブラウザ内で音声を合成するエンジンの選び方)をご覧ください。

### Chat 0.83.0・Voice 0.36.0

Core 0.26.46 は Chat 0.83.0 と Voice 0.36.0 を使います。

OpenRouter のチャットでは、有料の `tencent/hy4.1-flash` を使えます。テキスト・画像入力、ストリーミング、ツール呼び出しに対応します。推論の既定値は `none` で、`high` も選べます。

OpenRouter の音声設定で選べるモデルが5つ増えました。いずれも OpenRouter の API キーで使え、MP3 形式の音声を返します。

| モデル | モデル ID | 音声 |
| --- | --- | --- |
| Voxtral Mini TTS 3.1（公開プレビュー） | `mistralai/voxtral-mini-tts-3-1` | 音声一覧から選択。日本語音声は Haruto（`voice_3133`） |
| Inworld TTS-2 | `inworld/inworld-tts-2` | 音声一覧から選択 |
| Inworld TTS-2 Flash | `inworld/inworld-tts-2-flash` | 音声一覧から選択 |
| Chatterbox Turbo（英語専用） | `resembleai/chatterbox-turbo` | `default` のみ |
| Chatterbox Multilingual | `resembleai/chatterbox-multilingual` | `default` のみ |

OpenRouter の説明では、Chatterbox Multilingual は日本語を含む23言語に対応しています。日本語の音声品質は未確認です。

### Voice 0.35.0 の chibi-tts 対応

Core 0.26.43 は Chat 0.80.0 と Voice 0.35.0 を使います。音声設定で **chibi-tts (Browser WASM)** を選ぶと、API キーも音声合成サーバーも使わずに、ブラウザ内で日本語の音声を生成できます。声は `yamato` と `mio` から選び、話速は 0.5〜2.0 の範囲で変更できます。初回の発話時に約10MBのモデルを Hugging Face からダウンロードし、次回以降はブラウザに保存したものを使います。

読み上げは日本語専用で、感情表現には対応していません。ページは https または localhost で配信してください。`chibi-runtime` はこのサンプルと一緒にインストールされ、chibi-tts を使うときだけ読み込まれます。開発サーバーが `.wasm` ファイルを見つけられるように、`vite.config.ts` で事前バンドルの対象から外しています。詳しくは[chibi-tts の設定手順](https://github.com/shinshin86/aituber-onair/blob/main/packages/voice/README_ja.md#chibi-tts)をご覧ください。

### Chat 0.78.0

Core 0.26.40 は Chat 0.78.0 と Voice 0.34.0 を使います。OpenRouter では `deepseek/deepseek-v4.1-flash-1214` と有料の `inclusionai/ling-3.2-flash` を使えます。どちらもテキスト・画像入力、ストリーミング、ツール呼び出しに対応します。Flash 1214 の推論の既定値は `none` で、Ling に推論レベルの設定はありません。DeepSeek の API を直接使う場合の `deepseek-flash` は、DeepSeek V4.1 Flash 1214 を指すようになりました。

直接 Gemini API の `gemini-4-argon` と OpenRouter の `inclusionai/ling-3.0-flash-vl` は、新規の選択肢から外しました。2026年12月15日以降、[Google は Argon への直接リクエストを Carbon で処理し、Carbon の料金を適用します](https://aistudio.google.com/docs/deprecations)。OpenRouter の `google/gemini-4-argon` は引き続き使えます。

### Chat 0.77.0・Voice 0.34.0

Core 0.26.39 は Chat 0.77.0 と Voice 0.34.0 を使います。OpenAI では `gpt-6.3-astra` を使えます。テキスト・画像入力、ストリーミング、ツール呼び出しに対応し、既定では Responses API と推論 `low` を使います。OpenRouter では、画像入力に対応する利用上限付きの無料モデル `meta/muse-ember-1.1:free` を使えます。

OpenRouter の音声設定で AssemblyAI TTS 1.1（`assemblyai/assemblyai-tts-1-1`）を選び、モデル別の一覧から音声を選びます。どの音声でもこのモデルが対応する25言語を話せます。出力形式は MP3 です。Fish Audio の Model 欄には S3 Pro（`s3-pro`）を追加しました。既定値は `s2-pro` のままです。

### Chat 0.74.0・Voice 0.32.0

Core 0.26.35 は Chat 0.74.0 と Voice 0.32.0 を使います。OpenRouter では、ストリーミングとツール呼び出しに対応するモデルが3つ増えました。
Solar Mini 4.5（`upstage/solar-mini-4-5`）はテキスト入力に、Step 5（`stepfun/step-5`）と MiMo V2.6 Flash MOPD（`xiaomi/mimo-v2.6-flash-mopd`）は画像入力にも対応します。
PLaMo の既定モデルは `plamo-3.1-prime` です。保存済みの OpenRouter モデルの移行先は[移行表](https://github.com/shinshin86/aituber-onair/blob/main/packages/chat/README.ja.md#openrouter-の廃止モデル)で確認できます。

OpenRouter の音声設定で Voxtral TTS 3（`mistralai/voxtral-mini-tts-3-0`）を選ぶと、モデル別の音声一覧から日本語音声の Haruto（`voice_3133`）を選べます。出力形式は MP3 です。

### Gemini 4 Neon までのモデル更新

Gemini 4 Neonは画像入力・ストリーミング・ツールに対応する有料の明示選択肢で、2つの経路で使えます。
Gemini公式（`gemini-4-neon`、`MODEL_GEMINI_4_NEON`）は`low`（パッケージの初期値）・`medium`・`high`、
OpenRouter（`google/gemini-4-neon`、`MODEL_GOOGLE_GEMINI_4_NEON`）はこれに加えて`xhigh`を選べます。
Gemini 4の公式経路では、GenerateContent RESTでの`xhigh`の列挙値が公開されていないモデルは`xhigh`を出しません。現在はHydrogenとNeonが該当します。
Neonは署名付きのモデル履歴を返します。Coreは1回のツール呼び出しループの中ではこれをそのまま送り返しますが、
チャットログには表示テキストだけを残すため、次のターン以降や保存したログには署名が含まれません。
ターンをまたいで署名付き履歴を保つには、Chatを直接呼び出し、返された`assistant_message`を履歴に追加してください。
OpenRouterには、画像入力・ツール・ストリーミングに対応する5つの明示選択肢も追加しました。
`tencent/hy4-flash`（推論の制御なし）、`qwen/qwen4-max`（初期値`none`）、
`openai/gpt-6.2-sol`と`openai/gpt-6.2-astra`（初期値`low`）、`thinkingmachines/inkling-2-mini`（初期値`none`）です。
プロバイダーの初期モデルは変わりません。
OpenRouter TTSにQwen3 TTS 1.7B（`qwen/qwen3-tts-1.7b`）を明示選択肢として追加しました。
公開されているプリセット音声だけを使う一括生成のMP3で、日本語には`ono_anna`を選べます。
速度・指示文・参照音声は設定できません。
OpenRouter TTSのモデル欄から選べます。音声一覧の取得後、保存済みの音声が一覧にない場合は`ono_anna`を自動で選びます。

OpenAI公式のGPT-6.2 Sol（`gpt-6.2-sol`）とGPT-6.2 Astra（`gpt-6.2-astra`）は画像入力に対応する明示選択肢です。
推論は`low`から始まり、選べるのは`low`と`medium`のみです。保存済みのそれ以外のレベルはこの範囲に丸めます。
Responses APIが既定で、ツールとMCPを使う場合は必須です。ツールなしならChat Completionsも使えますが、
ツール付きでカスタムエンドポイントを指定すると送信前にエラーになります。
Mistral経由のDeepSeek V4.1 Flash 1017（`deepseek-v4-1-flash-1017`）は、画像入力・ストリーミング・ツールに対応するパブリックプレビューの明示選択肢です。
推論の制御は公開ドキュメントがないため送信しません。Mistralのツール呼び出しは後続リクエストでも継続できるよう修正しました。
プロバイダーの初期モデルは変わりません。

Gemini 4モデル（現在はCarbon・Hydrogen・Neon、OpenRouter経由ではArgonも利用可）は画像入力に対応する明示選択肢で、思考は必須です。
`low`（パッケージの初期値）・`medium`・`high`を選べます。プロバイダーの初期モデルは変わりません。
Hydrogen（`gemini-4-hydrogen`、OpenRouterでは`google/gemini-4-hydrogen`）は、
直接Gemini APIのレート制限付き無料枠で利用できます。OpenRouter版は有料です。
Google側の初期値は`high`です。追加の`xhigh`はGenerateContent RESTの列挙値の表記が公開されていないため選択肢に含めていません。
Argon・Carbonは有料枠が必要で、Google側の初期値は`medium`です。
CarbonはArgonより思考トークンを多く使い、応答時間とトークン使用量が増えます。

思考も出力上限に含まれます。Gemini 4の暗黙の上限はOpenRouter版も含め最低32,768トークンです。
直接Gemini APIで明示した上限はモデル別に制限されます。
Argon・Carbonは非ストリーミング32,768／ストリーミング65,536、HydrogenとNeonは両方式とも65,536です。
それより小さな明示上限は保持します。短い返答はプロンプトでも指定してください。
long decodeと自動継続生成は実装していません。

追加のOpenRouterモデルはテキスト・画像入力、ツール、ストリーミングに対応します。既定モデルは変更していません。

| モデルID | 推論レベル（パッケージ初期値） |
| --- | --- |
| `meta/muse-ember` | max, xhigh, high, medium, low, minimal（`minimal`） |
| `thinkingmachines/inkling-2-small` | max, high, medium, low, minimal（`minimal`） |

これらのモデルに推論トークン予算は設定できません。音声・動画・ファイル入力は追加していません。
詳しくは[Chatのドキュメント](../../../chat/README.ja.md)を参照してください。

Claude Fable 5.2（`claude-fable-5-2`、OpenRouterでは`anthropic/claude-fable-5.2`）、
Gemini 4 Argon（OpenRouterの`google/gemini-4-argon`）、
Mistral版GLM-5.3 Flash（`zai-glm-5-3-flash`）を明示選択できます。いずれも画像入力に対応し、
effort初期値は会話の応答時間を抑えるため`low`です。Fableはlow/medium/high/xhigh/max、
Argonはlow/medium/high、Mistral版GLM Flashはlow/high/maxに対応します。
Fableではツールを自動選択し、返された署名付きthinkingとその前の履歴を変更せず保持してください。
Gemini 4の出力上限は、上記のモデル別の制限に従います。

OpenRouterには有料・画像対応の`~openai/gpt-luna-latest`、`~openai/gpt-terra-latest`、
`~deepseek/deepseek-flash-latest`、`~z-ai/glm-flash-latest`、`xiaomi/mimo-v2.6-pro`、
`tencent/hy4`、`cohere/command-a-plus`、`bytedance-seed/seed-2-1-turbo`、
`nvidia/nemotron-3.5-super-vl`、`sakana/sakana-namazu`も追加されました。
Nemotronの無料版は別の選択肢として残ります。Namazuには出力トークン上限を送らないため、
responseLengthは厳密な上限になりません。未対応の推論レベルは選択肢に出しません。

新規設定には現在の対応モデル一覧を使い、DeepSeekのテキスト・画像モデルは`deepseek-flash`から始めます。
新たに非推奨となったOpenAI GPT-4o/GPT-4.1、Gemini 2.5 Pro/Flash、DeepSeek V4 Flash/Vision Exp、
Mistral Medium 3.5、OpenRouter Mercury 2.5/3・Kimi K2.5・GPT Latestは新規選択肢から除外します。
互換用の定数と保存済みIDは保持します。OpenRouterのカタログでも非推奨の行を隠し、保存済みの選択は保持します。
ほかのプロバイダーの既定モデルは変更しません。


このブラウザ例から API を直接呼び出せないプロバイダーは、選択を無効にしています。
現在は Sakana AI と Sarashina が該当します。Sarashina の API キーは保護された
バックエンドで管理し、Node.js などのサーバー環境から利用してください。

Core 0.26.40は、公開済みのChat 0.78.0とVoice 0.34.0を利用します。
DeepSeek-V4.1-Flash-1214には`deepseek-flash`を指定してください。
同じIDのまま、提供元の更新によって利用するモデルが変わる場合があります。
Fish AudioのModel欄では、単一話者・一括生成向けの`drama-3`と
`drama-3-preview`を選択できます。プレビュー版は仕様や提供状況が変わる
場合があります。既定は`s2-pro`です。Voice 0.27.0の空音声とPiper Plusの
モデル入力修正も取り込みます。Piper Plusの言語切り替え設定はありません。

Web Speech API TTS ではブラウザ音声の選択と rate、pitch、volume、language
を設定できます。ブラウザが直接再生して音声バッファを取得できないため、
このエンジン選択時はリップシンク非対応です。

Fish Audio と Cartesia は API キー入力後に音声一覧から選択できます。
Fish Audio は公式 API がブラウザの直接 CORS リクエストに対応していないため、
Vite の development / preview proxy を使います。本番環境では API キーを
サーバー側に置き、独自バックエンド経由でリクエストしてください。

![react-vrm-app image](./images/react-vrm-app.png)

`@aituber-onair/core` を使った VRM アバターチャットアプリです。  
音声入力は Web Speech API、口パクは実際の音声出力音量を解析して
リアルタイムで動かします。

## このアプリでできること

- LLM プロバイダ切り替え:
  `openai`, `openai-compatible`, `openrouter`, `gemini`, `gemini-nano`,
  `claude`, `zai`, `kimi`, `xai`, `deepseek`, `mistral`,
  `sakana` / `sarashina`（ブラウザ UI では disabled 表示）, `plamo`
- xAI Grok 4.6 の `reasoning_effort` は `low`、`medium`、`high`、`xhigh`
  に対応し、既定は `low` です。Grok 4.3 は低レイテンシ向けに `none` が
  デフォルトです
- モデル一覧は `@aituber-onair/core` の対応モデルから動的取得するため、
  GLM-5.3 / GLM-5.3 Flash、DeepSeek V4 Flash Vision Exp、Sakana Namazu、
  Qwen3.8 Flash、Claude Sonnet 5 / Opus 4.8、Kimi K2.6 も Settings に
  自動反映されます
- GLM-5.3 系は thinking 常時有効で既定値を `low` とし、DeepSeek Vision
  と Sakana Namazu は応答性重視で任意の thinking をデフォルト無効にします
- Gemini 3 Flash 系はチャット用途向けに minimal thinking、Gemini 3 Pro
  は low をデフォルトで適用します
- `gpt-5.5-pro` は OpenAI のドキュメント上でストリーミング非対応のため、
  ストリーミング前提の通常チャットフローを使うこの例では含めていません
- `openrouter` は公開カタログを API キーなしで取得し、モデル ID / 名前の検索と
  公開価格（ゼロ / 有料 / 不明）の絞り込みに対応します。推論による疎通確認は
  行いません。価格表示は無料利用・利用可能性・実際の請求額を保証しません。
- TTS エンジン切り替え:
  `openai`, `geminiTts`, `openaiCompatible`, `voicevox`, `voicepeak`,
  `aivisSpeech`, `aivisCloud`, `minimax`, `xai`, `unrealSpeech`,
  `elevenLabs`, `fishAudio`, `cartesia`, `inworld`, `gradium`, `aniwaffle`, `piperPlus`,
  `webSpeech`, `none`
- `geminiTts` は `gemini-3.8-flash-tts` を既定利用し、30 種類の
  プリセットボイスとスタイル / audio-tag プロンプト入力に対応
- スピーカー一覧の動的取得と選択:
  - `voicevox` / `aivisSpeech`: `/speakers` から取得
  - `fishAudio`: API キー入力後にローカル Vite proxy 経由で `/model` から取得
  - `cartesia`: API キー入力後に `/voices` から取得し、言語で絞り込み
  - `elevenLabs`: API キー入力後に `/v2/voices` から取得
  - `inworld`: API キー入力後に `/voices/v1/voices` から取得
- Aivis Cloud は CORS 回避のため固定プリセット選択:
  - `コハク`（`22e8ed77-94fe-4ef2-871f-a86f94e9a579`）
  - `まお`（`a59cb814-0083-4369-8542-f51a29e72af7`）
- `piperPlus` は `public/piper/` 配下に browser assets を配置して利用します
- VRM アバター（`miko.vrm`）の表示と、任意の VRMA 待機モーション再生
- VRM 表情（`Aa`）へのリアルタイム口パク反映
- 応答の感情タグに応じた VRM 表情の適用
  （読み込んだ VRM にない表情は無視してフォールバック）
- 発話していない間に、控えめなランダム表情アイドルを自動再生
- アバターステージのカメラ操作:
  ドラッグで回転 / ホイールでズーム / ダブルクリックでリセット
- Settings 画面から見た目を設定:
  - 背景画像アップロード（PNG/JPG、メモリ保持のみ）
  - グリーンバック背景
  - アバター発話字幕だけを出すソロ配信表示
  - 使用アバターパス表示（`/avatar/miko.vrm`）
- YouTube Live / Twitch のライブチャットを取得し、`@aituber-onair/comment-intelligence` で分析して、選ばれたコメントだけを LLM パイプラインに流す
  - YouTube は YouTube Data API v3 を利用（Google Cloud の API キーが必要）
  - Twitch は EventSub WebSocket とブラウザ上での implicit OAuth フローを利用
- **Settings → Screen Vision** から OBS Virtual Camera の1フレームを取得し、
  Vision 対応モデルに送ってアバターがコメント
- `@aituber-onair/manneri` で会話の繰り返し傾向を検出し、次の応答前に
  内部的な話題転換指示を追加

## 音声入力

入力欄の左にあるマイクボタンで音声入力を始め、もう一度押すと止まります。
隣の `⌃` から聞き取り方と使うサービスを選べます。設定はブラウザに保存されます。

- 聞き取り方: **一回だけ** は一度話すと送信して終わります。**継続して会話**
  は返答の生成と読み上げが終わると、また聞き取ります
- **ブラウザ**（Web Speech API）、**Haas**、**chibi-asr**、**Local Whisper**、**OpenAI**、
  **Gemini**、**ローカルサーバー（OpenAI 互換）** から選べます。
  `@aituber-onair/transcription` を使い、話し終えて確定した文をそのまま送信します
- OpenAI と Gemini は LLM 設定と同じ API キーを使い、メニューからも入力できます。
  キーはブラウザから各サービスへ直接送られるため、共有端末では使わないでください。
  聞き取り中は利用料金がかかります
- OpenAI と Gemini は接続が済むまで声を受け付けません。マイクを押した直後は
  「接続しています」と表示され、話せる状態になると表示とボタンが切り替わります

### ブラウザ内で文字起こしする

マイク横の `⌃` で次の3つから1つを選びます。音声認識用の API キーや
ローカルサーバーは不要です。音声は端末内で処理し、確定した文章を
チャットに送信します。チャットと読み上げには、それぞれの接続設定が必要です。

- **Haas** は Haas-ja v1.5 三値版による日本語専用認識です。
  言いよどみも残す **逐語（verbatim）**（初期設定）と、言い直しを整理する
  **整文（intended）** を選べます。自動モードでは WebGPU を優先し、
  使えない場合は WASM に切り替わります。GPU をアバターの描画に使いたいときは
  **CPU（WASM）** を選べます。初回はモデル約168 MiB と WASM 約23 MiB を取得します。
- **chibi-asr** は日本語専用で、WebGPU がなくても使えます。初回に選んだモデルを
  ダウンロードします。int8（初期設定、約30 MB）と int4（約18 MB）を選べます。
- **Local Whisper** は WebGPU が必要です。初期設定は日本語です。
  ほかの言語で話すときは **自動判定（多言語）** を選んでください。
  モデルは Tiny（初期設定、約122 MB）、Base（約209 MB）、Small（約589 MB）から選べます。

HTTPS または localhost で開き、マイクの使用を許可してください。初回はモデルを
ダウンロードするため、「聞き取り中」と表示されてから話してください。
公開時には Worker、WASM、ライセンス文書を含む `dist/transcription/` も配置してください。

## セットアップ

`openai-compatible` では、ローカルサーバーのプリセットを選ぶか、origin、
`/v1` ベース URL、`/chat/completions` の完全 URL を入力できます。モデル一覧を
取得してモデルを選び、チャット前に **Test connection** を実行してください。
詳しくは [ローカル LLM セットアップガイド](https://github.com/shinshin86/aituber-onair/blob/main/docs/local-llm.ja.md) を参照してください。

**Reasoning effort** で推論の強度を選べます。**Not set** の場合は
`reasoning_effort` を送信しません。Muse Inference を選ぶと `low` が入り、
URL を編集しても値は変わりません。他のプリセットや **Custom** を選ぶと
**Not set** に戻ります。

`OpenAI-Compatible TTS` では、origin、`/v1` ベース URL、`/audio/speech` の
完全 URL を入力できます。**Detect server** でサーバーが提供するモデルと voice の
一覧を取得し、**Test speech** で短い音声を再生して確認できます。
詳しくは [ローカル TTS セットアップガイド](https://github.com/shinshin86/aituber-onair/blob/main/docs/local-tts.ja.md) を参照してください。

```bash
cd packages/core/examples/react-vrm-app
npm install
npm run dev
```

起動後に **Settings** を開き、API キーや各種設定を入力してください。  
設定値は `localStorage`（`react-vrm-app-settings`）に保存されます。
LLM セクションではシステムプロンプトも編集できます。入力欄からフォーカスが
外れた時に反映されます。表情連動を利用する場合は、初期値に含まれる emotion
tag の指示を残してください。

`openai-compatible` 利用時は以下を設定してください。
- `Endpoint URL`（必須。`/v1/chat/completions` まで含む URL）
- `Model`（必須。任意文字列）
- `API Key`（任意。空なら送信しません）

`gemini-nano` 利用時は以下を設定してください。
- Chrome 138+ で Built-in AI のフラグを有効化してください
- `#optimization-guide-on-device-model`
- `#prompt-api-for-gemini-nano`
- API Key は不要です

## Screen Vision

OBS Virtual Camera を開始し、**Settings → Screen Vision** で選択してから
**画面を見る** を押すと、現在のフレームを Vision 対応モデルに送信します。
30秒、1分、2分、5分ごとの自動送信も選択できます。

## 配信用表示

**Settings → Visual** から背景をグリーンバックに切り替え、表示モードを
ソロ配信にできます。ソロ配信では通常のチャットログを隠し、アバターの
最新発話だけを下部字幕として表示します。ユーザー入力欄は初期状態では
非表示ですが、同じ Visual 設定から表示できます。

## ライブコメント取得（YouTube Live / Twitch）

このサンプルでは YouTube Live / Twitch のライブチャットを分析してから、選ばれたコメントだけを LLM に流し込むことができます。
**Settings → Stream** から設定します。

同時に有効化できるのはどちらか一方だけです。

コメントインテリジェンスは初期状態で有効です。AIが処理中または発話中のコメントをまとめて、安全判定、優先度付け、未選択コメントの要約を行い、配信用コンテキストとしてAITuberへ渡します。Rules モードは追加の LLM 呼び出しなしで動作します。Hybrid / LLM-assisted モードでは、LLM 設定タブのプロバイダー、モデル、APIキー、エンドポイントをコメント分析にも利用し、使えない場合は rules にフォールバックします。

解析エンジンに「Jev（判断専用モデル）」を選ぶと、Hybrid / LLM-assisted モードのコメント分析に Jev を使います。話題との関連や質問かどうかに加えて、返し方（一言で／軽く／じっくり）、失礼なコメント、配信内容の誤りの指摘、安全上のリスクを1回の通信で判定し、選ばれたコメントへの指示としてアバターの LLM に渡します。安全上のリスクがあるコメントは読み上げず、管理者通知に回します。誤りの指摘が2分以内に3人以上から続いた場合も、炎上の兆候として通知します。このサンプルの通知はコンソールに出すだけのモックです。実際に送るには `useLiveCommentIntelligence.ts` の `notifyModerator()` から自分のバックエンドへ送信してください。接続先は OpenRouter（LLM 設定タブの OpenRouter APIキーを使用）と TypeSafe AI を選べます。TypeSafe AI はブラウザから直接接続できないため、`npm run dev` / `npm run preview` の開発サーバー経由で送信します。

Manneri は初期状態で有効です。直近のユーザー/アシスタント発言を見て、
会話が似た流れに偏った場合、次の LLM リクエストへ非表示の話題転換指示を
追加します。類似度しきい値、直近メッセージ数、介入間隔、最小メッセージ長は
Settings → Stream から調整できます。

### YouTube Live

1. Google Cloud Console で **YouTube Data API v3** を有効化した API キーを作成します。
2. Settings → Stream で `YouTube` を選択し、API キーとライブ動画 ID（YouTube Live URL の `v=` パラメータ）を入力します。
3. 必要に応じてポーリング間隔（既定 20 秒）を調整し、トグルを有効化します。

### Twitch

このサンプルは Twitch のブラウザ implicit OAuth フロー（`response_type=token`、
スコープ `user:read:chat`）を使用します。アクセストークンはサーバを介さず、
ブラウザの `localStorage` にのみ保存されます。

1. [Twitch Developer Console](https://dev.twitch.tv/console/apps) でアプリケーションを登録し、Client ID をコピーします。
2. そのアプリケーションの OAuth Redirect URL に **`http://localhost:5173/`** を登録します（Settings → Stream → Twitch に表示されている URL を正確にコピーしてください。Vite 既定では `http://localhost:5173/`）。
3. Settings → Stream で `Twitch` を選択し、Client ID を貼り付けて **Connect to Twitch** を押し、OAuth 認可画面で承認します。
4. チャンネルの login 名（Twitch URL に含まれる小文字の名前）を入力し、dequeue 間隔を設定してトグルを有効化します。

**localhost 以外の環境にデプロイする場合:** `http://localhost:5173/` 以外のホスト
（例: `https://your-domain.example/`）で動かしたい場合は、その URL を Twitch
Developer Console に追加の OAuth Redirect URL として登録し、そのホスト上で
再度 OAuth フローを実行してください。Settings パネルに表示される Redirect URL は
`window.location` から自動計算され、開いているホストに追従します。

### 認証情報の保存に関する注意

このサンプルは開発者向けサンプルです。YouTube API キー、Twitch Client ID、
Twitch アクセストークンは **`localStorage` に平文で保存** されます（このサンプルが
既に扱っている他プロバイダの API キーと同じ扱いです）。このオリジン上で動く
スクリプトはこれらの値を読み取れます。本番権限のクレデンシャルを入れないこと、
共有オリジンや公開オリジンにこのサンプルをそのままデプロイしないこと、
共有環境で使ったブラウザではキーをローテーションすることを推奨します。

## Piper Plus のセットアップ

`piperPlus` は ONNX Runtime Web と OpenJTalk を使うブラウザ側の WASM
TTS です。runtime assets はサイズとサードパーティライセンスの都合で
この example には同梱していないため、`Piper Plus` を選ぶ前に
`public/piper/` を用意してください。

### 最短セットアップ（推奨）

`chrome-on-aituber` の release から配布済み assets を取得し、この
example に展開します。

```bash
cd packages/core/examples/react-vrm-app
curl -L -o piper-assets.tar.gz \
  https://github.com/shinshin86/chrome-on-aituber/releases/download/piper-assets-v1/piper-assets.tar.gz
mkdir -p public
tar -xzf piper-assets.tar.gz -C public/
rm piper-assets.tar.gz
npm run dev
```

これで約 85 MB の assets 一式が `public/piper/` に展開されます。
展開後、Settings で `Piper Plus` を選択してください。

### 既存 assets の再利用

すでに voice example 用に assets を用意済みなら、そのままコピーできます。

```bash
cd packages/core/examples/react-vrm-app
mkdir -p public
cp -R ../../../voice/examples/react-basic/public/piper public/
```

### 手動セットアップ

自分で assets を集める場合は、次の 3 ソースから必要ファイルを用意します。

1. [piper-plus](https://github.com/ayutaz/piper-plus)（`dev` branch）:
   `piper-global-loader.js`、`src/`、OpenJTalk WASM / 辞書、HTS voice
2. [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web):
   `ort.min.js`、`ort-wasm-simd.wasm`、`ort-wasm.wasm`
3. [piper-plus-tsukuyomi-chan](https://huggingface.co/ayousanz/piper-plus-tsukuyomi-chan):
   ONNX model、config JSON

これらを次の構成で `public/piper/` に配置してください。

```text
public/piper/
├── piper-global-loader.js
├── dist/
│   ├── ort.min.js
│   ├── ort-wasm-simd.wasm
│   ├── openjtalk.js
│   └── openjtalk.wasm
├── src/
├── assets/
│   ├── dict/
│   └── voice/
└── models/
    ├── tsukuyomi-wavlm-300epoch.onnx
    └── tsukuyomi-config.json
```

元のセットアップ script、より詳細な assets の出所、ライセンス注意点は
[`packages/voice/examples/react-basic/README.md`](../../../voice/examples/react-basic/README.md)
を参照してください。

## 設定の保存仕様

- LLM/TTS/API キー設定は `localStorage` に保存されます
- OpenRouter のカタログ情報と価格変更の確認記録は、バージョン付きの別の
  `localStorage` キーに保存されます。以前の疎通確認結果はモデル ID のみを
  引き継ぎ、現在の価格や利用可能性の根拠にはしません
- Visual の背景画像はメモリ保持のみで、リロード時に初期化されます

## アバターアセット（`public/avatar`）

`public/avatar/` に以下のファイルを配置してください。

| ファイル | 必須 | 説明 |
|---|---|---|
| `miko.vrm` | 必須 | ビューアーが読み込む VRM モデル。このサンプル向けの任意表情プリセットを含みます |
| `idle_loop.vrma` | 任意 | 待機アニメーションクリップ（なくても動作可能） |

補足:
- `idle_loop.vrma` は `pixiv/ChatVRM` の資産を流用しています:
  https://github.com/pixiv/ChatVRM
- `miko.vrm` の詳細ドキュメント:
  https://miko.aituberonair.com/

`miko.vrm` が未配置または不正な場合、アバターステージに
ロードエラーを表示します。

同梱モデルには `happy`, `sad`, `surprised`, `mouthSmileLeft`,
`browInnerUp` などの任意表情が含まれています。別の VRM に差し替えた場合、
未対応の表情は無視し、利用可能な表情と口パクのみで動作します。

## 口パクの調整パラメータ

`src/hooks/useAudioLipsync.ts` の先頭定数で調整できます。

| 定数 | デフォルト | 説明 |
|---|---|---|
| `SMOOTH_FACTOR` | `0.5` | 平滑化係数。大きいほどなめらか（0.0-1.0） |
| `RMS_CEILING` | `0.12` | RMS の正規化上限。小さいほど敏感に口が開く |
| `MOUTH_LEVELS` | `5` | VRM 表情ウェイトへマップする段階数 |

## Web Speech API について

- **Chrome / Edge** で動作（推奨: Chrome）
- Firefox, Safari は未対応
- 未対応ブラウザではマイクボタンが無効化
- HTTPS または localhost 環境が必要

## 技術スタック

- Vite + React + TypeScript
- `@aituber-onair/core`（LLM + TTS）
- `three`, `@pixiv/three-vrm`, `@pixiv/three-vrm-animation`
- Web Speech API（音声入力）
- Web Audio API + `AnalyserNode`（口パク解析）

## 同梱ミコ素材の利用条件

デフォルトVRMモデルは、AITuber OnAir公式キャラクター「ミコ」の素材であり、
ソフトウェアのMIT License対象外です。作品・コンテンツの一部として一体で
再配布できますが、素材単体・素材集としての再配布は禁止されています。
正式版である日本語ガイドラインについては
[Miko Asset Terms](./MIKO_ASSET_TERMS.md)を参照してください。

### モデルと音声の更新

新規設定の OpenAI チャットは `gpt-5.6-luna`、Gemini TTS は
`gemini-3.8-flash-tts`、Cartesia は `sonic-3.6` を使います。保存済みの
Gemini 3.1/2.5 TTS モデルは維持されますが、最短で [2026-12-18](https://aistudio.google.com/docs/deprecations) に提供終了予定です。
OpenAI TTS はモデルごとに9種または13種の音声を表示し、モデル変更後に使えない音声は
alloy に戻します。Speech API の提供終了日は 2027-01-06 です。
OpenRouter TTS では ElevenLabs v4/v4 Turbo を選べます。音声は選択したモデルの
カタログから取得し、MP3 を再生します。MAI のプレビュー音声は WAV として再生します。
Fish Audio S1 は 2026-12-31 に提供終了、S2.1 Pro Free の無料期間は
2026-11-30 までです。Gradium の beta は現在の default と同じモデルを指し、
今後のベータ版に追従します。Voice Similarity は非推奨で無視されます。

**Aniwaffle** を選び、ワークスペースの API キーを入力して、組み込み音声を選びます。
既定の音声は茉希（Maki）です。**話者一覧を取得**を押すと、ワークスペースで使える音声を選べます。
既定のモデルは Waffle Mono 0.1 Preview です。Mono Flash と Stereo のプレビュー版も選べます。
[モデルの詳細](https://aniwaffle.com/docs/models)

### Sarashina and reasoning defaults

Core 0.26.35、Chat 0.74.0、Voice 0.32.0 を使用します。Sarashina は Sakana AI と同様、
ブラウザで新しく選べない状態で表示します。保存済みのプロバイダー、モデル、キーは維持します。
バックエンドではテキスト専用の `sarashina3-nano`（既定）、`sarashina3-mini`、
`sarashina3.2-mini-thinking` を利用できます。Guard はモデレーション専用なので含めません。
無償ベータで、[利用条件とデータ利用規約](https://sarashina.ai/terms)が適用されます。

Claude Opus 5.5 は `low`、OpenRouter の新たに24件のプロファイルが付いたモデルは、
Chat が定める利用可能な最小の effort を引き継ぎます。明示した重い設定は維持します。
アバター例は Claude / OpenRouter の effort を独自に上書きしません。
Gemini 2.5 は generateContent で thinking budget を使うため、従来の動作を維持します。
実際の推論やブラウザのレイアウトは未検証です。
