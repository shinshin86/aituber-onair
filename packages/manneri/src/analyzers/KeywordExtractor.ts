import type {
  Message,
  TopicInfo,
  TextAnalysisOptions,
} from '../types/index.js';
import {
  KEYWORD_DENSITY_THRESHOLD,
  MAX_CONTEXT_LENGTH,
  MAX_CONTEXTS_PER_KEYWORD,
  MAX_KEYWORDS,
  MAX_RELATED_KEYWORDS,
  MAX_TOPIC_CLUSTERS,
  TOP_KEYWORDS_LIMIT,
} from '../config/constants.js';
import { topicWords, extractKeywords } from '../utils/textUtils.js';
import { measurePerformance } from '../utils/browserUtils.js';

export interface KeywordFrequency {
  keyword: string;
  frequency: number;
  score: number;
  firstSeen: number;
  lastSeen: number;
  contexts: string[];
}

export interface TopicCluster {
  id: string;
  keywords: string[];
  score: number;
  messageCount: number;
  firstMessage: number;
  lastMessage: number;
}

export class KeywordExtractor {
  private readonly options: TextAnalysisOptions;
  private readonly keywordFrequencies: Map<string, KeywordFrequency> =
    new Map();
  private readonly topicClusters: Map<string, TopicCluster> = new Map();
  private readonly maxKeywords: number = MAX_KEYWORDS;
  private readonly maxContextLength: number = MAX_CONTEXT_LENGTH;

  constructor(options: Partial<TextAnalysisOptions> = {}) {
    this.options = {
      minWordLength: 2,
      maxNgrams: 3,
      includeStopWords: false,
      caseSensitive: false,
      language: 'auto',
      ...options,
    };
  }

  extractKeywordsFromMessage(message: Message): string[] {
    return measurePerformance(
      'extractKeywords',
      () => extractKeywords(message.content, this.options),
      false
    );
  }

  extractKeywordsFromMessages(messages: Message[]): string[] {
    const allKeywords: string[] = [];

    for (const message of messages) {
      const keywords = this.extractKeywordsFromMessage(message);
      allKeywords.push(...keywords);
    }

    const keywordCounts = new Map<string, number>();

    for (const keyword of allKeywords) {
      keywordCounts.set(keyword, (keywordCounts.get(keyword) || 0) + 1);
    }

    return Array.from(keywordCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_KEYWORDS_LIMIT)
      .map(([keyword]) => keyword);
  }

  analyzeKeywordFrequencies(messages: Message[]): KeywordFrequency[] {
    const keywordData = new Map<string, KeywordFrequency>();

    for (const message of messages) {
      const keywords = this.extractKeywordsFromMessage(message);
      const timestamp = message.timestamp || Date.now();

      for (const keyword of keywords) {
        if (keywordData.has(keyword)) {
          const data = keywordData.get(keyword);
          if (!data) continue;
          data.frequency++;
          data.lastSeen = Math.max(data.lastSeen, timestamp);
          data.score = data.frequency;

          if (data.contexts.length < MAX_CONTEXTS_PER_KEYWORD) {
            const context = message.content.substring(0, this.maxContextLength);
            if (!data.contexts.includes(context)) {
              data.contexts.push(context);
            }
          }
        } else {
          keywordData.set(keyword, {
            keyword,
            frequency: 1,
            score: 1,
            firstSeen: timestamp,
            lastSeen: timestamp,
            contexts: [message.content.substring(0, this.maxContextLength)],
          });
        }
      }
    }

    return Array.from(keywordData.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, this.maxKeywords);
  }

