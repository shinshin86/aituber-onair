// Shared by the AITuber OnAir examples. In that repository, edit
// packages/core/examples/shared/tts-engines and run the sync script.
import { chibiTts } from './chibiTts';
import { mameTts } from './mameTts';
import { komeTts } from './komeTts';
import { awaTts } from './awaTts';
import { tsubuTts } from './tsubuTts';
import type { EngineSettings } from './types';

export const ttsEngines = [
  chibiTts,
  mameTts,
  komeTts,
  awaTts,
  tsubuTts,
] as const;
export type RegisteredEngine = (typeof ttsEngines)[number];
export type RegisteredEngineId = RegisteredEngine['id'];
export type RegisteredFieldKey = RegisteredEngine['fields'][number]['key'];
export type RegisteredFields = Partial<Record<RegisteredFieldKey, string>>;

export function findTtsEngine(id: string) {
  return ttsEngines.find((engine) => engine.id === id);
}

export function normalizeSpeaker(id: string, speaker: string) {
  const engine = findTtsEngine(id);
  return engine && !engine.voices.includes(speaker)
    ? engine.voices[0]
    : speaker;
}

export const fieldDefaults: RegisteredFields = Object.fromEntries(
  ttsEngines.flatMap(({ fields }) => fields.map(({ key }) => [key, ''])),
);

// Keep the React dependency list fixed in length, even across engine switches.
export function registeredFieldValues(
  tts: EngineSettings<RegisteredFieldKey> & { engine: string },
) {
  const engine = findTtsEngine(tts.engine);
  return engine && JSON.stringify(engine.fields.map(({ key }) => tts[key]));
}
