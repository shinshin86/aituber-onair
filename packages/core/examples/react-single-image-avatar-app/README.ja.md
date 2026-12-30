# Single Image Avatar Chat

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

<p align="center">
  <img
    src="./images/react-single-image-avatar-app.png"
    alt="イラスト版Mikoを使ったSingle Image Avatar Chat"
    width="49%"
  />
  <img
    src="./images/react-single-image-avatar-app-puppet.png"
    alt="パペット版Mikoを使ったSingle Image Avatar Chat"
    width="49%"
  />
</p>

`@aituber-onair/core` を使った、1枚画像のアバター付きReactチャットサンプルです。
口の差分画像は使わず、TTSの実音声から取得した音量に合わせて画像全体を動かします。

## 特徴

- 透過PNGまたはJPGを1枚だけ使用
- イラスト版とフェルト製パペット風のMiko画像を同梱
- TTS音声のRMSを0〜1へ正規化してモーションへ反映
- 跳ねて着地する「Bounce」モーション
- 小さく上下しながら左右へ揺れる「Puppet Wobble」モーション
- 発話終了後は元の位置で静止
- Settingsから画像の差し替えと「動きをプレビュー」が可能
- PNGTuberサンプルと同じLLM、TTS、配信、感情エフェクト設定を利用可能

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
cd packages/core/examples/react-single-image-avatar-app
npm install
npm run dev
```

起動後に **Settings** を開いてください。「アバター・モーション」タブでは、
付属のMiko画像を2種類から選ぶか、手元の画像を1枚アップロードできます。
モーションは画像とは別に「Bounce」と「Puppet Wobble」から選択できます。LLM、
TTS、配信の設定は「AI・音声・配信」タブにあります。
「動きをプレビュー」はAPIキーやTTS設定なしで確認できます。

設定値は `localStorage` の `react-single-image-avatar-app-settings` に保存されます。
アップロードした画像はメモリ上だけに保持され、リロードすると同梱画像へ戻ります。

## 音声連動

`src/hooks/useAudioMotion.ts` がTTS音声をWeb Audio APIで再生し、RMS音量を
毎フレーム計測します。`src/hooks/useSingleImageAvatarMotion.ts` は選択中の
モーションに応じて `src/lib/bouncyAvatarMotion.ts` または
`src/lib/puppetWobbleMotion.ts` の計算結果を画像全体へ反映します。

ブラウザ内蔵のWeb Speech APIは音声バッファを公開しないため、実音声に同期した
動きには対応しません。このエンジンを選んだ場合でも、Settingsのプレビュー機能は
利用できます。

## 同梱画像

`public/avatar/miko-avatar.png` と
`public/avatar/miko-puppet-avatar.png` を同梱しています。どちらも透過PNGです。
パペット版は同じMikoのデザインを、口のないフェルト人形風に仕上げています。
元のイラスト版はミコの画像を元に、
Serio_ai（[@Multi_Serio_Ai](https://x.com/Multi_Serio_Ai) / APG）さんが
[公開したプロンプト](https://x.com/Multi_Serio_Ai/status/2100800237619347535)
を参考にChatGPTで生成しました。プロンプトを公開してくださったことに感謝します。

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
