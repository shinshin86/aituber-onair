# AITuber OnAir Core

### Voice 0.37.0 の小型音声エンジン4種

Core 0.27.1 から、API キーも音声合成サーバーも使わずに、ブラウザ内で日本語の音声を生成するエンジンを4つ追加で選べます。

| エンジン | `engineType` | 初回ダウンロード | 主な用途 | 必須オプション |
| --- | --- | --- | --- | --- |
| mame-tts | `mameTts` | 約634 KB | 日本語と英語、声の高さの調整 | `mameTtsLoader` |
| kome-tts | `komeTts` | 約775 KB | 日本語の会話 | `komeTtsLoader` |
| awa-tts | `awaTts` | 約72 KB | かな中心の短いセリフ | なし |
| tsubu-tts | `tsubuTts` | 約23 KB | ささやき声の短い演出 | なし |

```typescript
import type { TsubuTtsVoiceServiceOptions } from '@aituber-onair/core';

const voiceOptions = {
  engineType: 'tsubuTts',
  speaker: 'sasayaki',
} satisfies TsubuTtsVoiceServiceOptions;
```

エンジンのクラス、声の一覧、オプションの型も Core からインポートできます。mame-tts と kome-tts はランタイムをアプリ側で用意し、読み込み関数で渡します。awa-tts と tsubu-tts は漢字を読み間違えることが多いため、配信で使う前に音声を確認してください。導入方法、自己配信、制限事項は [Voice の設定手順](../voice/README_ja.md#ブラウザ内で音声を合成するエンジンの選び方)をご覧ください。

### Chat 0.83.0・Voice 0.36.0

Core 0.26.46 は Chat 0.83.0 と Voice 0.36.0 を使います。

Claude を使う場合に、記憶の要約と `visionSystemPrompt` がモデルに送られるようになりました。以前のバージョンでは最初の system メッセージだけを送っていたため、どちらも届いていませんでした。これらを含むリクエストでは、入力トークンが以前より増えます。

OpenRouter のチャットでは、有料の `tencent/hy4.1-flash`（`MODEL_TENCENT_HY4_1_FLASH`）を使えます。テキスト・画像入力、ストリーミング、ツール呼び出しに対応します。推論の既定値は `none` で、`high` も選べます。

OpenRouter の音声設定で選べるモデルが5つ増えました。いずれも OpenRouter の API キーで使え、MP3 形式の音声を返します。

| モデル | モデル ID | 音声 |
| --- | --- | --- |
| Voxtral Mini TTS 3.1（公開プレビュー） | `mistralai/voxtral-mini-tts-3-1` | 音声一覧から選択。日本語音声は Haruto（`voice_3133`） |
| Inworld TTS-2 | `inworld/inworld-tts-2` | 音声一覧から選択 |
| Inworld TTS-2 Flash | `inworld/inworld-tts-2-flash` | 音声一覧から選択 |
| Chatterbox Turbo（英語専用） | `resembleai/chatterbox-turbo` | `default` のみ |
| Chatterbox Multilingual | `resembleai/chatterbox-multilingual` | `default` のみ |

OpenRouter の説明では、Chatterbox Multilingual は日本語を含む23言語に対応しています。日本語の音声品質は未確認です。

### Chat 0.82.0 の Claude Opus 5.6 / Sonnet 5.6 対応

Core 0.26.45 では、次の定数を使ってモデルを指定できます。React Basic でも選択できます。各プロバイダーの既定モデルは変わりません。

| プロバイダー | Core の定数 | モデル ID |
| --- | --- | --- |
| Claude | `MODEL_CLAUDE_5_6_OPUS` | `claude-opus-5-6` |
| Claude | `MODEL_CLAUDE_5_6_SONNET` | `claude-sonnet-5-6` |
| OpenRouter | `MODEL_ANTHROPIC_CLAUDE_OPUS_5_6` | `anthropic/claude-opus-5.6` |
| OpenRouter | `MODEL_ANTHROPIC_CLAUDE_SONNET_5_6` | `anthropic/claude-sonnet-5.6` |

どちらのモデルも画像入力、ストリーミング、ツール呼び出しに対応します。推論の強さは `low`、`medium`、`high`、`xhigh`、`max` の5段階です。API の既定値は `medium` ですが、Core は応答速度を優先し、指定がなければ `low` を送ります。Opus 5.6 では、データ保持なし（ZDR）の適用対象となる組織を除き、30 日間のデータ保持が必要です。

### Voice 0.35.0 の chibi-tts 対応

Core 0.26.43 から `ChibiTtsEngine`、`CHIBI_TTS_VOICES` と、型の `ChibiTtsLoader`、`ChibiTtsModule`、`ChibiTtsSpeaker`、`ChibiTtsVoiceServiceOptions` をインポートできます。chibi-tts は、API キーも音声合成サーバーも使わずに、ブラウザ内で日本語の音声を生成するエンジンです。Core はランタイムに依存しないため、アプリ側で `chibi-runtime` をインストールし、それを読み込む関数を渡します。

```bash
npm install @aituber-onair/core chibi-runtime
```

```typescript
const voiceOptions = {
  engineType: 'chibiTts',
  speaker: 'yamato', // または 'mio'
  chibiTtsLoader: () => import('chibi-runtime/tts'),
  chibiTtsSpeed: 1.1, // オプション：0.5〜2.0
} satisfies ChibiTtsVoiceServiceOptions;
```

初回の発話時に約10MBのモデルをダウンロードし、ブラウザに保存します。音声設定のある React サンプルでは、すべてこのエンジンを選べます。Vite の設定や制限事項は [Voice の設定手順](../voice/README_ja.md#chibi-tts)をご覧ください。

### Chat 0.80.0 の Gemini Helium 対応

Core 0.26.42 から `MODEL_GEMINI_HELIUM`（`gemini-helium`、Gemini API）と `MODEL_GOOGLE_GEMINI_HELIUM`（`google/gemini-helium`、OpenRouter）をインポートできます。どちらも明示的に選ぶモデルで、テキスト・画像入力、ストリーミング、ツール呼び出しに対応します。各プロバイダーの既定モデルは変わりません。Gemini API の推論は `minimal`（チャット用のパッケージ既定値）、`low`、`medium`、`high`、`xhigh` から、OpenRouter は `low`（既定値）、`medium`、`high` から選べます。Helium は Neon と同じく署名付きのモデル履歴を返します。Core は1回のツール呼び出しループの中ではこれをそのまま送り返しますが、会話ログには表示される返答テキストだけを残します。ターンをまたいで署名付きの履歴を保つ場合は、Chat を直接使い、返された `assistant_message` を履歴に追加してください。

あわせて、OpenRouter 用の `MODEL_OPENAI_GPT_6_3_ASTRA`（`openai/gpt-6.3-astra`）もインポートできます。画像入力、ストリーミング、ツール呼び出しに対応し、推論の既定値は `low` です。React Basic のモデル設定でいずれも選べます。

### Chat 0.78.0

Core 0.26.40 から、OpenRouter 用に `MODEL_OPENROUTER_DEEPSEEK_V4_1_FLASH_1214`（`deepseek/deepseek-v4.1-flash-1214`）と `MODEL_INCLUSIONAI_LING_3_2_FLASH`（`inclusionai/ling-3.2-flash`、有料）をインポートできます。Flash 1214 はテキスト・画像入力、ストリーミング、ツール呼び出しに対応し、推論の既定値は `none` です。DeepSeek の API を直接使う場合の `deepseek-flash` は、DeepSeek V4.1 Flash 1214 を指します。

OpenRouter の有料版 Ling 3.2 Flash は [2027年1月4日に提供終了予定](https://openrouter.ai/inclusionai/ling-3.2-flash)です。互換用の定数は残しますが、React Basic の新規選択肢からは外します。設定している場合は、別のモデルを選んでください。モデル ID の自動置換は行いません。

直接 Gemini API の `gemini-4-argon` と OpenRouter の `inclusionai/ling-3.0-flash-vl` は、新規の選択肢から外しました。互換用の定数は残しています。2026年12月15日以降、[Google は Argon への直接リクエストを Carbon で処理し、Carbon の料金を適用します](https://aistudio.google.com/docs/deprecations)。OpenRouter の `google/gemini-4-argon` は引き続き使えます。

### Chat 0.77.0・Voice 0.34.0

Core 0.26.39 から `MODEL_GPT_6_3_ASTRA`（`gpt-6.3-astra`）と `MODEL_META_MUSE_EMBER_1_1_FREE`（`meta/muse-ember-1.1:free`）をインポートできます。GPT-6.3 Astra は明示的に選ぶ OpenAI のモデルで、テキスト・画像入力、ストリーミング、ツール呼び出しに対応します。既定では Responses API と推論 `low` を使い、推論は `low`、`medium`、`high`、`xhigh`、`max` から選べます。Muse Ember 1.1 Free は利用上限のある OpenRouter の無料モデルで、画像入力、ストリーミング、ツール呼び出しに対応します。推論は必須で、既定値は `minimal` です。React Basic のモデル設定でどちらも選べます。

OpenRouter の音声設定がある React サンプルでは、AssemblyAI TTS 1.1（`assemblyai/assemblyai-tts-1-1`）を選べます。音声はモデル別の一覧から選びます。どの音声でもこのモデルが対応する25言語を話せます。出力形式は MP3 です。Fish Audio の Model 欄には S3 Pro（`s3-pro`）を追加しました。既定値は `s2-pro` のままです。Fish Audio は 2026-12-31 に `s1` の提供を終了し、その後 `s1` を指定したリクエストは `s3-pro` で処理されます。丸括弧の感情タグは自動で変換されないため、角括弧へ書き換えてください。[Fish Audio の移行ガイド](https://docs.fish.audio/developer-guide/models-pricing/migrate-from-s1)

### Voice 0.33.0 の Aniwaffle 対応

Core 0.26.38 から `AniwaffleEngine`、`AniwaffleModel`、
`AniwaffleVoiceServiceOptions`、API URL の定数をインポートできます。
`voiceOptions.engineType` に `'aniwaffle'` を指定し、ワークスペースの API キーと
`speaker`（例 `'builtin_voice_051'`）を設定します。既定のモデルは Waffle Mono です。
`aniwaffleModel` で Mono Flash または Stereo を選べます。
音声合成先を変更する場合は `aniwaffleApiUrl` を指定します。
React サンプルでは組み込み音声を選べるほか、ワークスペースの話者一覧を取得できます。
[Voice の設定手順](../voice/README.md#aniwaffle)

### Chat 0.76.0 の Qwen4 35B A3B・MiniMax M4 対応

Core 0.26.37 から、OpenRouter の有料モデル用に `MODEL_QWEN_QWEN_4_35B_A3B`（`qwen/qwen4-35b-a3b`）と `MODEL_MINIMAX_M4`（`minimax/minimax-m4`）をインポートできます。React Basic のモデル設定でどちらかを選ぶと、テキスト・画像入力、ストリーミング、ツール呼び出しを利用できます。Qwen4 35B A3B の推論は `none`（SDK の既定値）、`low`、`high`、`xhigh` から選べます。MiniMax M4 は推論が必須で、`low`（SDK の既定値）、`medium`、`high`、`xhigh`、`max` から選べます。

MiniMax M4 の提供元は、現在 OpenRouter で暫定（provisional）扱いです。利用するには OpenRouter アカウントで暫定プロバイダーを許可する必要があります。許可する前に提供元のデータの扱いを確認してください。AITuber OnAir はプライバシー設定を変更しません。

### Chat 0.75.0 の GLM-5.4 対応

Core 0.26.36 から、Z.ai の Model API 用に `MODEL_GLM_5_4`（`glm-5.4`）、OpenRouter の有料モデル用に `MODEL_ZAI_GLM_5_4`（`z-ai/glm-5.4`）をインポートできます。React Basic のモデル設定でどちらかを選ぶと、テキスト・画像入力、ストリーミング、ツール呼び出しを利用できます。推論は必須で、`low`（SDK の既定値）、`high`、`max` の3段階から選べます。

Z.ai の Model API では、Core は同じターン内のツール呼び出しで、モデルの推論内容をツールの実行結果と一緒に送り返します。会話ログに保存するのは返答本文だけです。次のターンにも推論内容を引き継ぐには、Chat を直接使い、`thinking.clear_thinking` を `false` に設定して、返された `assistant_message` を履歴に加えてください。

### Chat 0.74.0・Voice 0.32.0

Core 0.26.35 は Chat 0.74.0 と Voice 0.32.0 を使います。OpenRouter では、ストリーミングとツール呼び出しに対応するモデルが3つ増えました。
Solar Mini 4.5（`upstage/solar-mini-4-5`）はテキスト入力に、Step 5（`stepfun/step-5`）と MiMo V2.6 Flash MOPD（`xiaomi/mimo-v2.6-flash-mopd`）は画像入力にも対応します。
PLaMo の既定モデルは `plamo-3.1-prime` です。保存済みの OpenRouter モデルの移行先は[移行表](../chat/README.ja.md#openrouter-の廃止モデル)で確認できます。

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
詳しくは[Chatのドキュメント](../chat/README.ja.md)を参照してください。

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


![AITuber OnAir Core - logo](./images/aituber-onair-core.png)

[AITuber OnAir Core](https://www.npmjs.com/package/@aituber-onair/core)は、AITuber配信のためのWebサービスである [AITuber OnAir](https://aituberonair.com) で機能提供を行うために開発されたTypeScript製のライブラリです。

[Click here for the English README](./README.md)

[AITuber OnAir](https://aituberonair.com) で機能提供を行なうのが目的ですが、こちらのプロジェクトはオープンソースとして公開されており、MITライセンスの [npmパッケージ](https://www.npmjs.com/package/@aituber-onair/core) として利用が可能です。

テキスト入力や画像入力から応答テキストと音声を生成する機能に特化し、アプリケーションの他の部分（ストレージ、YouTube連携、アバター制御など）と簡単に統合できるように設計されています。

## Chat・Voiceモデルの更新

Chat 0.65.0のモデル・能力判定ヘルパーと、Voice 0.28.0の音声エンジン・設定型・エンドポイント用ヘルパーをCoreから利用できます。既存のプロバイダーのデフォルトは変更していません。

- 提供元の更新に追従するモデルIDは、同じIDのまま利用するモデルが変わります。Chat 0.65.0では、`deepseek-flash`（`MODEL_DEEPSEEK_FLASH`）で使うモデルをDeepSeek-V4.1-Flash-1017として案内しています。テキスト・画像入力とストリーミングに対応しますが、1017版を固定するIDではありません。推論は既定で無効になり、ツール呼び出しとの併用も非推論モードのみ対応します。[DeepSeek公式APIガイド](https://api-docs.deepseek.com/)を参照してください。
- Fish Audioのモデル選択肢を全10件のReact TTS設定サンプルへ反映しました。Voice 0.27.0の`drama-3-preview`と0.28.0の`drama-3`を、既存の単一話者・一括生成HTTP APIで利用できます。既定は`s2-pro`です。プレビュー版は仕様や提供状況が変わる場合があります。
- Voice 0.27.0の空音声の完了処理とPiper Plusの多言語モデル向け入力修正も取り込みます。Piper Plusの既定言語は日本語です。`setLanguage()`はエンジンのメソッドで、Coreの`voiceOptions`やサンプルの設定項目にはありません。

- Chat 0.64.0 では、OpenRouter の明示選択モデルとして Mistral Large 4（`mistralai/mistral-large-4-0`）を公開プレビューとして Pareto の後ろに追加しました。テキストと画像の入力に対応します。推論は既定で `none` になり、明示した `high` はそのまま使われます。OpenRouter に切り替えたときに選ばれるモデルは変わりません。

- Chat 0.63.0 では、Claude Haiku 5.5（`claude-haiku-5-5`）を明示選択のモデルとして Claude の一覧の末尾に追加しました。Claude の一覧を新しい順に表示するアバターサンプル（Inochi2D、Live2D、Purupuru、VRM）では、Claude に切り替えると Haiku 5.5 が選ばれます。そのほかのサンプルでは、先頭のモデルは変わりません。推論レベルを調整できる Claude モデルは既定値が `low` になり、指定がないときも `low` を送信します。これまでは API の既定値 `high` で動いていました。別のレベルを使う場合は `reasoning_effort` を指定してください。

- Chat 0.62.0 では、OpenRouter の明示選択モデルとして Ling 3.1 Flash（`inclusionai/ling-3.1-flash`）、Solar Pro 4（`upstage/solar-pro4`）、Solar Mini4（`upstage/solar-mini4`）、MiMo V2.6 Flash（`xiaomi/mimo-v2.6-flash`）、Apodex 1.1 Mini Free（`apodex/apodex-1.1-mini:free`）、Pareto 26.10 Preview（`unbiased/pareto-26.10-preview`）が加わりました。画像入力に対応するのは MiMo と Pareto で、ほかはテキスト専用です。
- OpenRouter の既定モデルは変わりません。ただし `AITuberOnAirCore.getSupportedModels('openrouter')` の先頭が Ling 3.1 Flash になりました。アバターサンプルは OpenRouter に切り替えたときに先頭のモデルを選ぶため、Ling 3.1 Flash が選ばれます。
- Voice 0.26.0 では、公開プレビュー版の `microsoft/mai-voice-2.1` と `microsoft/mai-voice-2.1-flash` を使う `openRouter` エンジンが加わりました。[OpenRouter TTS の設定](#openrouter-tts-の設定)を参照してください。

- ネイティブモデル: GPT-6 Astra / Sol / Luna、Claude Fable 5.1/5.2 / Opus 5.5 / Sonnet 5.5、DeepSeek V4.1 Flash 1017、Grok 4.7。
- OpenAI 互換エンドポイント用ヘルパー: `resolveOpenAICompatibleEndpoint`、`listOpenAICompatibleModels`、`testOpenAICompatibleConnection`、`OPENAI_COMPATIBLE_LOCAL_PRESETS`（Ollama、LM Studio、llama.cpp、vLLM、Strata、Muse Inference）。[ローカル LLM ガイド](../../docs/local-llm.ja.md)も参照してください。
- OpenAI 互換の音声合成用ヘルパー: `resolveOpenAICompatibleSpeechEndpoint`、`listOpenAICompatibleSpeechModels`、`listOpenAICompatibleSpeechVoices`、`getOpenAICompatibleSpeechServerInfo`、`testOpenAICompatibleSpeech`（ローカル TTS サーバー向け）。[ローカル TTS ガイド](../../docs/local-tts.ja.md)も参照してください。
- OpenRouter: GPT-6 Astra / Astra Pro、Claude Fable 5.1/5.2、DeepSeek V4.1 Flash、Gemini 3.8 Flash、Ling 3.0 Flash VL（free）、Nex N2.5 Mini / Pro（free）、Qwen3.8 Max 0902、Muse Spark 1.3。
- 推論が必須のモデルでは対応する推論強度を使います。ネイティブのAstraはResponses APIを使用し、最小値は`low`です。`isOpenAIReasoningModel`と`getDefaultReasoningEffortForOpenAIModel`で新しいOpenAIモデルも判定できます。既存のGPT-5ヘルパーは維持しています。
- ネイティブDeepSeekでツールを使う場合は非推論モード（`reasoning_effort: 'none'`）を指定してください。OpenRouterの推論・画像対応は、選択モデルのChat能力情報に従います。
- Gemini TTSの`gemini-3.8-flash-lite-tts`と`gemini-3.8-flash-tts`を全Reactサンプルで選択できます。既定のTTSモデルは維持します。3.8モデルではスタイル指定を音声メタデータとして送り、言語コードは指定できません。
- Inworldでは既定の`inworld-tts-2`に加えて`inworld-tts-2-flash`を選択できます。Delivery Mode非対応モデル（現在はFlash）ではその設定を送信せず、全Reactサンプルで入力欄を無効にします。ボイス一覧、設定保存、その他の音声設定は維持しています。

React basicには新モデルを一覧表示します。アバターサンプルもCoreの対応モデル一覧を参照して選択肢に反映し、対応するOpenAI推論モデルにCasualプリセットを適用します。Nodeサンプルはモデルとプロバイダー設定をCoreへ渡します。

- 新しい選択肢は、ネイティブの GPT-6.1 Sol、Z.ai GLM-5.3 FlashX、Mistral の `zai-glm-5-3` と、OpenRouter の GPT-6.1 Sol / GPT-6 Sol / Luna、Claude Sonnet / Opus 5.5、Grok 4.7、GLM-5.3 FlashX、`nvidia/nemotron-3.5-lightning`、`qwen/qwen3.8-27b`、`qwen/qwen3.8-omni-flash` です。
- 推論強度やトークン予算が公開されていないモデルには、その設定を送信しません。`OPENROUTER_MODELS_WITHOUT_REASONING_BUDGET` は今回追加した Nemotron / Qwen の3モデルを示します。Qwen の2モデルは画像入力に対応し、Nemotron と Mistral GLM-5.3 はテキスト専用です。Mistral GLM-5.3 は利用可能な契約プランが必要で、推論強度は変更できません。
- GPT-6.1 Sol の Casual プリセットは推論強度 `low` を使います。既定の Responses API はツール利用に必須です。ツールなしの Chat Completions では `low`、`medium`、`high`、`xhigh`、`max` を使えます。Z.ai GLM-5.3 FlashX は推論が必須で、画像入力に対応します。Model API キーが必要です。ネイティブ Z.ai へのブラウザ接続は、プロバイダーの CORS 制約で失敗する場合があります。
- Voice では ElevenLabs `eleven_v4`、Cartesia `sonic-3.6` / `sonic-3.6-2026-08-27`、Deepgram Flux、Gradium の `gradium-tts-beta` を選択できます。ElevenLabs v4 では Stability と Similarity を使い、非対応の Style、Speed、Speaker Boost は送信しません。Cartesia の既定は `sonic-3.5`、Gradium の既定は production のままです。Gradium beta は `gradiumModel` で明示的に選択します。

API と制約の詳細は [Chat README](../chat/README.ja.md) と [Voice README](../voice/README_ja.md) を参照してください。

### Deepgram Flux の設定

`engineType: 'deepgram'`、API キー、`flux-haley-en` などの英語・日本語 Flux 音声 ID を指定します。Core は `DeepgramEngine`、設定型、音声合成・カタログ URL 定数を再エクスポートします。`getVoiceEngineVoiceList('deepgram')` は API キーなしで v2 公開カタログの英語・日本語音声を取得します。`deepgramSpeed` は 0.5〜1.5 を 0.05 刻みで指定できます。`POST /v2/speak` から完成した MP3 を取得する方式で、Aura や WebSocket 音声合成は使いません。[Deepgram batch ガイド](https://developers.deepgram.com/docs/flux-tts/batch)を参照してください。

TTS 設定を持つ全10 React サンプルでは、Vite の dev / preview proxy 経由で `/api/deepgram/v2/speak` と `/api/deepgram/v2/models` を使います。本番環境では認証付き backend route を用意し、API キーをサーバー側に保持してください。アバターサンプルでは音声合成・カタログ URL を変更できます。音声一覧の更新は選択中の音声を保持し、空の結果や取得失敗でも既存の一覧を残します。Haley は常に選択できます。Gradium は production が既定で、エンジンを切り替えて Gradium に戻すと production に戻ります。

### OpenRouter TTS の設定

`engineType: 'openRouter'`、API キー、`openRouterModel`、モデルの音声一覧にある `speaker` ID を指定します。Voxtral TTS 3 で日本語の MP3 音声を生成するには、モデルを `mistralai/voxtral-mini-tts-3-0` に設定し、一覧から Haruto（`voice_3133`）を選びます。AssemblyAI TTS 1.1（`assemblyai/assemblyai-tts-1-1`）は MP3 を返し、一覧のどの音声でも対応する25言語を話せます。Microsoft の MAI モデルは SLA のない公開プレビュー版で、2026年10月1日時点の一覧に日本語音声はありませんでした。

Core は `OpenRouterEngine`、`OpenRouterTtsModel`、設定型、`OPENROUTER_TTS_API_URL`、`OPENROUTER_MODELS_API_URL` を再エクスポートします。`getVoiceEngineVoiceList('openRouter', { openRouterModel })` は指定したモデルの音声一覧を返します。React サンプルでは、音声設定でモデルを選ぶと、そのモデルで使える音声を選べます。チャットにも OpenRouter を使う場合は同じ API キーを利用できます。

サンプルはブラウザから OpenRouter を直接呼び出すため、API キーはページから見える状態になります。共有するアプリでは自前のバックエンドを用意してください。直接呼び出せるかどうかは提供元の CORS ポリシーによります。

## 目次

- [概要](#概要)
- [インストール方法](#インストール方法)
- [主な機能](#主な機能)
- [基本的な使用方法](#基本的な使用方法)
- [ツールシステム (Function calling)](#ツールシステム)
- [MCPの利用方法](#MCPの利用方法)
- [OpenAI Remote MCPの利用](#OpenAI-Remote-MCPの利用)
- [Claude MCP Connectorの使用方法](#Claude-MCP-Connectorの使用方法)
- [応答長制御](#応答長制御)
- [アーキテクチャ](#アーキテクチャ)
- [主要コンポーネント](#主要コンポーネント)
- [イベントシステム](#イベントシステム)
- [音声エンジン対応](#音声エンジン対応)
- [AIプロバイダーシステム](#AIプロバイダーシステム)
- [Agent SDKプロバイダー（Codex / Claude Agent SDK / Copilot）](#agent-sdkプロバイダーcodex--claude-agent-sdk--copilot)
- [メモリと永続化](#メモリと永続化)
- [応用例](#応用例)
- [既存アプリケーションとの統合](#既存アプリケーションとの統合)
- [テストと開発](#テストと開発)
- [メモリイベントの移行ガイド](#メモリイベントの移行ガイド)

## 概要

AITuberOnAirCoreは、AIチューバーの中心的な機能を提供するモジュールで、AITuber OnAirアプリケーションの核となる部分です。複雑なAI応答生成、会話文脈の管理、音声合成などの機能をカプセル化し、シンプルなAPIで利用できるようにしています。

## インストール方法

npmを使用してインストールする場合：

```bash
npm install @aituber-onair/core
```

yarnを使用してインストールする場合：

```bash
yarn add @aituber-onair/core
```

pnpmを使用してインストールする場合：

```bash
pnpm install @aituber-onair/core
```

## 主な機能

- **テキスト入力からのAI応答生成**：ユーザーのテキスト入力に対して、OpenAI GPTモデルを使用して自然な応答を生成
- **画像（Vision）入力からのAI応答生成**：配信画面のキャプチャなどの画像に対して、AIが認識した内容に基づく応答を生成
- **会話の文脈維持と記憶機能**：短期・中期・長期の記憶システムによる長時間の会話の文脈維持
- **テキストから音声への変換**：複数の音声エンジン（VOICEVOX、VoicePeak、AivisSpeech、Aivis Cloud、OpenAI TTS、Gemini TTS、xAI、Unreal Speech、ElevenLabs、Inworld、Gradium、Piper Plus、Web Speech API）に対応
- **感情表現の抽出と処理**：AIの応答から感情表現を抽出し、音声合成やアバター表現に活用
- **イベント駆動型のアーキテクチャ**：処理の各段階でイベントを発行し、外部との連携を容易に
- **カスタマイズ可能なプロンプト**：Vision処理や会話要約のためのプロンプトをカスタマイズ可能
- **プラグイン可能な永続化**：メモリ機能をLocalStorage、IndexedDBなど様々な方法で永続化
- **ツール機能によるFunction calling**：テキスト生成以外のアクション（計算、API呼び出し、データ取得など）をAIが実行できる機能を提供

## 基本的な使用方法

```typescript
import { AITuberOnAirCore, AITuberOnAirCoreEvent, AITuberOnAirCoreOptions } from '@aituber-onair/core';

// 1. オプション設定
const options: AITuberOnAirCoreOptions = {
  chatProvider: 'openai', // 省略可能。省略した場合はデフォルトでOpenAIが使用されます
  apiKey: 'YOUR_API_KEY',
  chatOptions: {
    systemPrompt: 'あなたはAIチューバーです。配信者のように振る舞い、明るく親しみやすい口調で話します。',
    visionSystemPrompt: '画面に映っているものについて、配信者らしくコメントしてください。',
    visionPrompt: '配信画面を見て、状況に合ったコメントをしてください。',
    memoryNote: 'これは過去の会話の要約です。適切に参照して会話を続けてください。',
    // 応答長制御
    maxTokens: 150,                    // テキストチャットの直接トークン制限
    responseLength: 'medium',          // またはプリセットを使用: 'veryShort', 'short', 'medium', 'long'
    visionMaxTokens: 200,              // 画像処理の直接トークン制限
    visionResponseLength: 'long',      // 画像処理応答のプリセット
  },
  // OpenAIのデフォルトモデルはgpt-4o-mini
  // テキストチャットと画像処理で異なるモデルを指定することができます
  // model: 'o3-mini',        // テキストチャット用の軽量モデル（画像処理非対応）
  // visionModel: 'gpt-4o',   // 画像処理も可能なモデル
  memoryOptions: {
    enableSummarization: true,
    shortTermDuration: 60 * 1000, // 1分
    midTermDuration: 4 * 60 * 1000, // 4分
    longTermDuration: 9 * 60 * 1000, // 9分
    maxMessagesBeforeSummarization: 20,
    maxSummaryLength: 256,
    // カスタム要約プロンプトを指定可能
    summaryPromptTemplate: '以下の会話を{maxLength}文字以内で要約してください。重要なポイントを含めてください。'
  },
  voiceOptions: {
    engineType: 'voicevox', // 音声エンジンタイプ
    speaker: '1', // 話者ID
    apiKey: 'ENGINE_SPECIFIC_API_KEY', // 必要に応じて（OpenAIなど）
    onComplete: () => console.log('音声再生が完了しました'),
    // カスタムAPIエンドポイントURL（オプション）
    voicevoxApiUrl: 'http://custom-voicevox-server:50021',
    voicepeakApiUrl: 'http://custom-voicepeak-server:20202',
    aivisSpeechApiUrl: 'http://custom-aivis-server:10101',
  },
  debug: true, // デバッグ出力を有効化
};

// 2. インスタンス化
const aituber = new AITuberOnAirCore(options);

// 3. イベントリスナーの設定
aituber.on(AITuberOnAirCoreEvent.PROCESSING_START, () => {
  console.log('処理開始');
});

aituber.on(AITuberOnAirCoreEvent.ASSISTANT_PARTIAL, (text) => {
  // ストリーミング応答を受け取り、UIに表示
  console.log(`部分応答: ${text}`);
});

aituber.on(AITuberOnAirCoreEvent.ASSISTANT_RESPONSE, (data) => {
  const { message, screenplay, rawText } = data;
  console.log(`完全な応答: ${message.content}`);
  console.log(`感情タグ付きの元のテキスト: ${rawText}`); // 例: [happy] こんにちは！
  if (screenplay.emotion) {
    console.log(`感情表現: ${screenplay.emotion}`);
  }
});

aituber.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
  // SPEECH_STARTイベントはscreenplayオブジェクトとrawTextを含む
  if (data && data.screenplay) {
    console.log(`音声再生開始: 感情 = ${data.screenplay.emotion || 'neutral'}`);
    console.log(`感情タグ付きの元のテキスト: ${data.rawText}`);
  } else {
    console.log('音声再生開始');
  }
});

aituber.on(AITuberOnAirCoreEvent.SPEECH_END, () => {
  console.log('音声再生終了');
});

aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlock) => 
  console.log(`ツール使用 -> ${toolBlock.name}`, toolBlock.input));

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlock) => 
  console.log(`ツール結果 ->`, resultBlock.content));

aituber.on(AITuberOnAirCoreEvent.ERROR, (error) => {
  console.error('エラー発生:', error);
});

// メモリとチャット履歴関連のイベント
aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_SET, (messages) => 
  console.log('チャット履歴が設定されました:', messages.length));

aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_CLEARED, () => 
  console.log('チャット履歴がクリアされました'));

aituber.on(AITuberOnAirCoreEvent.MEMORY_CREATED, (memory) => 
  console.log(`新しいメモリが作成されました: ${memory.type}`));

aituber.on(AITuberOnAirCoreEvent.MEMORY_REMOVED, (memoryIds) => {
  console.log('メモリが削除されました:', memoryIds);
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => {
  console.log('メモリがロードされました:', memories.length);
  // ロードされたメモリ情報をUIに表示するなど
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_SAVED, (memories) => {
  console.log('メモリが保存されました:', memories.length);
  // 保存完了通知を表示するなど
});

aituber.on(AITuberOnAirCoreEvent.STORAGE_CLEARED, () => {
  console.log('ストレージがクリアされました');
});

// 4. テキスト入力の処理
await aituber.processChat('こんにちは、今日の天気はどうですか？');

// 5. イベントリスナーのクリア（必要に応じて）
aituber.offAll();
```

## ツールシステム

AITuber OnAir Coreには、テキスト生成以外のアクションをAIが実行できる強力なツールシステムが含まれています。例えばデータの取得や計算の実行など、対話的なAITuber体験の作成に特に役立ちます。

### ツール定義の構造

ツールは`ToolDefinition`インターフェースを使用して定義され、LLMプロバイダが使用するFunction calling仕様に準拠しています：

```typescript
type ToolDefinition = {
  name: string;                 // ツールの名前
  description?: string;         // ツールの機能説明（オプション）
  parameters: {
    type: 'object';             // 常に'object'（厳格に型付けされています）
    properties?: Record<string, {
      type?: string;            // パラメータの型（例：'string'、'integer'）
      description?: string;     // パラメータの説明
      enum?: any[];             // 列挙値の場合
      items?: any;              // 配列型の場合
      required?: string[];      // 必須のネストされたプロパティ
      [key: string]: any;       // その他のJSONスキーマプロパティ
    }>;
    required?: string[];        // 必須パラメータの名前
    [key: string]: any;         // その他のJSONスキーマプロパティ
  };
  config?: { timeoutMs?: number }; // オプション設定
};
```

注意：`parameters.type`プロパティは`'object'`に厳格に型付けされており、LLMプロバイダが使用するFunction calling標準に準拠しています。

### ツールの登録と使用

ツールはAITuberOnAirCoreの初期化時に登録されます：

```typescript
// ツールの定義
const randomIntTool: ToolDefinition = {
  name: 'randomInt',
  description: '0から(max - 1)までのランダムな整数を返す',
  parameters: {
    type: 'object',  // 必ず'object'を指定する必要があります
    properties: {
      max: {
        type: 'integer',
        description: '上限値（排他的）。デフォルトは100。',
        minimum: 1,
      },
    },
  },
};

// ツールのハンドラーを作成
async function randomIntHandler({ max = 100 }: { max?: number }) {
  return Math.floor(Math.random() * max).toString();
}

// AITuberOnAirCoreにツールを登録
const aituber = new AITuberOnAirCore({
  // ...その他のオプション...
  tools: [{ definition: randomIntTool, handler: randomIntHandler }],
});

// ツール使用のイベントリスナーを設定
aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlock) => 
  console.log(`ツール使用 -> ${toolBlock.name}`, toolBlock.input));

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlock) => 
  console.log(`ツール結果 ->`, resultBlock.content));
```

### ツール反復の制御

`maxHops`オプションを使用してツール呼び出しの反復回数を制限できます：

```typescript
const aituber = new AITuberOnAirCore({
  // ...その他のオプション...
  chatOptions: {
    systemPrompt: 'システムプロンプト',
    // ...その他のチャットオプション...
    maxHops: 10,  // ツール呼び出しの最大反復回数（デフォルト：6）
  },
  tools: [/* ツールの配列 */],
});
```

### プロバイダー別のFunction calling実装の違い

AITuber OnAir CoreはOpenAI、Claude、Gemini、Z.aiの主要なAIプロバイダーをサポートしていますが、各プロバイダーはFunction calling（ツール呼び出し）の実装方法が異なります。これらの違いはAITuber OnAir Coreによって抽象化されているため、開発者は統一されたインターフェースを使用できますが、背景を理解しておくことは重要です。

> 注: 本説明は2025年5月時点のAPIバージョンを対象としています。APIは頻繁に更新されるため、最新の公式ドキュメントも併せて参照してください。

#### OpenAIのFunction calling実装

OpenAIのFunction callingは以下の特徴があります：

- **ツール定義形式**: JSONスキーマに基づいた`functions`配列（非推奨）または`tools`配列（2023-12-01以降推奨）
- **応答形式**: ツール使用時は`tool_calls`配列を含む応答オブジェクトを返す
- **ツール結果の送信**: ツール結果は`role: 'tool'`のメッセージとして送信
- **複数ツールのサポート**: 複数のツールを同時に呼び出し可能（Parallel function calling）

```typescript
// OpenAIのツール定義例（最小形式）
const tools = [
  {
    type: "function", 
    function: {
      name: "randomInt",
      description: "Return a random integer from 0 to (max - 1)",
      parameters: {
        type: "object",
        properties: {
          max: {
            type: "integer",
            description: "Upper bound (exclusive). Defaults to 100."
          }
        },
        required: [] // 空でも明示的に指定するとスキーマの完全性が高まります
      }
    }
  }
];

// OpenAIのツール呼び出し応答例
{
  role: "assistant",
  content: null,
  tool_calls: [
    {
      id: "call_abc123",
      type: "function",
      function: {
        name: "randomInt",
        arguments: "{\"max\":10}" // 文字列化されたJSONとして返される点に注意
      }
    }
  ]
}

// 複数ツール呼び出しの例（Parallel function calling）
{
  role: "assistant",
  content: null,
  tool_calls: [
    {
      id: "call_abc123",
      type: "function",
      function: {
        name: "randomInt",
        arguments: "{\"max\":10}"
      }
    },
    {
      id: "call_def456",
      type: "function",
      function: {
        name: "getCurrentTime",
        arguments: "{\"timezone\":\"JST\"}"
      }
    }
  ]
}

// OpenAIのツール結果送信例
{
  role: "tool",
  tool_call_id: "call_abc123",
  content: "7"
}
```

AITuber OnAir CoreではOpenAIのFunction callingを処理する際、ツール定義をOpenAIのフォーマットに変換し、ツール呼び出しと結果の送受信を処理します。クラス内では`transformToolToFunction`メソッドがこの変換を行います。

#### Claudeのツール呼び出し実装

Claudeのツール呼び出しは以下の特徴があります：

- **ツール定義形式**: `tools`配列の中に各ツールの`name`、`description`、`input_schema`を指定
- **応答形式**: ツール使用時は`type: 'tool_use'`の特殊なブロックとして返され、`stop_reason: 'tool_use'`で停止
- **ツール結果の送信**: `type: 'tool_result'`としてユーザーロールのメッセージに含める
- **ストリーミング時の特殊処理**: ストリーミング応答時にツール呼び出しを適切に処理するための特別なロジックが必要

```typescript
// Claudeのツール定義例
const tools = [
  {
    name: "randomInt",
    description: "Return a random integer from 0 to (max - 1)",
    input_schema: {
      type: "object",
      properties: {
        max: {
          type: "integer",
          description: "Upper bound (exclusive). Defaults to 100."
        }
      }
    }
  }
];

// Claudeのツール呼び出し応答例
{
  id: "msg_abc123",
  model: "claude-haiku-4-5-20251001",
  role: "assistant",
  content: [
    { type: "text", text: "I'll generate a random number for you." },
    { 
      type: "tool_use", 
      id: "tu_abc123",
      name: "randomInt",
      input: { max: 10 }
    }
  ],
  stop_reason: "tool_use"
}

// テキストなしでツールのみを使用する例も可能
{
  id: "msg_xyz789",
  model: "claude-haiku-4-5-20251001",
  role: "assistant",
  content: [
    { 
      type: "tool_use", 
      id: "tu_xyz789",
      name: "randomInt",
      input: { max: 100 }
    }
  ],
  stop_reason: "tool_use"
}

// Claudeのツール結果送信例
{
  role: "user",
  content: [
    {
      type: "tool_result",
      tool_use_id: "tu_abc123",
      content: "7"
    }
  ]
}
```

AITuber OnAir CoreではClaudeのツール呼び出しを処理する際、Claudeの独自フォーマットを処理し、特にストリーミング応答時の複雑な処理を抽象化しています。これには`runToolLoop`メソッドの中で特殊な処理が含まれています。

#### Geminiのツール呼び出し実装

Geminiのツール呼び出しは以下の特徴があります：

- **ツール定義形式**: `tools`配列内の`functionDeclarations`に定義を記述
- **応答形式**: `functionCall`を含む部分を持つコンテンツオブジェクトとして返される
- **ツール結果の送信**: `functionResponse`オブジェクトとしてコンテンツパーツに含めて送信
- **複合的な呼び出し**: Compositional Function Callingをサポート

```typescript
// Geminiのツール定義例
const tools = [
  {
    functionDeclarations: [
      {
        name: "randomInt",
        description: "Return a random integer from 0 to (max - 1)",
        parameters: {
          type: "object",
          properties: {
            max: {
              type: "integer",
              description: "Upper bound (exclusive). Defaults to 100."
            }
          }
        }
      }
    ]
  }
];

// Geminiのツール呼び出し応答例（深い階層構造に注意）
{
  candidates: [
    {
      content: {
        parts: [
          {
            functionCall: {
              name: "randomInt",
              args: {
                max: 10
              }
            }
          }
        ]
      }
    }
  ]
}

// 複合的なツール呼び出し例（Compositional Function Calling）
{
  candidates: [
    {
      content: {
        parts: [
          {
            functionCall: {
              name: "randomInt",
              args: {
                max: 10
              }
            }
          },
          {
            functionCall: {
              name: "formatResult",
              args: {
                prefix: "Random number:",
                value: "<function_response:randomInt>"
              }
            }
          }
        ]
      }
    }
  ]
}

// Geminiのツール結果送信例
// content partsに直接functionResponseを含めます（SDKは自動でroleを設定）
{
  parts: [
    {
      functionResponse: {
        name: "randomInt",
        response: {
          value: "7"
        }
      }
    }
  ]
}

// REST API直接呼び出し時は以下のようにroleを含める場合があります
{
  role: "function",
  parts: [
    {
      functionResponse: {
        name: "randomInt",
        response: {
          value: "7"
        }
      }
    }
  ]
}
```

AITuber OnAir CoreではGeminiのツール呼び出しを処理する際、Gemini特有の複雑なレスポンス構造とツール結果のフォーマットを適切に処理しています。特に、ツール応答を適切なJSON形式に変換するためのロジックが必要です。

#### ストリーミング実装の違い

各プロバイダーはストリーミング応答時のツール呼び出し処理にも違いがあります：

1. **OpenAI**:
   - ストリーミング時はデルタ更新として`delta.tool_calls`が送信される
   - 完全なツール呼び出しデータを再構築するために累積が必要

2. **Claude**:
   - SSEストリーミングでは特殊なイベントタイプ`content_block_delta`と`content_block_stop`が使用される
   - ツール呼び出しが完了したときに`stop_reason: "tool_use"`が送信される
   - ツール呼び出しを検出するために特別なパーサーが必要

3. **Gemini**:
   - ストリーミング時は`functionCall`がチャンクに分かれて送信されることがある
   - 完全なJSON構造を再構築するためのバッファリングが必要

AITuber OnAir Coreはこれらのストリーミング処理の違いを抽象化し、どのプロバイダーを使用する場合でも同じインターフェースでツール呼び出しと結果の処理ができるようにしています。

### プロバイダー間の主な違いと抽象化

AITuber OnAir Coreは、これらの3つのプロバイダー間の違いを抽象化し、統一されたインターフェースを提供しています：

1. **入力フォーマットの違い**:
   - 各プロバイダーは独自のツール定義フォーマットを使用
   - AITuber OnAir Coreは内部で適切な変換を行い、共通の`ToolDefinition`インターフェースを提供

2. **応答処理の違い**:
   - OpenAIは`tool_calls`オブジェクト
   - Claudeは`tool_use`ブロック
   - Geminiは`functionCall`オブジェクト
   - AITuber OnAir Coreは各形式を処理し、統一された`TOOL_USE`イベントに変換

3. **ツール結果の送信形式の違い**:
   - 各プロバイダーは異なる形式でツール結果を受け取る
   - AITuber OnAir Coreは適切なフォーマットに変換して送信

4. **ストリーミング処理の違い**:
   - 特にClaudeはストリーミング中のツール呼び出しに特別な処理が必要
   - AITuber OnAir Coreはこれを抽象化し、すべてのプロバイダーで一貫したストリーミング体験を提供

5. **ツール呼び出しの反復**:
   - `runToolLoop`メソッドは各プロバイダーの特性に合わせて実装され、一貫したツール反復処理を提供

これらの抽象化により、開発者はプロバイダーの実装の詳細を気にすることなく、AITuber OnAir Coreの統一されたインターフェースを通じてツール機能を利用できます。プロバイダーを切り替える場合でも、ツールの定義と処理コードを変更する必要はありません。

## MCPの利用方法
AITuber OnAir Coreではツール呼び出しを用いることで [MCP](https://modelcontextprotocol.io/introduction) を組み込むことが可能です。

組み込みの例を記載します。  
以下はランダムな数値を返す `MCP` を組み込むシンプルなサンプルです。

```typescript
// mcpClient.ts
import { Client as MCPClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
  
let clientPromise: Promise<MCPClient> | null = null;
  
async function getMcpClient(): Promise<MCPClient> {
  if (clientPromise) return clientPromise;

  const client = new MCPClient({
    name: "random-int-server",
    version: "0.0.1",
  });
  const endpoint = import.meta.env.VITE_MCP_ENDPOINT as string;
  if (!endpoint) throw new Error("VITE_MCP_ENDPOINT is not defined");

  const transport = new StreamableHTTPClientTransport(new URL(endpoint));
  clientPromise = client.connect(transport).then(() => client);
  return clientPromise;
}

export function createMcpToolHandler<T extends { [key: string]: unknown } = any>(toolName: string) {
    return async (args: T): Promise<string> => {
      const client = await getMcpClient();
      const out = await client.callTool({ name: toolName, arguments: args });
      return (out.content as { text: string }[] | undefined)?.[0]?.text ?? "";
    };
  }
```

```typescript
import { createMcpToolHandler } from './mcpClient';

// tool definition
const randomIntTool: ToolDefinition<{ max: number }> = {
  name: 'randomInt',
  description: '0 以上 {max} 未満の整数を返す',
  parameters: {
    type: 'object',
    properties: {
      max: { type: 'integer', description: '上限 (exclusive)', minimum: 1 },
    },
    required: ['max'],
  },
};

// mcp tool handler
const randomIntHandler = createMcpToolHandler<{ max: number }>('randomInt');

// create options
const aituberOptions: AITuberOnAirCoreOptions = {
  chatProvider,
  apiKey: apiKey.trim(),
  model,
  chatOptions: {
    systemPrompt: systemPrompt.trim() || DEFAULT_SYSTEM_PROMPT,
    visionPrompt: visionPrompt.trim() || DEFAULT_VISION_PROMPT,
  },
  tools: [{ definition: randomIntTool, handler: randomIntHandler }],
  debug: true,
};

// create new instance
const newAITuber = new AITuberOnAirCore(aituberOptions);
```

## OpenAI Remote MCPの利用

OpenAIのResponses APIを使用すると、リモートMCPサーバーに接続できます。
`mcpServers`オプションでMCPサーバー設定を指定すると、**AITuberOnAirCore**が
自動的にOpenAI用のResponses APIエンドポイントに切り替わります。

```typescript
import {
  AITuberOnAirCore,
  AITuberOnAirCoreOptions,
  MCPServerConfig,
} from '@aituber-onair/core';

const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server.example.com/',
    name: 'example-mcp',
    require_approval: 'never', // オプション: 'always' | 'never'
    tool_configuration: { allowed_tools: ['example_tool'] },
    authorization_token: 'YOUR_TOKEN',
  },
];

const options: AITuberOnAirCoreOptions = {
  chatProvider: 'openai',
  apiKey: 'your-openai-api-key',
  model: 'gpt-4.1',
  mcpServers, // MCPサーバー設定時に自動的にResponses APIに切り替わります
};

const aituber = new AITuberOnAirCore(options);
```

**注意**: `endpoint`設定はOpenAI専用の機能で、MCP設定に基づいて自動的に管理されます。
他のプロバイダー（Claude、Gemini）は独自の固定エンドポイントを使用します。

## Claude MCP Connectorの使用方法

AITuber OnAir Coreは、ClaudeのModel Context Protocol (MCP) connector機能をサポートしており、別のMCPクライアントを使用せずにMessages APIからリモートMCPサーバーに直接接続できます。

### 基本的な使用方法

Claudeプロバイダーを使用する場合、`mcpServers`オプションでMCPサーバーを指定できます：

```typescript
import { AITuberOnAirCore, AITuberOnAirCoreOptions } from '@aituber-onair/core';
import { MCPServerConfig } from '@aituber-onair/core';

// MCPサーバー設定を定義
const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server.example.com/sse',
    name: 'example-mcp',
    tool_configuration: {
      enabled: true,
      allowed_tools: ['example_tool_1', 'example_tool_2']
    },
    authorization_token: 'YOUR_TOKEN' // オプション（OAuth対応サーバー用）
  }
];

// MCPサーバーでAITuberOnAirCoreインスタンスを作成
const options: AITuberOnAirCoreOptions = {
  chatProvider: 'claude', // MCPはClaudeでのみサポート
  apiKey: 'your-claude-api-key',
  model: 'claude-haiku-4-5-20251001',
  chatOptions: {
    systemPrompt: 'あなたはMCP経由でリモートツールにアクセスできるAI配信者です。',
  },
  // 従来のツール（オプション、MCPと併用可能）
  tools: [
    {
      definition: {
        name: 'local_tool',
        description: 'ローカルツール',
        parameters: {
          type: 'object',
          properties: {
            input: { type: 'string', description: '入力テキスト' }
          }
        }
      },
      handler: async (input) => {
        return `ローカル結果: ${input.input}`;
      }
    }
  ],
  // MCPサーバー設定
  mcpServers: mcpServers,
  debug: true,
};

const aituber = new AITuberOnAirCore(options);
```

### 複数のMCPサーバー

複数の設定を含めることで、複数のMCPサーバーに接続できます：

```typescript
const mcpServers: MCPServerConfig[] = [
  {
    type: 'url',
    url: 'https://mcp-server-1.example.com/sse',
    name: 'server-1',
    authorization_token: 'TOKEN_1'
  },
  {
    type: 'url',
    url: 'https://mcp-server-2.example.com/sse',
    name: 'server-2',
    tool_configuration: {
      enabled: true,
      allowed_tools: ['specific_tool_1', 'specific_tool_2']
    }
  }
];
```

### OAuth認証

OAuth認証が必要なMCPサーバーの場合、MCP inspectorを使用してアクセストークンを取得できます：

```bash
npx @modelcontextprotocol/inspector
```

inspectorでOAuthフローを実行し、`access_token`の値をコピーして設定の`authorization_token`として使用してください。

### イベントハンドリング

MCPツールの使用は、従来のツールと同じイベントシステムで処理されます：

```typescript
// ツール使用の監視（従来のツールとMCPツールの両方を含む）
aituber.on(AITuberOnAirCoreEvent.TOOL_USE, (toolBlocks) => {
  console.log('使用されたツール:', toolBlocks);
});

aituber.on(AITuberOnAirCoreEvent.TOOL_RESULT, (resultBlocks) => {
  console.log('ツール結果:', resultBlocks);
});
```

### 制限事項

- MCP connectorはClaudeプロバイダーでのみ利用可能
- HTTP経由のMCPサーバーのみサポート（STDIOサーバーは非対応）
- 現在MCP仕様のうちツール呼び出しのみサポート
- Amazon BedrockとGoogle Vertexでは利用不可

### 従来のツールとの共存

MCPサーバーと従来のツール定義は同時に使用できます。AIはローカルツールとリモートMCPツールの両方にシームレスにアクセスできます。

## 応答長制御

AITuber OnAir Coreは包括的な応答長制御機能を提供し、テキストチャットと画像処理の両方でAI応答の長さを細かくコントロールできます。

### 概要

応答長制御により以下が可能になります：
- **コスト最適化**: トークン使用量を制限してコストを削減
- **応答の冗長性制御**: シナリオに応じた応答の詳細レベル調整
- **一貫した応答パターンの維持**: アプリケーション全体で統一された応答スタイル
- **個別制御**: テキストチャットと画像処理で異なる設定

### 設定オプション

応答長制御は2つの方法で設定できます：

#### 1. 直接トークン数指定

正確なトークン制限を直接指定：

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    maxTokens: 150,         // テキストチャットの直接トークン制限
    visionMaxTokens: 200,   // 画像処理の直接トークン制限
  },
  // ... その他のオプション
};
```

#### 2. プリセット応答長

便利なプリセットを使用：

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    responseLength: 'medium',        // テキストチャットのプリセット
    visionResponseLength: 'long',    // 画像処理のプリセット
  },
  // ... その他のオプション
};
```

プリセットの基準となるトークン数は以下のとおりです。プロバイダーによっては、
モデルごとの最小値を適用したり、上限値の代わりにプロンプトで長さを指示したりします。

- `'veryShort'`: 40トークン - 必要最小限の簡潔な応答
- `'short'`: 100トークン - 簡潔だが完全な応答
- `'medium'`: 200トークン - ほとんどのシナリオに適したバランスの良い長さ
- `'long'`: 300トークン - 文脈を含む詳細な応答

### 優先順位システム

テキストチャットでは、以下の優先順位が適用されます：

1. `chatOptions.maxTokens`
2. `providerOptions.responseLength`
3. `chatOptions.responseLength`
4. プロバイダーのデフォルト値

ローカル・セルフホストのエンドポイントでは、推論中に出力が途切れるのを避けるため、
トークン上限は明示した場合にだけ設定します。`openai-compatible` プロバイダーには
`chatOptions.responseLength` を引き継ぎません。上限を設ける場合は、
`providerOptions.responseLength` または `chatOptions.maxTokens` を指定してください。

### 画像処理専用設定

画像処理では、テキストチャットとは異なる応答長が必要な場合が多く、個別に設定できます：

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    // テキストチャット設定
    responseLength: 'short',      // 簡潔なテキスト応答
    
    // 画像処理設定
    visionResponseLength: 'long', // 詳細な画像説明
  },
};
```

画像処理では、`visionMaxTokens`、`visionResponseLength`、`maxTokens` の順に優先します。
いずれも未指定の場合は、プロバイダーの応答長設定またはデフォルト値を使用します。

### 動的更新

応答長設定は実行時に更新できます：

```typescript
aituber.updateChatOptions({
  responseLength: 'short',
  visionMaxTokens: 250,
});
```

`responseLength` を変更すると、チャット履歴、メモリ、ツール、イベントリスナーを保持したまま、
プロバイダーの設定を更新します。`providerOptions.responseLength` の優先と
`openai-compatible` の例外は、更新時も同じです。実行中のチャット・画像処理・単発生成の
リクエストがある場合は、すべて完了してからサービスを差し替えます。
Gemini Nano の永続セッションなど、プロバイダーが管理するセッションは、
Core が保持する履歴を使って再作成します。

### 使用例

#### シナリオに応じた異なる長さ

```typescript
// 素早いやり取り用の短い応答
const quickChat = new AITuberOnAirCore({
  chatOptions: {
    responseLength: 'veryShort',
  },
});

// 教育的コンテンツ用の詳細な応答
const educationalChat = new AITuberOnAirCore({
  chatOptions: {
    responseLength: 'long',
    visionResponseLength: 'long',
  },
});
```

#### 直接指定値とプリセットの組み合わせ

```typescript
const options: AITuberOnAirCoreOptions = {
  chatOptions: {
    maxTokens: 120,                  // テキストチャットは直接指定
    visionResponseLength: 'medium',  // 画像処理はプリセット
  },
};
```

### プロバイダー互換性

応答長制御はすべてのAIプロバイダーでサポートされています：
- **OpenAI**: `max_tokens`パラメータを使用
- **Claude**: `max_tokens`パラメータを使用
- **Gemini**: `maxOutputTokens`パラメータを使用

実装はプロバイダー固有の違いを自動的に処理します。

## アーキテクチャ

AITuberOnAirCoreは以下のレイヤー構造で設計されています：

```
AITuberOnAirCore (統合層)
    ├── ChatProcessor (会話処理)
    │     └── ChatService (AI対話)
    ├── MemoryManager (記憶管理)
    │     └── Summarizer (要約)
    └── VoiceService (音声処理)
          └── VoiceEngineAdapter (音声エンジン接続)
                └── 各種音声エンジン (VOICEVOX, OpenAI, etc.)
```

### ディレクトリ構造

ソースコードは以下のディレクトリ構造で整理されています：

```
src/
  ├── constants/             # 定数と設定
  │     ├── index.ts         # エクスポートされる定数
  │     └── prompts.ts       # デフォルトプロンプトとテンプレート
  ├── core/                  # コアコンポーネント
  │     ├── AITuberOnAirCore.ts
  │     ├── ChatProcessor.ts
  │     └── MemoryManager.ts
  ├── services/              # サービス実装
  │     ├── chat/            # チャットサービス
  │     │    ├── ChatService.ts            # 基本インターフェース
  │     │    ├── ChatServiceFactory.ts     # プロバイダー用ファクトリー
  │     │    └── providers/                # AIプロバイダー実装
  │     │         ├── ChatServiceProvider.ts  # プロバイダーインターフェース
  │     │         ├── claude/              # Claude固有
  │     │         │    ├── ClaudeChatService.ts
  │     │         │    ├── ClaudeChatServiceProvider.ts
  │     │         │    └── ClaudeSummarizer.ts
  │     │         ├── gemini/              # Gemini固有
  │     │         │    ├── GeminiChatService.ts
  │     │         │    ├── GeminiChatServiceProvider.ts
  │     │         │    └── GeminiSummarizer.ts
  │     │         └── openai/              # OpenAI固有
  │     │              ├── OpenAIChatService.ts
  │     │              ├── OpenAIChatServiceProvider.ts
  │     │              └── OpenAISummarizer.ts
  │     ├── voice/           # 音声サービス
  │     │    ├── VoiceService.ts
  │     │    ├── VoiceEngineAdapter.ts
  │     │    └── engines/    # 音声エンジン実装
  │     └── youtube/         # YouTube API連携
  │          └── YouTubeDataApiService.ts  # YouTube Data APIクライアント
  ├── types/                 # TypeScript型定義
  └── utils/                 # ユーティリティとヘルパー
       ├── screenplay.ts     # テキストと感情処理
       └── storage.ts        # ストレージユーティリティ
```

## 主要コンポーネント

### AITuberOnAirCore

全体の統合クラスで、他のコンポーネントを初期化・調整します。EventEmitterを継承し、処理の各段階でイベントを発行します。外部からは主にこのクラスのAPIを通じて機能を利用します。

主なメソッド：
- `processChat(text, options?)` - テキスト入力の処理
- `processVisionChat(imageDataUrl, visionPrompt?, options?)` - 画像入力の処理（オプションでカスタムプロンプトを指定可能）
- `stopSpeech()` - 音声再生の停止
- `getChatHistory()` - チャット履歴の取得
- `setChatHistory(messages)` - 外部からチャット履歴を復元・再現できる（リプレイや移行用途など）
- `clearChatHistory(options?)` - チャット履歴のクリア
- `updateVoiceService(options)` - 音声設定の更新
- `isMemoryEnabled()` - メモリ機能が有効かどうかの確認
- `generateOneShotContentFromHistory(prompt, messageHistory)` - システムプロンプトと提供されたメッセージ履歴から新しいコンテンツを生成（一度限り、内部チャット履歴に影響しない）
- `offAll()` - すべてのイベントリスナーの削除
- `dispose()` - 音声再生を止め、チャットサービスが持つリソース（Gemini Nano の persistent セッションなど）を解放し、すべてのイベントリスナーを削除。設定変更で Core を作り直すときなど、インスタンスを破棄する前に呼び出す

### ChatProcessor

テキスト入力をAIモデル（OpenAI GPTなど）に送信して応答を得るコンポーネントです。会話の流れを管理し、応答をストリーミング形式で取得します。感情表現の抽出も担当します。

主な特徴：
- `updateOptions(newOptions)` - 実行時にオプションを更新可能

### MemoryManager

**MemoryManagerは、会話履歴（chatLog）が長くなりすぎてAPIのトークン制限やコスト増大、レスポンス遅延などの問題が発生しないように設計されています。一定時間やメッセージ数を超えた場合、古い会話履歴を要約し、短期・中期・長期メモリとして保存します。これにより、直近の会話はそのまま、過去の文脈は要約としてAIに渡すことで、文脈維持と効率的なAPI利用を両立しています。**

会話の文脈を維持するためのコンポーネントです。長時間の会話では古いメッセージを要約し、短期（1分）・中期（4分）・長期（9分）の記憶として保持します。これによりAIの応答に一貫性を持たせます。

カスタム設定：
- `summaryPromptTemplate` - 要約のためのプロンプトテンプレートをカスタマイズ可能（`{maxLength}`プレースホルダーを使用）

### VoiceService

テキストから音声への変換を担当するコンポーネントです。VoiceEngineAdapterを通じて、複数の外部音声合成エンジンと連携します。

#### speakTextWithOptionsメソッド

AITuberOnAirCoreクラスは柔軟な音声再生オプションを提供する`speakTextWithOptions`メソッドを備えています:

```typescript
// 一時的に異なる音声設定で発話する例
await aituberOnairCore.speakTextWithOptions('[happy] こんにちは、視聴者の皆さん!', {
  // アニメーションの有効化/無効化
  enableAnimation: true,
  
  // 一時的な音声設定（現在の設定を上書き）
  temporaryVoiceOptions: {
    engineType: 'voicevox',
    speaker: '8',
    apiKey: 'YOUR_API_KEY'  // 必要に応じて
  },
  
  // 再生に使用するオーディオ要素のID
  audioElementId: 'custom-audio-player'
});
```

このメソッドは以下の特徴を持っています：

1. **一時的な音声設定**: 現在の音声設定を変更せずに、一時的に異なる設定で発話できます
2. **アニメーション制御**: `enableAnimation`オプションでアバターのアニメーションを制御できます
3. **柔軟なオーディオ再生**: 特定のHTML audio要素を指定して再生できます
4. **感情情報の自動抽出**: テキストから感情表現（例：`[happy]`）を抽出し、`SPEECH_START`イベントで提供します

## イベントシステム

AITuberOnAirCoreは以下のイベントを発行します：

- `PROCESSING_START`: 処理開始時
- `PROCESSING_END`: 処理終了時
- `ASSISTANT_PARTIAL`: アシスタントの部分応答受信時（ストリーミング）
- `ASSISTANT_RESPONSE`: アシスタントの応答完了時（台本情報と感情タグ付きの元のテキストを含む）
- `SPEECH_START`: 音声再生開始時（感情表現を含むscreenplayオブジェクトと感情タグ付きの元のテキストを含む）
- `SPEECH_END`: 音声再生終了時
- `TOOL_USE`: AIがツールを呼び出す時（ツール名と入力パラメータを含む）
- `TOOL_RESULT`: ツールの実行が完了し結果が返却される時
- `ERROR`: エラー発生時
- `CHAT_HISTORY_SET`: チャット履歴が設定された時
- `CHAT_HISTORY_CLEARED`: チャット履歴がクリアされた時
- `MEMORY_CREATED`: 新しいメモリが作成された時
- `MEMORY_REMOVED`: メモリが削除された時
- `MEMORY_LOADED`: メモリがストレージから読み込まれた時
- `MEMORY_SAVED`: メモリがストレージに保存された時
- `STORAGE_CLEARED`: ストレージがクリアされた時

### イベントデータの安全な取り扱い

特に`SPEECH_START`イベントのリスナーを実装する際は、データの存在チェックを行うことをお勧めします：

```typescript
// SPEECHイベントを安全に処理する例
aituber.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
  // データのnullチェックを追加
  if (!data) {
    console.log('データがありません');
    return;
  }
  
  // screenplayが存在するか確認
  const screenplay = data.screenplay;
  if (!screenplay) {
    console.log('screenplayがありません');
    return;
  }
  
  // 感情情報を安全に取得
  const emotion = screenplay.emotion || 'neutral';
  console.log(`音声再生開始: 感情 = ${emotion}`);
  
  // 感情タグ付きの元のテキストを取得
  console.log(`元のテキスト: ${data.rawText}`);
  
  // 感情情報をUIやアバターアニメーションに反映
  updateUIWithEmotion(emotion);
});
```

### 感情情報の取り扱い

Reactアプリケーションで感情情報を扱う場合、イベント発生時の状態を確実に保持するために`useRef`を活用するとよいでしょう：

```typescript
// Reactでの実装例
const [currentEmotion, setCurrentEmotion] = useState('neutral');
const emotionRef = useRef({ emotion: 'neutral', text: '' });

useEffect(() => {
  if (aituberOnairCore) {
    aituberOnairCore.on(AITuberOnAirCoreEvent.SPEECH_START, (data) => {
      if (data?.screenplay?.emotion) {
        // 状態の更新
        setCurrentEmotion(data.screenplay.emotion);
        // ref変数にも保存（即時アクセス用）
        emotionRef.current = data.screenplay;
      }
    });
  }
}, [aituberOnairCore]);

// アニメーション用コールバックなどでrefから最新の感情情報を利用
const handleAnimation = () => {
  const currentEmotion = emotionRef.current.emotion || 'neutral';
  // 感情に基づいたアニメーション処理
};
```

### ChatProcessorのイベント

内部コンポーネントであるChatProcessorは、追加のイベントを発行します：

- `chatLogUpdated`: チャットログが更新されたとき（新規メッセージ追加時や履歴クリア時）

このイベントを利用するには、ChatProcessorインスタンスに直接アクセスする必要があります：

```typescript
// ChatProcessorのchatLogUpdatedイベントを利用する例
const aituber = new AITuberOnAirCore(options);
const chatProcessor = aituber['chatProcessor']; // 内部コンポーネントにアクセス

// chatLogUpdatedイベントのリスナーを設定
chatProcessor.on('chatLogUpdated', (chatLog) => {
  console.log('チャットログが更新されました:', chatLog);
  
  // 例：UIの更新
  updateChatDisplay(chatLog);
  
  // 例：外部システムへの同期
  syncChatToExternalSystem(chatLog);
});
```

このイベントは以下のような用途で活用できます：

1. **チャットUIのリアルタイム更新**：
   - メッセージの追加やクリアをUIにリアルタイムで反映

2. **外部システムとの連携**：
   - チャットログをデータベースに保存
   - 分析サービスにデータを送信

3. **デバッグ・モニタリング**：
   - 開発中のチャットログ変更の監視
   - ログ品質のモニタリング

注意：AITuberOnAirCoreのインターフェースでは`getChatHistory()`メソッドを使ってチャットログを取得できますが、リアルタイムの更新通知を受け取るには上記の方法が必要です。

## 音声エンジン対応

AITuberOnAirCoreは以下の音声エンジンに対応しています：

- **VOICEVOX**: 日本語の高品質な音声合成エンジン
- **VoicePeak**: 感情表現が豊かな音声合成エンジン。単一タグと重み付き map の感情上書きに対応
- **AivisSpeech**: AIを活用した音声合成
- **Aivis Cloud**: SSMLサポート、感情強度制御、複数出力形式（WAV、FLAC、MP3、AAC、Opus）対応の高品質日本語音声合成サービス
- **OpenAI TTS**: OpenAIのText-to-Speech API
- **Gemini TTS**: スタイルと音声タグを指定できます。3.1・2.5 系の TTS プレビューは最短で2026年12月18日に提供終了予定です。[Gemini の提供終了予定](https://aistudio.google.com/docs/deprecations)。
- **xAI TTS**: codec、sample rate、bit rate を切り替え可能な xAI の音声合成
- **Unreal Speech**: Unreal Speech v8 `/stream` エンドポイントを使う音声合成。bitrate、speed、pitch、codec、temperature を指定可能
- **ElevenLabs**: ElevenLabs Text to Speech API。model、output format、language code、voice settings、text normalization を指定可能
- **Fish Audio**: S2 Proを既定とする単一話者・一括生成の音声合成。`s3-pro`、`drama-3`、`drama-3-preview`の明示選択、出力形式、latency、speed、参照音声一覧の取得に対応
- **Cartesia**: Sonic 3.5 を既定とする Cartesia synchronous TTS。language、output、音声一覧の取得に対応
- **Inworld**: Inworld TTS REST API。model、audio encoding、sample rate、bitrate、language、delivery mode、temperature を指定可能
- **Gradium**: Gradium REST TTS API。プリセット voice、output format、temperature、similarity、padding、rewrite rules を指定可能
- **OpenAI-Compatible TTS**: 自己ホストやサードパーティーの `/v1/audio/speech` 互換エンドポイント
- **MiniMax**: 現行 T2A v2 model と公式 system voice preset を使う多言語 TTS。API key は必須で、GroupId は legacy の任意 query parameter
- **Piper Plus**: ONNX Runtime Web と OpenJTalk assets を使うブラウザ内完結の WASM TTS
- **Web Speech API**: ブラウザ内蔵の音声合成。ブラウザの音声一覧取得と
  rate、pitch、volume、language の指定に対応します。ブラウザが直接再生し、
  音声バッファを取得できないため、Core React サンプルの音声解析型
  リップシンクには対応していません
- **None**: 音声なしモード（音声出力を行わない）

音声エンジンの切り替えは`updateVoiceService`メソッドで動的に行えます：

```typescript
// 音声エンジンを切り替える例
aituber.updateVoiceService({
  engineType: 'openai',
  speaker: 'alloy',
  apiKey: 'YOUR_OPENAI_API_KEY'
});
```

### 音声チャンク分割（オプション）

長い応答を複数のチャンクに分割して順次音声化することで、視聴者が音声を聞き始めるまでの待ち時間を短縮できます。既定では過去互換性を保つため **無効** になっており、1 応答につき 1 回だけ音声合成を行います。

`AITuberOnAirCore` 初期化時に `speechChunking` オプションを指定すると有効化できます。

```ts
const aituber = new AITuberOnAirCore({
  // ... 他の設定 ...
  speechChunking: {
    enabled: true,
    // 新しいチャンクを開始する目安となる最小語数。
    // 日本語など空白が少ないテキストでは文字数ベースで判定されます。
    minWords: 40,
    // 句読点プリセット（ja | en | ko | zh | all）
    locale: 'ja',
    // 独自セパレーターを使いたい場合
    // separators: ['.', '!', '?'],
  },
});
```

- 有効化すると、`。！？!?` や読点でテキストを一旦区切り、`minWords` に達するまで隣接チャンクを結合します。これにより、リクエスト回数を抑えつつ早期再生を実現できます。
- `minWords` を `0` もしくは未指定にすると、句読点単位でそのままチャンク化されます。
- 運用中にチャンク分割を切り替えたい場合は `updateSpeechChunking` を利用してください。

```ts
aituber.updateSpeechChunking({ enabled: false });
aituber.updateSpeechChunking({
  enabled: true,
  minWords: 25,
  locale: 'en',
  separators: ['.', '!', '?'],
});
```

### カスタムAPIエンドポイント

ローカルまたは上書き可能な音声エンジン（VOICEVOX、VoicePeak、AivisSpeech、OpenAI-Compatible TTS、Unreal Speech、ElevenLabs、Inworld、Gradium）については、カスタムAPIエンドポイントURLを指定することができます：

```typescript
// カスタムAPIエンドポイントの設定例
aituber.updateVoiceService({
  engineType: 'voicevox',
  speaker: '1',
  // 自己ホストまたは代替VOICEVOXサーバーのカスタムエンドポイント
  voicevoxApiUrl: 'http://custom-voicevox-server:50021'
});

// VoicePeakの例
aituber.updateVoiceService({
  engineType: 'voicepeak',
  speaker: '2',
  voicepeakApiUrl: 'http://custom-voicepeak-server:20202',
  voicepeakEmotion: { happy: 40, fun: 60 },
  voicepeakSpeed: 140,
  voicepeakPitch: 20,
});

// AivisSpeechの例
aituber.updateVoiceService({
  engineType: 'aivisSpeech',
  speaker: '3',
  aivisSpeechApiUrl: 'http://custom-aivis-server:10101'
});

// OpenAI互換TTSの例
aituber.updateVoiceService({
  engineType: 'openaiCompatible',
  openAiCompatibleApiUrl: 'http://localhost:8880/v1/audio/speech',
  openAiCompatibleModel: 'your-model-id',
  openAiCompatibleSpeed: 1.1
});

// Aivis Cloudの例（SSMLサポート付き高品質日本語TTS）
aituber.updateVoiceService({
  engineType: 'aivisCloud',
  speaker: 'YOUR_SPEAKER_UUID', // Aivis Cloudの話者UUID
  apiKey: 'YOUR_AIVIS_CLOUD_API_KEY',
  // 高度な制御のためのオプションパラメータ
  emotionalIntensity: 1.0,     // 感情表現の強度（0.0-2.0）
  speakingRate: 1.0,           // 話速（0.5-2.0）
  outputFormat: 'wav'          // 出力形式: wav, flac, mp3, aac, opus
});

// MiniMaxの例（基本設定）
aituber.updateVoiceService({
  engineType: 'minimax',
  speaker: 'Japanese_IntellectualSenior', // または公式 system voice preset
  apiKey: 'YOUR_MINIMAX_API_KEY',
  groupId: 'YOUR_GROUP_ID', // legacy の任意 query parameter
  endpoint: 'global' // 'global' または 'china'を選択
});

// Unreal Speechの例
aituber.updateVoiceService({
  engineType: 'unrealSpeech',
  speaker: 'af_bella',
  apiKey: 'YOUR_UNREAL_SPEECH_API_KEY',
  unrealSpeechBitrate: '192k',
  unrealSpeechCodec: 'libmp3lame',
  unrealSpeechSpeed: 0.3,
});

// ElevenLabsの例
aituber.updateVoiceService({
  engineType: 'elevenLabs',
  speaker: 'YOUR_ELEVENLABS_VOICE_ID',
  apiKey: 'YOUR_ELEVENLABS_API_KEY',
  elevenLabsModel: 'eleven_flash_v2_5',
  elevenLabsOutputFormat: 'mp3_44100_128',
  elevenLabsLanguageCode: 'ja',
});

// GroupId は legacy の任意 query parameter です。

// エンドポイントについて：
// - 'global': グローバル向けAPI（デフォルト）
// - 'china': 中国国内向けAPI
```

これは、音声エンジンを異なるポートやリモートサーバーで実行している場合に便利です。

## AIプロバイダーシステム

AITuber OnAir Coreは拡張可能なプロバイダーシステムを採用しており、様々なAI APIとの連携が可能です。
現在はOpenAI API、OpenAI互換API、Gemini API、Gemini Nano
（Chrome Built-in AI）、Claude API、xAI API、Z.ai API、Kimi API、
OpenRouter API、DeepSeek API、Mistral API、Sakana AI、Sarashina、PLaMo が利用可能です。
もし利用したいAPIがあればPRやメッセージをください。

### 利用可能なプロバイダー

現在、以下のAIプロバイダーが組み込まれています：

- **OpenAI**: GPT-6.2 Sol/Astra、GPT-6.1 Sol/Terra、GPT-6 Astra/Sol/Luna、GPT-5系（Nano/Mini/Standard/5.1/5.4/5.5/5.6 Sol/Terra/Luna/5.4 Mini/5.4 Nano/5.4 Pro）、GPT-4.1（Mini/Nano含む）、GPT-4o、GPT-4o-mini、O3-mini、o1、o1-miniのモデルをサポート。GPT-5.6 系では `max` reasoning effort も利用可能。GPT-6.2 は `low`（初期値）と `medium` のみ選択可能
- **Gemini**: Gemini 3.8 Flash、Gemini 3.7 Flash、Gemini 3.6 Flash、Gemini 3.5 Flash / Flash-Lite、Gemini 3.1 Flash-Lite、Gemini 3.1 Pro Preview、Gemini 3 Flash Preview、Gemini 2.5 Pro、Gemini 2.5 Flash、Gemini 2.5 Flash Lite、Gemma 4 31B IT、Gemma 4 26B A4B IT などをサポート。Gemini 3.8 Flash と Gemini 3.7 Flash の `reasoning_effort` は `low`、従来の Flash 系は `minimal`、Pro 系は `low` をチャット向けのデフォルトにします。Gemini 3.8 Flash はネイティブ Gemini プロバイダー経由の Vision と tool calling にも対応します。Gemini 2.5 は引き続き `thinkingBudget` を使用します
- **Gemini Nano**: Chrome内蔵の `gemini-nano` モデルを API キー不要でサポート（Chrome 138+ かつ Prompt API のフラグ有効化が必要）
- **Claude**: Claude Haiku 5.5、Claude Fable 5、Claude Opus 5、Claude Sonnet 5、Claude Opus 4.8、Claude Opus 4.7、Claude Opus 4.6、Claude Opus 4.5、Claude Sonnet 4.6、Claude Sonnet 4.5、Claude Haiku 4.5 をサポートします。retired ID は source compatibility export として残しますが selector では案内しません。対応モデルでは `reasoning_effort` を Anthropic の `output_config.effort` として送信でき、パッケージの既定値は `low` です（API のデフォルトは `high`）
- **xAI**: Grok 4.6、Grok 4.5、Grok 4.3、Grok 4.20 系をサポート。Grok 4.6 は `low`、`medium`、`high`、`xhigh` を利用でき、既定は `low` です。Grok 4.5 も `low`、Grok 4.3 は低レイテンシ向けに `none` がデフォルトです。Grok 4.1 Fast は compatibility export のみです
- **DeepSeek**: first-class `deepseek` provider として DeepSeek V4 Flash / V4 Pro / Vision 対応の DeepSeek V4 Flash Vision Exp をサポート。各モデルでモデル別の `reasoning_effort` を利用でき、Core でも Chat の低レイテンシ向けデフォルト `none` を維持しつつ、対応する高い effort へ切り替えられます。現時点では thinking と tool calling を同一リクエストで併用できません
- **Mistral**: Vision 対応の Ministral 3 系（`ministral-3b-2512`、`ministral-8b-2512`、`ministral-14b-2512`）と、`mistral-small-latest`、`zai-glm-5-3-flash`、`mistral-large-latest` などの現行 generalist model をサポート。対応モデルでは adjustable reasoning も利用可能。Mistral Large 4（`mistral-large-4-0`）は一般提供で、推論レベルは公開していません。Mistral 経由の DeepSeek V4.1 Flash 1017（`deepseek-v4-1-flash-1017`）は画像入力対応のパブリックプレビューで、推論の制御はありません
このブラウザ例から API を直接呼び出せないプロバイダーは、選択を無効にしています。
現在は Sakana AI と Sarashina が該当します。Sarashina の API キーは保護された
バックエンドで管理し、Node.js などのサーバー環境から利用してください。

- **Sakana AI**: first-class `sakana` provider として Fugu（`fugu`）、正確な Fugu Ultra v1.1 ID（`fugu-ultra-v1.1`）、日本語特化かつ Vision 対応の Sakana Namazu（`sakana-namazu`）をサポート。Namazu は応答性重視で任意の thinking をデフォルト無効とし、chat template option から明示的に有効化できます。旧 alias は compatibility export として残します。ブラウザ例では CORS により disabled 表示にしています
- **Sarashina**: バックエンド専用の無償ベータ API。テキスト、streaming、tools に対応し、軽量な Nano が既定モデルです。Mini と Mini Thinking は明示して選べます。キーをサーバーで管理するため、ブラウザ例では選択を無効にします。返された assistant の暗号化 reasoning を会話履歴に保持してください。[API ドキュメント](https://docs.sarashina.ai/)、[データ利用規約](https://sarashina.ai/terms)。
- **PLaMo**: 既定モデルは `plamo-3.1-prime` です。`plamo-3.0-prime` は2027年1月31日の提供終了予定日まで明示的に指定できます。提供終了した 2.2 Prime の定数は互換用に残しています。
- **Z.ai**: GLM-5.3、Vision 対応の GLM-5.3 Flash、GLM-5.2、GLM-5.1、GLM-5/GLM-5-Turbo（テキスト専用）、GLM-5V-Turbo（Vision 対応）、GLM-4.7、GLM-4.7 Flash/FlashX、GLM-4.6、GLM-4.6V、GLM-4.6V Flash/FlashX をサポート。GLM-5.3 系は thinking 常時有効で `low`、`high`、`max` のみを公開し、応答性重視で最小の `low` を既定値にします。GLM-5.2 は引き続き `none` が既定値です
- **Kimi**: Kimi K3.1 Pro（`kimi-k3.1-pro`、既定）、K3.1 Pro Highspeed、K3は画像入力と推論レベル`low` / `high` / `max`に対応します。パッケージ既定は`low`、API既定は`max`です。K2系は非推奨ですが、保存済み設定向けに定数を残します。無効化できるK2のthinkingは既定で無効、K2.7 Code系は有効のままです。
- **OpenRouter**: Auto Router / Auto Router Beta、Fusion、latest 系 alias、OpenAI GPT-5.6、Claude Fable 5 / Sonnet 5 / Opus 5 / Opus 4.8、Gemini 3.7 / 3.6 / 3.5、Z.ai GLM-5.3 / GLM-5.3 Flash / GLM-5.2、xAI Grok 4.6 / 4.5、Kimi K3 / Kimi K2.6、Qwen3.8 Flash、KAT-Coder V2.5、DeepSeek V4 Flash / V4 Flash Vision Exp / V4 Pro 0813 を含むキュレーション済みモデル一覧をサポート。モデル別の Vision / reasoning control と低レイテンシ既定を引き継ぎ、catalog に存在しない ID は compatibility export のみとします
- **OpenAI-Compatible**: 任意の OpenAI 互換 Chat Completions endpoint をサポートし、Vision 対応は endpoint / model の応答まで `unknown` として扱います

OpenRouterのfree-tierモデル検出には、
`@aituber-onair/core` から `refreshOpenRouterFreeModels` も利用できます
（`@aituber-onair/chat` からの再エクスポート）。

### プロバイダーの指定方法

`AITuberOnAirCore`のインスタンス化時に、使用するプロバイダーを指定することができます：

```typescript
const aituberCore = new AITuberOnAirCore({
  chatProvider: 'openai', // プロバイダー名を指定
  apiKey: 'your-api-key',
  model: 'gpt-4o-mini', // 省略可能（省略時はデフォルトモデル「gpt-4o-mini」が使用されます）
  // その他のオプション...
});
```

### モデル固有の機能制限

各AIモデルは異なる機能をサポートしています。例えば：

- **GPT-4o**, **GPT-4o-mini**: テキストチャットと画像処理（Vision）の両方をサポート
- **O3-mini**: テキストチャットのみサポート（画像処理は非対応）
- **GPT-5.4 Pro**: Responses API専用（Chat Completions APIは利用不可）
- **GPT-5.5 Pro**: OpenAI のドキュメント上でストリーミング非対応のため、ストリーミング前提の通常チャットフローを持つ supported models には含めていません

このため、モデル選択時には注意が必要です。サポートされていない機能を使用しようとすると、明示的なエラーが発生します。

`openai-compatible` については、任意の local / self-hosted endpoint を事前に
判定できないため、Vision 対応は `unknown` として扱われます。画像送信自体は
許可されますが、未対応の endpoint / model では実行時に upstream API の
エラーになります。

**注意**: モデルを指定しない場合、デフォルトでは「gpt-4o-mini」が使用されます。このモデルはテキストチャットと画像処理の両方をサポートしています。

### 異なるモデルの併用

テキストチャットと画像処理で異なるモデルを使用したい場合は、`visionModel`オプションを使用できます：

```typescript
const aituberCore = new AITuberOnAirCore({
  apiKey: 'your-api-key',
  chatProvider: 'openai',
  model: 'o3-mini',       // テキストチャット用 
  visionModel: 'gpt-4o',  // 画像処理用
  // その他のオプション...
});
```

これにより、テキストチャットには軽量なモデルを使用し、画像処理が必要な場合のみ高機能なモデルを使用するといった最適化が可能になります。

注意: `visionModel` を指定する際は、Vision機能をサポートするモデルを選択してください。組み込みプロバイダーでは初期化時に検証されます。`openai-compatible` では `unknown` 扱いとなるため、リクエスト自体は許可され、Vision 非対応なら実行時に endpoint 側でエラーになります。

この状態を UI に反映したい場合は、`@aituber-onair/core` から再公開されている
capability helper を利用できます。

```typescript
import { ChatServiceFactory, type VisionSupportLevel } from '@aituber-onair/core';

const visionSupport: VisionSupportLevel =
  ChatServiceFactory.getVisionSupportLevelForModel(
    'openai-compatible',
    'local-model',
  );
// 'supported' | 'unsupported' | 'unknown'
```

### 利用可能なプロバイダーとモデルの取得

プログラム内で利用可能なプロバイダーとモデルを取得することができます：

```typescript
// 利用可能なすべてのプロバイダーを取得
const providers = AITuberOnAirCore.getAvailableProviders();

// 特定のプロバイダーでサポートされているモデルを取得
const models = AITuberOnAirCore.getSupportedModels('openai');
```

### カスタムプロバイダーの作成

新しいAIプロバイダーを追加するには、`ChatServiceProvider`インターフェースを実装したクラスを作成し、`ChatServiceFactory`に登録します：

```typescript
import { ChatServiceFactory } from 'aituber-onair-core';
import { MyCustomProvider } from './MyCustomProvider';

// カスタムプロバイダーを登録
ChatServiceFactory.registerProvider(new MyCustomProvider());

// 登録したプロバイダーを使用
const aituberCore = new AITuberOnAirCore({
  chatProvider: 'myCustomProvider',
  apiKey: 'your-api-key',
  // その他のオプション...
});
```

## Agent SDKプロバイダー（Codex / Claude Agent SDK / Copilot）

Agent SDKプロバイダーはAPIキーではなく、ローカルのサブスクリプション認証を
使用します。Node.js専用の`@aituber-onair/core/agent`エントリから利用でき、
ブラウザアプリが読み込み・登録しないようmainエントリからは分離されています。

`./agent`サブパスはpackage `exports`を通して解決されます。TypeScript利用側では
`moduleResolution: "node16"`、`"nodenext"`、`"bundler"`のいずれかが必要で、
従来の`"node"`では解決できません。これは`@aituber-onair/chat/agent`と同じ要件です。

アプリで使用するプロバイダーに対応するSDKパッケージだけをインストールしてください。

```bash
npm install @aituber-onair/core @openai/codex-sdk
# または
npm install @aituber-onair/core @anthropic-ai/claude-agent-sdk
# または
npm install @aituber-onair/core @github/copilot-sdk
```

現在の対応は、`codex-sdk`が`@openai/codex-sdk`、
`claude-agent-sdk`が`@anthropic-ai/claude-agent-sdk`、
`copilot-sdk`が`@github/copilot-sdk`です。これらのSDKは動的に読み込まれ、
`@aituber-onair/core`の依存関係には含まれません。

単独のチャットサービスだけが必要な場合は`createAgentChatService`を使います。

```typescript
import { createAgentChatService } from '@aituber-onair/core/agent';

const service = createAgentChatService('codex-sdk', {
  workingDirectory: process.cwd(),
  skipGitRepoCheck: true,
});

const result = await service.chatOnce(
  [{ role: 'user', content: '短いニュース見出しを1つ作ってください。' }],
  false,
);
```

同じエントリが`AITuberOnAirCore`用のプロバイダーも登録するため、Core全体の
フローでもAPIキーは不要です。

```typescript
import { AITuberOnAirCore } from '@aituber-onair/core/agent';

const core = new AITuberOnAirCore({
  chatProvider: 'codex-sdk',
  chatOptions: {
    systemPrompt: 'あなたは簡潔なニュースキャスターです。',
  },
  providerOptions: {
    workingDirectory: process.cwd(),
    skipGitRepoCheck: true,
  },
  voiceOptions: {
    engineType: 'aivisSpeech',
    speaker: '888753760',
  },
});

await core.processChat('今日は何を取り上げますか？');
```

現在の制限はAgent SDKプロバイダー群に共通します。Node.js・テキストチャット専用で、
Coreのtools、Vision chat、MCP serversには対応していません。ストリーミング可否は
chat providerのcapability metadataに従い、現在Codex SDKは完了応答を返し、
Claude Agent SDKとCopilot SDKは各SDKが出力する部分テキストを転送できます。
Coreのメモリ要約はAgent SDKプロバイダーでは利用できず、
`memoryOptions.enableSummarization`を有効にすると初期化時に明確なエラーを返します。
SDKパッケージが未インストール、またはローカル認証が利用できない場合は、
元のSDKエラー詳細を含む実行時エラーを返します。

## メモリと永続化

AITuberOnAirCoreには、長時間の会話文脈を維持するためのメモリ機能が組み込まれています。このメモリ機能を使うことで、AIはユーザとの会話履歴を要約して記憶し、一貫性のある応答を生成できます。

APIベースのプロバイダーでは、メモリ要約にも通常のチャットと同じプロバイダー、モデル、エンドポイント、APIキーを使います。

### 外部メモリで視聴者ごとの記憶を使う

`memoryProvider` を指定すると、Core は返答前に記憶を検索し、`assistantResponse` の発行後にそのターンの会話を渡します。Agent SDK でも利用できます。Core 自体は `@aituber-onair/memory` に依存しません。アダプターを使う場合はアプリに両パッケージを導入してください。

次の Node.js の例では、保存したプロフィールを検索します。返答後に会話から記憶を抽出する場合は、`createCoreMemoryProvider` の `pipeline` に `AsyncMemoryPipeline` を渡してください。

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider, PersonalMemoryEngine } from '@aituber-onair/memory';

const engine = new PersonalMemoryEngine();
await engine.upsertProfile({
  scope: 'viewer', entityId: 'A', key: 'instrument', value: 'piano',
});

const core = new AITuberOnAirCore({
  apiKey: process.env.OPENAI_API_KEY,
  chatOptions: { systemPrompt: 'You host a music show.' },
  memoryProvider: createCoreMemoryProvider({
    engine,
    defaultScope: 'viewer',
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});

await core.processChat('Any jazz recommendations?', { entityId: 'A' });
core.clearChatHistory();
await core.processChat('What did we discuss?', { entityId: 'B' });
```

`entityId` はアプリで確認した視聴者 ID を**毎回**渡してください。画像付きの質問では `processVisionChat(imageDataUrl, prompt, { entityId: 'A' })` と指定します。ID も既定値もない場合、アダプターは他の視聴者の記録も検索します。ID で分けられるのは外部メモリです。会話履歴と組み込みの要約は同じ Core 内で共有されるため、個別の会話を並行して扱う場合はインスタンスを分けてください。

`clearChatHistory()` は会話履歴と組み込みの `MemoryManager` の要約を消去し、既定では外部メモリを残します。`clearChatHistory({ clearMemoryProvider: true })` はプロバイダーに `clear()` があれば呼び出します。**このアダプターでは全視聴者の記憶が消えます。** 毎回消去するにはコンストラクターで `clearMemoryProviderOnReset: true` を指定します。その場合も `{ clearMemoryProvider: false }` を渡した回は外部メモリを残せます。メソッドは消去の完了を待たずに戻り、プロバイダーのエラーは `AITuberOnAirCoreEvent.ERROR` で通知します。

### メモリの種類

メモリには3つの種類があります：

1. **短期メモリ（Short-term memory）**：
   - 会話開始から**1分後**に生成
   - 直近の会話内容を詳細に記憶

2. **中期メモリ（Mid-term memory）**：
   - 会話開始から**4分後**に生成
   - 短期記憶よりやや長い時間範囲の要点を記憶

3. **長期メモリ（Long-term memory）**：
   - 会話開始から**9分後**に生成
   - 会話全体のテーマや重要な情報を記憶

これらのメモリはAIへのプロンプトに自動的に追加され、AIが過去の文脈を踏まえた回答をできるようにサポートします。

### メモリの永続化

AITuberOnAirCoreはメモリの永続化をプラグイン可能な設計にしています。これにより、アプリケーションを再起動してもAIが会話の文脈を記憶し続けることができます。

#### MemoryStorageインターフェース

永続化のための抽象インターフェースとして`MemoryStorage`が提供されています：

```typescript
interface MemoryStorage {
  load(): Promise<MemoryRecord[]>;
  save(records: MemoryRecord[]): Promise<void>;
  clear(): Promise<void>;
}
```

#### 標準実装

標準では以下の実装が提供されています：

1. **LocalStorageMemoryStorage**：
   - WebブラウザのLocalStorageを使用した永続化
   - 容量制限はありますが、簡易的な用途に最適

2. **IndexedDBMemoryStorage** (開発予定)：
   - WebブラウザのIndexedDBを使用した永続化
   - より大きな容量と複雑なデータ構造をサポート

#### 独自のストレージ実装

独自のストレージ実装を作成するには、`MemoryStorage`インターフェースを実装するだけです：

```typescript
class CustomMemoryStorage implements MemoryStorage {
  async load(): Promise<MemoryRecord[]> {
    // カスタムストレージからメモリレコードを読み込む
    return customStorage.getItems();
  }
  
  async save(records: MemoryRecord[]): Promise<void> {
    // カスタムストレージにメモリレコードを保存
    await customStorage.setItems(records);
  }
  
  async clear(): Promise<void> {
    // カスタムストレージのメモリレコードをクリア
    await customStorage.clear();
  }
}
```

### メモリ機能の設定

メモリ機能を有効化して永続化を設定するには、AITuberOnAirCoreの初期化時に以下のオプションを指定します：

```typescript
import { AITuberOnAirCore } from './lib/aituber-onair-core';
import { createMemoryStorage } from './lib/aituber-onair-core/utils/storage';

// メモリストレージの作成（LocalStorage使用）
const memoryStorage = createMemoryStorage('myapp.aiMemoryRecords');

// AITuberOnAirCoreの初期化
const aiTuber = new AITuberOnAirCore({
  // 他のオプション...
  
  // メモリオプション
  memoryOptions: {
    enableSummarization: true,
    shortTermDuration: 60 * 1000, // 1分（ミリ秒）
    midTermDuration: 4 * 60 * 1000, // 4分
    longTermDuration: 9 * 60 * 1000, // 9分
    maxMessagesBeforeSummarization: 20, // 要約前の最大メッセージ数
    maxSummaryLength: 256, // 要約の最大文字数
    memoryRetentionPeriod: 60 * 60 * 1000, // メモリの保持期間（1時間）
  },
  
  // 永続化ストレージ
  memoryStorage: memoryStorage,
});
```

### メモリ関連のイベント

メモリ機能には以下のイベントが発生します：

- `memoriesLoaded`：ストレージからメモリが読み込まれたとき（AITuberOnAirCoreEvent.MEMORY_LOADED に対応）
- `memoryCreated`：新しいメモリが作成されたとき（AITuberOnAirCoreEvent.MEMORY_CREATED に対応）
- `memoriesRemoved`：メモリが削除されたとき（AITuberOnAirCoreEvent.MEMORY_REMOVED に対応）
- `memoriesSaved`：メモリがストレージに保存されたとき（AITuberOnAirCoreEvent.MEMORY_SAVED に対応）
- `storageCleared`：ストレージがクリアされたとき（AITuberOnAirCoreEvent.STORAGE_CLEARED に対応）

これらのイベントは直接`MemoryManager`インスタンスから発行されますが、最新のバージョンではAITuberOnAirCoreからも同様のイベントが発行されるため、通常はAITuberOnAirCoreのイベントを使用することをお勧めします。

#### AITuberOnAirCoreイベントの利用

AITuberOnAirCoreからもメモリ関連のイベントが発行されるようになりました：

```typescript
// メモリとチャット履歴関連のイベントリスナーの設定例
aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_SET, (messages) => {
  console.log('チャット履歴が設定されました:', messages.length);
  // UIの更新処理など
});

aituber.on(AITuberOnAirCoreEvent.CHAT_HISTORY_CLEARED, () => {
  console.log('チャット履歴がクリアされました');
  // UIのクリア処理など
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_CREATED, (memory) => {
  console.log(`新しいメモリが作成されました: ${memory.type}`);
  // メモリ作成通知UIの表示など
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_REMOVED, (memoryIds) => {
  console.log('メモリが削除されました:', memoryIds);
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => {
  console.log('メモリがロードされました:', memories.length);
  // ロードされたメモリ情報をUIに表示するなど
});

aituber.on(AITuberOnAirCoreEvent.MEMORY_SAVED, (memories) => {
  console.log('メモリが保存されました:', memories.length);
  // 保存完了通知を表示するなど
});

aituber.on(AITuberOnAirCoreEvent.STORAGE_CLEARED, () => {
  console.log('ストレージがクリアされました');
});
```

これらのイベントを利用することで、メモリ状態の変化をUIに反映したり、デバッグ情報を表示したりすることができます。

### メモリのクリーンアップ

長期間使用していると、メモリレコードがストレージ容量を圧迫する可能性があります。AITuberOnAirCoreには自動的に古いメモリを削除する機能があります：

- `cleanupOldMemories`メソッドは、設定された保持期間（デフォルト1時間）より古いメモリレコードを削除します
- このメソッドはユーザー発話の処理時に自動的に呼び出されます

手動でクリーンアップを行う場合は以下のようにできます：

```typescript
// チャット履歴と組み込みの要約をクリア
aiTuber.clearChatHistory();

// または、内部アクセスを使用して（非推奨）
const memoryManager = aiTuber['memoryManager'];
if (memoryManager) {
  await memoryManager.cleanupOldMemories();
}
```

## 応用例

- [biim形式の解説動画（Node）](./examples/node-biim-explainer/README.ja.md)：JSON台本から1〜2人のキャラクター、映像・画像、情報欄を配置したMP4を生成します。
- [ゆっくり解説動画（Node）](./examples/node-yukkuri-explainer/README.ja.md)：2人の会話台本をMP4に変換します。
- [実行できるサンプルの一覧](../../docs/examples.ja.md)

### Vision（画像入力）の処理

```typescript
// 画像のDataURLを取得（例：カメラキャプチャなど）
const imageDataUrl = captureScreenshot();

// 基本的なVision処理（デフォルトプロンプトを使用）
await aituber.processVisionChat(imageDataUrl);

// カスタムプロンプトを指定したVision処理
await aituber.processVisionChat(
  imageDataUrl,
  '配信画面の内容を分析して、視聴者が楽しめるようなコメントをしてください。'
);
```

### 要約プロンプトのカスタマイズ

```typescript
// カスタム要約プロンプトを使用して初期化
const aiTuberCore = new AITuberOnAirCore({
  openAiKey: 'your_api_key',
  chatOptions: { /* ... */ },
  memoryOptions: {
    enableSummarization: true,
    // その他のメモリ設定
    summaryPromptTemplate: '以下の会話を{maxLength}文字以内で要約し、重要なポイントを強調してください。',
  },
  });
```

### チャット履歴から一度限りのコンテンツ生成

`generateOneShotContentFromHistory`メソッドを使用すると、提供されたメッセージ履歴に基づいて独立したコンテンツを生成できます。内部のチャット履歴には影響せず、ブログ記事、レポート、要約、その他の既存の会話から派生したコンテンツの作成に最適です。

```typescript
// 使用したい会話履歴を定義
const conversationHistory: Message[] = [
  { role: 'user', content: '今日の配信はどうでしたか？', timestamp: Date.now() },
  { role: 'assistant', content: '最高でした！1000人以上の視聴者がいました。', timestamp: Date.now() },
  { role: 'user', content: '一番人気だったコーナーは何ですか？', timestamp: Date.now() },
  { role: 'assistant', content: '料理コーナーが最も盛り上がりました！', timestamp: Date.now() },
];

// 会話からブログ記事を生成
const blogPost = await aituber.generateOneShotContentFromHistory(
  'このライブ配信についての会話を要約して、短いブログ記事を書いてください。',
  conversationHistory
);
console.log(blogPost);

// サマリーレポートを生成
const summary = await aituber.generateOneShotContentFromHistory(
  'この会話から重要なポイントを抜き出して、簡潔な要約レポートを作成してください。',
  conversationHistory
);
console.log(summary);

// SNS用コンテンツを生成
const snsPost = await aituber.generateOneShotContentFromHistory(
  'この会話を基に、今日の配信の成功を祝うSNS用の投稿を作成してください。',
  conversationHistory
);
console.log(snsPost);
```

**主な利点：**
- **独立した動作**: 現在のチャットセッションを変更したり干渉したりしません
- **柔軟な入力**: 任意のメッセージ履歴配列で動作します
- **多用途**: ブログ記事、レポート、要約、SNSコンテンツなどに対応
- **再利用可能**: 異なるプロンプトと履歴で何度でも呼び出せます

### 音声再生の同期処理

```typescript
// 音声再生の完了を待機する例（handleSpeakAi関数を使用）
async function playSequentially() {
  // リスナー（視聴者）の音声再生を待機
  await handleSpeakAi(
    listenerScreenplay,
    listenerVoiceType,
    listenerSpeaker,
    openAiKey
  );
  
  console.log('リスナーの音声再生が完了しました');
  
  // AIアバターの応答処理
  await aituber.processChat(text);
}
```

## 既存アプリケーションとの統合

AITuberOnAirCoreは、既存のアプリケーションに比較的容易に統合できます。例えば：

1. アプリケーション起動時にAPIキーなどの設定があれば初期化
2. イベントリスナーを設定して処理の各段階をキャッチ
3. ユーザー入力やVision入力時に適切なメソッドを呼び出し

```typescript
// App.tsxなどでの統合例
useEffect(() => {
  // 既にAITuberOnAirCoreが初期化されている場合は、イベントリスナーを設定
  if (aituberOnairCore) {
    // 以前のリスナーをクリア
    aituberOnairCore.offAll();
    
    // 新しいリスナーを設定
    aituberOnairCore.on(AITuberOnAirCoreEvent.PROCESSING_START, () => {
      setChatProcessing(true);
      setAssistantMessage('読み込み中...');
    });

    aituberOnairCore.on(AITuberOnAirCoreEvent.ASSISTANT_PARTIAL, (text) => {
      setAssistantMessage((prev) => {
        if (prev === '読み込み中...') return text;
        return prev + text;
      });
    });
    
    // その他のイベントリスナー...
  }
}, [aituberOnairCore]);
```

実際のアプリケーションでは、音声エンジン設定の変更時にAITuberOnAirCoreの設定も更新したり、メモリ機能の有効/無効を切り替えたりするなど、より細かい連携を行うことができます。

AITuberOnAirCoreはAITuber OnAirのコアコンポーネントとして最適化されていますが、このように独自に組み込んでAITuberアプリの開発に利用することが可能です。

## テストと開発

AITuberOnAirCoreは包括的なテストスイートを備えており、ライブラリの品質と安定性を保証します。

### テストの構造

テストは以下のディレクトリ構造で管理されています：

```
tests/
├── core/         # コアコンポーネントのテスト
├── services/     # サービス（音声、チャットなど）のテスト
├── utils/        # ユーティリティ関数のテスト
└── README.md     # テスト関連の詳細な説明
```

### テストの命名規則

- テストファイルは `.test.ts` の接尾辞を使用します（例：`AITuberOnAirCore.test.ts`）
- 各ソースファイルに対応するテストファイルが作成されるべきです

### テストの実行方法

テストはVitestを使用して実行します：

```bash
# AITuberOnAirCoreのルートディレクトリに移動
cd src/lib/aituber-onair-core

# すべてのテストを実行
npm test

# 監視モードでテストを実行（ファイル変更時に自動再実行）
npm run test:watch

# カバレッジレポート付きでテスト実行
npm run test:coverage
```

### テストの書き方

テストを書く際は以下の原則に従ってください：

1. Arrange-Act-Assertパターンを使用する
2. 外部依存関係は適切にモック化する
3. テストは独立して分離されているようにする
4. 成功ケースだけでなくエラーケースもテストする

テスト例：

```typescript
import { describe, it, expect } from 'vitest';
import { AITuberOnAirCore } from '../../core/AITuberOnAirCore';

describe('AITuberOnAirCore', () => {
  describe('constructor', () => {
    it('有効なオプションで初期化できること', () => {
      // Arrange
      const options = { /* ... */ };
      
      // Act
      const instance = new AITuberOnAirCore(options);
      
      // Assert
      expect(instance).toBeDefined();
    });
  });
});
```

### テストカバレッジの要件

以下の部分については特に高いテストカバレッジを目指しています：

- コア機能
- 公開API
- エッジケース
- エラー処理

### 開発環境のセットアップ

開発とテストには以下のツールが必要です：

1. Node.js（v20以上）
2. npm（v10以上）

```bash
# 依存関係のインストール
npm install

# テストの実行
npm test
```

## メモリイベントの移行ガイド

### v0.8.0での変更点

バージョンv0.8.0では、内部の`MemoryManager`コンポーネントから発行されるメモリ関連のイベントをすべてメイン`AITuberOnAirCore`インスタンスに転送するよう、イベントシステムを統一しました。これにより、すべてのイベントを一箇所でリッスンできるより一貫性のあるAPIが実現しました。

### 変更内容

- 以前：メモリ関連のイベント（`memoriesLoaded`、`memoryCreated`など）は内部の`MemoryManager`インスタンスからのみ発行され、このコンポーネントに直接アクセスする必要がありました。
- 現在：これらのイベントは標準化された`AITuberOnAirCoreEvent`列挙型の値としてメイン`AITuberOnAirCore`インスタンスからも発行されます。

### 移行方法

以前、メモリイベントをリッスンするために`MemoryManager`に直接アクセスしていた場合：

```typescript
// 古いアプローチ（非推奨）
const memoryManager = aituber['memoryManager'];
if (memoryManager) {
  memoryManager.on('memoriesLoaded', (memories) => {
    console.log('メモリがロードされました:', memories.length);
  });
}
```

コードを更新して、メインのAITuberOnAirCoreインスタンスを使用してください：

```typescript
// 新しいアプローチ（推奨）
aituber.on(AITuberOnAirCoreEvent.MEMORY_LOADED, (memories) => {
  console.log('メモリがロードされました:', memories.length);
});
```

### イベントマッピング

内部のMemoryManagerイベントとAITuberOnAirCoreEventの値の対応は以下の通りです：

| MemoryManagerイベント | AITuberOnAirCoreEvent |
|-----------------------|----------------------|
| `memoriesLoaded`      | `MEMORY_LOADED`      |
| `memoryCreated`       | `MEMORY_CREATED`     |
| `memoriesRemoved`     | `MEMORY_REMOVED`     |
| `memoriesSaved`       | `MEMORY_SAVED`       |
| `storageCleared`      | `STORAGE_CLEARED`    |

さらに、以下の新しいイベントが追加されました：

| 新しいイベント               | 説明                        |
|------------------------------|---------------------------|
| `CHAT_HISTORY_SET`           | チャット履歴が設定された時   |
| `CHAT_HISTORY_CLEARED`       | チャット履歴がクリアされた時 |

### 新しいアプローチの利点

- **シンプルなAPI**：すべてのイベントが単一のエントリーポイントから利用可能
- **型安全性**：列挙型の値を使用することでTypeScriptのサポートが向上
- **抽象化**：内部実装の詳細が適切に隠蔽されている
- **一貫性**：すべてのイベントが同じパターンに従う
- **ドキュメント**：イベントが列挙型の値と共に明確に文書化されている

### これによりコードは壊れますか？

イベントをリッスンするために`MemoryManager`インスタンスに直接アクセスしていた場合、コードは引き続き機能しますが、この方法は非推奨とみなされます。将来の互換性のために、新しいアプローチへの移行をお勧めします。

## 公開済みモデルの更新

Core は Chat 0.66.0 の新モデルと非推奨モデルの定数を再公開します。
`MODEL_GPT_6_1_TERRA`、`MODEL_KIMI_K3_1_PRO`、
`MODEL_KIMI_K3_1_PRO_HIGHSPEED`、`KIMI_DEPRECATED_MODELS` などが使えます。
新規設定の OpenAI と OpenRouter の既定値は、それぞれ `gpt-5.6-luna` と
`google/gemma-4-31b-it:free` です。非推奨定数は互換性のため残し、モデル選択肢からは除外します。

Voice 0.29.0 の既定値は Gemini の `gemini-3.8-flash-tts` と Cartesia の
`sonic-3.6` です。React サンプルは OpenAI TTS のモデル別音声選択と提供終了の案内、
OpenRouter 経由の ElevenLabs v4/v4 Turbo の音声一覧と MP3 再生に対応します。
保存済みの旧 Gemini TTS モデルの明示指定は維持します。
各プロバイダーの制約は [Voice の説明](../voice/README_ja.md)を参照してください。

### Chat 0.67.0・Voice 0.30.0 の反映

`MODEL_PLAMO_3_1_PRIME` と `MODEL_MISTRAL_LARGE_4_0`（公開プレビュー）をCoreから利用できます。Kimiの新規設定は`kimi-k3.1-pro`と推論レベル`low`を使います。非推奨のK2系とMistral Large 3も定数のexportを残し、保存済みの選択を維持します。推論設定を省略した場合はChatが対応する最小のレベルを使い、高いレベルは明示指定で選べます。

Deepgramの日本語音声は`flux-ayumi-ja`、`flux-hayato-ja`、`flux-nozomi-ja`、`flux-sayaka-ja`です。TTS設定を持つ全10 Reactサンプルでは、Haleyと日本語4音声をカタログ取得前から選べます。音声一覧は`language: 'en'`または`language: 'ja'`で絞り込めます。日本語音声のMP3出力と話速は実APIでは未検証で、話速の対応は言語・モデルによって異なります。

### Sarashina and reasoning defaults

Core 0.26.40、Chat 0.78.0、Voice 0.34.0 を使用します。Sarashina は Sakana AI と同様、
ブラウザで新しく選べない状態で表示します。アバター例の保存済みプロバイダー、モデル、キーは維持します。Basic はカタログ設定と Aniwaffle のモデル、音声、エンドポイントを保存します。
バックエンドではテキスト専用の `sarashina3-nano`（既定）、`sarashina3-mini`、
`sarashina3.2-mini-thinking` を利用できます。Guard はモデレーション専用なので含めません。
無償ベータで、[利用条件とデータ利用規約](https://sarashina.ai/terms)が適用されます。

Claude Opus 5.5 は `low`、OpenRouter の新たに24件のプロファイルが付いたモデルは、
Chat が定める利用可能な最小の effort を引き継ぎます。明示した重い設定は維持します。
アバター例は Claude / OpenRouter の effort を独自に上書きしません。
Gemini 2.5 は generateContent で thinking budget を使うため、従来の動作を維持します。
実際の推論やブラウザのレイアウトは未検証です。
