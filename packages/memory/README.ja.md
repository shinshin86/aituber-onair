# @aituber-onair/memory

![@aituber-onair/memory ロゴ](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/memory/images/aituber-onair-memory.png)

**`@aituber-onair/memory`** は、AI キャラクター・AITuber・パーソナル AI エージェント向けの**長期記憶＆会話コンテキスト管理ライブラリ**です。

通常のチャット API では、セッションを跨ぐと過去の話を忘れてしまったり、会話が長くなるにつれてプロンプトが肥大化したり、複数視聴者の話題が混ざってしまったりします。このパッケージは、**ユーザー・視聴者ごとのプロフィール、過去の出来事・好み、振り返り（Reflection）、会話履歴の圧縮**を役割ごとに整理して管理し、次の返答に必要な記憶だけを LLM のプロンプトへ組み込めるようにします。

ブラウザと Node.js の両方で動作し、**実行時の外部依存はゼロ**です。任意の LLM クライアントと組み合わせて単体で使えるほか、`@aituber-onair/core` にも疎結合で接続できます。

[English README](./README.md)

## このパッケージでできること

- **階層化された記憶管理**: 基本プロフィール（`ProfileFact`）、出来事・知識（`MemoryItem`）、振り返り知見（`reflection`）、およびセッション内の会話圧縮（`ConversationCompactor`）を分離して扱えます。
- **ユーザー・視聴者ごとの分離（スコープ管理）**: `user` / `viewer` / `self` / `session` の 4 スコープと `entityId` により、複数の視聴者がいる配信でも他の人の記憶が混ざるのを防ぎます。
- **モデル・API キー不要の高速ローカル検索**: 日本語（CJK バイグラム）と英語（単語トークン）のハイブリッド検索に、重要度・時間減衰・参照回数の強化を組み合わせて上位の記憶を取り出します。任意の `EmbeddingProvider` を渡せばベクトル検索も併用できます。
- **返答を止めない非同期抽出と振り返り**: `AsyncMemoryPipeline` により、会話後のバックグラウンドで記憶の抽出・重複排除・古い事実の置き換え（`supersede`）・振り返り（`reflect`）を実行できます。
- **エージェント向け記憶ツール**: `createMemoryTools` で、LLM が自律的に記憶を検索・保存・更新・忘却するためのツール一式を生成できます（`lockedEntityId` によるアクセス制御付き）。
- **柔軟な永続化**: ブラウザでは `IndexedDB` / `localStorage`、Node.js では JSON ファイルや**人間が直接読んで編集できる Markdown ファイル**に保存できます。

## 全体の流れ（どう組み込むか）

`@aituber-onair/memory` は、アプリ側の LLM 呼び出しの前後に差し込んで使います。1 ターンの流れは次のとおりです。

```text
ユーザー / 視聴者の発話
        |
        v
1. 思い出す（Recall）— 応答前・ローカルで高速に実行（LLM コール不要）
   - engine.recall({ query, entityId }) を呼ぶ
   - 対象ユーザーのプロフィール + 今の話題に合う過去の記憶を取り出す
   - 返ってきた promptText を system prompt に差し込む
        |
        v
2. 返答を生成する（アプリ側の LLM / チャット処理）
   - 記憶を踏まえてキャラクターが返答する
   - 必要に応じて createMemoryTools() 経由でモデル自身が検索・保存・忘却を行う
        |
        v
3. 記憶を更新する（Ingest / Save）— 応答後・バックグラウンドで実行
   - pipeline.enqueueTurn({ messages, entityId }) で非同期キューに積む
   - プロフィールの更新・新しい出来事の保存・古い記憶の置き換えを行い、ストアへ永続化する
```

最小構成では **ステップ 1（`PersonalMemoryEngine` での保存・検索）だけ** から始められます。会話が長くなってきたら `ConversationCompactor`、自動抽出を入れたくなったら `AsyncMemoryPipeline`、モデルに記憶操作を任せたくなったら `createMemoryTools` を段階的に足せます。

