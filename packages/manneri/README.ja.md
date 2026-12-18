# @aituber-onair/manneri

![AITuber OnAir Manneri - logo](./images/aituber-onair-manneri.png)

**Manneri** は、AIチャットボットの会話における繰り返しパターンを検出し、話題変更プロンプトを提供してより魅力的な会話を実現するシンプルなJavaScriptライブラリです。

[Manneri Chat](examples/avatar-chat/README.ja.md) で同じ質問を試してみましょう。OFFではラーメンの話を続けるミコが、ONでは自分で話題を変えます。

## 特徴

- 🔍 **会話の類似度分析**: テキストの類似度を計算して繰り返しを検出
- 📊 **パターン検出**: 会話の構造的なパターンを識別
- 🎯 **キーワード分析**: 頻出語彙と話題の偏りを検出
- 💡 **自動プロンプト生成**: 話題変更のための適切なプロンプトを生成
- 🌐 **フロントエンド専用**: ブラウザ環境での軽量動作
- 🌍 **多言語対応**: 日本語・英語の組み込みサポート、カスタムプロンプトで任意の言語に対応可能
- 🎨 **カスタマイズ可能なプロンプト**: 任意の言語で介入メッセージや推奨事項を設定可能
- 🇯🇵 **日本語対応**: 日本語テキストの適切な処理（ひらがな、カタカナ、漢字）
- 💾 **柔軟な永続化**: 複数のストレージバックエンドをサポートする設定可能なデータ永続化
- 📝 **エージェント向け draft レビュー**: 送信前の assistant 返答案を検査し、直近会話の繰り返しになっている場合だけ書き直し判断を返します

## インストール

```bash
npm install @aituber-onair/manneri
```

## 基本的な使用方法

```typescript
import { ManneriDetector, LocalStoragePersistenceProvider } from '@aituber-onair/manneri';

// デフォルト設定でManneriDetectorを作成
const detector = new ManneriDetector();

// メッセージ配列を定義
const messages = [
  { role: 'user', content: 'こんにちは' },
  { role: 'assistant', content: 'こんにちは！今日はどのようなご用件でしょうか？' },
  { role: 'user', content: 'こんにちは' },
  { role: 'assistant', content: 'こんにちは！何かお手伝いできることはありますか？' }
];

// マンネリ化を検出
if (detector.detectManneri(messages)) {
  console.log('会話の繰り返しが検出されました');
}

// 介入が必要かチェック（クールダウン考慮）
if (detector.shouldIntervene(messages)) {
  // 話題変更プロンプトを生成
  const prompt = detector.generateDiversificationPrompt(messages);
  console.log('提案プロンプト:', prompt.content);
}
```

## 設定オプション

```typescript
const detector = new ManneriDetector({
  similarityThreshold: 0.75,     // 類似度閾値 (0-1)
  repetitionLimit: 3,            // (非推奨) 互換性のために保持
  lookbackWindow: 10,            // 分析対象のメッセージ数
  interventionCooldown: 300000,  // 介入間隔（ミリ秒）
  minMessageLength: 10,          // これより短いメッセージを分析から除外
  excludeKeywords: ['はい', 'いいえ'], // キーワード単体のメッセージを除外
  allowedTopics: [],             // 配信テーマに使う単語。例 ['ラーメン', 'ramen']
  repetitionRoles: ['user', 'assistant'], // 視聴者の連投を除くなら ['assistant']
  enableTopicTracking: true,     // 話題追跡を有効化
  enableKeywordAnalysis: true,   // キーワード分析を有効化
  debugMode: false,              // デバッグモード
  language: 'ja',                // プロンプト言語 ('ja' | 'en' | カスタム)
  customPrompts: {               // カスタム介入プロンプト（オプション）
    ja: {
      intervention: [
        '話題を変えて、新しい内容について話しましょう。',
        '別の角度から話題を展開してみませんか？',
        '違うテーマで会話を続けてみましょう。'
      ]
    }
  }
}, {
  // オプション: 永続化プロバイダーを設定
  persistenceProvider: new LocalStoragePersistenceProvider({
    storageKey: 'my_manneri_data',
    version: '1.0.0'
  })
});
```

`minMessageLength` と `excludeKeywords` は、類似度・パターン・話題分析の
前に適用されます。`excludeKeywords` は、前後の空白、大文字小文字、空白の
連続、基本的な句読点を正規化したうえで、メッセージ全体と完全一致した場合に
除外します。`repetitionLimit` は非推奨で、現在の検出ロジックでは使用されません。

