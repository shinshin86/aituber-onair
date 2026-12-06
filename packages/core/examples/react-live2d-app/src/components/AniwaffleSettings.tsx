import {
  ANIWAFFLE_TTS_API_URL,
  type AniwaffleModel,
  type VoiceEngineVoice,
  getVoiceEngineVoiceList,
} from '@aituber-onair/core';
import { useState } from 'react';
import {
  ANIWAFFLE_DEFAULT_MODEL,
  ANIWAFFLE_DEFAULT_SPEAKER,
  ANIWAFFLE_MODELS,
  ANIWAFFLE_VOICE_OPTIONS,
  normalizeAniwaffleModel,
} from '../lib/aniwaffle';

interface AniwaffleSettingsProps {
  apiKey?: string;
  apiUrl?: string;
  model?: AniwaffleModel;
  speaker: string;
  disabled?: boolean;
  onApiKeyChange: (value: string) => void;
  onApiUrlChange: (value: string) => void;
  onModelChange: (value: AniwaffleModel) => void;
  onSpeakerChange: (value: string) => void;
}

export function AniwaffleSettings({
  apiKey = '',
  apiUrl = '',
  model = ANIWAFFLE_DEFAULT_MODEL,
  speaker,
  disabled,
  onApiKeyChange,
  onApiUrlChange,
  onModelChange,
  onSpeakerChange,
}: AniwaffleSettingsProps) {
  const trimmedKey = apiKey.trim();
  return (
    <>
      <div className="settings-field">
        <label htmlFor="tts-aniwaffle-apikey">Aniwaffle API Key</label>
        <input
          id="tts-aniwaffle-apikey"
          type="password"
          value={apiKey}
          onChange={(event) => onApiKeyChange(event.target.value)}
          placeholder="awp_..."
          disabled={disabled}
        />
      </div>
      <div className="settings-field">
        <label htmlFor="tts-aniwaffle-model">Aniwaffle Model</label>
        <select
          id="tts-aniwaffle-model"
          value={model}
          onChange={(event) =>
            onModelChange(normalizeAniwaffleModel(event.target.value))
          }
          disabled={disabled}
        >
          {Object.entries(ANIWAFFLE_MODELS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <AniwaffleVoicePicker
        key={trimmedKey}
        apiKey={trimmedKey}
        speaker={speaker || ANIWAFFLE_DEFAULT_SPEAKER}
        disabled={disabled}
        onSpeakerChange={onSpeakerChange}
      />
      <div className="settings-field">
        <label htmlFor="tts-aniwaffle-url">Aniwaffle API URL</label>
        <input
          id="tts-aniwaffle-url"
          type="text"
          inputMode="url"
          value={apiUrl}
          onChange={(event) => onApiUrlChange(event.target.value)}
          placeholder={ANIWAFFLE_TTS_API_URL}
          disabled={disabled}
        />
      </div>
    </>
  );
}

function AniwaffleVoicePicker({
  apiKey,
  speaker,
  disabled,
  onSpeakerChange,
}: Pick<AniwaffleSettingsProps, 'speaker' | 'disabled' | 'onSpeakerChange'> & {
  apiKey: string;
}) {
  const [voices, setVoices] = useState<VoiceEngineVoice[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(false);

  const options = new Map(
    ANIWAFFLE_VOICE_OPTIONS.map(({ id, label }) => [id, label]),
  );
  for (const voice of voices) {
    options.set(voice.id, voice.label);
  }
  if (!options.has(speaker)) {
    options.set(speaker, speaker);
  }

  async function fetchVoices() {
    setIsFetching(true);
    setError(false);
    try {
      const result = await getVoiceEngineVoiceList('aniwaffle', { apiKey });
      if (result.length === 0) {
        setError(true);
      } else {
        setVoices(result);
      }
    } catch {
      setError(true);
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <div className="settings-field">
      <label htmlFor="tts-aniwaffle-speaker">Voice</label>
      <select
        id="tts-aniwaffle-speaker"
        value={speaker}
        onChange={(event) => onSpeakerChange(event.target.value)}
        disabled={disabled}
      >
        {[...options].map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="settings-action-button"
        onClick={() => void fetchVoices()}
        disabled={disabled || isFetching || !apiKey}
      >
        {isFetching ? '取得中...' : '話者一覧を取得'}
      </button>
      {error && (
        <small className="settings-field-error" role="alert">
          Aniwaffle の話者一覧を取得できませんでした。
        </small>
      )}
    </div>
  );
}
