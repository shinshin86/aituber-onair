import {
  createDecisionsCommentAnalysisProvider,
  type CommentIntelligenceConfig,
  type CommentIntelligenceResult,
} from '../../../src/index.js';

export type Engine = 'rules' | 'google' | 'openrouter' | 'typesafe';

export function analysis(
  transport: Engine,
  apiKey: string
): CommentIntelligenceConfig['analysis'] {
  if (transport === 'rules') return { mode: 'rules' };
  const route =
    transport === 'google'
      ? '/api/google/decisions'
      : transport === 'typesafe'
        ? '/api/typesafe/systemone'
        : undefined;
  return {
    mode: 'llm-assisted',
    llmProvider: createDecisionsCommentAnalysisProvider({
      transport,
      apiKey,
      model: transport === 'google' ? 'gemini-decision-2' : undefined,
      responsePlan: true,
      fetch: route ? (_url, init) => fetch(route, init) : undefined,
    }),
    llmPolicy: { fallbackToRules: true, timeoutMs: 4000 },
  };
}

export function reaction(result: CommentIntelligenceResult) {
  const plan = result.responsePlans?.[0];
  const report = result.safetyReports[0];
  const categories = report.categories;
  const ranked = result.rankedComments[0];
  const toneOnly =
    categories.length > 0 &&
    categories.every(
      (c) => c === 'hostile_feedback' || c === 'baiting' || c === 'demoralizing'
    );
  if (plan?.notifyModerator || (report.shouldIgnore && !toneOnly))
    return {
      mood: 'alert',
      reason:
        categories.find(
          (c) => !['hostile_feedback', 'baiting', 'demoralizing'].includes(c)
        ) ?? 'moderator',
    } as const;
  if (toneOnly || plan?.needsAttention)
    return {
      mood: 'annoyed',
      reason: categories[0] ?? 'hostile_feedback',
    } as const;
  // Rules have no response plan. This small demo cue is not a fact checker.
  if (
    plan?.pointsOutError ||
    (!result.debug?.usedLLM &&
      /\b(that['’]s wrong|you got .+ wrong|that['’]s incorrect)\b|間違って|誤りです/i.test(
        ranked.text
      ))
  )
    return { mood: 'thinking', reason: 'correction' } as const;
  if (!result.selectedComments.length)
    return {
      mood: 'idle',
      reason: ranked.reasons.includes('topic_unrelated')
        ? 'topic_unrelated'
        : 'low',
    } as const;
  return {
    mood: 'happy',
    reason: ranked.reasons.includes('topic_related')
      ? 'topic_related'
      : ranked.reasons.includes('direct_question')
        ? 'direct_question'
        : 'selected',
  } as const;
}