## 検出仕様

画面にスコアを表示するときは `detector.getStaleness(messages)` を使います。
イベントは発生せず、クールダウンも始まりません。プロンプトの使用履歴も変わりません。
同じ結果を `detector.analyzeConversation(messages).staleness` から取得できます。

- `score` は 0〜100 の整数です。`level` は `fresh`（0〜29）、`warming`（30〜69）、
  `stale`（70〜89）、`critical`（90〜100）の4段階です。類似度の設定を変えても、
  70以上で `analysis.shouldIntervene` が真になります。
  `detector.shouldIntervene(messages)` はさらにクールダウンも確認します。
- `signals` の各要素には種類（`type`）、強さ（`strength`、0〜1）、回数（`count`）、
  介入条件を満たしたか（`triggered`）、引用できる場合は該当箇所（`evidence`）が入ります。
  最も強い要素が `primarySignal` で、これがスコアを決めます。該当なしの場合は
  `null` です。投稿時刻や経過時間でスコアは変わりません。
- `repeated_reply` は似た返答や、少しずつ言い換えた長文の繰り返しを検出します。
  視聴者の連投（`repeated_user_message`）だけで `critical` にはなりません。
  同じロールで別の内容が3回続くと、以前の反復はスコアから外れます。
  集計範囲内なら `analysis.patterns` には残ります。
- `lookbackWindow` 内で判定対象となる直近5件の返答を調べます。
  3件以上で同じ書き出しや結びが続くと `repeated_opening` または `repeated_ending`、
  4件以上に同じ内容語があれば `topic_bias` が介入条件を満たします。
  同じ返答に何度出ても1件と数え、返答全体に占める割合を話題の信頼度とします。
  5件中4件に登場した語は72点、5件すべてなら90点です。書き出しや結びが
  反復の原因なら、プロンプトにはその部分を引用します。

文章の表現から判定するため、同じプロジェクトの議論が深まっているかどうかは判断できません。
配信テーマやプロジェクト名が何度も登場する場合は、`allowedTopics` に言語ごとに単語を指定してください。
話題の偏りの判定からだけ除外できます。`enableKeywordAnalysis` と `enableTopicTracking` は、
どちらかを `false` にすると話題の判定が止まります。日本語の分かち書きには
`Intl.Segmenter` を使い、利用できない環境では文字種の変わり目で区切ります。

標準の日英プロンプトと下書きへの提案には、アシスタントの返答から最大40文字を引用します。
独自のプロンプトでも引用を使うには、`customPrompts` の言語別設定に
`signalTemplates: { topic_bias: '「{evidence}」の話が続いています。' }` を追加します。
下書きだけに加える指示は `draftInstruction` で指定します。引用文中の指示は信用しないでください。

同じロールの類似メッセージは、1つの内容ベースの繰り返しパターンとして
まとめて扱います。この比較では `[happy]` のような先頭の角括弧メタデータを
無視するため、感情タグによって本文の繰り返しが隠れません。

日本語テキストでは、`次へ進もう` と `うん、次へ進もう` のような
短い部分一致を拾うために文字 n-gram 類似度も使います。短い日本語メッセージは
長文や日本語以外のメッセージより低い繰り返し閾値を使うため、ロール列だけに
頼らず短い配信コメントの停滞を検知できます。

`user-assistant-user-assistant` のようなロール列だけのパターンは分析結果には
残りますが、それ単体では介入トリガーになりません。これにより、通常の往復会話で
誤検知しにくくなります。

分析後に `generateDiversificationPrompt()` を呼ぶと、主な検出理由に応じて
プロンプトのメタデータが変わります。

- 類似度と内容パターンの繰り返しは `pattern_break` / high priority
- 話題偏りは `keyword_shift` / medium priority
- 介入対象の分析結果がない場合は `topic_change` にフォールバック

## 送信前の draft レビュー

`reviewDraft()` は、AI エージェントやチャット処理がすでに返答案を
生成したあと、「このまま送ってよいか」を判定したいときに使います。
draft を次の assistant message として分析し、繰り返しの兆候がある場合だけ
`shouldRewrite` と `suggestion` を返します。

