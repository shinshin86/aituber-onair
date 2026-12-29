import type { MameTtsVoiceServiceOptions } from '../../VoiceService.js';
import {
  type MameTtsConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

export const mameTtsEngineHandler: EngineHandler<MameTtsVoiceServiceOptions> = {
  allowedUpdateKeys: [
    'mameTtsLoader',
    'mameTtsSpeed',
    'mameTtsPitch',
    'mameTtsIntonation',
  ],
  applyOptions(engine, options) {
    const target = engine as MameTtsConfigurableEngine;
    if (options.mameTtsLoader !== undefined)
      target.setLoader?.(options.mameTtsLoader);
    if (options.mameTtsSpeed !== undefined)
      target.setSpeed?.(options.mameTtsSpeed);
    if (options.mameTtsPitch !== undefined)
      target.setPitch?.(options.mameTtsPitch);
    if (options.mameTtsIntonation !== undefined)
      target.setIntonation?.(options.mameTtsIntonation);
  },
  mergeOptions(current, update) {
    return mergeOptionValues(current, update);
  },
};
