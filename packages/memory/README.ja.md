# @aituber-onair/memory

![@aituber-onair/memory ロゴ](https://raw.githubusercontent.com/shinshin86/aituber-onair/main/packages/memory/images/aituber-onair-memory.png)

[English](./README.md)

視聴者が希望する呼び名を覚えておき、先週話していたライブのことを次の返答に取り入れられます。ブラウザと Node.js に対応し、実行時に依存するパッケージはありません。ローカル検索にはモデルも API キーも不要です。

```sh
npm install @aituber-onair/memory
```

## オフラインで試す

ワークスペースの依存関係をインストールしたら、リポジトリのルートで実行します。

```sh
npm -w @aituber-onair/memory run example:personal-memory
```

[CLI サンプル](./examples/personal-memory-cli/run.mjs) は一時ファイルに保存した Markdown を読み直し、日本語と英語の検索結果を表示します。視聴者 A 用のツールで B の記録を削除できないことも確認できます。埋め込みには話題を表す 2 つのフラグを使い、記憶の抽出と振り返りには固定の JSON を返します。外部通信は行わず、終了時に一時ディレクトリを削除します。

## 記憶の種類と使い分け

| 種類 | 例 | API |
| --- | --- | --- |
| 基本プロフィール | 「アリと呼んで」 | `upsertProfile` で現在の値と変更履歴を管理 |
| 出来事 | 「金曜にライブに行った」 | `remember` で `kind: 'episodic'` を指定 |
| 好みや知識 | 「ジャズが好き」 | `remember` で `kind: 'semantic'` を指定 |
| 振り返り | 「生演奏の話がよく出る」 | `pipeline.reflect()` または `kind: 'reflection'` |
| 返答に使う会話の文脈 | 直近の発言とそれ以前の要約 | `ConversationCompactor` が長期記憶に書き込まずに会話を短くまとめる |

## プロフィールを更新して会話を検索する

コード例はトップレベルの `await` を使える TypeScript を想定しています。以降の例でも、ここで作る `engine` と `viewer` を使います。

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

返答用のプロンプトに入る呼び名は Ali だけです。以前の Alice は `active: false` になり、`supersededBy` で更新先をたどれます。記憶を直接編集するには `updateMemory`、元の内容を履歴に残して更新するには `supersedeMemory` を使います。`forgetMemory` と `forgetProfile` は通常、記録を無効にします。削除するには `{ hard: true }` を渡します。

**視聴者ごとの検索では、アプリ側で毎回 `entityId` を指定してください。** 省略すると全員の記録が検索対象になります。`scope` は視聴者なら `viewer`、アプリの利用者なら `user`、キャラクター自身なら `self`、今の会話なら `session` です。

ID を指定しても、ID のない `user`、`self`、`session` の記録は検索対象に含まれます。視聴者の記録だけに絞るには `scopes: ['viewer']` を指定します。`session` の記録も自動では消えません。`validUntil` で期限を決めるか、会話の終了時に削除してください。

### 検索結果の並び順

件名、本文、タグを対象に、英単語や日中韓の連続する 2 文字、検索語との一致を採点します。ベクトルのコサイン類似度も使うには、`embed(text): Promise<number[]>` を実装した `embeddingProvider` を渡すか、次元数の等しい `embedding` と `queryEmbedding` を指定します。外部の埋め込みサービスを使う場合は、プロバイダー側で通信を実装します。

重要度と最終アクセスからの経過時間も順位に影響します。新しさの評価は 7 日ごとに半減します。参照回数が多いほど加点されますが、1 回あたりの加点幅は次第に小さくなります。内訳は `items[i].breakdown` で確認できます。

既定では有効なプロフィールを先に入れ、合計 1,500 文字に収まる範囲で最大 8 件の記憶を追加します。上限は `maxChars` と `maxItems` で調整できます。プレビューで参照回数や日時を更新したくないときは `touchOnRecall: false` を指定します。

## 長い会話を短くまとめる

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

既定では 20 件または 8,000 文字を超えると、直近 6 件をそのまま残し、それより古い発言をまとめます。`compact` の第 2 引数に `Summarizer` を渡すと要約を生成します。省略すると古い発言を `maxSummaryLength`（既定は 400 文字）で切り詰め、先頭にシステムメッセージとして追加します。

## 返答を待たせずに記憶を抽出し、振り返る

この例では、記憶の抽出と振り返りにそれぞれ固定の結果を返します。実際に生成するには、`systemPrompt`、`userPrompt`、任意の `maxTokens` を受け取り、JSON 文字列を返す `MemoryTextGenerator` に差し替えます。外部サービスを使う場合は、会話や関連する記憶のうち何を送信するか確認してください。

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

`enqueueTurn` は処理を予約してすぐに戻ります。抽出結果を受け取るには `await pipeline.ingestTurn(turn)`、予約した処理の終了を待つには `flush()` を使います。抽出時には記憶を追加したり、ID で指定した記憶を置き換えたり忘れたりできます。処理が失敗すると `INGEST_ERROR` が発生し、次の処理に進みます。

振り返りは `reflect` を呼んだときに実行します。既定では有効な出来事や知識が 3 件以上必要で、最大 20 件を分析します。この例では最初に保存した 2 件と、今回の会話から抽出した 1 件を使います。

## エージェントに記憶操作を許可する

```ts
import { createMemoryTools } from '@aituber-onair/memory';

const tools = createMemoryTools(engine, {
  defaultScope: 'viewer',
  lockedEntityId: viewer.entityId,
  allowForget: false,
});
```

各ツールには定義の `definition` と非同期関数の `handler` があります。検索は `memory_search`、保存は `memory_save`、プロフィール更新は `memory_upsert_profile` です。上の例では `allowForget: false` で `memory_forget` を無効にしています。

`lockedEntityId` には認証済みの視聴者 ID を設定してください。ツール呼び出しで別の ID を渡されてもこの値を使い、削除もその ID の記録に限ります。`defaultEntityId` は ID 省略時の既定値です。共有の記録は検索結果に含まれることがあります。エンジンを直接呼ぶ場合はツールの制限が適用されません。

## 保存先を選ぶ

エンジンの作成時に `store` を渡し、同期メソッドで読み取る前に `ready()` の完了を待ちます。既定では変更のたびに保存します。`autoSave: false` にした場合は `await engine.save()` で保存してください。保存先を省略すると記憶はそのインスタンス内だけに残ります。`InMemoryLayeredStore` を使えば複数のインスタンス間でスナップショットを共有できます。

**ブラウザ**

```ts
import { IndexedDBLayeredStore, LocalStorageLayeredStore } from '@aituber-onair/memory/web';

const browserStore = new IndexedDBLayeredStore({ key: 'my-channel' });
const browserEngine = new PersonalMemoryEngine({ store: browserStore });
await browserEngine.ready();
```

データが少ない場合は `new LocalStorageLayeredStore('my-channel')` も使えます。localStorage にデータがない場合や JSON が壊れている場合は空の状態で始まります。

**Node.js**

```ts
import { JsonFileLayeredStore, MarkdownMemoryStore } from '@aituber-onair/memory/node';

const fileStore = new MarkdownMemoryStore('./data/memories.md');
const fileEngine = new PersonalMemoryEngine({ store: fileStore });
await fileEngine.ready();
```

JSON で保存するには `new JsonFileLayeredStore('./data/memories.json')` を使います。どちらも保存時に必要な親ディレクトリを作り、ファイルを一度に置き換えます。ファイルがない場合は空の状態で始まります。JSON ファイルが壊れている場合はエラーになります。

Markdown では値を直接編集できます。箇条書きの行を削除するとその記録が無効になります。記憶を追加するには `## Memories` の下に `- [viewer:A] Music: Jazz`、プロフィールなら `## Profiles` の下に `- [user] nickname: Ali` のように書きます。編集後は次に保存する前に `await fileEngine.load()` で読み直してください。

ファイル末尾には ID、無効になった記録、日時、埋め込みを復元するための情報があります。編集時は残してください。**末尾の Base64 データは暗号化されていません。** 本文から消した情報も含まれることがあります。内容の確認には `engine.exportMarkdown()` で読みやすい要約を出力できます。

## AITuber OnAir Core と連携する

`memoryProvider` に対応した Core のコンストラクターにアダプターを渡します。両パッケージは TypeScript の型で連携し、実行時に互いを読み込む必要はありません。この例では視聴者 A 専用に Core を作ります。

```ts
import { AITuberOnAirCore } from '@aituber-onair/core';
import { createCoreMemoryProvider } from '@aituber-onair/memory';

const core = new AITuberOnAirCore({
  chatOptions: { systemPrompt: 'You host a music show.' },
  tools,
  memoryProvider: createCoreMemoryProvider({
    engine, pipeline,
    defaultScope: 'viewer',
    defaultEntityId: viewer.entityId,
    recallOptions: { scopes: ['viewer'], maxItems: 4 },
  }),
});
```

メッセージを送る前に、利用するチャットプロバイダーの設定を追加してください。Core は返答前に記憶を検索し、パイプラインがあれば返答後に会話の処理を予約します。抽出の完了を待つには `nonBlockingIngest: false` にします。

**`core.clearChatHistory()` は接続したエンジンの記憶をすべて消去します。** 同じ保存先を使う他の視聴者の記録も消えるため、個別に初期化したい場合は保存先を分けてください。

## 従来の MemoryManager で時間ごとに要約する

`MemoryManager` と `Summarizer` を組み合わせると、短期・中期・長期の要約を作れます。`createMemoryIfNeeded(messages, startTime)` を呼ぶたびに経過時間を調べます。標準の間隔は 1 分、4 分、9 分です。メッセージ数の設定だけでは要約は始まりません。

コンストラクターの第 3 引数には `InMemoryStorage`、`LocalStorageMemoryStorage`（`/web`）、`JsonFileMemoryStorage`（`/node`）を渡せます。これらは `MemoryRecord[]` を保存します。`PersonalMemoryEngine` の保存先ではバージョン付きのスナップショットを使います。