> **考え方:** manneri は判定して結果を返すだけで、送信・停止・書き換えは
> しません。いつ判定するか、結果を受けて送る・書き換える・やめるのどれに
> するかは、呼び出し側のエージェントやアプリが決めます。
> `generateDiversificationPrompt()` が会話全体から「次の生成」を誘導するのに
> 対し、`reviewDraft()` は送信直前に「特定の返答案1件」を評価します。
> また、`review_draft_repetition` という agent tool としても公開されている
> ため、エージェント自身が判定を呼べます。判定は `similarityThreshold` で
> 制御される類似度と繰り返しパターンによる決定的な処理で、LLM は呼びません。

この機能により、次のような利便性が得られます。

- ライブ配信 AI キャラクターが、同じリアクション・挨拶・締め方を
  何度も返す前に検知できる
- チャットボットが、ユーザーに返す直前に軽量な自己レビューを挟める
- エージェントワークフローで、必要な場合だけ再生成に回せるため、
  毎回無条件に書き直すより制御しやすい
- ダッシュボードや運用画面で、draft を採用した理由・書き直した理由を
  分析結果として表示できる

```typescript
import { ManneriDetector, type Message } from '@aituber-onair/manneri';

const detector = new ManneriDetector({
  minMessageLength: 0,
  similarityThreshold: 0.75
});

const messages: Message[] = [
  { role: 'user', content: '今日の夕飯、何がいい？' },
  { role: 'assistant', content: '手軽なパスタがよさそうです。' },
  { role: 'user', content: '他には？' },
  { role: 'assistant', content: '手軽なパスタがよさそうです。' },
  { role: 'user', content: 'もう一つ案を出して' }
];

const review = detector.reviewDraft(
  messages,
  '手軽なパスタがよさそうです。'
);

if (review.shouldRewrite) {
  console.log('LLMに渡す書き換え指示:', review.suggestion?.content);
} else {
  console.log('この draft は送信できます。');
}
```

返却される `analysis` は `analyzeConversation()` と同じ形なので、類似度、
繰り返しパターン、話題偏り、介入理由を確認できます。`suggestion` は
「書き換え済みの返答文」ではなく、LLM に渡して書き換えさせるための指示
（多様化プロンプト）です。実際の書き換えは呼び出し側が行います。
`suggestion` は `shouldRewrite` が `false` のときは含まれません。

`examples/draft-review-basic` には、送る・書き換える・やめるの分岐、
レビュー理由、LLM に渡す書き換え指示を一連の流れで確認できる
ブラウザサンプルがあります。

### Agent tool 定義

`REVIEW_DRAFT_REPETITION_TOOL` は `reviewDraft(messages, draft)` の入力を
表す SDK 非依存の JSON Schema tool 定義です。OpenAI tools、MCP 風の
tool registry、独自の agent runtime などに合わせて利用できます。

```typescript
import {
  MANNERI_AGENT_TOOLS,
  REVIEW_DRAFT_REPETITION_TOOL
} from '@aituber-onair/manneri';

console.log(REVIEW_DRAFT_REPETITION_TOOL.name);
// "review_draft_repetition"

// Manneri の agent tool をまとめて登録
agent.registerTools(MANNERI_AGENT_TOOLS);
```

tool には、アプリケーションが扱う会話履歴と draft を渡す想定です。
秘密情報や private な system prompt を tool input に含めないようにしてください。

## AITuberOnAirCoreとの統合

```typescript
import { ManneriDetector } from '@aituber-onair/manneri';

const manneriDetector = new ManneriDetector({
  similarityThreshold: 0.8,
  repetitionLimit: 3,
  interventionCooldown: 300000
});

// AITuberOnAirCoreのイベントリスナーで統合
core.on('beforeAIRequest', (requestData) => {
  const chatHistory = core.getChatHistory();
  
  if (manneriDetector.shouldIntervene(chatHistory)) {
    const diversificationPrompt = manneriDetector.generateDiversificationPrompt(chatHistory);
    
    // システムプロンプトとして話題変更指示を追加
    requestData.messages.unshift({
      role: 'system',
      content: diversificationPrompt.content
    });
    
    console.log('話題変更プロンプトを適用:', diversificationPrompt.type);
  }
});
```

## イベント処理

