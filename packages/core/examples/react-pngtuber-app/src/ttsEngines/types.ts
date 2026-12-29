import type { VoiceServiceOptions } from '@aituber-onair/core';

export type EngineSettings<Key extends string> = {
  speaker: string;
} & Partial<Record<Key, string>>;

export interface TtsEngineDefinition<Id extends string, Key extends string> {
  id: Id;
  label: string;
  idPrefix: string;
  voices: readonly [string, ...string[]];
  fields: readonly {
    key: Key;
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    placeholder: string;
    note?: string;
  }[];
  toVoiceOptions: (
    tts: EngineSettings<Key>,
    onPlay: (audioBuffer: ArrayBuffer) => Promise<void>,
  ) => VoiceServiceOptions;
}

export function defineTtsEngine<
  const Id extends string,
  const Key extends string = never,
>(definition: TtsEngineDefinition<Id, Key>) {
  return definition;
}
