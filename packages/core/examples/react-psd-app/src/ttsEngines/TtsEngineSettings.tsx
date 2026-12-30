// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import type { RegisteredEngine, RegisteredFieldKey } from './index';
import type { EngineSettings } from './types';

interface Props {
  engine: RegisteredEngine;
  tts: EngineSettings<RegisteredFieldKey>;
  disabled?: boolean;
  onSpeakerChange: (value: string) => void;
  onFieldChange: (key: RegisteredFieldKey, value: string) => void;
}

export function TtsEngineSettings({
  engine,
  tts,
  disabled,
  onSpeakerChange,
  onFieldChange,
}: Props) {
  const speakerId = `${engine.idPrefix}-speaker`;
  return (
    <>
      <div className="settings-field">
        <label htmlFor={speakerId}>Voice</label>
        <select
          id={speakerId}
          value={tts.speaker}
          onChange={(event) => onSpeakerChange(event.target.value)}
          disabled={disabled}
        >
          {engine.voices.map((voice) => (
            <option key={voice} value={voice}>
              {voice}
            </option>
          ))}
        </select>
      </div>
      {engine.note && (
        <div className="settings-field">
          <small>{engine.note}</small>
        </div>
      )}
      {engine.fields.map((field) => {
        const id = `${engine.idPrefix}-${field.id}`;
        return (
          <div className="settings-field" key={field.key}>
            <label htmlFor={id}>{field.label}</label>
            <input
              id={id}
              type="number"
              min={field.min}
              max={field.max}
              step={field.step}
              value={tts[field.key] ?? ''}
              onChange={(event) => onFieldChange(field.key, event.target.value)}
              placeholder={field.placeholder}
              disabled={disabled}
            />
            {field.note && <small>{field.note}</small>}
          </div>
        );
      })}
    </>
  );
}
