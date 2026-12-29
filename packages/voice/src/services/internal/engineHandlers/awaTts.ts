import type { AwaTtsVoiceServiceOptions } from '../../VoiceService.js';
import {
  type AwaTtsConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

export const awaTtsEngineHandler: EngineHandler<AwaTtsVoiceServiceOptions> = {
  allowedUpdateKeys: ['awaTtsBaseUrl'],
  applyOptions(engine, options) {
    const target = engine as AwaTtsConfigurableEngine;
    if (options.awaTtsBaseUrl !== undefined)
      target.setBaseUrl?.(options.awaTtsBaseUrl);
  },
  mergeOptions(current, update) {
    return mergeOptionValues(current, update);
  },
};