## インストール

```sh
npm install @aituber-onair/memory
```

## 記憶の種類と使い分け

用途に応じて 5 つのレイヤーを使い分けます。

| レイヤー | 役割・例 | 主な API |
| --- | --- | --- |
| 基本プロフィール（Core Profile） | 常に把握しておきたい属性や好み（例:「アリと呼んで」） | `engine.upsertProfile()`（最新値と変更履歴を保持） |
| 出来事（Episodic） | いつ起きた体験や会話（例:「金曜にライブに行った」） | `engine.remember({ kind: 'episodic', ... })` |
| 好み・知識（Semantic） | 継続的な嗜好や事実（例:「ジャズが好き」） | `engine.remember({ kind: 'semantic', ... })` |
| 振り返り（Reflection） | 複数の記憶からまとめた高次の気づき（例:「生演奏の話題が多い」） | `pipeline.reflect()` または `kind: 'reflection'` |
| 会話コンテキスト圧縮（Working Context） | 今のやり取りが長くなりすぎないようにする短期要約 | `ConversationCompactor`（長期記憶には書き込まない） |

## クイックスタート

まずは `PersonalMemoryEngine` だけで、プロフィールの更新履歴・記憶の保存・日本語/英語の検索・視聴者ごとの分離を試す基本例です。
（※ コード例はトップレベル `await` が使える TypeScript を想定しており、以降の例でもここで作る `engine` と `viewer` を再利用します）

```ts
import { PersonalMemoryEngine } from '@aituber-onair/memory';

const engine = new PersonalMemoryEngine();
await engine.ready();
const viewer = { scope: 'viewer', entityId: 'A' } as const;

await engine.upsertProfile({ ...viewer, key: 'name', value: 'Alice' });
await engine.upsertProfile({ ...viewer, key: 'name', value: 'Ali' });
const history = engine.getProfileHistory('viewer', 'name', 'A');
console.log(history.map(f => [f.value, f.active]));

await engine.remember({
  ...viewer, kind: 'semantic', subject: '好きな音楽',
  content: 'ジャズが好きです。', tags: ['jazz'],
});
await engine.remember({
  ...viewer, kind: 'episodic', subject: 'Concert',
  content: 'Went to a jazz club on Friday.',
});

for (const query of ['ジャズ', 'jazz club']) {
  const result = await engine.recall({ query, entityId: 'A' });
  console.log(result.promptText);
}
console.log((await engine.recall({ entityId: 'B' })).promptText === '');
```

返答用の `promptText` に入る呼び名は最新の `Ali` だけです。以前の `Alice` は `active: false` になり、`supersededBy` で更新先をたどれます。記憶を直接書き換えるには `updateMemory`、元の内容を履歴に残して置き換えるには `supersedeMemory` を使います。`forgetMemory` と `forgetProfile` は既定では論理削除（`active: false`）になり、完全に削除したい場合は `{ hard: true }` を渡します。

**視聴者ごとの検索では、アプリ側で毎回 `entityId` を指定してください。** 省略すると全員の記録が検索対象になります。`scope` は視聴者なら `viewer`、アプリの利用者本人なら `user`、キャラクター自身なら `self`、今の会話限りなら `session` を指定します。

`entityId` を指定した場合でも、`entityId` を持たない共有の `user` / `self` / `session` 記録は検索対象に含まれます。視聴者の記録だけに絞りたいときは `scopes: ['viewer']` を指定してください。`session` スコープも時間経過で自動消去はされないため、期限付きにしたい場合は `validUntil` を設定するか、会話終了時に明示的に削除してください。

### 検索結果のスコアリング

