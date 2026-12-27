import type { AsyncMemoryPipeline } from '../engine/AsyncMemoryPipeline.js';
import type { PersonalMemoryEngine } from '../engine/PersonalMemoryEngine.js';
import type { MemoryScope, RecallOptions } from '../types/layered.js';
import type { MemoryMessage } from '../types/memory.js';

export interface CoreMemoryRecallContext {
  query?: string;
  chatType?: string;
  chatLog: MemoryMessage[];
  entityId?: string;
}

export interface CoreMemoryTurnContext {
  userMessage?: MemoryMessage;
  assistantMessage: MemoryMessage;
  chatType?: string;
  entityId?: string;
}

export interface CoreMemoryProvider {
  recallForPrompt(context: CoreMemoryRecallContext): Promise<string> | string;
  onTurnCompleted?(context: CoreMemoryTurnContext): Promise<void> | void;
  clear?(): Promise<void> | void;
}

export interface CreateCoreMemoryProviderOptions {
  engine: PersonalMemoryEngine;
  pipeline?: AsyncMemoryPipeline;
  defaultScope?: MemoryScope;
  defaultEntityId?: string;
  recallOptions?: Omit<RecallOptions, 'query' | 'entityId'>;
  nonBlockingIngest?: boolean;
}

export function createCoreMemoryProvider({
  engine,
  pipeline,
  defaultScope,
  defaultEntityId,
  recallOptions,
  nonBlockingIngest = true,
}: CreateCoreMemoryProviderOptions): CoreMemoryProvider {
  return {
    async recallForPrompt({ query, entityId }) {
      await engine.ready();
      const result = await engine.recall({
        ...recallOptions,
        query,
        entityId: entityId ?? defaultEntityId,
      });
      return result.promptText;
    },
    async onTurnCompleted({
      userMessage,
      assistantMessage,
      chatType,
      entityId,
    }) {
      if (!pipeline) return;
      const turn = {
        messages: userMessage
          ? [userMessage, assistantMessage]
          : [assistantMessage],
        scope: defaultScope,
        entityId: entityId ?? defaultEntityId,
        source: chatType,
      };
      if (nonBlockingIngest) pipeline.enqueueTurn(turn);
      else await pipeline.ingestTurn(turn);
    },
    async clear() {
      // Prevent already queued extractions from restoring cleared memories.
      if (pipeline) await pipeline.flush();
      await engine.clear();
    },
  };
}
