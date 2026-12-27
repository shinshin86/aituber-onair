# @aituber-onair/memory

[English](./README.md)

会話の要約を短期・中期・長期に分けて保存し、プロンプトに使える形で取り出せます。
実行時に必要な外部パッケージはありません。要約処理はアプリ側で指定します。

```sh
npm install @aituber-onair/memory
```

```ts
import { MemoryManager, InMemoryStorage } from '@aituber-onair/memory';

const manager = new MemoryManager(
  {
    enableSummarization: true,
    shortTermDuration: 60_000,
    midTermDuration: 240_000,
    longTermDuration: 540_000,
    maxMessagesBeforeSummarization: 20,
  },
  { async summarize(messages) { return messages.map(m => m.content).join(' '); } },
  new InMemoryStorage()
);

await manager.createMemoryIfNeeded(
  [{ role: 'user', content: 'ジャズが好きです。' }],
  Date.now() - 60_000
);
console.log(manager.getMemoryForPrompt());
```

ここでは簡単に、メッセージの本文をつないで要約としています。
`createMemoryIfNeeded` を呼ぶたびに、指定した会話開始時刻からの経過時間を確認します。
上の設定では開始から1分で短期、4分で短期と中期、9分で3種類すべての要約を更新します。
メッセージ数だけでは要約を開始しません。

次回も要約を使うには、第3引数で保存先を変更します。

- ブラウザでは `@aituber-onair/memory/web` の `LocalStorageMemoryStorage` に保存キーを渡します。
- Node.js では `@aituber-onair/memory/node` の `JsonFileMemoryStorage` に `./data/memories.json` などのファイル名を渡します。

`MemoryManager` は作成時に保存済みの要約を非同期で読み込みます。
要約が1件以上あれば `MemoryEvent.MEMORY_LOADED` で受け取れます。
エラーの通知には `MemoryEvent.ERROR` を使います。IndexedDB は未実装です。