件名・本文・タグを対象に、英単語・日中韓の連続する 2 文字（バイグラム）・検索語との完全一致で語彙スコアを計算します。「って」や「the」など、文法上よく使う語は完全一致のときだけ加点します。長い発話でも話題を表す語が 1 つ一致すれば検索結果に残るよう、一致しなかった語による減点に上限を設けています。結果をさらに絞り込むには、`minScore` を既定値の `0.05` より高く設定してください。

文字列を照合するため、同義語や「猫」と「ねこ」のような表記の違いには対応できないことがあります。「妹が」と「妹から」のように、漢字 1 文字の名詞に続く助詞が違う場合も見落とすことがあります。こうした場合は `EmbeddingProvider` を使って意味の近い記憶も検索できます。ベクトル検索（コサイン類似度）も併用したい場合は、`embed(text): Promise<number[]>` を実装した `embeddingProvider` を渡すか、次元数の等しい `embedding` と `queryEmbedding` を指定してください。

最終順位には重要度（`importance`）・最終アクセスからの経過時間（7 日半減期）・参照回数による強化ボーナスも加わります。各項目の内訳は `items[i].breakdown` で確認できます。

既定では有効なプロフィールを先頭に配置し、合計 1,500 文字以内で最大 8 件の記憶を `promptText` に収めます（`maxChars` と `maxItems` で変更可能）。プレビュー表示など参照回数や最終アクセス日時を更新したくないときは `touchOnRecall: false` を指定してください。

## 長い会話を短くまとめる（`ConversationCompactor`）

長期記憶とは切り離して、「今のチャット履歴が長くなりすぎないようにする」ための機能です。時間経過ではなく、メッセージ件数または総文字数の上限を超えたときに古い発言をまとめます。

```ts
import { ConversationCompactor } from '@aituber-onair/memory';

const compactor = new ConversationCompactor({
  maxMessages: 3, maxChars: 8000, keepRecentMessages: 2,
});
const context = await compactor.compact([
  { role: 'user', content: 'I like jazz.' },
  { role: 'assistant', content: 'Any favorite venues?' },
  { role: 'user', content: 'Small clubs.' },
  { role: 'assistant', content: 'Do you play too?' },
]);
console.log(context.compactedCount, context.messages);
```

既定では 20 件または 8,000 文字を超えると、直近 6 件をそのまま残して古い発言をまとめます。`compact` の第 2 引数に `Summarizer` を渡すと LLM 等で要約でき、省略した場合は古い発言を `maxSummaryLength`（既定 400 文字）で切り詰めて先頭にシステムメッセージとして追加します。

## 返答を待たせずに記憶を抽出し、振り返る（`AsyncMemoryPipeline`）

会話ターンからプロフィールや出来事を自動抽出し、セッションの合間や終了時に振り返り（Reflection）を作るための非同期パイプラインです。特定の LLM SDK には依存せず、`MemoryTextGenerator`（`systemPrompt` / `userPrompt` を受け取って JSON 文字列を返す関数）を差し込むだけで動きます。

（※ 以下の例はオフライン動作のため固定 JSON を返しています。実運用ではお使いの LLM 呼び出し関数に差し替えてください）

```ts
import { AsyncMemoryPipeline, PipelineEvent } from '@aituber-onair/memory';

const pipeline = new AsyncMemoryPipeline({
  engine,
  generator: async ({ userPrompt }) => {
    const { messages } = JSON.parse(userPrompt);
    return JSON.stringify(messages
      ? {
          profiles: [{ action: 'upsert', key: 'instrument', value: 'Piano' }],
          memories: [{ action: 'add', subject: 'Weekend', content: 'Played piano.' }],
        }
      : {
          profiles: [],
          reflections: [{ subject: 'Interest', content: 'Enjoys playing and hearing music.' }],
        });
  },
});
pipeline.on(PipelineEvent.INGEST_ERROR, console.error);
pipeline.enqueueTurn({
  ...viewer,
  messages: [{ role: 'user', content: 'I played piano this weekend.' }],
});
await pipeline.flush();
const result = await pipeline.reflect(viewer);
console.log(result.analyzedCount, result.reflections);
```

