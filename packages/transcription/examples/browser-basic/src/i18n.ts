export const DISPLAY_LANGUAGES = ['en', 'ja'] as const;

export type DisplayLanguage = (typeof DISPLAY_LANGUAGES)[number];

const englishMessages = {
  compatibleProvider: 'OpenAI-compatible server',
  compatiblePreset: 'Preset',
  compatiblePresetManual: 'Enter manually',
  compatiblePresetHint:
    'Defaults of servers verified with this sample. If you would like a preset added, please send a pull request.',
  compatibleServerUrl: 'Server URL',
  compatibleEndpoint: 'Requests go to',
  compatibleInvalidUrl: 'Enter a valid HTTP(S) server URL.',
  compatibleModel: 'Model (optional)',
  compatibleModelHint:
    'Leave blank to use the server default, or enter an ID from GET /v1/models. Some servers require a model.',
  compatibleApiKey: 'API key (optional)',
  compatibleApiKeyPlaceholder:
    'Leave blank when authentication is not required',
  compatibleKeyNotice:
    'Audio and any API key are sent directly to the server URL above. Use only a trusted server and your own key. Avoid shared devices; keep application keys on a backend in production.',
  compatiblePrompt: 'Prompt (optional)',
  compatiblePromptHint:
    'Recognition context, if supported by the server and model.',
  compatibleCorsHint:
    "Allow this page's origin in the server's CORS settings. Server-specific examples are in the local STT guide. Origin:",
  compatibleBatchHint:
    'Final results only, after each utterance. No WebGPU is needed. Use HTTPS or localhost for microphone access.',

  pageTitle: 'AITuber OnAir Transcription',
  metaDescription: 'Minimal browser example for @aituber-onair/transcription',
  displayLanguage: 'Language',
  heroTitle: 'Try microphone transcription',
  heroCopy:
    'Transcribe microphone audio with Web Speech, OpenAI Realtime, Gemini Live, Local Whisper, Haas, chibi-asr, or an OpenAI-compatible server. Results are not submitted as chat messages automatically.',
  sessionSettings: 'Transcription settings',
  checkingSupport: 'Checking availability',
  browserSupported: 'Available',
  unsupported: 'Unavailable',
  provider: 'Transcription provider',
  recognitionLanguage: 'Recognition language',
  webSpeechHint: 'Availability and recognition quality vary by browser.',
  openAIApiKey: 'OpenAI API key',
  openAIApiKeyPlaceholder: 'Enter your OpenAI API key',
  openAIApiKeyHint: 'Use a key from your own OpenAI account.',
  browserByokNotice:
    'This example connects to OpenAI directly from your browser. Avoid using it on a shared device.',
  expectedLanguages: 'Transcription languages',
  commaSeparatedLanguages:
    'Comma-separated language codes (for example: ja,en)',
  delay: 'Transcription delay',
  delayMinimal: 'Minimal',
  delayLow: 'Low',
  delayMedium: 'Medium',
  delayHigh: 'High',
  delayExtraHigh: 'Extra high',
  keywords: 'Recognition keywords',
  keywordsValue: 'OpenAI, realtime transcription',
  keywordsHint:
    'Comma-separated. The characters < and > and line breaks are not allowed.',
  contextPrompt: 'Conversation context',
  contextPromptValue: 'An English conversation recorded through a microphone.',
  openAICost:
    'OpenAI usage may be billed while transcription is running, including during silence.',
  geminiApiKey: 'Gemini API key',
  geminiApiKeyPlaceholder: 'Enter your Gemini API key',
  geminiApiKeyHint: 'Use a key from your own Google AI Studio account.',
  geminiBrowserByokNotice:
    'This example connects to Gemini directly from your browser. Avoid using it on a shared device. Production apps should use a backend-issued ephemeral token.',
  geminiLanguages: 'Language hints',
  geminiLanguagesHint:
    'Optional comma-separated BCP 47 codes (for example: ja-JP,en-US). Leave blank for automatic detection.',
  geminiKeywords: 'Custom vocabulary',
  geminiKeywordsValue: 'AITuber OnAir, Gemini',
  geminiKeywordsHint:
    'Comma-separated names or technical terms. Up to 1,000 terms are accepted; 100 or fewer is recommended.',
  geminiMode: 'Transcription mode',
  geminiModeVerbatim: 'Verbatim',
  geminiModeSmart: 'Smart',
  geminiModeHint:
    'Smart mode removes fillers and formats the result for readability.',
  geminiCost:
    'Gemini usage may be billed while transcription is running. A Live Transcribe connection is limited to 10 minutes.',
  haasProvider: 'Haas · Japanese',
  chibiProvider: 'chibi-asr · Japanese',
  haasNotice:
    'Japanese only. The first run downloads Haas-ja v1.5 Ternary (168.05 MiB) and the WASM runtime (23 MiB). Audio stays in this browser. Pause after speaking to see the result.',
  chibiNotice:
    'Experimental Japanese recognition. Audio stays on this device. The model downloads on first use. Pause after speaking to see the final text.',
  chibiPrecision: 'Model precision',
  haasMode: 'Transcription mode',
  haasVerbatim: 'Verbatim · Keep fillers',
  haasIntended: 'Intended · Smooth out corrections',
  haasDevice: 'Inference device',
  haasAuto: 'Auto (prefer WebGPU)',
  haasFile: 'Try an audio file instead',
  haasFileHint: 'Up to 30 seconds and 20 MiB. No microphone permission needed.',
  haasRun: 'Transcribe file',
  haasRunning: 'Transcribing file…',
  haasInvalid: 'Choose a playable audio file up to 30 seconds and 20 MiB.',
  haasEmpty: 'No speech detected.',
  localWhisperLanguage: 'Language hint',
  localWhisperLanguageHint:
    'Optional BCP 47 language code. Leave blank for automatic detection.',
  localWhisperSilence: 'End silence (ms)',
  localWhisperSilenceHint:
    'Minimum 150 ms. Lower values finalize speech sooner.',
  localWhisperModel: 'Model',
  localWhisperModelTinyHint:
    'Lightweight, about 122 MB, with lower recognition quality.',
  localWhisperModelBaseHint:
    'About 209 MB, balancing recognition quality and speed.',
  localWhisperModelSmallHint:
    'About 589 MB, practical recognition quality; inference can be slow depending on the GPU.',
  localWhisperNotice:
    'WebGPU is required. Larger models download more data on first use and infer more slowly. Microphone audio stays in this browser.',
  liveOutput: 'Transcription results',
  startMicrophone: 'Start transcription',
  stop: 'Stop',
  clear: 'Clear',
  interim: 'In progress',
  waitingForAudio: 'Waiting for audio…',
  finalUtterances: 'Final results',
  noFinalTranscript: 'No final results yet.',
  stateIdle: 'Idle',
  stateConnecting: 'Connecting',
  stateListening: 'Listening',
  stateStopping: 'Stopping',
  stateError: 'Error',
  stateDisposed: 'Disposed',
  progressDownloadModel: 'Downloading selected model (first use only)',
  progressInitializeModel: 'Initializing model',
  errorUnsupportedProvider:
    'The selected transcription provider is unavailable in this browser.',
  errorInsecureContext: 'Microphone transcription requires HTTPS or localhost.',
  errorPermissionDenied: 'Microphone permission was denied.',
  errorNoSpeech: 'No speech was detected.',
  errorAuthenticationFailed:
    'Provider authentication failed. Check the API key and try again.',
  errorClientSecretFailed:
    'OpenAI connection setup failed. Wait a moment and try again.',
  errorEphemeralTokenFailed:
    'Gemini token setup failed. Wait a moment and try again.',
  errorConnectionFailed:
    'The transcription service could not be reached. Wait a moment and try again.',
  errorProvider: 'Transcription failed. Please try again.',
  errorTechnicalDetails: 'Details',
  errorInvalidConfiguration: 'Check the transcription settings and try again.',
  errorSessionDisposed: 'The transcription session has already been disposed.',
} as const;