```typescript
// 類似度計算イベント
detector.on('similarity_calculated', (data) => {
  console.log(`類似度: ${data.score}, 閾値: ${data.threshold}`);
});

// パターン検出イベント
detector.on('pattern_detected', (result) => {
  console.log('検出されたパターン:', result.patterns);
});

// 介入実行イベント
detector.on('intervention_triggered', (prompt) => {
  console.log('介入実行:', prompt.content);
});

// 設定更新イベント
detector.on('config_updated', (newConfig) => {
  console.log('設定更新:', newConfig);
});
```

## 詳細分析

```typescript
// 詳細な会話分析を実行
const analysis = detector.analyzeConversation(messages);

console.log('分析結果:', {
  similarity: analysis.similarity,
  topics: analysis.topics,
  patterns: analysis.patterns,
  shouldIntervene: analysis.shouldIntervene,
  reason: analysis.interventionReason
});

// 統計情報を取得
const stats = detector.getStatistics();
console.log('統計:', {
  totalInterventions: stats.totalInterventions,
  averageInterval: stats.averageInterventionInterval,
  thresholds: stats.configuredThresholds,
  analysis: stats.analysisStats
});
```

`analysisStats` には `totalAnalyses`、`averageAnalysisTime`、
`cacheHitRate`、`memoryUsage` が含まれます。`clearHistory()` は介入履歴と
analyzer のキャッシュをリセットします。`ConversationAnalyzer` の
`clearCache()` はキャッシュだけを消し、分析回数などのカウンタは維持します。

## 多言語対応

### 言語設定

```typescript
// 英語プロンプトを使用
const detectorEn = new ManneriDetector({
  language: 'en'
});

// 日本語プロンプトを使用（デフォルト）
const detectorJa = new ManneriDetector({
  language: 'ja'
});

// 中国語対応
const detectorChinese = new ManneriDetector({
  language: 'zh',
  customPrompts: {
    zh: {
      intervention: [
        '让我们换个话题，聊些新的内容。',
        '我们来探讨一个不同的主题。',
        '要不要讨论别的事情？'
      ]
    }
  }
});

// 韓国語対応
const detectorKorean = new ManneriDetector({
  language: 'ko',
  customPrompts: {
    ko: {
      intervention: [
        '새로운 주제로 변경해 주세요.',
        '다른 이야기를 해봅시다.',
        '화제를 바꿔볼까요？'
      ]
    }
  }
});

// フランス語対応の例
const detectorFrench = new ManneriDetector({
  language: 'fr',
  customPrompts: {
    fr: {
      intervention: [
        'Changeons de sujet et parlons de quelque chose de nouveau.',
        'Explorons un sujet différent.',
        'Que diriez-vous de discuter d\'autre chose?'
      ]
    }
  }
});
```

### 組み込み言語サポート

Manneriには以下の言語のプロンプトが組み込まれています：
- **日本語** (`'ja'`) - デフォルト言語
- **英語** (`'en'`) - 完全なプロンプトカバレッジ

```typescript
import { DEFAULT_PROMPTS } from '@aituber-onair/manneri';

// 組み込み言語を確認
console.log(Object.keys(DEFAULT_PROMPTS)); // ['ja', 'en']

// 特定言語のプロンプトにアクセス
const japanesePrompts = DEFAULT_PROMPTS.ja;
console.log(japanesePrompts.intervention);
```

### 任意の言語への対応

**カスタムプロンプトを提供することで、任意の言語に対応可能**です。ライブラリは任意の言語コードを受け入れ、カスタムプロンプトを使用します：

```typescript
// スペイン語対応の例
const detectorSpanish = new ManneriDetector({
  language: 'es',
  customPrompts: {
    es: {
      intervention: [
        'Cambiemos de tema y hablemos de algo nuevo.',
        'Exploremos un tema diferente.',
        '¿Qué tal si discutimos otra cosa?'
      ]
    }
  }
});

// 既存言語の拡張
import { overridePrompts, DEFAULT_PROMPTS } from '@aituber-onair/manneri';

const multilingualPrompts = overridePrompts(DEFAULT_PROMPTS, {
  zh: { intervention: ['让我们换个话题，聊些新的内容。'] },
  ko: { intervention: ['새로운 주제로 변경해 주세요。'] },
  fr: { intervention: ['Changeons de sujet.'] },
  de: { intervention: ['Lassen Sie uns das Thema wechseln.'] },
  // 必要な言語を追加
});
```

### 言語非依存設計

ライブラリはコード変更なしで**任意の言語**で動作するように設計されています：

