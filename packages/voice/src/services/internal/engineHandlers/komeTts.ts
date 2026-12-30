import type { KomeTtsVoiceServiceOptions } from '../../VoiceService.js';
import {
  type KomeTtsConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

export const komeTtsEngineHandler: EngineHandler<KomeTtsVoiceServiceOptions> = {
  allowedUpdateKeys: ['komeTtsLoader', 'komeTtsSpeed'],
  applyOptions(engine, options) {
    const target = engine as KomeTtsConfigurableEngine;
    if (options.komeTtsLoader !== undefined)
      target.setLoader?.(options.komeTtsLoader);
    if (options.komeTtsSpeed !== undefined)
      target.setSpeed?.(options.komeTtsSpeed);
  },
  mergeOptions(current, update) {
    return mergeOptionValues(current, update);
  },
};
