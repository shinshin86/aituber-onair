import { AniwaffleSettings } from './AniwaffleSettings';
import { findTtsEngine, ttsEngines } from '../ttsEngines';
import { TtsEngineSettings } from '../ttsEngines/TtsEngineSettings';
import { getLlmModelLabel } from '../lib/llmModels';
import {
  OPENAI_TTS_MODELS,
  getOpenAiSpeakers,
  getTtsModelLabel,
} from '../lib/ttsModels';
import {
  AITuberOnAirCore,
  OPENROUTER_DEPRECATED_MODELS,
  type OpenRouterTtsModel,
  type VoiceEngineVoice,
  type XaiReasoningEffort,
  getDefaultXaiReasoningEffort,
  getVoiceEngineVoiceList,
  getXaiSupportedReasoningEfforts,
  isOpenAIReasoningModel,
  isXaiReasoningEffortModel,
  normalizeXaiReasoningEffort,
} from '@aituber-onair/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_SYSTEM_PROMPT } from '../constants/prompts';
import {
  useDeepgramVoices,
  getDeepgramVoiceOptions,
} from '../hooks/useDeepgramVoices';
import { useGeminiNanoStatus } from '../hooks/useGeminiNanoStatus';
import {
  DEFAULT_PSD_FILE_NAME,
  type PsdAvatarController,
} from '../hooks/usePsdAvatar';
import type { useScreenVisionController } from '../hooks/useScreenVisionController';
import type { useSettings } from '../hooks/useSettings';
import { PSD_ROLES, getRoleLabel } from '../lib/psdBinding';
import type {
  PsdEmotionEffect,
  PsdEmotionEffectControlMode,
  PsdReactionEmotion,
} from '../lib/psdEmotionEffects';
import { getPsdNodeOptions, hasPsdToolLayerControls } from '../lib/psdModel';
import {
  PSD_MOTION_PARAMETER_DEFINITIONS,
  type PsdMotionAutomation,
  type PsdMotionParameterGroup,
} from '../lib/psdMotionProfile';
import { OpenRouterModelPicker } from '../openrouterCatalog';
import type { ChatProviderOption, TTSEngineOption } from '../types/settings';
import { LayerTreePanel } from './LayerTreePanel';
import { LocalLlmSetup } from './LocalLlmSetup';
import { LocalTtsSetup } from './LocalTtsSetup';
import { ScreenVisionPanel } from './ScreenVisionPanel';
import { StreamSettings } from './StreamSettings';

type SettingsHook = ReturnType<typeof useSettings>;
type ScreenVisionController = ReturnType<typeof useScreenVisionController>;

interface SettingsPanelProps extends SettingsHook {
  isProcessing: boolean;
  backgroundImageUrl: string | null;
  psdAvatar: PsdAvatarController;
  streamErrorMessage?: string;
  screenVisionController: ScreenVisionController;
  onBackgroundImageChange: (file: File | null) => void;
  resetVisualAvatarView: () => void;
  onResetKizunaData: () => Promise<void>;
}

const PROVIDERS: {
  value: ChatProviderOption;
  label: string;
  disabled?: boolean;
}[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'openai-compatible', label: 'OpenAI-Compatible' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'gemini-nano', label: 'Gemini Nano' },
  { value: 'claude', label: 'Claude' },
  { value: 'xai', label: 'xAI' },
  { value: 'zai', label: 'Z.ai' },
  { value: 'kimi', label: 'Kimi' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'mistral', label: 'Mistral' },
  {
    value: 'sarashina',
    label: 'Sarashina (Node/backend only)',
    disabled: true,
  },
  { value: 'sakana', label: 'Sakana AI (Node/backend only)', disabled: true },
  { value: 'plamo', label: 'PLaMo' },
];

const TTS_ENGINES: { value: TTSEngineOption; label: string }[] = [
  { value: 'openai', label: 'OpenAI TTS' },
  { value: 'geminiTts', label: 'Gemini TTS' },
  { value: 'openaiCompatible', label: 'OpenAI-Compatible TTS' },
  { value: 'voicevox', label: 'VOICEVOX' },
  { value: 'voicepeak', label: 'VOICEPEAK' },
  { value: 'aivisSpeech', label: 'AivisSpeech' },
  { value: 'aivisCloud', label: 'Aivis Cloud' },
  { value: 'minimax', label: 'MiniMax' },
  { value: 'xai', label: 'xAI TTS' },
  { value: 'unrealSpeech', label: 'Unreal Speech' },
  { value: 'elevenLabs', label: 'ElevenLabs' },
  { value: 'fishAudio', label: 'Fish Audio' },
  { value: 'cartesia', label: 'Cartesia' },
  { value: 'inworld', label: 'Inworld' },
  { value: 'deepgram', label: 'Deepgram Flux' },
  { value: 'gradium', label: 'Gradium' },
  { value: 'aniwaffle', label: 'Aniwaffle' },
  { value: 'openRouter', label: 'OpenRouter' },
  ...ttsEngines.map(({ id, label }) => ({ value: id, label })),
  { value: 'piperPlus', label: 'Piper Plus' },
  { value: 'webSpeech', label: 'Web Speech API' },
  { value: 'none', label: 'None' },
];

const PSD_REACTION_EMOTION_OPTIONS: ReadonlyArray<{
  value: PsdReactionEmotion;
  label: string;
}> = [
  { value: 'happy', label: '喜び（happy）' },
  { value: 'surprised', label: '驚き（surprised）' },
  { value: 'sad', label: '悲しみ（sad）' },
  { value: 'angry', label: '怒り（angry）' },
  { value: 'relaxed', label: '安らぎ（relaxed）' },
  { value: 'thinking', label: '考え中（thinking）' },
  { value: 'neutral', label: '通常（neutral）' },
];

const PSD_EFFECT_OPTIONS: ReadonlyArray<{
  value: PsdEmotionEffect | 'none';
  label: string;
}> = [
  { value: 'none', label: 'なし' },
  { value: 'happy', label: 'きらめき（happy）' },
  { value: 'surprised', label: '驚き線（surprised）' },
  { value: 'sad', label: '涙（sad）' },
  { value: 'angry', label: '怒りマーク（angry）' },
  { value: 'relaxed', label: '泡・安らぎ（relaxed）' },
  { value: 'thinking', label: '思考マーク（thinking）' },
];

const GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
] as const;
const GEMINI_TTS_SPEAKERS = [
  'Zephyr',
  'Puck',
  'Charon',
  'Kore',
  'Fenrir',
  'Leda',
  'Orus',
  'Aoede',
  'Callirrhoe',
  'Autonoe',
  'Enceladus',
  'Iapetus',
  'Umbriel',
  'Algieba',
  'Despina',
  'Erinome',
  'Algenib',
  'Rasalgethi',
  'Laomedeia',
  'Achernar',
  'Alnilam',
  'Schedar',
  'Gacrux',
  'Pulcherrima',
  'Achird',
  'Zubenelgenubi',
  'Vindemiatrix',
  'Sadachbia',
  'Sadaltager',
  'Sulafat',
] as const;
const XAI_SPEAKERS = ['ara', 'eve', 'leo', 'rex', 'sal'];
const XAI_CODECS = ['mp3', 'wav', 'pcm', 'mulaw', 'alaw'] as const;
const XAI_SAMPLE_RATES = [8000, 16000, 22050, 24000, 44100, 48000] as const;
const XAI_BIT_RATES = [32000, 64000, 96000, 128000, 192000] as const;
const UNREAL_SPEECH_SPEAKERS = [
  'af_bella',
  'af_sarah',
  'am_adam',
  'am_michael',
] as const;
const UNREAL_SPEECH_CODECS = ['libmp3lame', 'pcm_mulaw', 'pcm_s16le'] as const;
const ELEVENLABS_MODELS = [
  'eleven_v4',
  'eleven_v3',
  'eleven_flash_v2_5',
  'eleven_multilingual_v2',
] as const;
const ELEVENLABS_OUTPUT_FORMATS = [
  'mp3_44100_128',
  'mp3_22050_32',
  'pcm_16000',
  'ulaw_8000',
] as const;
const FISH_AUDIO_MODELS = [
  's2-pro',
  's2.1-pro-free',
  's2.1-pro',
  's1',
  'drama-3-preview',
  'drama-3',
  's3-pro',
] as const;
const FISH_AUDIO_FORMATS = ['mp3', 'wav', 'pcm', 'opus'] as const;
const FISH_AUDIO_LATENCIES = ['normal', 'balanced', 'low'] as const;
const CARTESIA_MODELS = [
  'sonic-3.5',
  'sonic-3.6',
  'sonic-3.6-2026-08-27',
] as const;
const CARTESIA_LANGUAGES = [
  'ja',
  'en',
  'zh',
  'ko',
  'fr',
  'de',
  'es',
  'pt',
  'it',
  'hi',
] as const;
const CARTESIA_OUTPUT_CONTAINERS = ['wav', 'mp3'] as const;
const INWORLD_MODELS = ['inworld-tts-2', 'inworld-tts-2-flash'] as const;
const INWORLD_AUDIO_ENCODINGS = [
  'MP3',
  'OGG_OPUS',
  'FLAC',
  'LINEAR16',
  'WAV',
  'PCM',
  'ALAW',
  'MULAW',
] as const;
const INWORLD_DELIVERY_MODES = ['STABLE', 'BALANCED', 'CREATIVE'] as const;
const GRADIUM_VOICES: Record<string, string> = {
  YTpq7expH9539ERJ: 'Emma - English (US, feminine)',
  LFZvm12tW_z0xfGo: 'Kent - English (US, masculine)',
  jtEKaLYNn6iif5PR: 'Sydney - English (US, feminine)',
  KWJiFWu2O9nMPYcR: 'John - English (US, masculine)',
  ubuXFxVQwVYnZQhy: 'Eva - English (GB, feminine)',
  m86j6D7UZpGzHsNu: 'Jack - English (GB, masculine)',
  b35yykvVppLXyw_l: 'Elise - French (FR, feminine)',
  axlOaUiFyOZhy4nv: 'Leo - French (FR, masculine)',
  '-uP9MuGtBqAvEyxI': 'Mia - German (DE, feminine)',
  '0y1VZjPabOBU3rWy': 'Maximilian - German (DE, masculine)',
  B36pbz5_UoWn4BDl: 'Valentina - Spanish (MX, feminine)',
  xu7iJ_fn2ElcWp2s: 'Sergio - Spanish (ES, masculine)',
  pYcGZz9VOo4n2ynh: 'Alice - Portuguese (BR, feminine)',
  'M-FvVo9c-jGR4PgP': 'Davi - Portuguese (BR, masculine)',
};
const GRADIUM_OUTPUT_FORMATS = [
  'wav',
  'pcm',
  'opus',
  'ulaw_8000',
  'mulaw_8000',
  'alaw_8000',
  'pcm_8000',
  'pcm_16000',
  'pcm_22050',
  'pcm_24000',
  'pcm_44100',
  'pcm_48000',
] as const;

const VOICEPEAK_SPEAKERS = [
  { id: 'f1', name: '日本人女性 1' },
  { id: 'f2', name: '日本人女性 2' },
  { id: 'f3', name: '日本人女性 3' },
  { id: 'm1', name: '日本人男性 1' },
  { id: 'm2', name: '日本人男性 2' },
  { id: 'm3', name: '日本人男性 3' },
  { id: 'c', name: '女の子' },
];

const AIVIS_CLOUD_PRESETS = [
  {
    id: 'kohaku',
    label: 'コハク',
    modelUuid: '22e8ed77-94fe-4ef2-871f-a86f94e9a579',
    speakerUuid: '',
    styleId: '',
  },
  {
    id: 'mao',
    label: 'まお',
    modelUuid: 'a59cb814-0083-4369-8542-f51a29e72af7',
    speakerUuid: '',
    styleId: '',
  },
] as const;

interface VoiceSpeaker {
  name: string;
  speaker_uuid: string;
  styles: { name: string; id: number }[];
}

interface MinimaxVoice {
  voice_id: string;
  voice_name: string;
}

const MINIMAX_VOICES: MinimaxVoice[] = [
  {
    voice_id: 'Japanese_IntellectualSenior',
    voice_name: 'Japanese - Intellectual Senior',
  },
  {
    voice_id: 'Japanese_DecisivePrincess',
    voice_name: 'Japanese - Decisive Princess',
  },
  {
    voice_id: 'Japanese_LoyalKnight',
    voice_name: 'Japanese - Loyal Knight',
  },
  {
    voice_id: 'Japanese_DominantMan',
    voice_name: 'Japanese - Dominant Man',
  },
  {
    voice_id: 'Japanese_DependableWoman',
    voice_name: 'Japanese - Dependable Woman',
  },
  {
    voice_id: 'Japanese_GentleButler',
    voice_name: 'Japanese - Gentle Butler',
  },
  {
    voice_id: 'Japanese_KindLady',
    voice_name: 'Japanese - Kind Lady',
  },
  {
    voice_id: 'Japanese_CalmLady',
    voice_name: 'Japanese - Calm Lady',
  },
  {
    voice_id: 'Japanese_OptimisticYouth',
    voice_name: 'Japanese - Optimistic Youth',
  },
  {
    voice_id: 'Japanese_SportyStudent',
    voice_name: 'Japanese - Sporty Student',
  },
];

interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category?: string;
}

interface InworldVoice {
  voiceId: string;
  displayName?: string;
  langCode?: string;
  gender?: string;
}

type SectionKey =
  | 'llm'
  | 'tts'
  | 'visual'
  | 'emotionEffects'
  | 'stream'
  | 'commentIntelligence'
  | 'manneri';

function splitMotionReasons(reason: string): string[] {
  return reason
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toJapaneseMotionReason(reason: string): string {
  if (reason.startsWith('missing part: ')) {
    return `不足パーツ: ${reason.slice('missing part: '.length)}`;
  }
  if (reason.startsWith('missing anchor: ')) {
    return `不足アンカー: ${reason.slice('missing anchor: '.length)}`;
  }
  if (reason === 'Anime2.5DRig rigger runtime is not loaded.') {
    return 'Anime2.5DRig ランタイムが読み込まれていません。';
  }
  if (reason === 'Failed to detect Anime2.5DRig parts.') {
    return 'Anime2.5DRig パーツを検出できませんでした。';
  }
  return reason;
}

function MotionDecisionDetails({ reason }: { reason: string }) {
  const reasons = splitMotionReasons(reason);
  if (reasons.length === 0) return null;

  return (
    <div className="settings-motion-status">
      <p className="settings-note">
        静的モード: モーション不可（理由 {reasons.length}件）
      </p>
      <details className="settings-details">
        <summary>モーション判定の詳細</summary>
        <ul>
          {reasons.map((item) => (
            <li key={item}>{toJapaneseMotionReason(item)}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

interface BackgroundImageSectionProps {
  disabled: boolean;
  backgroundImageUrl: string | null;
  onBackgroundImageChange: (file: File | null) => void;
}

function BackgroundImageSection({
  disabled,
  backgroundImageUrl,
  onBackgroundImageChange,
}: BackgroundImageSectionProps) {
  return (
    <section className="settings-card-section">
      <h4>背景画像</h4>
      <div className="settings-field">
        <label className="settings-visually-hidden" htmlFor="background-image">
          背景画像
        </label>
        <div className="settings-file-picker-row">
          <input
            id="background-image"
            className="settings-file-input-hidden"
            type="file"
            accept="image/*"
            disabled={disabled}
            onChange={(e) => {
              onBackgroundImageChange(e.target.files?.[0] ?? null);
              e.currentTarget.value = '';
            }}
          />
          <label
            htmlFor="background-image"
            className={`settings-file-trigger${disabled ? ' is-disabled' : ''}`}
          >
            画像を選択
          </label>
          <span className="settings-file-hint">PNG / JPG</span>
        </div>
        <div className="settings-file-actions">
          <span className="settings-file-status">
            {backgroundImageUrl ? '設定済み' : '未設定'}
          </span>
          {backgroundImageUrl && (
            <button
              type="button"
              className="settings-clear-button"
              onClick={() => onBackgroundImageChange(null)}
              disabled={disabled}
            >
              クリア
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

interface PsdAvatarSectionProps {
  disabled: boolean;
  psdAvatar: PsdAvatarController;
  psdLayerOptions: ReturnType<typeof getPsdNodeOptions>;
  isPsdMotionMode: boolean;
  psdMotionDecisionReason: string;
  showPsdToolLayerControls: boolean;
}

function PsdAvatarSection({
  disabled,
  psdAvatar,
  psdLayerOptions,
  isPsdMotionMode,
  psdMotionDecisionReason,
  showPsdToolLayerControls,
}: PsdAvatarSectionProps) {
  return (
    <section className="settings-card-section">
      <h4>PSD avatar</h4>
      <div className="settings-field">
        <label className="settings-visually-hidden" htmlFor="psd-avatar-file">
          PSD avatar
        </label>
        <div className="settings-file-picker-row">
          <input
            id="psd-avatar-file"
            className="settings-file-input-hidden"
            type="file"
            accept=".psd,image/vnd.adobe.photoshop"
            disabled={disabled || psdAvatar.loading}
            onChange={(e) => {
              void psdAvatar.loadFile(e.target.files?.[0] ?? null);
              e.currentTarget.value = '';
            }}
          />
          <label
            htmlFor="psd-avatar-file"
            className={`settings-file-trigger${
              disabled || psdAvatar.loading ? ' is-disabled' : ''
            }`}
          >
            PSDを選択
          </label>
          <span className="settings-file-hint">
            {psdAvatar.source?.name || DEFAULT_PSD_FILE_NAME}
          </span>
        </div>
        <div className="settings-file-actions">
          <span className="settings-file-status">
            {psdAvatar.loading
              ? '読み込み中'
              : psdAvatar.source
                ? psdAvatar.mode === 'motion'
                  ? 'Motion (auto-rig)'
                  : 'Static (PSDTool)'
                : '未設定'}
          </span>
          {psdAvatar.source && (
            <>
              {psdAvatar.mode === 'static' && showPsdToolLayerControls && (
                <button
                  type="button"
                  className="settings-clear-button"
                  onClick={psdAvatar.resetCurrentSettings}
                  disabled={disabled}
                >
                  設定をリセット
                </button>
              )}
              <button
                type="button"
                className="settings-clear-button"
                onClick={psdAvatar.clearModel}
                disabled={disabled}
              >
                クリア
              </button>
            </>
          )}
        </div>
        {isPsdMotionMode && psdAvatar.rig?.summary ? (
          <p className="settings-note">
            Auto-rig detected: {psdAvatar.rig.summary.layerCount} parts,{' '}
            {psdAvatar.rig.summary.anchorCount} anchors,{' '}
            {psdAvatar.rig.summary.strandCount} strands.
          </p>
        ) : (
          <p className="settings-note">
            PSD file data is kept in memory only. Visibility and role settings
            are restored when selecting the same file again.
          </p>
        )}
        <MotionDecisionDetails reason={psdMotionDecisionReason} />
        {psdAvatar.error && <p className="settings-error">{psdAvatar.error}</p>}
      </div>

      {!isPsdMotionMode && psdAvatar.model && !showPsdToolLayerControls && (
        <p className="settings-note">PSDTool形式のレイヤー構造はありません。</p>
      )}

      {!isPsdMotionMode && showPsdToolLayerControls && (
        <>
          <div className="settings-field">
            <label>Layer tree</label>
            <LayerTreePanel psdAvatar={psdAvatar} disabled={disabled} />
          </div>

          <div className="settings-field">
            <label>Role assignment</label>
            <div className="psd-role-grid">
              {PSD_ROLES.map((role) => (
                <label className="settings-sub-field" key={role}>
                  <span>{getRoleLabel(role)}</span>
                  <select
                    value={psdAvatar.roles[role][0] || ''}
                    disabled={disabled || !psdAvatar.model}
                    onChange={(event) =>
                      psdAvatar.setRoleBinding(
                        role,
                        event.target.value ? [event.target.value] : [],
                      )
                    }
                  >
                    <option value="">未設定</option>
                    {psdLayerOptions.map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

const PSD_MOTION_GROUPS: ReadonlyArray<{
  value: PsdMotionParameterGroup;
  label: string;
}> = [
  { value: 'face', label: '顔・体' },
  { value: 'eyes', label: '目・眉' },
  { value: 'mouth', label: '口' },
  { value: 'physics', label: '髪・物理' },
];

const PSD_MOTION_AUTOMATION_OPTIONS: ReadonlyArray<{
  value: keyof PsdMotionAutomation;
  label: string;
}> = [
  { value: 'idle', label: 'Idle' },
  { value: 'randomMotion', label: 'Random motion' },
  { value: 'blink', label: 'Blink' },
  { value: 'physics', label: 'Hair / body physics' },
];

interface PsdMotionProfileSectionProps {
  disabled: boolean;
  motionEnabled: boolean;
  psdAvatar: PsdAvatarController;
}

function PsdMotionProfileSection({
  disabled,
  motionEnabled,
  psdAvatar,
}: PsdMotionProfileSectionProps) {
  const profileAvailable = Boolean(psdAvatar.motionIdentity);
  const controlsDisabled = disabled || !motionEnabled || !profileAvailable;
  const fileActionsDisabled = disabled || !profileAvailable;

  return (
    <details className="settings-motion-profile">
      <summary>PSDモーション調整</summary>
      <div className="settings-motion-profile-content">
        <p className="settings-note">
          このPSDのSHA-256に関連付けて自動保存します。PSD本体は変更しません。
        </p>
        {!motionEnabled && (
          <p className="settings-note">
            PSD motionを有効にすると調整値がrendererへ適用されます。
          </p>
        )}

        {PSD_MOTION_GROUPS.map((group) => (
          <section
            className="settings-motion-parameter-group"
            key={group.value}
          >
            <h5>{group.label}</h5>
            {PSD_MOTION_PARAMETER_DEFINITIONS.filter(
              (definition) => definition.group === group.value,
            ).map((definition) => {
              const value = psdAvatar.motionProfile.parameters[definition.key];
              return (
                <div className="settings-field" key={definition.key}>
                  <label htmlFor={`psd-motion-${definition.key}`}>
                    {definition.label}
                  </label>
                  <div className="settings-range-row settings-motion-range-row">
                    <input
                      id={`psd-motion-${definition.key}`}
                      type="range"
                      min={definition.min}
                      max={definition.max}
                      step={definition.step}
                      value={value}
                      disabled={controlsDisabled}
                      onChange={(event) =>
                        psdAvatar.updateMotionParameter(
                          definition.key,
                          Number(event.target.value),
                        )
                      }
                    />
                    <output>{value.toFixed(2)}</output>
                  </div>
                </div>
              );
            })}
          </section>
        ))}

        <section className="settings-motion-parameter-group">
          <h5>自動動作</h5>
          <div className="settings-motion-automation-grid">
            {PSD_MOTION_AUTOMATION_OPTIONS.map((option) => (
              <label className="settings-checkbox-field" key={option.value}>
                <input
                  type="checkbox"
                  checked={psdAvatar.motionProfile.automation[option.value]}
                  disabled={controlsDisabled}
                  onChange={(event) =>
                    psdAvatar.updateMotionAutomation(
                      option.value,
                      event.target.checked,
                    )
                  }
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </section>

        <div className="settings-motion-profile-actions">
          <button
            type="button"
            className="settings-action-button"
            onClick={psdAvatar.resetMotionProfile}
            disabled={fileActionsDisabled}
          >
            初期値へ戻す
          </button>
          <button
            type="button"
            className="settings-action-button"
            onClick={psdAvatar.exportMotionProfile}
            disabled={fileActionsDisabled}
          >
            モーション設定を書き出す
          </button>
          <input
            id="psd-motion-profile-file"
            className="settings-file-input-hidden"
            type="file"
            accept=".json,application/json"
            disabled={fileActionsDisabled}
            onChange={(event) => {
              void psdAvatar.importMotionProfile(
                event.currentTarget.files?.[0] ?? null,
              );
              event.currentTarget.value = '';
            }}
          />
          <label
            htmlFor="psd-motion-profile-file"
            className={`settings-file-trigger settings-motion-import-trigger${
              fileActionsDisabled ? ' is-disabled' : ''
            }`}
          >
            モーション設定を読み込む
          </label>
        </div>

        {psdAvatar.motionProfileMessage.text && (
          <p
            className={`settings-motion-profile-message is-${psdAvatar.motionProfileMessage.kind}`}
            role={
              psdAvatar.motionProfileMessage.kind === 'error'
                ? 'alert'
                : 'status'
            }
          >
            {psdAvatar.motionProfileMessage.text}
          </p>
        )}

        {psdAvatar.motionImportNeedsConfirmation && (
          <div className="settings-motion-import-confirmation">
            <button
              type="button"
              className="settings-action-button"
              onClick={psdAvatar.confirmMotionProfileImport}
              disabled={disabled}
            >
              構成一致を確認して適用
            </button>
            <button
              type="button"
              className="settings-clear-button"
              onClick={psdAvatar.cancelMotionProfileImport}
              disabled={disabled}
            >
              キャンセル
            </button>
          </div>
        )}
      </div>
    </details>
  );
}

export function SettingsPanel({
  settings,
  availableModels,
  updateLLMProvider,
  updateLLMModel,
  updateLLMSystemPrompt,
  updateLLMApiKey,
  updateLLMEndpoint,
  updateOpenAICompatibleReasoningEffort,
  updateXaiReasoningEffort,
  updateTTSEngine,
  updateTTSSpeaker,
  updateOpenAiCompatibleApiKey,
  updateOpenAiCompatibleApiUrl,
  updateOpenAiCompatibleModel,
  updateOpenAiCompatibleSpeed,
  updateOpenAiCompatibleInstructions,
  updateGeminiTtsModel,
  updateGeminiTtsLanguageCode,
  updateGeminiTtsPrompt,
  updateVoicevoxApiUrl,
  updateVoicepeakApiUrl,
  updateAivisSpeechApiUrl,
  updateAivisCloudApiKey,
  updateAivisCloudModelUuid,
  updateAivisCloudSpeakerUuid,
  updateAivisCloudStyleId,
  updateMinimaxApiKey,
  updateMinimaxGroupId,
  updateXaiLanguage,
  updateXaiCodec,
  updateXaiSampleRate,
  updateXaiBitRate,
  updateTtsField,
  updateOpenRouterTtsModel,
  updatePiperPlusBasePath,
  updatePiperPlusModelConfigFile,
  updatePiperPlusModelFile,
  updatePiperPlusVoiceFile,
  updatePiperPlusSpeed,
  updatePiperPlusNoiseScale,
  updateVisualBackgroundMode,
  updateVisualLayoutMode,
  updateVisualShowInputInBroadcast,
  resetVisualAvatarView,
  updateVisualMotionEnabled,
  updateVisualMotionIntensity,
  updateVisualPsdEmotionEffectControlMode,
  updateVisualPsdEmotionEffect,
  resetVisualPsdEmotionEffectMap,
  updateScreenVisionDeviceId,
  updateScreenVisionPrompt,
  updateScreenVisionAutoIntervalMs,
  updateStreamPlatform,
  updateYoutubeApiKey,
  updateYoutubeLiveId,
  updateYoutubeEnabled,
  updateYoutubeCommentIntervalMs,
  updateTwitchClientId,
  updateTwitchAccessToken,
  updateTwitchChannel,
  updateTwitchEnabled,
  updateTwitchCommentIntervalMs,
  updateCommentIntelligenceEnabled,
  updateCommentIntelligenceMode,
  updateCommentIntelligenceJev,
  updateCommentIntelligenceStreamTopic,
  updateCommentIntelligenceStreamTitle,
  updateCommentIntelligenceTopicFilter,
  updateCommentIntelligenceAnalysisIntervalMs,
  updateCommentIntelligenceMaxCommentsPerBatch,
  updateCommentIntelligenceMinCommentsForLLMAnalysis,
  updateCommentIntelligenceBlockHighRiskViewers,
  updateCommentIntelligenceViewerBlockDurationMs,
  updateManneriEnabled,
  updateManneriSimilarityThreshold,
  updateManneriLookbackWindow,
  updateManneriInterventionCooldownMs,
  updateManneriMinMessageLength,
  updateKizunaEnabled,
  getApiKeyForProvider,
  isProcessing,
  backgroundImageUrl,
  psdAvatar,
  streamErrorMessage,
  screenVisionController,
  onBackgroundImageChange,
  onResetKizunaData,
}: SettingsPanelProps) {
  const disabled = isProcessing;
  const registeredEngine = findTtsEngine(settings.tts.engine);
  const deepgram = useDeepgramVoices(
    settings.tts.engine === 'deepgram',
    settings.tts.deepgramVoiceListApiUrl || '/api/deepgram/v2/models',
  );
  const [systemPromptDraft, setSystemPromptDraft] = useState(
    settings.llm.systemPrompt,
  );
  const committedEndpoint = settings.llm.endpoint || '';
  const [endpointDraft, setEndpointDraft] = useState(committedEndpoint);
  const [kizunaResetState, setKizunaResetState] = useState<
    'idle' | 'confirming' | 'resetting' | 'success' | 'error'
  >('idle');

  const commitSystemPrompt = () => {
    if (systemPromptDraft !== settings.llm.systemPrompt) {
      updateLLMSystemPrompt(systemPromptDraft);
    }
  };
  const commitEndpoint = (endpoint: string) => {
    setEndpointDraft(endpoint);
    if (endpoint !== committedEndpoint) {
      updateLLMEndpoint(endpoint);
    }
  };
  const psdLayerOptions = useMemo(
    () => getPsdNodeOptions(psdAvatar.model),
    [psdAvatar.model],
  );
  const isOpenAIGPT5Model =
    settings.llm.provider === 'openai' &&
    isOpenAIReasoningModel(settings.llm.model);
  const isXaiReasoningEffortModelSelected =
    settings.llm.provider === 'xai' &&
    isXaiReasoningEffortModel(settings.llm.model);
  const xaiReasoningEffortValue: XaiReasoningEffort =
    isXaiReasoningEffortModelSelected
      ? normalizeXaiReasoningEffort(
          settings.llm.model,
          settings.llm.xaiReasoningEffort ||
            getDefaultXaiReasoningEffort(settings.llm.model),
        ) || 'none'
      : 'none';
  const xaiSupportedReasoningEfforts =
    settings.llm.provider === 'xai'
      ? getXaiSupportedReasoningEfforts(settings.llm.model)
      : [];
  const geminiNano = useGeminiNanoStatus(
    settings.llm.provider === 'gemini-nano',
  );
  const isPsdMotionMode = psdAvatar.mode === 'motion';
  const psdMotionDecisionReason =
    psdAvatar.rig && !psdAvatar.rig.usable ? psdAvatar.rig.reason : '';
  const showPsdToolLayerControls =
    !isPsdMotionMode && hasPsdToolLayerControls(psdAvatar.model);

  const [voicevoxSpeakers, setVoicevoxSpeakers] = useState<VoiceSpeaker[]>([]);
  const [aivisSpeakers, setAivisSpeakers] = useState<VoiceSpeaker[]>([]);
  const minimaxVoices = MINIMAX_VOICES;
  const [elevenLabsVoices, setElevenLabsVoices] = useState<ElevenLabsVoice[]>(
    [],
  );
  const [inworldVoices, setInworldVoices] = useState<InworldVoice[]>([]);
  const [catalogVoices, setCatalogVoices] = useState<VoiceEngineVoice[]>([]);
  const [webSpeechVoices, setWebSpeechVoices] = useState<VoiceEngineVoice[]>(
    [],
  );
  const [isFetchingWebSpeechVoices, setIsFetchingWebSpeechVoices] =
    useState(false);
  const [fetchError, setFetchError] = useState('');
  const [isFetchingElevenLabsVoices, setIsFetchingElevenLabsVoices] =
    useState(false);
  const [isFetchingInworldVoices, setIsFetchingInworldVoices] = useState(false);
  const [isFetchingCatalogVoices, setIsFetchingCatalogVoices] = useState(false);
  const [openRouterVoices, setOpenRouterVoices] = useState<VoiceEngineVoice[]>(
    [],
  );
  const [isFetchingOpenRouterVoices, setIsFetchingOpenRouterVoices] =
    useState(false);
  // Lets the voice-list effect read the current voice without refetching.
  const speakerRef = useRef(settings.tts.speaker);
  useEffect(() => {
    speakerRef.current = settings.tts.speaker;
  }, [settings.tts.speaker]);
  const [expandedSections, setExpandedSections] = useState<
    Record<SectionKey, boolean>
  >({
    llm: true,
    tts: true,
    visual: true,
    emotionEffects: true,
    stream: true,
    commentIntelligence: true,
    manneri: true,
  });

  const selectedAivisCloudPresetId = useMemo(() => {
    const matched = AIVIS_CLOUD_PRESETS.find(
      (preset) =>
        preset.modelUuid === (settings.tts.aivisCloudModelUuid || '') &&
        preset.speakerUuid === (settings.tts.aivisCloudSpeakerUuid || '') &&
        preset.styleId === (settings.tts.aivisCloudStyleId || ''),
    );
    return matched?.id || AIVIS_CLOUD_PRESETS[0].id;
  }, [
    settings.tts.aivisCloudModelUuid,
    settings.tts.aivisCloudSpeakerUuid,
    settings.tts.aivisCloudStyleId,
  ]);

  // Fetch speaker list for VOICEVOX / AivisSpeech
  useEffect(() => {
    if (
      settings.tts.engine !== 'voicevox' &&
      settings.tts.engine !== 'aivisSpeech'
    ) {
      return;
    }

    const controller = new AbortController();

    const fetchSpeakers = async () => {
      const isVoicevox = settings.tts.engine === 'voicevox';
      const baseUrl = isVoicevox
        ? settings.tts.voicevoxApiUrl || 'http://localhost:50021'
        : settings.tts.aivisSpeechApiUrl || 'http://localhost:10101';

      try {
        const response = await fetch(`${baseUrl}/speakers`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const speakers = (await response.json()) as VoiceSpeaker[];
        if (controller.signal.aborted) return;

        if (isVoicevox) {
          setVoicevoxSpeakers(speakers);
        } else {
          setAivisSpeakers(speakers);
        }
        setFetchError('');

        if (!settings.tts.speaker && speakers.length > 0) {
          const firstId = speakers[0]?.styles?.[0]?.id;
          if (firstId != null) updateTTSSpeaker(String(firstId));
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : String(error);
        if (isVoicevox) {
          setVoicevoxSpeakers([]);
          setFetchError(`VOICEVOX接続エラー: ${message}`);
        } else {
          setAivisSpeakers([]);
          setFetchError(`AivisSpeech接続エラー: ${message}`);
        }
      }
    };

    void fetchSpeakers();

    return () => {
      controller.abort();
    };
  }, [
    settings.tts.engine,
    settings.tts.voicevoxApiUrl,
    settings.tts.aivisSpeechApiUrl,
    settings.tts.speaker,
    updateTTSSpeaker,
  ]);

  // Fetch ElevenLabs voice list after API key is entered
  useEffect(() => {
    if (settings.tts.engine !== 'elevenLabs') {
      return;
    }

    const apiKey = settings.tts.elevenLabsApiKey?.trim();
    if (!apiKey) {
      queueMicrotask(() => {
        setElevenLabsVoices([]);
      });
      return;
    }

    const controller = new AbortController();

    const fetchElevenLabsVoices = async () => {
      setIsFetchingElevenLabsVoices(true);
      try {
        const response = await fetch(
          'https://api.elevenlabs.io/v2/voices?page_size=100',
          {
            method: 'GET',
            headers: {
              'xi-api-key': apiKey,
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as {
          voices?: ElevenLabsVoice[];
        };
        if (controller.signal.aborted) return;

        const voices = payload.voices || [];
        setElevenLabsVoices(voices);
        setFetchError('');

        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.voice_id === settings.tts.speaker)
        ) {
          updateTTSSpeaker(voices[0].voice_id);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : String(error);
        setElevenLabsVoices([]);
        setFetchError(`ElevenLabs接続エラー: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingElevenLabsVoices(false);
        }
      }
    };

    void fetchElevenLabsVoices();

    return () => {
      controller.abort();
    };
  }, [
    settings.tts.engine,
    settings.tts.elevenLabsApiKey,
    settings.tts.speaker,
    updateTTSSpeaker,
  ]);

  useEffect(() => {
    if (settings.tts.engine !== 'inworld') {
      return;
    }

    const apiKey = settings.tts.inworldApiKey?.trim();
    if (!apiKey) {
      queueMicrotask(() => {
        setInworldVoices([]);
      });
      return;
    }

    const controller = new AbortController();

    const fetchInworldVoices = async () => {
      setIsFetchingInworldVoices(true);
      try {
        const url = new URL('https://api.inworld.ai/voices/v1/voices');
        url.searchParams.set('orderBy', 'display_name asc');
        url.searchParams.set('pageSize', '2000');
        if (settings.tts.inworldLanguage?.trim()) {
          url.searchParams.set(
            'filter',
            `lang_code = "${settings.tts.inworldLanguage.trim()}"`,
          );
        }

        const response = await fetch(url.toString(), {
          method: 'GET',
          headers: { Authorization: `Basic ${apiKey}` },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as {
          voices?: InworldVoice[];
        };
        if (controller.signal.aborted) return;

        const voices = payload.voices || [];
        setInworldVoices(voices);
        setFetchError('');

        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.voiceId === settings.tts.speaker)
        ) {
          updateTTSSpeaker(voices[0].voiceId);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : String(error);
        setInworldVoices([]);
        setFetchError(`Inworld接続エラー: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingInworldVoices(false);
        }
      }
    };

    void fetchInworldVoices();

    return () => {
      controller.abort();
    };
  }, [
    settings.tts.engine,
    settings.tts.inworldApiKey,
    settings.tts.inworldLanguage,
    settings.tts.speaker,
    updateTTSSpeaker,
  ]);

  useEffect(() => {
    const engine = settings.tts.engine;
    if (engine !== 'fishAudio' && engine !== 'cartesia') {
      return;
    }

    const apiKey =
      engine === 'fishAudio'
        ? settings.tts.fishAudioApiKey?.trim()
        : settings.tts.cartesiaApiKey?.trim();
    if (!apiKey) {
      queueMicrotask(() => setCatalogVoices([]));
      return;
    }

    let active = true;
    const fetchCatalogVoices = async () => {
      setIsFetchingCatalogVoices(true);
      try {
        const voices = await getVoiceEngineVoiceList(engine, {
          apiKey,
          voiceListApiUrl:
            engine === 'fishAudio'
              ? settings.tts.fishAudioVoiceListApiUrl
              : settings.tts.cartesiaVoiceListApiUrl,
          language:
            engine === 'cartesia' ? settings.tts.cartesiaLanguage : undefined,
          limit: engine === 'fishAudio' ? 100 : undefined,
          pageSize: 100,
        });
        if (!active) return;

        setCatalogVoices(voices);
        setFetchError('');
        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.id === settings.tts.speaker)
        ) {
          updateTTSSpeaker(voices[0].id);
        }
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        setCatalogVoices([]);
        setFetchError(
          `${engine === 'fishAudio' ? 'Fish Audio' : 'Cartesia'}音声一覧エラー: ${message}`,
        );
      } finally {
        if (active) {
          setIsFetchingCatalogVoices(false);
        }
      }
    };

    void fetchCatalogVoices();
    return () => {
      active = false;
    };
  }, [
    settings.tts.engine,
    settings.tts.fishAudioApiKey,
    settings.tts.fishAudioVoiceListApiUrl,
    settings.tts.cartesiaApiKey,
    settings.tts.cartesiaVoiceListApiUrl,
    settings.tts.cartesiaLanguage,
    settings.tts.speaker,
    updateTTSSpeaker,
  ]);

  // OpenRouter voices are scoped to the explicitly selected preview model.
  // A saved voice is kept while listed; otherwise the Japanese preset
  // (ono_anna, offered by Qwen3 TTS), an English voice, or the first one is
  // selected so speech never runs without a valid voice ID.
  const openRouterApiKey = getApiKeyForProvider('openrouter').trim();
  useEffect(() => {
    if (settings.tts.engine !== 'openRouter') return;
    const apiKey = openRouterApiKey;
    const model = settings.tts.openRouterModel;
    if (!apiKey || !model) {
      queueMicrotask(() => setOpenRouterVoices([]));
      return;
    }

    let active = true;
    const fetchOpenRouterVoices = async () => {
      setIsFetchingOpenRouterVoices(true);
      try {
        const voices = await getVoiceEngineVoiceList('openRouter', {
          apiKey,
          openRouterModel: model,
        });
        if (!active) return;
        setOpenRouterVoices(voices);
        setFetchError('');
        if (!voices.some((voice) => voice.id === speakerRef.current)) {
          const preferred =
            voices.find((voice) => voice.id === 'ono_anna') ??
            voices.find((voice) => voice.id.startsWith('en-US-')) ??
            voices[0];
          updateTTSSpeaker(preferred?.id ?? '');
        }
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        setOpenRouterVoices([]);
        setFetchError(`OpenRouter音声一覧エラー: ${message}`);
      } finally {
        if (active) setIsFetchingOpenRouterVoices(false);
      }
    };

    void fetchOpenRouterVoices();
    return () => {
      active = false;
    };
  }, [
    settings.tts.engine,
    openRouterApiKey,
    settings.tts.openRouterModel,
    updateTTSSpeaker,
  ]);

  useEffect(() => {
    if (settings.tts.engine !== 'webSpeech') {
      return;
    }

    let active = true;
    const fetchWebSpeechVoices = async () => {
      setIsFetchingWebSpeechVoices(true);
      try {
        const voices = await getVoiceEngineVoiceList('webSpeech');
        if (!active) return;
        setWebSpeechVoices(voices);
        setFetchError('');
        if (
          voices.length > 0 &&
          !voices.some((voice) => voice.id === settings.tts.speaker)
        ) {
          updateTTSSpeaker(voices[0].id);
        }
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        setWebSpeechVoices([]);
        setFetchError(`Web Speech音声一覧エラー: ${message}`);
      } finally {
        if (active) {
          setIsFetchingWebSpeechVoices(false);
        }
      }
    };

    void fetchWebSpeechVoices();
    return () => {
      active = false;
    };
  }, [settings.tts.engine, settings.tts.speaker, updateTTSSpeaker]);

  const handleAivisCloudPresetChange = (presetId: string) => {
    const preset = AIVIS_CLOUD_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;

    updateAivisCloudModelUuid(preset.modelUuid);
    updateAivisCloudSpeakerUuid(preset.speakerUuid);
    updateAivisCloudStyleId(preset.styleId);
    updateTTSSpeaker(preset.modelUuid);
  };

  const toggleSection = (section: SectionKey) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleConfirmKizunaReset = async () => {
    setKizunaResetState('resetting');
    try {
      await onResetKizunaData();
      setKizunaResetState('success');
    } catch {
      setKizunaResetState('error');
    }
  };

  return (
    <div className="settings-panel">
      {/* LLM Section */}
      <div className="settings-section">
        <button
          type="button"
          className="settings-section-toggle"
          onClick={() => toggleSection('llm')}
          aria-expanded={expandedSections.llm}
        >
          <h3>LLM</h3>
          <span
            className={`settings-section-chevron${expandedSections.llm ? ' is-open' : ''}`}
          >
            ⌄
          </span>
        </button>

        {expandedSections.llm && (
          <>
            <div className="settings-field">
              <label htmlFor="llm-provider">Provider</label>
              <select
                id="llm-provider"
                value={settings.llm.provider}
                onChange={(e) =>
                  updateLLMProvider(e.target.value as ChatProviderOption)
                }
                disabled={disabled}
              >
                {PROVIDERS.map((p) => (
                  <option key={p.value} value={p.value} disabled={p.disabled}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {settings.llm.provider !== 'gemini-nano' && (
              <div className="settings-field">
                <label htmlFor="llm-apikey">
                  API Key ({settings.llm.provider})
                  {settings.llm.provider === 'openai-compatible'
                    ? ' - optional'
                    : ''}
                </label>
                <input
                  id="llm-apikey"
                  type="password"
                  value={getApiKeyForProvider(settings.llm.provider)}
                  onChange={(e) =>
                    updateLLMApiKey(settings.llm.provider, e.target.value)
                  }
                  placeholder={
                    settings.llm.provider === 'openai-compatible'
                      ? 'optional'
                      : 'XXX-...'
                  }
                  disabled={disabled}
                />
              </div>
            )}

            {settings.llm.provider === 'openai-compatible' ? (
              <LocalLlmSetup
                effort={settings.llm.openAICompatibleReasoningEffort}
                onEffortChange={updateOpenAICompatibleReasoningEffort}
                endpoint={endpointDraft}
                onEndpointChange={setEndpointDraft}
                onEndpointCommit={commitEndpoint}
                model={settings.llm.model}
                onModelChange={updateLLMModel}
                apiKey={getApiKeyForProvider(settings.llm.provider)}
                disabled={disabled}
              />
            ) : settings.llm.provider === 'openrouter' ? (
              <div className="settings-field">
                <OpenRouterModelPicker
                  hiddenModelIds={OPENROUTER_DEPRECATED_MODELS}
                  value={settings.llm.model}
                  legacyModels={
                    settings.llm.openRouterDynamicFreeModels?.models
                  }
                  onChange={updateLLMModel}
                  curatedModels={AITuberOnAirCore.getSupportedModels(
                    'openrouter',
                  ).map((id) => ({ id }))}
                  disabled={disabled}
                  locale="ja"
                />
              </div>
            ) : (
              <div className="settings-field">
                <label htmlFor="llm-model">Model</label>
                <select
                  id="llm-model"
                  value={settings.llm.model}
                  onChange={(e) => updateLLMModel(e.target.value)}
                  disabled={disabled}
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>
                      {settings.llm.provider === 'deepseek' &&
                      m === 'deepseek-flash'
                        ? 'DeepSeek V4.1 Flash 1214 (deepseek-flash)'
                        : getLlmModelLabel(settings.llm.provider, m)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="settings-field">
              <label htmlFor="llm-system-prompt">System Prompt</label>
              <textarea
                id="llm-system-prompt"
                rows={6}
                value={systemPromptDraft}
                onChange={(event) => setSystemPromptDraft(event.target.value)}
                onBlur={commitSystemPrompt}
                placeholder={DEFAULT_SYSTEM_PROMPT}
                disabled={disabled}
              />
              <p className="settings-field-hint">
                入力欄からフォーカスが外れた時に反映されます。空欄の場合は
                既定値を使用します。アバター固有の制御指示を削除すると、
                表情連動に影響する場合があります。
              </p>
            </div>

            <div className="settings-field settings-kizuna-field">
              <label htmlFor="kizuna-enabled">
                <input
                  id="kizuna-enabled"
                  type="checkbox"
                  checked={settings.kizuna.enabled}
                  onChange={(event) =>
                    updateKizunaEnabled(event.target.checked)
                  }
                  disabled={disabled}
                />
                視聴者ごとの親密度を記録する（Kizuna）
              </label>
              <p className="settings-field-hint">
                フォーム入力、YouTube、Twitchを別の人物として記録し、応答前に
                その視聴者との関係性をSystem Promptへ追加します。
              </p>
              <p className="settings-field-hint">
                Kizunaを無効にしても、保存済みの絆データは残ります。
              </p>
              <div className="settings-kizuna-reset">
                {kizunaResetState === 'confirming' ? (
                  <div
                    className="settings-kizuna-reset-confirmation"
                    role="group"
                    aria-label="絆データのリセット確認"
                  >
                    <p>本当に絆データをリセットしますか？</p>
                    <div className="settings-kizuna-reset-actions">
                      <button
                        type="button"
                        className="settings-action-button settings-kizuna-reset-button"
                        onClick={() => void handleConfirmKizunaReset()}
                        disabled={disabled}
                      >
                        リセットを実行
                      </button>
                      <button
                        type="button"
                        className="settings-clear-button"
                        onClick={() => setKizunaResetState('idle')}
                        disabled={disabled}
                      >
                        キャンセル
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="settings-action-button settings-kizuna-reset-button"
                    onClick={() => setKizunaResetState('confirming')}
                    disabled={disabled || kizunaResetState === 'resetting'}
                  >
                    {kizunaResetState === 'resetting'
                      ? 'リセット中...'
                      : '絆データをリセット'}
                  </button>
                )}
                {kizunaResetState === 'success' && (
                  <p
                    className="settings-kizuna-reset-status is-success"
                    role="status"
                    aria-live="polite"
                  >
                    絆データをリセットしました。
                  </p>
                )}
                {kizunaResetState === 'error' && (
                  <p
                    className="settings-kizuna-reset-status is-error"
                    role="status"
                    aria-live="polite"
                  >
                    保存データを削除できませんでした。ブラウザの保存設定を確認してください。
                  </p>
                )}
              </div>
            </div>

            {isOpenAIGPT5Model && (
              <p className="settings-field-hint">
                OpenAI reasoning models use the Casual preset and Very Short
                replies in this sample.
              </p>
            )}

            {settings.llm.provider === 'xai' && (
              <div className="settings-field">
                <label htmlFor="xai-reasoning-effort">
                  xAI Reasoning Effort
                </label>
                <select
                  id="xai-reasoning-effort"
                  value={xaiReasoningEffortValue}
                  onChange={(e) =>
                    updateXaiReasoningEffort(
                      e.target.value as XaiReasoningEffort,
                    )
                  }
                  disabled={disabled || !isXaiReasoningEffortModelSelected}
                >
                  {xaiSupportedReasoningEfforts.map((effort) => (
                    <option key={effort} value={effort}>
                      {effort === 'none'
                        ? 'None'
                        : effort === 'xhigh'
                          ? 'XHigh'
                          : `${effort[0].toUpperCase()}${effort.slice(1)}`}
                    </option>
                  ))}
                </select>
                <p className="settings-field-hint">
                  {isXaiReasoningEffortModelSelected
                    ? settings.llm.model === 'grok-4.6'
                      ? 'Grok 4.6 uses low by default and also supports xhigh.'
                      : settings.llm.model === 'grok-4.5'
                        ? 'Grok 4.5 uses low by default; none is not supported.'
                        : 'Grok 4.3 uses none by default for lower latency.'
                    : 'This xAI model does not support reasoning_effort.'}
                </p>
              </div>
            )}

            {settings.llm.provider === 'gemini-nano' && (
              <>
                <div className="settings-field">
                  <small>
                    Gemini Nano はブラウザ内蔵 AI を使うため API Key
                    は不要です。
                  </small>
                </div>
                <div className="settings-field">
                  <small>{geminiNano.statusText}</small>
                  {geminiNano.downloadProgress != null && (
                    <small>{geminiNano.downloadProgress}%</small>
                  )}
                  {geminiNano.status === 'downloadable' && (
                    <button
                      type="button"
                      className="settings-action-button"
                      onClick={() => geminiNano.prepareModel()}
                      disabled={disabled || geminiNano.isPreparing}
                    >
                      {geminiNano.isPreparing
                        ? 'Preparing...'
                        : 'Prepare Model'}
                    </button>
                  )}
                  <small>
                    Chrome 138+ が必要です。`chrome://flags` を開き、
                    `#optimization-guide-on-device-model` と
                    `#prompt-api-for-gemini-nano` を `Enabled` に設定してから
                    Chrome を再起動してください。
                  </small>
                  <small>
                    フラグ有効化後に上の `Prepare Model` を押すとモデルの
                    ダウンロードが始まります。初回ダウンロードには数分かかる
                    場合があります。
                  </small>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* TTS Section */}
      <div className="settings-section">
        <button
          type="button"
          className="settings-section-toggle"
          onClick={() => toggleSection('tts')}
          aria-expanded={expandedSections.tts}
        >
          <h3>TTS</h3>
          <span
            className={`settings-section-chevron${expandedSections.tts ? ' is-open' : ''}`}
          >
            ⌄
          </span>
        </button>

        {expandedSections.tts && (
          <>
            <div className="settings-field">
              <label htmlFor="tts-engine">Engine</label>
              <select
                id="tts-engine"
                value={settings.tts.engine}
                onChange={(e) =>
                  updateTTSEngine(e.target.value as TTSEngineOption)
                }
                disabled={disabled}
              >
                {TTS_ENGINES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {settings.tts.engine === 'openai' && (
              <>
                <p className="settings-field-hint">
                  OpenAI Speech APIのモデルは2027-01-06に提供終了予定です。
                  後継モデルにはRealtime
                  APIが必要で、この画面では利用できません。
                </p>
                <div className="settings-field">
                  <label htmlFor="tts-openai-model">モデル</label>
                  <select
                    id="tts-openai-model"
                    value={settings.tts.openAiModel || 'tts-1'}
                    onChange={(e) =>
                      updateTtsField('openAiModel', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {OPENAI_TTS_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-openai-apikey">API Key (OpenAI)</label>
                  <input
                    id="tts-openai-apikey"
                    type="password"
                    value={getApiKeyForProvider('openai')}
                    onChange={(e) => updateLLMApiKey('openai', e.target.value)}
                    placeholder="OpenAI API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-speaker">Speaker</label>
                  <select
                    id="tts-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {getOpenAiSpeakers(settings.tts.openAiModel).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {settings.tts.engine === 'geminiTts' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-gemini-apikey">API Key (Gemini)</label>
                  <input
                    id="tts-gemini-apikey"
                    type="password"
                    value={getApiKeyForProvider('gemini')}
                    onChange={(e) => updateLLMApiKey('gemini', e.target.value)}
                    placeholder="Google API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gemini-speaker">Voice</label>
                  <select
                    id="tts-gemini-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {GEMINI_TTS_SPEAKERS.map((speaker) => (
                      <option key={speaker} value={speaker}>
                        {speaker}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gemini-model">Model</label>
                  <select
                    id="tts-gemini-model"
                    value={settings.tts.geminiTtsModel || GEMINI_TTS_MODELS[0]}
                    onChange={(e) => updateGeminiTtsModel(e.target.value)}
                    disabled={disabled}
                  >
                    {GEMINI_TTS_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gemini-language">Language Code</label>
                  <input
                    id="tts-gemini-language"
                    type="text"
                    value={settings.tts.geminiTtsLanguageCode || ''}
                    onChange={(e) =>
                      updateGeminiTtsLanguageCode(e.target.value)
                    }
                    placeholder="ja-JP"
                    disabled={
                      disabled ||
                      (
                        settings.tts.geminiTtsModel || GEMINI_TTS_MODELS[0]
                      ).startsWith('gemini-3.8-')
                    }
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gemini-prompt">
                    Style / Audio-tag Prompt
                  </label>
                  <input
                    id="tts-gemini-prompt"
                    type="text"
                    value={settings.tts.geminiTtsPrompt || ''}
                    onChange={(e) => updateGeminiTtsPrompt(e.target.value)}
                    placeholder="明るく元気な声で話してください"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'xai' && (
              <>
                {settings.llm.provider !== 'xai' && (
                  <div className="settings-field">
                    <label htmlFor="tts-xai-apikey">API Key (xAI)</label>
                    <input
                      id="tts-xai-apikey"
                      type="password"
                      value={getApiKeyForProvider('xai')}
                      onChange={(e) => updateLLMApiKey('xai', e.target.value)}
                      placeholder="xai-..."
                      disabled={disabled}
                    />
                  </div>
                )}
                <div className="settings-field">
                  <label htmlFor="tts-xai-speaker">Speaker</label>
                  <select
                    id="tts-xai-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {XAI_SPEAKERS.map((speaker) => (
                      <option key={speaker} value={speaker}>
                        {speaker}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-xai-language">Language</label>
                  <input
                    id="tts-xai-language"
                    type="text"
                    value={settings.tts.xaiLanguage || ''}
                    onChange={(e) => updateXaiLanguage(e.target.value)}
                    placeholder="auto"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-xai-codec">Codec</label>
                  <select
                    id="tts-xai-codec"
                    value={settings.tts.xaiCodec || 'mp3'}
                    onChange={(e) => updateXaiCodec(e.target.value)}
                    disabled={disabled}
                  >
                    {XAI_CODECS.map((codec) => (
                      <option key={codec} value={codec}>
                        {codec}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-xai-sample-rate">Sample Rate</label>
                  <select
                    id="tts-xai-sample-rate"
                    value={String(settings.tts.xaiSampleRate || 24000)}
                    onChange={(e) =>
                      updateXaiSampleRate(Number.parseInt(e.target.value, 10))
                    }
                    disabled={disabled}
                  >
                    {XAI_SAMPLE_RATES.map((sampleRate) => (
                      <option key={sampleRate} value={sampleRate}>
                        {sampleRate}
                      </option>
                    ))}
                  </select>
                </div>
                {(settings.tts.xaiCodec || 'mp3') === 'mp3' && (
                  <div className="settings-field">
                    <label htmlFor="tts-xai-bit-rate">Bit Rate</label>
                    <select
                      id="tts-xai-bit-rate"
                      value={String(settings.tts.xaiBitRate || 128000)}
                      onChange={(e) =>
                        updateXaiBitRate(Number.parseInt(e.target.value, 10))
                      }
                      disabled={disabled}
                    >
                      {XAI_BIT_RATES.map((bitRate) => (
                        <option key={bitRate} value={bitRate}>
                          {bitRate}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {settings.tts.engine === 'unrealSpeech' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-apikey">API Key</label>
                  <input
                    id="tts-unreal-apikey"
                    type="password"
                    value={settings.tts.unrealSpeechApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechApiKey', e.target.value)
                    }
                    placeholder="Unreal Speech API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-speaker">Speaker</label>
                  <select
                    id="tts-unreal-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {UNREAL_SPEECH_SPEAKERS.map((speaker) => (
                      <option key={speaker} value={speaker}>
                        {speaker}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-url">API URL</label>
                  <input
                    id="tts-unreal-url"
                    type="text"
                    value={settings.tts.unrealSpeechApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-codec">Codec</label>
                  <select
                    id="tts-unreal-codec"
                    value={settings.tts.unrealSpeechCodec || 'libmp3lame'}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechCodec', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {UNREAL_SPEECH_CODECS.map((codec) => (
                      <option key={codec} value={codec}>
                        {codec}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-bitrate">Bitrate</label>
                  <input
                    id="tts-unreal-bitrate"
                    type="text"
                    value={settings.tts.unrealSpeechBitrate || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechBitrate', e.target.value)
                    }
                    placeholder="192k"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-speed">Speed</label>
                  <input
                    id="tts-unreal-speed"
                    type="number"
                    step="0.05"
                    value={settings.tts.unrealSpeechSpeed || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechSpeed', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-pitch">Pitch</label>
                  <input
                    id="tts-unreal-pitch"
                    type="number"
                    step="0.05"
                    value={settings.tts.unrealSpeechPitch || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechPitch', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-unreal-temperature">Temperature</label>
                  <input
                    id="tts-unreal-temperature"
                    type="number"
                    step="0.05"
                    value={settings.tts.unrealSpeechTemperature || ''}
                    onChange={(e) =>
                      updateTtsField('unrealSpeechTemperature', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'elevenLabs' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-apikey">API Key</label>
                  <input
                    id="tts-eleven-apikey"
                    type="password"
                    value={settings.tts.elevenLabsApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsApiKey', e.target.value)
                    }
                    placeholder="ElevenLabs API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-speaker">Voice</label>
                  <select
                    id="tts-eleven-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={
                      disabled ||
                      !settings.tts.elevenLabsApiKey ||
                      isFetchingElevenLabsVoices ||
                      elevenLabsVoices.length === 0
                    }
                  >
                    {!settings.tts.elevenLabsApiKey && (
                      <option value="">API Keyを入力してください</option>
                    )}
                    {settings.tts.elevenLabsApiKey &&
                      isFetchingElevenLabsVoices && (
                        <option value="">取得中...</option>
                      )}
                    {settings.tts.elevenLabsApiKey &&
                      !isFetchingElevenLabsVoices &&
                      elevenLabsVoices.length === 0 && (
                        <option value="">音声一覧を取得できませんでした</option>
                      )}
                    {elevenLabsVoices.map((voice) => (
                      <option key={voice.voice_id} value={voice.voice_id}>
                        {voice.category
                          ? `${voice.name} (${voice.category})`
                          : voice.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-url">API URL</label>
                  <input
                    id="tts-eleven-url"
                    type="text"
                    value={settings.tts.elevenLabsApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-model">Model</label>
                  <select
                    id="tts-eleven-model"
                    value={settings.tts.elevenLabsModel || ELEVENLABS_MODELS[0]}
                    onChange={(e) =>
                      updateTtsField('elevenLabsModel', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {ELEVENLABS_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-format">Output Format</label>
                  <select
                    id="tts-eleven-format"
                    value={
                      settings.tts.elevenLabsOutputFormat ||
                      ELEVENLABS_OUTPUT_FORMATS[0]
                    }
                    onChange={(e) =>
                      updateTtsField('elevenLabsOutputFormat', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {ELEVENLABS_OUTPUT_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-language">Language Code</label>
                  <input
                    id="tts-eleven-language"
                    type="text"
                    value={settings.tts.elevenLabsLanguageCode || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsLanguageCode', e.target.value)
                    }
                    placeholder="ja"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-stability">Stability</label>
                  <input
                    id="tts-eleven-stability"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.tts.elevenLabsStability || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsStability', e.target.value)
                    }
                    placeholder="0.5"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-similarity">
                    Similarity Boost
                  </label>
                  <input
                    id="tts-eleven-similarity"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.tts.elevenLabsSimilarityBoost || ''}
                    onChange={(e) =>
                      updateTtsField(
                        'elevenLabsSimilarityBoost',
                        e.target.value,
                      )
                    }
                    placeholder="0.75"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-style">Style</label>
                  <input
                    id="tts-eleven-style"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.tts.elevenLabsStyle || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsStyle', e.target.value)
                    }
                    placeholder="0"
                    disabled={
                      disabled || settings.tts.elevenLabsModel === 'eleven_v4'
                    }
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-speed">Speed</label>
                  <input
                    id="tts-eleven-speed"
                    type="number"
                    min="0.7"
                    max="1.2"
                    step="0.01"
                    value={settings.tts.elevenLabsSpeed || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsSpeed', e.target.value)
                    }
                    placeholder="1.0"
                    disabled={
                      disabled || settings.tts.elevenLabsModel === 'eleven_v4'
                    }
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-seed">Seed</label>
                  <input
                    id="tts-eleven-seed"
                    type="number"
                    value={settings.tts.elevenLabsSeed || ''}
                    onChange={(e) =>
                      updateTtsField('elevenLabsSeed', e.target.value)
                    }
                    placeholder="optional"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-speaker-boost">
                    Speaker Boost
                  </label>
                  <select
                    id="tts-eleven-speaker-boost"
                    value={settings.tts.elevenLabsUseSpeakerBoost || 'default'}
                    onChange={(e) =>
                      updateTtsField(
                        'elevenLabsUseSpeakerBoost',
                        e.target.value as 'default' | 'true' | 'false',
                      )
                    }
                    disabled={
                      disabled || settings.tts.elevenLabsModel === 'eleven_v4'
                    }
                  >
                    <option value="default">Default</option>
                    <option value="true">On</option>
                    <option value="false">Off</option>
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-eleven-normalization">
                    Text Normalization
                  </label>
                  <select
                    id="tts-eleven-normalization"
                    value={
                      settings.tts.elevenLabsApplyTextNormalization || 'default'
                    }
                    onChange={(e) =>
                      updateTtsField(
                        'elevenLabsApplyTextNormalization',
                        e.target.value as 'default' | 'auto' | 'on' | 'off',
                      )
                    }
                    disabled={disabled}
                  >
                    <option value="default">Default</option>
                    <option value="auto">auto</option>
                    <option value="on">on</option>
                    <option value="off">off</option>
                  </select>
                </div>
              </>
            )}

            {settings.tts.engine === 'fishAudio' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-apikey">API Key</label>
                  <input
                    id="tts-fish-audio-apikey"
                    type="password"
                    value={settings.tts.fishAudioApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('fishAudioApiKey', e.target.value)
                    }
                    placeholder="Fish Audio API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-speaker">
                    Reference Voice
                  </label>
                  <select
                    id="tts-fish-audio-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={
                      disabled ||
                      !settings.tts.fishAudioApiKey ||
                      isFetchingCatalogVoices ||
                      catalogVoices.length === 0
                    }
                  >
                    {!settings.tts.fishAudioApiKey && (
                      <option value="">API Keyを入力してください</option>
                    )}
                    {settings.tts.fishAudioApiKey &&
                      isFetchingCatalogVoices && (
                        <option value="">音声一覧を取得中...</option>
                      )}
                    {settings.tts.fishAudioApiKey &&
                      !isFetchingCatalogVoices &&
                      catalogVoices.length === 0 && (
                        <option value="">音声一覧を取得できませんでした</option>
                      )}
                    {catalogVoices.map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-url">TTS API URL</label>
                  <input
                    id="tts-fish-audio-url"
                    type="text"
                    value={settings.tts.fishAudioApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('fishAudioApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-voices-url">
                    Voice List API URL
                  </label>
                  <input
                    id="tts-fish-audio-voices-url"
                    type="text"
                    value={settings.tts.fishAudioVoiceListApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('fishAudioVoiceListApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-model">Model</label>
                  <select
                    id="tts-fish-audio-model"
                    value={settings.tts.fishAudioModel || 's2-pro'}
                    onChange={(e) =>
                      updateTtsField('fishAudioModel', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {FISH_AUDIO_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-format">Format</label>
                  <select
                    id="tts-fish-audio-format"
                    value={settings.tts.fishAudioFormat || 'mp3'}
                    onChange={(e) =>
                      updateTtsField('fishAudioFormat', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {FISH_AUDIO_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-latency">Latency</label>
                  <select
                    id="tts-fish-audio-latency"
                    value={settings.tts.fishAudioLatency || 'normal'}
                    onChange={(e) =>
                      updateTtsField('fishAudioLatency', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {FISH_AUDIO_LATENCIES.map((latency) => (
                      <option key={latency} value={latency}>
                        {latency}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-sample-rate">
                    Sample Rate
                  </label>
                  <input
                    id="tts-fish-audio-sample-rate"
                    type="number"
                    value={settings.tts.fishAudioSampleRate || ''}
                    onChange={(e) =>
                      updateTtsField('fishAudioSampleRate', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-bitrate">
                    MP3 Bitrate (kbps)
                  </label>
                  <select
                    id="tts-fish-audio-bitrate"
                    value={settings.tts.fishAudioMp3Bitrate || '128'}
                    onChange={(e) =>
                      updateTtsField('fishAudioMp3Bitrate', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {[64, 128, 192].map((bitrate) => (
                      <option key={bitrate} value={bitrate}>
                        {bitrate}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-fish-audio-speed">Speed</label>
                  <input
                    id="tts-fish-audio-speed"
                    type="number"
                    min="0.5"
                    max="2"
                    step="0.05"
                    value={settings.tts.fishAudioSpeed || ''}
                    onChange={(e) =>
                      updateTtsField('fishAudioSpeed', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <small>
                    Fish Audio はブラウザ CORS 制約のため、開発・preview では
                    Vite proxy を使用します。本番では同等の backend route
                    を用意し、API key をブラウザへ公開しないでください。
                  </small>
                  {fetchError.startsWith('Fish Audio') && (
                    <small className="settings-field-error">{fetchError}</small>
                  )}
                </div>
              </>
            )}

            {settings.tts.engine === 'openRouter' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-openrouter-apikey">
                    API Key (OpenRouter)
                  </label>
                  <input
                    id="tts-openrouter-apikey"
                    type="password"
                    value={getApiKeyForProvider('openrouter')}
                    onChange={(e) =>
                      updateLLMApiKey('openrouter', e.target.value)
                    }
                    placeholder="sk-or-..."
                    disabled={disabled}
                  />
                  <p className="settings-field-hint">
                    LLMのOpenRouterと同じAPIキーを使います。
                  </p>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-openrouter-model">Model</label>
                  <select
                    id="tts-openrouter-model"
                    value={settings.tts.openRouterModel || ''}
                    onChange={(e) =>
                      updateOpenRouterTtsModel(
                        e.target.value as '' | OpenRouterTtsModel,
                      )
                    }
                    disabled={disabled}
                  >
                    <option value="">モデルを選択してください</option>
                    <option value="microsoft/mai-voice-2.1">
                      MAI Voice 2.1（プレビュー）
                    </option>
                    <option value="microsoft/mai-voice-2.1-flash">
                      MAI Voice 2.1 Flash（プレビュー）
                    </option>
                    <option value="elevenlabs/eleven-v4">ElevenLabs v4</option>
                    <option value="elevenlabs/eleven-v4-turbo">
                      ElevenLabs v4 Turbo
                    </option>
                    <option value="qwen/qwen3-tts-1.7b">Qwen3 TTS 1.7B</option>
                    <option value="mistralai/voxtral-mini-tts-3-0">
                      Voxtral TTS 3
                    </option>
                    <option value="mistralai/voxtral-mini-tts-3-1">
                      Voxtral Mini TTS 3.1（プレビュー）
                    </option>
                    <option value="inworld/inworld-tts-2">
                      Inworld TTS-2
                    </option>
                    <option value="inworld/inworld-tts-2-flash">
                      Inworld TTS-2 Flash
                    </option>
                    <option value="resembleai/chatterbox-turbo">
                      Chatterbox Turbo（英語のみ）
                    </option>
                    <option value="resembleai/chatterbox-multilingual">
                      Chatterbox Multilingual
                    </option>
                    <option value="assemblyai/assemblyai-tts-1-1">
                      AssemblyAI TTS 1.1
                    </option>
                  </select>
                  <p className="settings-field-hint">
                    MAIモデルは公開プレビュー版で、SLAはなく本番利用は推奨されていません。
                    現時点では日本語の音声がありません。PCM音声をWAV形式で返します。
                    ElevenLabsモデルはMP3形式で返します。
                    Qwen3 TTS 1.7BもMP3形式で、プリセット音声のみ使えます。
                    日本語にはono_annaを選んでください。速度・指示文・参照音声は設定できません。
                    Voxtral TTS 3とVoxtral Mini TTS 3.1の日本語音声にはHarutoを選べます。
                    Voxtral Mini TTS 3.1は公開プレビュー版です。
                    Inworld TTS-2とTTS-2 FlashはOpenRouterのAPI Keyで使えます。
                    Chatterbox Turboは英語専用、Chatterbox Multilingualは日本語を含む23言語に対応し、音声はどちらもdefaultだけです。
                    AssemblyAI TTS 1.1はMP3形式で、どの音声でも対応する25言語を話せます。
                    音声は選択したモデルのカタログから選んでください。
                  </p>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-openrouter-speaker">Voice</label>
                  <select
                    id="tts-openrouter-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={
                      disabled ||
                      !openRouterApiKey ||
                      !settings.tts.openRouterModel ||
                      isFetchingOpenRouterVoices ||
                      openRouterVoices.length === 0
                    }
                  >
                    {!openRouterApiKey ? (
                      <option value="">API Keyを入力してください</option>
                    ) : !settings.tts.openRouterModel ? (
                      <option value="">モデルを選択してください</option>
                    ) : isFetchingOpenRouterVoices ? (
                      <option value="">音声一覧を取得中...</option>
                    ) : openRouterVoices.length === 0 ? (
                      <option value="">音声一覧を取得できませんでした</option>
                    ) : (
                      <option value="">音声を選択してください</option>
                    )}
                    {openRouterVoices.map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {(settings.tts.openRouterModel === 'mistralai/voxtral-mini-tts-3-0' ||
                          settings.tts.openRouterModel === 'mistralai/voxtral-mini-tts-3-1') &&
                        voice.id === 'voice_3133'
                          ? 'Haruto (Japanese, voice_3133)'
                          : voice.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-openrouter-url">TTS API URL</label>
                  <input
                    id="tts-openrouter-url"
                    type="text"
                    value={settings.tts.openRouterApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('openRouterApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'cartesia' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-apikey">API Key</label>
                  <input
                    id="tts-cartesia-apikey"
                    type="password"
                    value={settings.tts.cartesiaApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('cartesiaApiKey', e.target.value)
                    }
                    placeholder="Cartesia API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-speaker">Voice</label>
                  <select
                    id="tts-cartesia-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={
                      disabled ||
                      !settings.tts.cartesiaApiKey ||
                      isFetchingCatalogVoices ||
                      catalogVoices.length === 0
                    }
                  >
                    {!settings.tts.cartesiaApiKey && (
                      <option value="">API Keyを入力してください</option>
                    )}
                    {settings.tts.cartesiaApiKey && isFetchingCatalogVoices && (
                      <option value="">音声一覧を取得中...</option>
                    )}
                    {settings.tts.cartesiaApiKey &&
                      !isFetchingCatalogVoices &&
                      catalogVoices.length === 0 && (
                        <option value="">音声一覧を取得できませんでした</option>
                      )}
                    {catalogVoices.map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-url">TTS API URL</label>
                  <input
                    id="tts-cartesia-url"
                    type="text"
                    value={settings.tts.cartesiaApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('cartesiaApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-voices-url">
                    Voice List API URL
                  </label>
                  <input
                    id="tts-cartesia-voices-url"
                    type="text"
                    value={settings.tts.cartesiaVoiceListApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('cartesiaVoiceListApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-model">Model</label>
                  <select
                    id="tts-cartesia-model"
                    value={settings.tts.cartesiaModel || 'sonic-3.6'}
                    onChange={(e) =>
                      updateTtsField('cartesiaModel', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {CARTESIA_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-language">Language</label>
                  <select
                    id="tts-cartesia-language"
                    value={settings.tts.cartesiaLanguage || 'ja'}
                    onChange={(e) =>
                      updateTtsField('cartesiaLanguage', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {CARTESIA_LANGUAGES.map((language) => (
                      <option key={language} value={language}>
                        {language}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-container">
                    Output Container
                  </label>
                  <select
                    id="tts-cartesia-container"
                    value={settings.tts.cartesiaOutputContainer || 'wav'}
                    onChange={(e) =>
                      updateTtsField('cartesiaOutputContainer', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {CARTESIA_OUTPUT_CONTAINERS.map((container) => (
                      <option key={container} value={container}>
                        {container}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-sample-rate">Sample Rate</label>
                  <input
                    id="tts-cartesia-sample-rate"
                    type="number"
                    value={settings.tts.cartesiaSampleRate || ''}
                    onChange={(e) =>
                      updateTtsField('cartesiaSampleRate', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-cartesia-bitrate">
                    MP3 Bitrate (bps)
                  </label>
                  <input
                    id="tts-cartesia-bitrate"
                    type="number"
                    value={settings.tts.cartesiaMp3Bitrate || ''}
                    onChange={(e) =>
                      updateTtsField('cartesiaMp3Bitrate', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                {fetchError.startsWith('Cartesia') && (
                  <small className="settings-field-error">{fetchError}</small>
                )}
              </>
            )}

            {settings.tts.engine === 'inworld' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-apikey">API Key</label>
                  <input
                    id="tts-inworld-apikey"
                    type="password"
                    value={settings.tts.inworldApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('inworldApiKey', e.target.value)
                    }
                    placeholder="Inworld Basic Base64 credentials"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-speaker">Voice</label>
                  <select
                    id="tts-inworld-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={
                      disabled ||
                      !settings.tts.inworldApiKey ||
                      isFetchingInworldVoices ||
                      inworldVoices.length === 0
                    }
                  >
                    {!settings.tts.inworldApiKey && (
                      <option value="">API Keyを入力してください</option>
                    )}
                    {settings.tts.inworldApiKey && isFetchingInworldVoices && (
                      <option value="">取得中...</option>
                    )}
                    {settings.tts.inworldApiKey &&
                      !isFetchingInworldVoices &&
                      inworldVoices.length === 0 && (
                        <option value="">音声一覧を取得できませんでした</option>
                      )}
                    {inworldVoices.map((voice) => (
                      <option key={voice.voiceId} value={voice.voiceId}>
                        {voice.displayName || voice.voiceId}
                        {voice.langCode ? ` (${voice.langCode})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-url">API URL</label>
                  <input
                    id="tts-inworld-url"
                    type="text"
                    value={settings.tts.inworldApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('inworldApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-model">Model</label>
                  <select
                    id="tts-inworld-model"
                    value={settings.tts.inworldModel || INWORLD_MODELS[0]}
                    onChange={(e) =>
                      updateTtsField('inworldModel', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {INWORLD_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {getTtsModelLabel(model)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-encoding">Audio Encoding</label>
                  <select
                    id="tts-inworld-encoding"
                    value={
                      settings.tts.inworldAudioEncoding ||
                      INWORLD_AUDIO_ENCODINGS[0]
                    }
                    onChange={(e) =>
                      updateTtsField('inworldAudioEncoding', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {INWORLD_AUDIO_ENCODINGS.map((encoding) => (
                      <option key={encoding} value={encoding}>
                        {encoding}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-language">Language</label>
                  <input
                    id="tts-inworld-language"
                    type="text"
                    value={settings.tts.inworldLanguage || ''}
                    onChange={(e) =>
                      updateTtsField('inworldLanguage', e.target.value)
                    }
                    placeholder="ja-JP"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-sample-rate">Sample Rate</label>
                  <input
                    id="tts-inworld-sample-rate"
                    type="number"
                    value={settings.tts.inworldSampleRateHertz || ''}
                    onChange={(e) =>
                      updateTtsField('inworldSampleRateHertz', e.target.value)
                    }
                    placeholder="48000"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-bitrate">Bit Rate</label>
                  <input
                    id="tts-inworld-bitrate"
                    type="number"
                    value={settings.tts.inworldBitRate || ''}
                    onChange={(e) =>
                      updateTtsField('inworldBitRate', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-speaking-rate">
                    Speaking Rate
                  </label>
                  <input
                    id="tts-inworld-speaking-rate"
                    type="number"
                    step="0.05"
                    value={settings.tts.inworldSpeakingRate || ''}
                    onChange={(e) =>
                      updateTtsField('inworldSpeakingRate', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-delivery">Delivery Mode</label>
                  <select
                    id="tts-inworld-delivery"
                    value={settings.tts.inworldDeliveryMode || 'default'}
                    onChange={(e) =>
                      updateTtsField(
                        'inworldDeliveryMode',
                        e.target.value as
                          | 'default'
                          | 'STABLE'
                          | 'BALANCED'
                          | 'CREATIVE',
                      )
                    }
                    disabled={
                      disabled ||
                      settings.tts.inworldModel === 'inworld-tts-2-flash'
                    }
                  >
                    <option value="default">Default</option>
                    {INWORLD_DELIVERY_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-inworld-temperature">Temperature</label>
                  <input
                    id="tts-inworld-temperature"
                    type="number"
                    step="0.05"
                    value={settings.tts.inworldTemperature || ''}
                    onChange={(e) =>
                      updateTtsField('inworldTemperature', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'deepgram' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-deepgram-apikey">API Key</label>
                  <input
                    id="tts-deepgram-apikey"
                    type="password"
                    value={settings.tts.deepgramApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('deepgramApiKey', e.target.value)
                    }
                    placeholder="Deepgram API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-deepgram-speaker">
                    音声（英語 / 日本語 Flux）
                  </label>
                  <select
                    id="tts-deepgram-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {getDeepgramVoiceOptions(
                      deepgram.voices,
                      settings.tts.speaker,
                    ).map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="settings-action-button"
                    onClick={deepgram.refresh}
                    disabled={disabled || deepgram.loading}
                  >
                    {deepgram.loading ? '音声を取得中...' : '音声一覧を更新'}
                  </button>
                  {deepgram.error && (
                    <p className="settings-field-error">{deepgram.error}</p>
                  )}
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-deepgram-url">TTS API URL</label>
                  <input
                    id="tts-deepgram-url"
                    type="text"
                    value={settings.tts.deepgramApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('deepgramApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-deepgram-voices-url">
                    Voice List API URL
                  </label>
                  <input
                    id="tts-deepgram-voices-url"
                    type="text"
                    value={settings.tts.deepgramVoiceListApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('deepgramVoiceListApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-deepgram-speed">Speed</label>
                  <input
                    id="tts-deepgram-speed"
                    type="number"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={settings.tts.deepgramSpeed || ''}
                    onChange={(e) =>
                      updateTtsField('deepgramSpeed', e.target.value)
                    }
                    placeholder="1.0"
                    disabled={disabled}
                  />
                  <small>
                    英語・日本語のFlux音声をMP3で取得します。日本語音声のMP3出力と話速は公式仕様に記載されていますが、実APIでは未検証です。開発・プレビューにはViteプロキシ、本番には認証付きバックエンドを使用してください。
                  </small>
                </div>
              </>
            )}

            {settings.tts.engine === 'aniwaffle' && (
              <AniwaffleSettings
                apiKey={settings.tts.aniwaffleApiKey}
                apiUrl={settings.tts.aniwaffleApiUrl}
                model={settings.tts.aniwaffleModel}
                speaker={settings.tts.speaker}
                disabled={disabled}
                onApiKeyChange={(value) =>
                  updateTtsField('aniwaffleApiKey', value)
                }
                onApiUrlChange={(value) =>
                  updateTtsField('aniwaffleApiUrl', value)
                }
                onModelChange={(value) =>
                  updateTtsField('aniwaffleModel', value)
                }
                onSpeakerChange={updateTTSSpeaker}
              />
            )}

            {settings.tts.engine === 'gradium' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-apikey">API Key</label>
                  <input
                    id="tts-gradium-apikey"
                    type="password"
                    value={settings.tts.gradiumApiKey || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumApiKey', e.target.value)
                    }
                    placeholder="Gradium API key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-speaker">Voice</label>
                  <select
                    id="tts-gradium-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {Object.entries(GRADIUM_VOICES).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-url">API URL</label>
                  <input
                    id="tts-gradium-url"
                    type="text"
                    value={settings.tts.gradiumApiUrl || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumApiUrl', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-model">Gradium Model</label>
                  <select
                    id="tts-gradium-model"
                    value={settings.tts.gradiumModel || 'default'}
                    onChange={(e) =>
                      updateTtsField(
                        'gradiumModel',
                        e.target.value as 'default' | 'gradium-tts-beta',
                      )
                    }
                    disabled={disabled}
                  >
                    <option value="default">Production (default)</option>
                    <option value="gradium-tts-beta">
                      現在はdefaultの別名・今後のベータ版を利用（任意）
                    </option>
                  </select>
                  <small>
                    Production stays selected unless you explicitly choose the
                    beta.
                  </small>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-output">Output Format</label>
                  <select
                    id="tts-gradium-output"
                    value={settings.tts.gradiumOutputFormat || 'wav'}
                    onChange={(e) =>
                      updateTtsField('gradiumOutputFormat', e.target.value)
                    }
                    disabled={disabled}
                  >
                    {GRADIUM_OUTPUT_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-temperature">Temperature</label>
                  <input
                    id="tts-gradium-temperature"
                    type="number"
                    min="0"
                    max="1.4"
                    step="0.05"
                    value={settings.tts.gradiumTemperature || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumTemperature', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-similarity">
                    音声類似度（非推奨・設定は無視されます）
                  </label>
                  <input
                    id="tts-gradium-similarity"
                    type="number"
                    min="1"
                    max="4"
                    step="0.05"
                    value={settings.tts.gradiumVoiceSimilarity || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumVoiceSimilarity', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-padding">Padding Bonus</label>
                  <input
                    id="tts-gradium-padding"
                    type="number"
                    min="-2"
                    max="2"
                    step="0.05"
                    value={settings.tts.gradiumPaddingBonus || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumPaddingBonus', e.target.value)
                    }
                    placeholder="default"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-gradium-rewrite">Rewrite Rules</label>
                  <input
                    id="tts-gradium-rewrite"
                    type="text"
                    value={settings.tts.gradiumRewriteRules || ''}
                    onChange={(e) =>
                      updateTtsField('gradiumRewriteRules', e.target.value)
                    }
                    placeholder="en"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {registeredEngine && (
              <TtsEngineSettings
                engine={registeredEngine}
                tts={settings.tts}
                disabled={disabled}
                onSpeakerChange={updateTTSSpeaker}
                onFieldChange={updateTtsField}
              />
            )}

            {settings.tts.engine === 'piperPlus' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-piper-base-path">Assets Base Path</label>
                  <input
                    id="tts-piper-base-path"
                    type="text"
                    value={settings.tts.piperPlusBasePath || ''}
                    onChange={(e) => updatePiperPlusBasePath(e.target.value)}
                    placeholder="/piper/"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-piper-config">Model Config File</label>
                  <input
                    id="tts-piper-config"
                    type="text"
                    value={settings.tts.piperPlusModelConfigFile || ''}
                    onChange={(e) =>
                      updatePiperPlusModelConfigFile(e.target.value)
                    }
                    placeholder="tsukuyomi-config.json"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-piper-model">Model File</label>
                  <input
                    id="tts-piper-model"
                    type="text"
                    value={settings.tts.piperPlusModelFile || ''}
                    onChange={(e) => updatePiperPlusModelFile(e.target.value)}
                    placeholder="tsukuyomi-wavlm-300epoch.onnx"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-piper-voice">HTS Voice File</label>
                  <input
                    id="tts-piper-voice"
                    type="text"
                    value={settings.tts.piperPlusVoiceFile || ''}
                    onChange={(e) => updatePiperPlusVoiceFile(e.target.value)}
                    placeholder="mei_normal.htsvoice"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-piper-speed">Speed</label>
                  <input
                    id="tts-piper-speed"
                    type="number"
                    step="0.05"
                    value={settings.tts.piperPlusSpeed || ''}
                    onChange={(e) => updatePiperPlusSpeed(e.target.value)}
                    placeholder="1.0"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-piper-noise-scale">Noise Scale</label>
                  <input
                    id="tts-piper-noise-scale"
                    type="number"
                    step="0.05"
                    value={settings.tts.piperPlusNoiseScale || ''}
                    onChange={(e) => updatePiperPlusNoiseScale(e.target.value)}
                    placeholder="0.667"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <small>
                    Runtime assets はサイズとサードパーティライセンスの都合で
                    同梱していません。README の Piper Plus Setup を参照し、
                    `public/piper/` 配下に `dist/`, `src/`, `assets/`, `models/`
                    を配置してください。
                  </small>
                </div>
              </>
            )}

            {settings.tts.engine === 'webSpeech' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-web-speech-voice">Browser Voice</label>
                  <select
                    id="tts-web-speech-voice"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled || isFetchingWebSpeechVoices}
                  >
                    {webSpeechVoices.length > 0 ? (
                      webSpeechVoices.map((voice) => (
                        <option key={voice.id} value={voice.id}>
                          {voice.label}
                        </option>
                      ))
                    ) : (
                      <option value="">
                        {isFetchingWebSpeechVoices
                          ? 'Loading browser voices...'
                          : 'Browser default voice'}
                      </option>
                    )}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-web-speech-language">Language</label>
                  <input
                    id="tts-web-speech-language"
                    type="text"
                    value={settings.tts.webSpeechLanguage || ''}
                    onChange={(e) =>
                      updateTtsField('webSpeechLanguage', e.target.value)
                    }
                    placeholder="ja-JP"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-web-speech-rate">Rate (0.1 - 10)</label>
                  <input
                    id="tts-web-speech-rate"
                    type="number"
                    min="0.1"
                    max="10"
                    step="0.1"
                    value={settings.tts.webSpeechRate || ''}
                    onChange={(e) =>
                      updateTtsField('webSpeechRate', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-web-speech-pitch">Pitch (0 - 2)</label>
                  <input
                    id="tts-web-speech-pitch"
                    type="number"
                    min="0"
                    max="2"
                    step="0.1"
                    value={settings.tts.webSpeechPitch || ''}
                    onChange={(e) =>
                      updateTtsField('webSpeechPitch', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-web-speech-volume">Volume (0 - 1)</label>
                  <input
                    id="tts-web-speech-volume"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.tts.webSpeechVolume || ''}
                    onChange={(e) =>
                      updateTtsField('webSpeechVolume', e.target.value)
                    }
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <small>
                    Web Speech API はブラウザが直接再生します。音声バッファを
                    取得できないため、このサンプルのリップシンクには対応して
                    いません。
                  </small>
                  {fetchError.startsWith('Web Speech') && (
                    <small className="settings-field-error">{fetchError}</small>
                  )}
                </div>
              </>
            )}

            {settings.tts.engine === 'openaiCompatible' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-openai-compatible-apikey">
                    API Key (optional)
                  </label>
                  <input
                    id="tts-openai-compatible-apikey"
                    type="password"
                    value={settings.tts.openAiCompatibleApiKey || ''}
                    onChange={(e) =>
                      updateOpenAiCompatibleApiKey(e.target.value)
                    }
                    placeholder="未入力なら Authorization ヘッダーなし"
                    disabled={disabled}
                  />
                </div>
                <LocalTtsSetup
                  endpoint={settings.tts.openAiCompatibleApiUrl || ''}
                  onEndpointChange={updateOpenAiCompatibleApiUrl}
                  model={settings.tts.openAiCompatibleModel || ''}
                  onModelChange={updateOpenAiCompatibleModel}
                  voice={settings.tts.speaker}
                  onVoiceChange={updateTTSSpeaker}
                  instructions={settings.tts.openAiCompatibleInstructions || ''}
                  onInstructionsChange={updateOpenAiCompatibleInstructions}
                  speed={settings.tts.openAiCompatibleSpeed || ''}
                  apiKey={settings.tts.openAiCompatibleApiKey || ''}
                  disabled={disabled}
                />
                <div className="settings-field">
                  <label htmlFor="tts-openai-compatible-speed">
                    Speed (0.25 - 4.0)
                  </label>
                  <input
                    id="tts-openai-compatible-speed"
                    type="number"
                    min="0.25"
                    max="4"
                    step="0.05"
                    value={settings.tts.openAiCompatibleSpeed || ''}
                    onChange={(e) =>
                      updateOpenAiCompatibleSpeed(e.target.value)
                    }
                    placeholder="1.0"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'voicevox' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-voicevox-speaker">Speaker</label>
                  <select
                    id="tts-voicevox-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {voicevoxSpeakers.length > 0 ? (
                      voicevoxSpeakers.flatMap((sp) =>
                        (sp.styles || []).map((style) => (
                          <option
                            key={`${sp.speaker_uuid}-${style.id}`}
                            value={String(style.id)}
                          >
                            {sp.name} - {style.name}
                          </option>
                        )),
                      )
                    ) : (
                      <option value="">サーバーから取得中...</option>
                    )}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-voicevox-url">API URL</label>
                  <input
                    id="tts-voicevox-url"
                    type="text"
                    value={settings.tts.voicevoxApiUrl || ''}
                    onChange={(e) => updateVoicevoxApiUrl(e.target.value)}
                    placeholder="http://localhost:50021"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'voicepeak' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-voicepeak-speaker">Speaker</label>
                  <select
                    id="tts-voicepeak-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {VOICEPEAK_SPEAKERS.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-voicepeak-url">API URL</label>
                  <input
                    id="tts-voicepeak-url"
                    type="text"
                    value={settings.tts.voicepeakApiUrl || ''}
                    onChange={(e) => updateVoicepeakApiUrl(e.target.value)}
                    placeholder="http://localhost:20202"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'aivisSpeech' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-aivis-speaker">Speaker</label>
                  <select
                    id="tts-aivis-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {aivisSpeakers.length > 0 ? (
                      aivisSpeakers.flatMap((sp) =>
                        (sp.styles || []).map((style) => (
                          <option
                            key={`${sp.speaker_uuid}-${style.id}`}
                            value={String(style.id)}
                          >
                            {sp.name} - {style.name}
                          </option>
                        )),
                      )
                    ) : (
                      <option value="">サーバーから取得中...</option>
                    )}
                  </select>
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-aivis-url">API URL</label>
                  <input
                    id="tts-aivis-url"
                    type="text"
                    value={settings.tts.aivisSpeechApiUrl || ''}
                    onChange={(e) => updateAivisSpeechApiUrl(e.target.value)}
                    placeholder="http://localhost:10101"
                    disabled={disabled}
                  />
                </div>
              </>
            )}

            {settings.tts.engine === 'minimax' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-minimax-apikey">API Key</label>
                  <input
                    id="tts-minimax-apikey"
                    type="password"
                    value={settings.tts.minimaxApiKey || ''}
                    onChange={(e) => updateMinimaxApiKey(e.target.value)}
                    placeholder="MiniMax API Key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-minimax-groupid">
                    Group ID (legacy / optional)
                  </label>
                  <input
                    id="tts-minimax-groupid"
                    type="text"
                    value={settings.tts.minimaxGroupId || ''}
                    onChange={(e) => updateMinimaxGroupId(e.target.value)}
                    placeholder="MiniMax Group ID"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-minimax-speaker">
                    Speaker (Endpoint: global 固定)
                  </label>
                  <select
                    id="tts-minimax-speaker"
                    value={settings.tts.speaker}
                    onChange={(e) => updateTTSSpeaker(e.target.value)}
                    disabled={disabled}
                  >
                    {minimaxVoices.map((voice) => (
                      <option key={voice.voice_id} value={voice.voice_id}>
                        {voice.voice_name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {settings.tts.engine === 'aivisCloud' && (
              <>
                <div className="settings-field">
                  <label htmlFor="tts-aiviscloud-apikey">API Key</label>
                  <input
                    id="tts-aiviscloud-apikey"
                    type="password"
                    value={settings.tts.aivisCloudApiKey || ''}
                    onChange={(e) => updateAivisCloudApiKey(e.target.value)}
                    placeholder="Aivis Cloud API Key"
                    disabled={disabled}
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="tts-aiviscloud-preset">Voice</label>
                  <select
                    id="tts-aiviscloud-preset"
                    value={selectedAivisCloudPresetId}
                    onChange={(e) =>
                      handleAivisCloudPresetChange(e.target.value)
                    }
                    disabled={disabled}
                  >
                    {AIVIS_CLOUD_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {fetchError &&
              (settings.tts.engine === 'voicevox' ||
                settings.tts.engine === 'aivisSpeech') && (
                <div
                  style={{
                    color: '#e94560',
                    fontSize: '0.75rem',
                    marginTop: 4,
                  }}
                >
                  {fetchError}
                </div>
              )}
          </>
        )}
      </div>

      <div className="settings-section">
        <button
          type="button"
          className="settings-section-toggle"
          onClick={() => toggleSection('emotionEffects')}
          aria-expanded={expandedSections.emotionEffects}
        >
          <h3>感情表現エフェクト</h3>
          <span
            className={`settings-section-chevron${
              expandedSections.emotionEffects ? ' is-open' : ''
            }`}
          >
            ⌄
          </span>
        </button>

        {expandedSections.emotionEffects && (
          <>
            <div className="settings-field">
              <label htmlFor="psd-emotion-effect-control-mode">操作方法</label>
              <select
                id="psd-emotion-effect-control-mode"
                value={settings.visual.psdEmotionEffectControlMode}
                onChange={(event) =>
                  updateVisualPsdEmotionEffectControlMode(
                    event.target.value as PsdEmotionEffectControlMode,
                  )
                }
                disabled={disabled}
              >
                <option value="none">なし</option>
                <option value="manual">手動ボタン＋アンカー設定ボタン</option>
                <option value="linked">発話感情に連動のみ</option>
              </select>
              <p className="settings-field-hint">
                {settings.visual.psdEmotionEffectControlMode === 'none'
                  ? 'ボタン類を表示せず、発話時のエフェクトも再生しません。'
                  : settings.visual.psdEmotionEffectControlMode === 'manual'
                    ? 'アバター上に感情ボタンとアンカー設定ボタンを表示します。'
                    : 'ボタン類を表示せず、発話の emotion タグから自動再生します。'}
              </p>
            </div>

            <div className="settings-field">
              <span className="settings-field-label">
                感情とエフェクトの対応
              </span>
              <div className="settings-emotion-mapping-list">
                {PSD_REACTION_EMOTION_OPTIONS.map((emotionOption) => (
                  <label
                    key={emotionOption.value}
                    className="settings-emotion-mapping-row"
                    htmlFor={`psd-effect-${emotionOption.value}`}
                  >
                    <span>{emotionOption.label}</span>
                    <select
                      id={`psd-effect-${emotionOption.value}`}
                      value={
                        settings.visual.psdEmotionEffectMap[
                          emotionOption.value
                        ] || 'none'
                      }
                      onChange={(event) => {
                        const effect = event.target.value;
                        updateVisualPsdEmotionEffect(
                          emotionOption.value,
                          effect === 'none'
                            ? null
                            : (effect as PsdEmotionEffect),
                        );
                      }}
                      disabled={disabled}
                    >
                      {PSD_EFFECT_OPTIONS.map((effectOption) => (
                        <option
                          key={effectOption.value}
                          value={effectOption.value}
                        >
                          {effectOption.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="settings-clear-button settings-inline-button"
                onClick={resetVisualPsdEmotionEffectMap}
                disabled={disabled}
              >
                感情の割り当てを初期値に戻す
              </button>
              <p className="settings-field-hint">
                例: happy はきらめき、sad
                は涙。手動ボタンと自動連動で同じ割り当てを使います。
              </p>
            </div>
          </>
        )}
      </div>

      <div className="settings-section">
        <button
          type="button"
          className="settings-section-toggle"
          onClick={() => toggleSection('visual')}
          aria-expanded={expandedSections.visual}
        >
          <h3>Visual</h3>
          <span
            className={`settings-section-chevron${expandedSections.visual ? ' is-open' : ''}`}
          >
            ⌄
          </span>
        </button>

        {expandedSections.visual && (
          <>
            <div className="settings-field">
              <label htmlFor="visual-background-mode">背景モード</label>
              <select
                id="visual-background-mode"
                value={settings.visual.backgroundMode}
                onChange={(e) =>
                  updateVisualBackgroundMode(
                    e.target.value as 'default' | 'green',
                  )
                }
                disabled={disabled}
              >
                <option value="default">通常背景</option>
                <option value="green">グリーンバック</option>
              </select>
            </div>

            <div className="settings-field">
              <label htmlFor="visual-layout-mode">表示モード</label>
              <select
                id="visual-layout-mode"
                value={settings.visual.layoutMode}
                onChange={(e) =>
                  updateVisualLayoutMode(e.target.value as 'chat' | 'broadcast')
                }
                disabled={disabled}
              >
                <option value="chat">通常チャット</option>
                <option value="broadcast">ソロ配信</option>
              </select>
            </div>

            <label className="settings-checkbox-field">
              <input
                type="checkbox"
                checked={settings.visual.showInputInBroadcast}
                onChange={(e) =>
                  updateVisualShowInputInBroadcast(e.target.checked)
                }
                disabled={
                  disabled || settings.visual.layoutMode !== 'broadcast'
                }
              />
              <span>ソロ配信で入力欄を表示</span>
            </label>

            <PsdAvatarSection
              disabled={disabled}
              psdAvatar={psdAvatar}
              psdLayerOptions={psdLayerOptions}
              isPsdMotionMode={isPsdMotionMode}
              psdMotionDecisionReason={psdMotionDecisionReason}
              showPsdToolLayerControls={showPsdToolLayerControls}
            />

            <label className="settings-checkbox-field">
              <input
                type="checkbox"
                checked={settings.visual.motionEnabled}
                onChange={(e) => updateVisualMotionEnabled(e.target.checked)}
                disabled={disabled}
              />
              <span>PSD motion</span>
            </label>

            <div className="settings-field">
              <label htmlFor="motion-intensity">Motion intensity</label>
              <div className="settings-range-row">
                <input
                  id="motion-intensity"
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={settings.visual.motionIntensity}
                  onChange={(e) =>
                    updateVisualMotionIntensity(Number(e.target.value))
                  }
                  disabled={disabled || !settings.visual.motionEnabled}
                />
                <output>{settings.visual.motionIntensity.toFixed(1)}</output>
              </div>
            </div>

            {isPsdMotionMode && (
              <PsdMotionProfileSection
                disabled={disabled}
                motionEnabled={settings.visual.motionEnabled}
                psdAvatar={psdAvatar}
              />
            )}

            <button
              type="button"
              className="settings-action-button"
              onClick={resetVisualAvatarView}
              disabled={disabled}
            >
              Avatar view reset
            </button>

            <BackgroundImageSection
              disabled={disabled}
              backgroundImageUrl={backgroundImageUrl}
              onBackgroundImageChange={onBackgroundImageChange}
            />
          </>
        )}
      </div>

      <div className="settings-section">
        <h3>Screen Vision</h3>
        <ScreenVisionPanel
          disabled={disabled}
          settings={settings.screenVision}
          controller={screenVisionController}
          onDeviceIdChange={updateScreenVisionDeviceId}
          onPromptChange={updateScreenVisionPrompt}
          onAutoIntervalMsChange={updateScreenVisionAutoIntervalMs}
        />
      </div>

      <StreamSettings
        stream={settings.stream}
        commentIntelligence={settings.commentIntelligence}
        manneri={settings.manneri}
        disabled={disabled}
        isExpanded={expandedSections.stream}
        isCommentIntelligenceExpanded={expandedSections.commentIntelligence}
        isManneriExpanded={expandedSections.manneri}
        onToggleExpand={() => toggleSection('stream')}
        onToggleCommentIntelligence={() => toggleSection('commentIntelligence')}
        onToggleManneri={() => toggleSection('manneri')}
        streamErrorMessage={streamErrorMessage}
        updateStreamPlatform={updateStreamPlatform}
        updateYoutubeApiKey={updateYoutubeApiKey}
        updateYoutubeLiveId={updateYoutubeLiveId}
        updateYoutubeEnabled={updateYoutubeEnabled}
        updateYoutubeCommentIntervalMs={updateYoutubeCommentIntervalMs}
        updateTwitchClientId={updateTwitchClientId}
        updateTwitchAccessToken={updateTwitchAccessToken}
        updateTwitchChannel={updateTwitchChannel}
        updateTwitchEnabled={updateTwitchEnabled}
        updateTwitchCommentIntervalMs={updateTwitchCommentIntervalMs}
        updateCommentIntelligenceEnabled={updateCommentIntelligenceEnabled}
        updateCommentIntelligenceMode={updateCommentIntelligenceMode}
        updateCommentIntelligenceJev={updateCommentIntelligenceJev}
        updateCommentIntelligenceStreamTopic={
          updateCommentIntelligenceStreamTopic
        }
        updateCommentIntelligenceStreamTitle={
          updateCommentIntelligenceStreamTitle
        }
        updateCommentIntelligenceTopicFilter={
          updateCommentIntelligenceTopicFilter
        }
        updateCommentIntelligenceAnalysisIntervalMs={
          updateCommentIntelligenceAnalysisIntervalMs
        }
        updateCommentIntelligenceMaxCommentsPerBatch={
          updateCommentIntelligenceMaxCommentsPerBatch
        }
        updateCommentIntelligenceMinCommentsForLLMAnalysis={
          updateCommentIntelligenceMinCommentsForLLMAnalysis
        }
        updateCommentIntelligenceBlockHighRiskViewers={
          updateCommentIntelligenceBlockHighRiskViewers
        }
        updateCommentIntelligenceViewerBlockDurationMs={
          updateCommentIntelligenceViewerBlockDurationMs
        }
        updateManneriEnabled={updateManneriEnabled}
        updateManneriSimilarityThreshold={updateManneriSimilarityThreshold}
        updateManneriLookbackWindow={updateManneriLookbackWindow}
        updateManneriInterventionCooldownMs={
          updateManneriInterventionCooldownMs
        }
        updateManneriMinMessageLength={updateManneriMinMessageLength}
      />
    </div>
  );
}