`enqueueTurn` はキューに積んですぐ戻るため、キャラクターの発話レスポンスをブロックしません。抽出結果を受け取りたい場合は `await pipeline.ingestTurn(turn)`、終了処理などでキューの完了を待ちたい場合は `await pipeline.flush()` を使います。抽出処理では追加・ID 指定の置き換え（`supersede`）・忘却（`forget`）と重複排除が行われ、失敗しても `INGEST_ERROR` を通知して後続処理を止めません。

振り返りは `reflect()` を呼んだときに実行されます。既定では有効な出来事・知識が 3 件以上あるときに最大 20 件を分析し、新しい `reflection` 記憶やプロフィール更新を生成します。

## エージェントに記憶操作ツールを渡す（`createMemoryTools`）

LLM の Tool Use / Function Calling から記憶を検索・保存・更新・忘却させたい場合は、`createMemoryTools` でプロバイダ非依存のツール配列を作成できます。

```ts
import { createMemoryTools } from '@aituber-onair/memory';

const tools = createMemoryTools(engine, {
  defaultScope: 'viewer',
  lockedEntityId: viewer.entityId,
  allowForget: false,
});
```

各要素は `definition`（JSON Schema 形式）と非同期関数 `handler` を持ち、`memory_search` / `memory_save` / `memory_upsert_profile`、および有効時は `memory_forget` を提供します。

配信やマルチユーザー環境では、認証済みの視聴者 ID を **`lockedEntityId`** に設定してください。モデルがツール引数に別人の ID を渡しても `lockedEntityId` が強制適用され、削除もその ID 所有の記録だけに制限されます（`defaultEntityId` は未指定時の既定値にすぎません）。なお、この制限はツール経由の呼び出しに適用され、`engine` 直接操作には適用されません。

## 保存先を選ぶ（ブラウザ / Node.js）

`PersonalMemoryEngine` のコンストラクターに `store` を渡すと永続化が有効になります。初期化時の読み込み完了を待つため、同期読み取りメソッドを使う前に `await engine.ready()` を呼んでください。既定では変更のたびに自動保存されます（`autoSave: false` にした場合は手動で `await engine.save()`）。`store` を省略した場合はメモリ内のみで動作し、複数インスタンス間で共有したい場合は `InMemoryLayeredStore` を使えます。

**ブラウザ向け（`@aituber-onair/memory/web`）**

```ts
import { IndexedDBLayeredStore, LocalStorageLayeredStore } from '@aituber-onair/memory/web';

const browserStore = new IndexedDBLayeredStore({ key: 'my-channel' });
const browserEngine = new PersonalMemoryEngine({ store: browserStore });
await browserEngine.ready();
```

少量データであれば `new LocalStorageLayeredStore('my-channel')` も利用できます。localStorage が空または JSON が壊れている場合は空のスナップショットとして安全に開始します。

**Node.js 向け（`@aituber-onair/memory/node`）**

```ts
import { JsonFileLayeredStore, MarkdownMemoryStore } from '@aituber-onair/memory/node';

const fileStore = new MarkdownMemoryStore('./data/memories.md');
const fileEngine = new PersonalMemoryEngine({ store: fileStore });
await fileEngine.ready();
```

JSON 形式で保存したい場合は `new JsonFileLayeredStore('./data/memories.json')` を使います。どちらも親ディレクトリを自動作成し、一時ファイル経由で安全に置き換えます（アトミック書き込み）。

`MarkdownMemoryStore` は人間がエディタで直接開いて編集できる保存形式です。箇条書きの値を書き換える・行を消して無効化する・`## Memories` の下に `- [viewer:A] Music: Jazz` や `## Profiles` の下に `- [user] nickname: Ali` を追記する、といった手編集を次回の `await fileEngine.load()` で取り込めます。

