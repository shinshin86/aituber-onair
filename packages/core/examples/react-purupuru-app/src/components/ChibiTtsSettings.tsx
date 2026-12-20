import { CHIBI_TTS_VOICES } from '@aituber-onair/core';

interface ChibiTtsSettingsProps {
  speaker: string;
  speed?: string;
  disabled?: boolean;
  onSpeakerChange: (value: string) => void;
  onSpeedChange: (value: string) => void;
}

export function ChibiTtsSettings({
  speaker,
  speed = '',
  disabled,
  onSpeakerChange,
  onSpeedChange,
}: ChibiTtsSettingsProps) {
  return (
    <>
      <div className="settings-field">
        <label htmlFor="tts-chibi-speaker">Voice</label>
        <select
          id="tts-chibi-speaker"
          value={speaker}
          onChange={(event) => onSpeakerChange(event.target.value)}
          disabled={disabled}
        >
          {CHIBI_TTS_VOICES.map((voice) => (
            <option key={voice} value={voice}>
              {voice}
            </option>
          ))}
        </select>
      </div>
      <div className="settings-field">
        <label htmlFor="tts-chibi-speed">Speed (0.5 - 2.0)</label>
        <input
          id="tts-chibi-speed"
          type="number"
          min="0.5"
          max="2"
          step="0.05"
          value={speed}
          onChange={(event) => onSpeedChange(event.target.value)}
          placeholder="1"
          disabled={disabled}
        />
        <small>
          日本語専用です。初回の発話時に約10MBのモデルをダウンロードします。
        </small>
      </div>
    </>
  );
}