export type TranslationKey = keyof typeof englishMessages;
type Messages = Record<TranslationKey, string>;

const japaneseMessages: Messages = {
  compatibleProvider: 'OpenAI 互換サーバー',
  compatiblePreset: 'プリセット',
  compatiblePresetManual: '手動で入力',
  compatiblePresetHint:
    'このサンプルで動作を確認したサーバーの既定値です。追加を希望するプリセットがあればプルリクエストをお送りください。',
  compatibleServerUrl: 'サーバー URL',
  compatibleEndpoint: '送信先',
  compatibleInvalidUrl: '有効な HTTP(S) サーバー URL を入力してください。',
  compatibleModel: 'モデル（任意）',
  compatibleModelHint:
    '空欄ならサーバーの既定モデルを使います。指定する場合は GET /v1/models の ID を入力してください。モデル指定が必須のサーバーもあります。',
  compatibleApiKey: 'API キー（任意）',
  compatibleApiKeyPlaceholder: '認証不要の場合は空欄',
  compatibleKeyNotice:
    '音声と API キーは上記のサーバーへ直接送信されます。信頼できるサーバーとご自身のキーを使ってください。共有端末での利用は避け、本番環境のアプリ用キーはバックエンドで管理してください。',
  compatiblePrompt: 'プロンプト（任意）',
  compatiblePromptHint:
    '認識の参考情報です。対応状況はサーバーとモデルによって異なります。',
  compatibleCorsHint:
    'サーバーの CORS 設定で、このページの Origin を許可してください。サーバーごとの設定例はローカル STT ガイドにあります。Origin：',
  compatibleBatchHint:
    '発話ごとに確定結果を返します。WebGPU は不要です。マイクを使うには HTTPS または localhost で開いてください。',

  pageTitle: 'AITuber OnAir 文字起こし',
  metaDescription: '@aituber-onair/transcription のブラウザサンプル',
  displayLanguage: '表示言語',
  heroTitle: 'マイク文字起こしを試す',
  heroCopy:
    'Web Speech、OpenAI Realtime、Gemini Live、Local Whisper、Haas、chibi-asr、OpenAI 互換サーバーでマイク音声を文字起こしできます。結果がチャットへ自動送信されることはありません。',
  sessionSettings: '文字起こし設定',
  checkingSupport: '利用可否を確認中',
  browserSupported: '利用可能',
  unsupported: '利用不可',
  provider: '文字起こし方式',
  recognitionLanguage: '認識言語',
  webSpeechHint: '利用可否や認識精度はブラウザによって異なります。',
  openAIApiKey: 'OpenAI APIキー',
  openAIApiKeyPlaceholder: 'OpenAI APIキーを入力',
  openAIApiKeyHint: 'ご自身のOpenAIアカウントのAPIキーを入力してください。',
  browserByokNotice:
    'このサンプルはブラウザからOpenAIへ直接接続します。共有端末での利用は避けてください。',
  expectedLanguages: '文字起こしする言語',
  commaSeparatedLanguages: '言語コードをカンマ区切りで入力（例：ja,en）',
  delay: '文字起こしの遅延',
  delayMinimal: '最小',
  delayLow: '低',
  delayMedium: '中',
  delayHigh: '高',
  delayExtraHigh: '最大',
  keywords: '認識キーワード',
  keywordsValue: 'OpenAI, リアルタイム文字起こし',
  keywordsHint: 'カンマ区切りで入力（<、>、改行は使用不可）',
  contextPrompt: '会話の背景',
  contextPromptValue: 'マイクから入力された日本語の会話です。',
  openAICost:
    '文字起こし中は、無音の時間を含めてOpenAIの利用料金が発生する場合があります。',
  geminiApiKey: 'Gemini APIキー',
  geminiApiKeyPlaceholder: 'Gemini APIキーを入力',
  geminiApiKeyHint:
    'ご自身のGoogle AI StudioアカウントのAPIキーを入力してください。',
  geminiBrowserByokNotice:
    'このサンプルはブラウザからGeminiへ直接接続します。共有端末での利用は避けてください。本番環境ではバックエンド発行の短期トークンを使用してください。',
  geminiLanguages: '言語ヒント',
  geminiLanguagesHint:
    '任意のBCP 47言語コードをカンマ区切りで入力（例：ja-JP,en-US）。空欄にすると自動判定します。',
  geminiKeywords: 'カスタム語彙',
  geminiKeywordsValue: 'AITuber OnAir, Gemini',
  geminiKeywordsHint:
    '固有名詞や専門用語をカンマ区切りで入力します。最大1,000語、推奨は100語以下です。',
  geminiMode: '文字起こしモード',
  geminiModeVerbatim: '逐語',
  geminiModeSmart: 'スマート',
  geminiModeHint:
    'スマートモードでは、フィラーを除去して読みやすく整形します。',
  geminiCost:
    '文字起こし中はGeminiの利用料金が発生する場合があります。Live Transcribeの1接続は最大10分です。',
  haasProvider: 'Haas · 日本語',
  chibiProvider: 'chibi-asr · 日本語',
  haasNotice:
    '日本語専用です。初回に Haas-ja v1.5 三値版（168.05 MiB）と WASM（約23 MiB）をダウンロードします。音声はブラウザ内で処理し、話し終えると結果が表示されます。',
  chibiNotice:
    '日本語専用の試験機能です。初回にモデルをダウンロードし、音声は端末内で処理します。話し終えると結果が表示されます。',
  chibiPrecision: 'モデルの量子化精度',
  haasMode: '文字起こしモード',
  haasVerbatim: '逐語（verbatim）・言いよどみも残す',
  haasIntended: '整文（intended）・言い直しを整理する',
  haasDevice: '推論に使うデバイス',
  haasAuto: '自動（WebGPU 優先）',
  haasFile: '音声ファイルで試す',
  haasFileHint:
    '30秒以内、20 MiB以下の音声を選んでください。マイクの許可は不要です。',
  haasRun: 'ファイルを文字起こし',
  haasRunning: 'ファイルを文字起こし中…',
  haasInvalid: '再生可能な30秒以内、20 MiB以下の音声ファイルを選んでください。',
  haasEmpty: '音声を認識できませんでした。',
  localWhisperLanguage: '言語ヒント',
  localWhisperLanguageHint:
    '任意のBCP 47言語コードです。空欄にすると自動判定します。',
  localWhisperSilence: '発話終了の無音（ms）',
  localWhisperSilenceHint: '最小150msです。小さくすると発話を早く確定します。',
  localWhisperModel: 'モデル',
  localWhisperModelTinyHint: '軽量・約122MB・認識品質は低めです。',
  localWhisperModelBaseHint: '約209MB・認識品質と速度の中間です。',
  localWhisperModelSmallHint:
    '約589MB・実用品質ですが、GPUによっては推論が遅くなります。',
  localWhisperNotice:
    'WebGPUが必要です。大きいモデルほど初回ダウンロード量が増え、推論も遅くなります。マイク音声がブラウザ外へ送信されることはありません。',
  liveOutput: '文字起こし結果',
  startMicrophone: '文字起こしを開始',
  stop: '停止',
  clear: 'クリア',
  interim: '途中結果',
  waitingForAudio: '音声を待っています…',
  finalUtterances: '確定結果',
  noFinalTranscript: '確定した結果はまだありません。',
  stateIdle: '待機中',
  stateConnecting: '接続中',
  stateListening: '文字起こし中',
  stateStopping: '停止中',
  stateError: 'エラー',
  stateDisposed: '終了済み',
  progressDownloadModel: '選択したモデルをダウンロード中（初回のみ）',
  progressInitializeModel: 'モデルを初期化中',
  errorUnsupportedProvider:
    '選択した文字起こし方式は、このブラウザでは利用できません。',
  errorInsecureContext:
    'マイク文字起こしを使うには、HTTPSまたはlocalhostでこのページを開いてください。',
  errorPermissionDenied:
    'マイクを使用できません。ブラウザの権限設定を確認してください。',
  errorNoSpeech: '音声を検出できませんでした。',
  errorAuthenticationFailed:
    'プロバイダーの認証に失敗しました。APIキーを確認してください。',
  errorClientSecretFailed:
    'OpenAIへの接続準備に失敗しました。しばらく待ってからもう一度お試しください。',
  errorEphemeralTokenFailed:
    'Geminiへの接続トークンを取得できませんでした。しばらく待ってからもう一度お試しください。',
  errorConnectionFailed:
    '文字起こしサービスへ接続できませんでした。しばらく待ってからもう一度お試しください。',
  errorProvider: '文字起こし中にエラーが発生しました。もう一度お試しください。',
  errorTechnicalDetails: '詳細',
  errorInvalidConfiguration: '入力内容を確認してください。',
  errorSessionDisposed: '文字起こしセッションはすでに終了しています。',
};

const messages: Record<DisplayLanguage, Messages> = {
  en: englishMessages,
  ja: japaneseMessages,
};

export function isDisplayLanguage(value: string): value is DisplayLanguage {
  return DISPLAY_LANGUAGES.some((language) => language === value);
}

export function isTranslationKey(value: string): value is TranslationKey {
  return Object.prototype.hasOwnProperty.call(englishMessages, value);
}

export function detectDisplayLanguage(
  browserLanguages: readonly string[]
): DisplayLanguage {
  return browserLanguages.some((language) =>
    language.toLowerCase().startsWith('ja')
  )
    ? 'ja'
    : 'en';
}

export function translate(
  language: DisplayLanguage,
  key: TranslationKey
): string {
  return messages[language][key];
}

export function translatedValues(key: TranslationKey): string[] {
  return DISPLAY_LANGUAGES.map((language) => messages[language][key]);
}