  detectTopicShift(
    recentMessages: Message[],
    historicalMessages: Message[],
    threshold = 0.5
  ): { hasShift: boolean; newTopics: string[]; oldTopics: string[] } {
    const recentKeywords = new Set(
      this.extractKeywordsFromMessages(recentMessages)
    );
    const historicalKeywords = new Set(
      this.extractKeywordsFromMessages(historicalMessages)
    );

    const intersection = new Set(
      [...recentKeywords].filter((x) => historicalKeywords.has(x))
    );
    const union = new Set([...recentKeywords, ...historicalKeywords]);

    const similarity = intersection.size / union.size;
    const hasShift = similarity < threshold;

    const newTopics = Array.from(recentKeywords).filter(
      (k) => !historicalKeywords.has(k)
    );
    const oldTopics = Array.from(historicalKeywords).filter(
      (k) => !recentKeywords.has(k)
    );

    return {
      hasShift,
      newTopics,
      oldTopics,
    };
  }

  analyzeTopicClusters(messages: Message[]): TopicCluster[] {
    const clusters = new Map<string, TopicCluster>();
    const wordsByTurn = messages.map(
      (message) => new Set(topicWords(message.content, this.options))
    );
    wordsByTurn.forEach((words, index) => {
      const time = messages[index].timestamp ?? 0;
      for (const word of words) {
        const cluster = clusters.get(word) ?? {
          id: word,
          keywords: [word],
          score: 0,
          messageCount: 0,
          firstMessage: time,
          lastMessage: time,
        };
        cluster.score = ++cluster.messageCount;
        cluster.lastMessage = time;
        clusters.set(word, cluster);
      }
    });
    const top = [...clusters.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_TOPIC_CLUSTERS);
    // Related words share turns. They never inflate the head word's count.
    for (const cluster of top) {
      cluster.keywords.push(
        ...top
          .filter(
            (other) =>
              other !== cluster &&
              wordsByTurn.filter(
                (words) => words.has(cluster.id) && words.has(other.id)
              ).length >= 2
          )
          .slice(0, MAX_RELATED_KEYWORDS - 1)
          .map((other) => other.id)
      );
    }
    return top;
  }

  getTopicInfo(messages: Message[]): TopicInfo[] {
    const clusters = this.analyzeTopicClusters(messages);

    return clusters.map((cluster) => ({
      keywords: cluster.keywords,
      score: cluster.score,
      confidence: cluster.messageCount / messages.length,
    }));
  }

  findRepeatedKeywords(
    messages: Message[],
    minRepetitions = 3,
    windowSize = 5
  ): Array<{ keyword: string; positions: number[]; density: number }> {
    const keywordPositions = new Map<string, number[]>();

    for (let i = 0; i < messages.length; i++) {
      const keywords = this.extractKeywordsFromMessage(messages[i]);

      for (const keyword of keywords) {
        if (!keywordPositions.has(keyword)) {
          keywordPositions.set(keyword, []);
        }
        keywordPositions.get(keyword)?.push(i);
      }
    }

    const repeatedKeywords: Array<{
      keyword: string;
      positions: number[];
      density: number;
    }> = [];

    for (const [keyword, positions] of keywordPositions) {
      if (positions.length >= minRepetitions) {
        const density = this.calculateKeywordDensity(positions, windowSize);

        if (density > KEYWORD_DENSITY_THRESHOLD) {
          repeatedKeywords.push({
            keyword,
            positions,
            density,
          });
        }
      }
    }

    return repeatedKeywords.sort((a, b) => b.density - a.density);
  }

  private calculateKeywordDensity(
    positions: number[],
    windowSize: number
  ): number {
    if (positions.length < 2) return 0;

    let maxDensity = 0;

    for (let i = 0; i < positions.length - 1; i++) {
      let count = 1;
      const start = positions[i];

      for (let j = i + 1; j < positions.length; j++) {
        if (positions[j] - start < windowSize) {
          count++;
        } else {
          break;
        }
      }

      const density = count / windowSize;
      maxDensity = Math.max(maxDensity, density);
    }

    return maxDensity;
  }

  clearCache(): void {
    this.keywordFrequencies.clear();
    this.topicClusters.clear();
  }
}
