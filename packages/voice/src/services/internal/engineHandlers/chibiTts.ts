import type { VoiceEngine } from '../../../engines/VoiceEngine.js';
import type { ChibiTtsVoiceServiceOptions } from '../../VoiceService.js';
import {
  type ChibiTtsConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

const allowedUpdateKeys = [
  'chibiTtsLoader',
  'chibiTtsModel',
  'chibiTtsBaseUrl',
  'chibiTtsSpeed',
] as const;

export const chibiTtsEngineHandler: EngineHandler<ChibiTtsVoiceServiceOptions> =
  {
    allowedUpdateKeys,
    applyOptions(engine: VoiceEngine, options: ChibiTtsVoiceServiceOptions) {
      const chibiEngine = engine as ChibiTtsConfigurableEngine;

      if (options.chibiTtsLoader !== undefined && chibiEngine.setLoader) {
        chibiEngine.setLoader(options.chibiTtsLoader);
      }

      if (options.chibiTtsModel !== undefined && chibiEngine.setModel) {
        chibiEngine.setModel(options.chibiTtsModel);
      }

      if (options.chibiTtsBaseUrl !== undefined && chibiEngine.setBaseUrl) {
        chibiEngine.setBaseUrl(options.chibiTtsBaseUrl);
      }

      if (options.chibiTtsSpeed !== undefined && chibiEngine.setSpeed) {
        chibiEngine.setSpeed(options.chibiTtsSpeed);
      }
    },
    mergeOptions(current, update) {
      return mergeOptionValues(current, update);
    },
  };
