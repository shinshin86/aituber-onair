import type { TsubuTtsVoiceServiceOptions } from '../../VoiceService.js';
import {
  type TsubuTtsConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

export const tsubuTtsEngineHandler: EngineHandler<TsubuTtsVoiceServiceOptions> =
  {
    allowedUpdateKeys: [
      'tsubuTtsReaderBaseUrl',
      'tsubuTtsSpeed',
      'tsubuTtsPitch',
    ],
    applyOptions(engine, options) {
      const target = engine as TsubuTtsConfigurableEngine;
      if (options.tsubuTtsSpeed !== undefined)
        target.setSpeed?.(options.tsubuTtsSpeed);
      if (options.tsubuTtsPitch !== undefined)
        target.setPitch?.(options.tsubuTtsPitch);
      if (options.tsubuTtsReaderBaseUrl !== undefined)
        target.setReaderBaseUrl?.(options.tsubuTtsReaderBaseUrl);
    },
    mergeOptions(current, update) {
      return mergeOptionValues(current, update);
    },
  };
