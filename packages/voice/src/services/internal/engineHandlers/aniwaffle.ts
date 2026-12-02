import type { VoiceEngine } from '../../../engines/VoiceEngine.js';
import type { AniwaffleVoiceServiceOptions } from '../../VoiceService.js';
import {
  type AniwaffleConfigurableEngine,
  type EngineHandler,
  mergeOptionValues,
} from './types.js';

const allowedUpdateKeys = ['aniwaffleApiUrl', 'aniwaffleModel'] as const;

export const aniwaffleEngineHandler: EngineHandler<AniwaffleVoiceServiceOptions> =
  {
    allowedUpdateKeys,
    applyOptions(engine: VoiceEngine, options: AniwaffleVoiceServiceOptions) {
      const aniwaffleEngine = engine as AniwaffleConfigurableEngine;

      if (options.aniwaffleApiUrl && aniwaffleEngine.setApiEndpoint) {
        aniwaffleEngine.setApiEndpoint(options.aniwaffleApiUrl);
      }
      if (options.aniwaffleModel !== undefined && aniwaffleEngine.setModel) {
        aniwaffleEngine.setModel(options.aniwaffleModel);
      }
    },
    mergeOptions(current, update) {
      return mergeOptionValues(current, update);
    },
  };
