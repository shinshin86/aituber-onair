// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import type { VoiceServiceOptions } from '@aituber-onair/core';

export type EngineSettings<Key extends string> = {
  speaker: string;
} & Partial<Record<Key, string>>;

export interface TtsEngineDefinition<Id extends string, Key extends string> {
  id: Id;
  label: string;
  idPrefix: string;
  voices: readonly [string, ...string[]];
  note?: string;
  fields: readonly {
    key: Key;
    id: string;
    label: string;
    min: number;
    max?: number;
    step: number;
    placeholder: string;
    note?: string;
  }[];
  toVoiceOptions: (
    tts: EngineSettings<Key>,
    onPlay?: (audioBuffer: ArrayBuffer) => Promise<void>,
  ) => VoiceServiceOptions;
}

export function defineTtsEngine<
  const Id extends string,
  const Key extends string = never,
>(definition: TtsEngineDefinition<Id, Key>) {
  return definition;
}

/** Empty fields leave the engine default intact, including after a reload. */
export function numericOption<K extends string>(key: K, input?: string) {
  const text = String(input ?? '').trim();
  const value = Number(text);
  return text && Number.isFinite(value)
    ? ({ [key]: value } as Partial<Record<K, number>>)
    : {};
}
