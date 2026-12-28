import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  AsyncMemoryPipeline,
  PersonalMemoryEngine,
  PipelineEvent,
  createMemoryTools,
} from '../../dist/esm/index.js';
import { MarkdownMemoryStore } from '../../dist/esm/node.js';

// Two topic flags stand in for a multilingual embedding model.
const embeddingProvider = {
  async embed(text) {
    return [
      Number(/jazz|ジャズ/i.test(text)),
      Number(/hiking|登山/i.test(text)),
    ];
  },
};

// Return fixed JSON for the two prompts so the example runs offline.
async function generator({ userPrompt }) {
  const { messages } = JSON.parse(userPrompt);
  if (messages) {
    return JSON.stringify({
      profiles: [{ action: 'upsert', key: 'instrument', value: 'Piano' }],
      memories: [
        {
          action: 'add',
          subject: 'Weekend',
          content: 'Played piano with friends.',
        },
      ],
    });
  }
  return JSON.stringify({
    reflections: [
      {
        subject: 'Next conversation',
        content: 'Ask about playing jazz with friends.',
      },
    ],
  });
}

const dir = await mkdtemp(join(tmpdir(), 'personal-memory-'));
try {
  const file = join(dir, 'memories.md');
  const open = () =>
    new PersonalMemoryEngine({
      store: new MarkdownMemoryStore(file),
      embeddingProvider,
    });
  const writer = open();
  const viewer = { scope: 'viewer', entityId: 'A' };
  await writer.upsertProfile({ ...viewer, key: 'name', value: 'Alice' });
  await writer.remember({
    ...viewer,
    kind: 'semantic',
    subject: '好きな音楽',
    content: 'ジャズが好きです。',
    tags: ['jazz'],
  });
  await writer.remember({
    ...viewer,
    kind: 'episodic',
    subject: 'Concert',
    content: 'Went to a jazz club.',
  });
  const other = await writer.remember({
    scope: 'viewer',
    entityId: 'B',
    kind: 'semantic',
    subject: 'Hobby',
    content: 'Hiking',
  });

  const engine = open();
  await engine.ready();
  console.log('Markdown reload:', engine.listMemories().length, 'memories');
  for (const query of ['ジャズ', 'jazz club']) {
    const { items } = await engine.recall({ entityId: 'A', query });
    const { item, breakdown } = items[0];
    assert.ok(breakdown.lexical > 0 && breakdown.vector > 0);
    assert.ok(items.every((entry) => entry.item.entityId === 'A'));
    console.log(
      `A · ${query} → ${item.content} (lexical ${breakdown.lexical.toFixed(2)}, vector ${breakdown.vector.toFixed(2)})`,
    );
  }
  const b = await engine.recall({ entityId: 'B' });
  assert.deepEqual(
    b.items.map(({ item }) => item.id),
    [other.id],
  );
  assert.equal(b.profiles.length, 0);
  console.log('B sees only:', b.items[0].item.content);

  const pipeline = new AsyncMemoryPipeline({ engine, generator });
  pipeline.on(PipelineEvent.INGEST_ERROR, (error) => console.error(error));
  pipeline.enqueueTurn({
    ...viewer,
    messages: [
      { role: 'user', content: 'I played piano with friends this weekend.' },
    ],
  });
  await pipeline.flush();
  const result = await pipeline.reflect(viewer);
  assert.equal(result.analyzedCount, 3);
  console.log('Reflection:', result.reflections[0].content);

  const tools = createMemoryTools(engine, {
    defaultScope: 'viewer',
    lockedEntityId: 'A',
  });
  const search = tools.find((tool) => tool.definition.name === 'memory_search');
  const forget = tools.find((tool) => tool.definition.name === 'memory_forget');
  const found = await search.handler({ entityId: 'B', query: 'piano' });
  assert.ok(
    found.ok &&
      found.items.length &&
      found.items.every(({ item }) => item.entityId === 'A'),
  );
  console.log('Search locked to A:', found.items[0].item.content);
  const denied = await forget.handler({ id: other.id, hard: true });
  assert.equal(denied.ok, false);
  assert.equal(engine.listMemories({ entityId: 'B' }).length, 1);
  console.log('Deleting B’s record:', denied.error);
} finally {
  await rm(dir, { recursive: true, force: true });
}