ファイル末尾の Base64 コメントは ID・無効化された履歴・日時・埋め込みベクトルを復元するためのデータです。編集時は消さずに残してください。**末尾の Base64 データは暗号化されていない**ため、本文から消した履歴も残る点には注意してください。閲覧用のシンプルな要約を出力したい場合は `engine.exportMarkdown()` を使えます。

## AITuber OnAir Core と連携する

`memoryProvider` に対応した `@aituber-onair/core` を使います。返答後に会話から記憶を抽出し終えるまで待つには、`createCoreMemoryProvider` に `nonBlockingIngest: false` を指定してください。

`memoryProvider` を指定すると、Core は返答前に記憶を検索し、`assistantResponse` の発行後にそのターンの会話を渡します。Agent SDK でも利用できます。Core 自体は `@aituber-onair/memory` に依存しません。アダプターを使う場合はアプリに両パッケージを導入してください。

次の Node.js の例では、設定済みの `PersonalMemoryEngine` と、返答後に会話を処理する `AsyncMemoryPipeline` を使います。検索だけなら `pipeline` を省略できます。

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider } from '@aituber-onair/memory';

const core = new AITuberOnAirCore({
  apiKey: process.env.OPENAI_API_KEY,
  chatOptions: { systemPrompt: 'You host a music show.' },
  memoryProvider: createCoreMemoryProvider({
    engine, pipeline,
    defaultScope: 'viewer',
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});

await core.processChat('Any jazz recommendations?', { entityId: 'A' });
core.clearChatHistory();
await core.processChat('What did we discuss?', { entityId: 'B' });
```

`entityId` はアプリで確認した視聴者 ID を**毎回**渡してください。画像付きの質問では `processVisionChat(imageDataUrl, prompt, { entityId: 'A' })` と指定します。ID も既定値もない場合、アダプターは他の視聴者の記録も検索します。ID で分けられるのは外部メモリです。会話履歴と組み込みの要約は同じ Core 内で共有されるため、個別の会話を並行して扱う場合はインスタンスを分けてください。

`clearChatHistory()` は会話履歴と組み込みの `MemoryManager` の要約を消去し、既定では外部メモリを残します。`clearChatHistory({ clearMemoryProvider: true })` はプロバイダーに `clear()` があれば呼び出します。**このアダプターでは全視聴者の記憶が消えます。** 毎回消去するにはコンストラクターで `clearMemoryProviderOnReset: true` を指定します。その場合も `{ clearMemoryProvider: false }` を渡した回は外部メモリを残せます。メソッドは消去の完了を待たずに戻り、プロバイダーのエラーは `AITuberOnAirCoreEvent.ERROR` で通知します。

## 従来の `MemoryManager`（時間ベースの簡易要約）

`@aituber-onair/core` の従来方式と互換のある `MemoryManager` も同梱しています。`Summarizer` を渡して `createMemoryIfNeeded(messages, startTime)` を呼ぶと、会話開始からの経過時間（標準では 1 分・4 分・9 分）に応じて短期・中期・長期の要約を更新します。

第 3 引数には `InMemoryStorage`、`LocalStorageMemoryStorage`（`/web`）、`JsonFileMemoryStorage`（`/node`）を渡せます（これらは `MemoryRecord[]` 用であり、`PersonalMemoryEngine` 向けの LayeredStore とは形式が異なります）。

## オフライン CLI サンプルで試す

リポジトリのルートで依存関係をインストール済みであれば、API キーなし・外部通信なしで一連の動作を確認できます。

```sh
npm -w @aituber-onair/memory run example:personal-memory
```

[CLI サンプル](./examples/personal-memory-cli/run.mjs) では、一時 Markdown ファイルへの保存と再読み込み、日本語・英語のハイブリッド検索、視聴者 A/B の分離、非同期抽出と振り返り、`lockedEntityId` による他視聴者データの削除拒否を一通り実行し、終了時に一時ディレクトリを自動削除します。