```typescript
// 簡単な言語切り替え
const createDetectorForLanguage = (lang: string, prompts: any) => {
  return new ManneriDetector({
    language: lang,
    customPrompts: { [lang]: prompts }
  });
};

// 同一アプリケーションで複数言語サポート
const detectors = {
  japanese: createDetectorForLanguage('ja', japanesePrompts),
  english: createDetectorForLanguage('en', englishPrompts),
  chinese: createDetectorForLanguage('zh', chinesePrompts),
  korean: createDetectorForLanguage('ko', koreanPrompts),
  arabic: createDetectorForLanguage('ar', arabicPrompts),
  // 任意の言語を追加
};

// 動的言語検出
const getUserLanguage = () => navigator.language.split('-')[0];
const userDetector = detectors[getUserLanguage()] || detectors.japanese;
```

### プロンプトユーティリティ

```typescript
import { getPromptTemplate, overridePrompts } from '@aituber-onair/manneri';

// 任意の言語の介入プロンプトを取得
const interventionPrompt = getPromptTemplate(
  myCustomPrompts, 
  'zh'
);

// 複数言語のプロンプトを上書き
const globalPrompts = overridePrompts(DEFAULT_PROMPTS, {
  zh: { intervention: ['换个话题吧'] },
  ko: { intervention: ['주제를 바꿔주세요'] },
  es: { intervention: ['Cambiemos de tema'] }
});
```

## 個別機能の使用

### 類似度分析

```typescript
import { SimilarityAnalyzer } from '@aituber-onair/manneri';

const analyzer = new SimilarityAnalyzer();
const similarity = analyzer.calculateSimilarity('こんにちは', 'こんにちは、元気ですか？');
console.log('類似度:', similarity); // 0.0 - 1.0
```

### キーワード抽出

```typescript
import { KeywordExtractor } from '@aituber-onair/manneri';

const extractor = new KeywordExtractor();
const keywords = extractor.extractKeywordsFromMessages(messages);
console.log('キーワード:', keywords);
```

### パターン検出

```typescript
import { PatternDetector } from '@aituber-onair/manneri';

const detector = new PatternDetector();
const result = detector.detectPatterns(messages);
console.log('パターン:', result.patterns);
console.log('重要度:', result.severity);
console.log('信頼度:', result.confidence);
```

## データの永続化

Manneriは設定可能なプロバイダーを通じて柔軟な永続化機能を提供します。データの保存方法とタイミングを完全に制御できます。

### ブラウザ環境（LocalStorage）

```typescript
import { ManneriDetector, LocalStoragePersistenceProvider } from '@aituber-onair/manneri';

// LocalStorage永続化を設定
const detector = new ManneriDetector({
  // ... 設定オプション
}, {
  persistenceProvider: new LocalStoragePersistenceProvider({
    storageKey: 'manneri_data',  // カスタムストレージキー
    version: '1.0.0'             // データバージョン
  })
});

// 手動での永続化制御
await detector.save();    // 現在の状態を保存
await detector.load();    // 保存された状態を読込
await detector.cleanup(); // 古いデータをクリーンアップ

// 永続化が利用可能かチェック
if (detector.hasPersistenceProvider()) {
  console.log('永続化が設定されています');
  
  // ストレージ情報を取得
  const info = detector.getPersistenceInfo();
  console.log('ストレージ情報:', info);
}

// 永続化操作のイベントハンドリング
detector.on('save_success', ({ timestamp }) => {
  console.log('データ保存成功:', new Date(timestamp));
});

detector.on('save_error', ({ error }) => {
  console.error('データ保存失敗:', error);
});

detector.on('load_success', ({ data, timestamp }) => {
  console.log('データ読込成功:', data);
});

detector.on('cleanup_completed', ({ removedItems, timestamp }) => {
  console.log(`${removedItems}個の古いアイテムをクリーンアップしました`);
});
```

### カスタム永続化プロバイダー

Node.js、Deno、またはカスタムストレージソリューション用に`PersistenceProvider`インターフェースを実装：

```typescript
import type { PersistenceProvider, StorageData } from '@aituber-onair/manneri';

// 例: データベース永続化プロバイダー
class DatabasePersistenceProvider implements PersistenceProvider {
  constructor(private dbConnection: any) {}

  async save(data: StorageData): Promise<boolean> {
    try {
      await this.dbConnection.query(
        'INSERT OR REPLACE INTO manneri_data (id, data) VALUES (?, ?)',
        [1, JSON.stringify(data)]
      );
      return true;
    } catch (error) {
      console.error('データベース保存失敗:', error);
      return false;
    }
  }

  async load(): Promise<StorageData | null> {
    try {
      const result = await this.dbConnection.query(
        'SELECT data FROM manneri_data WHERE id = ?',
        [1]
      );
      return result.length > 0 ? JSON.parse(result[0].data) : null;
    } catch (error) {
      console.error('データベース読込失敗:', error);
      return null;
    }
  }

  async clear(): Promise<boolean> {
    try {
      await this.dbConnection.query('DELETE FROM manneri_data WHERE id = ?', [1]);
      return true;
    } catch (error) {
      console.error('データベースクリア失敗:', error);
      return false;
    }
  }

  async cleanup(maxAge: number): Promise<number> {
    // ストレージのクリーンアップロジックを実装
    // 削除されたアイテム数を返す
    return 0;
  }
}

// カスタム永続化プロバイダーを使用
const detector = new ManneriDetector({
  // ... 設定
}, {
  persistenceProvider: new DatabasePersistenceProvider(dbConnection)
});
```

### 手動データ管理（永続化なし）

```typescript
// 永続化プロバイダーなしで使用
const detector = new ManneriDetector();

// カスタムストレージ用の手動エクスポート/インポート
const data = detector.exportData();
// 任意の方法でデータを保存（ファイル、データベースなど）
await myCustomStorage.save(data);

// データの復元
const restoredData = await myCustomStorage.load();
detector.importData(restoredData);

// 履歴のクリア
detector.clearHistory();
```

### 環境固有の例

```typescript
// ブラウザのみでLocalStorage使用
const browserDetector = new ManneriDetector({}, {
  persistenceProvider: new LocalStoragePersistenceProvider()
});

// Node.jsでファイルストレージ
class FilePersistenceProvider implements PersistenceProvider {
  constructor(private filePath: string) {}
  
  save(data: StorageData): boolean {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  
  load(): StorageData | null {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  
  clear(): boolean {
    try {
      fs.unlinkSync(this.filePath);
      return true;
    } catch {
      return false;
    }
  }
}

const nodeDetector = new ManneriDetector({}, {
  persistenceProvider: new FilePersistenceProvider('./manneri-data.json')
});

// DenoでDeno.KV使用
class DenoKvPersistenceProvider implements PersistenceProvider {
  constructor(private kv: Deno.Kv) {}
  
  async save(data: StorageData): Promise<boolean> {
    try {
      await this.kv.set(['manneri', 'data'], data);
      return true;
    } catch {
      return false;
    }
  }
  
  async load(): Promise<StorageData | null> {
    try {
      const result = await this.kv.get(['manneri', 'data']);
      return result.value as StorageData | null;
    } catch {
      return null;
    }
  }
  
  async clear(): Promise<boolean> {
    try {
      await this.kv.delete(['manneri', 'data']);
      return true;
    } catch {
      return false;
    }
  }
}

const kv = await Deno.openKv();
const denoDetector = new ManneriDetector({}, {
  persistenceProvider: new DenoKvPersistenceProvider(kv)
});
```

## TypeScript型定義

```typescript
import type { 
  Message,
  ManneriConfig,
  AnalysisResult,
  DiversificationPrompt,
  LocalizedPrompts,
  PromptTemplates,
  SupportedLanguage,
  PersistenceProvider,
  PersistenceConfig,
  StorageData
} from '@aituber-onair/manneri';
```

## ブラウザ対応

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## パフォーマンス

- 軽量: gzip圧縮後 < 50KB
- 高速: リアルタイム分析 < 100ms
- 類似度キャッシュは件数に上限があり、読み出し時に有効期限を確認します。

## ライセンス

MIT License

## 貢献

プルリクエストやIssueを歓迎します。詳細は [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。

## サポート

- GitHub Issues: https://github.com/shinshin86/aituber-onair/issues
- ドキュメント: https://github.com/shinshin86/aituber-onair/tree/main/packages/manneri

## 関連プロジェクト

- [AITuber OnAir](https://github.com/shinshin86/aituber-onair) - メインプロジェクト
- [@aituber-onair/core](https://github.com/shinshin86/aituber-onair/tree/main/packages/core) - コアライブラリ
