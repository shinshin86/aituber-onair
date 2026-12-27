import { randomUUID } from 'node:crypto';
import { emptySnapshot } from '../storage/InMemoryLayeredStore.js';
import { parseLayeredSnapshot } from '../storage/parseLayeredSnapshot.js';
import type {
  LayeredMemorySnapshot,
  ProfileFact,
  MemoryItem,
  MemoryScope,
} from '../types/layered.js';
import { FileLayeredStore } from './FileLayeredStore.js';

const scopes: MemoryScope[] = ['user', 'viewer', 'self', 'session'];
const footer = '<!-- aituber-memory-v1:';

function escapeLine(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function unescapeLine(text: string): string {
  return text.replace(/\\([\\rn:])/g, (_, letter: string) =>
    letter === 'n' ? '\n' : letter === 'r' ? '\r' : letter,
  );
}

function bullet(record: ProfileFact | MemoryItem): string {
  const owner =
    record.entityId === undefined
      ? ''
      : `:${encodeURIComponent(record.entityId)}`;
  const name = 'key' in record ? record.key : record.subject;
  const text = 'value' in record ? record.value : record.content;
  return `- [${record.scope}${owner}] ${escapeLine(name).replace(/:/g, '\\:')}: ${escapeLine(text)}`;
}

function section(title: string, records: (ProfileFact | MemoryItem)[]): string {
  const lines = [`## ${title}`];
  for (const scope of scopes) {
    const active = records.filter(
      (record) => record.active && record.scope === scope,
    );
    if (active.length)
      lines.push(`### ${scope}\n\n${active.map(bullet).join('\n')}`);
  }
  return lines.join('\n\n');
}

interface Entry {
  scope: MemoryScope;
  entityId?: string;
  name: string;
  text: string;
  line: string;
}

function readEntries(lines: string[]) {
  const profiles: Entry[] = [];
  const items: Entry[] = [];
  let current: Entry[] | undefined;
  for (const line of lines) {
    if (line.startsWith('## ')) {
      current =
        line.trim() === '## Profiles'
          ? profiles
          : line.trim() === '## Memories'
            ? items
            : undefined;
      continue;
    }
    if (!current) continue;
    const match =
      /^- \[(user|viewer|self|session)(?::([^\]]*))?\] ((?:\\.|[^:\\])*): ?(.*)$/.exec(
        line,
      );
    if (!match) continue;
    const [, scope, entity, name, text] = match;
    current.push({
      scope: scope as MemoryScope,
      entityId: entity === undefined ? undefined : decodeURIComponent(entity),
      name: unescapeLine(name),
      text: unescapeLine(text),
      line,
    });
  }
  return { profiles, items };
}

// Match unchanged lines first, so deleting one of several memories with the
// same subject does not move its metadata to a different memory.
function reconcile(
  records: (ProfileFact | MemoryItem)[],
  entries: Entry[],
  now: number,
): Entry[] {
  const remaining = new Set(records.filter((record) => record.active));
  const byLine = new Map<string, (ProfileFact | MemoryItem)[]>();
  for (const record of remaining) {
    const line = bullet(record);
    const matches = byLine.get(line) ?? [];
    matches.push(record);
    byLine.set(line, matches);
  }
  const changes = entries.filter((entry) => {
    const unchanged = byLine.get(entry.line)?.pop();
    if (!unchanged) return true;
    remaining.delete(unchanged);
    return false;
  });
  if (!changes.length && !remaining.size) return [];
  const added: Entry[] = [];
  for (const entry of changes) {
    const previous = [...remaining].find(
      (record) =>
        record.scope === entry.scope &&
        record.entityId === entry.entityId &&
        ('key' in record ? record.key : record.subject) === entry.name,
    );
    if (!previous) {
      added.push(entry);
      continue;
    }
    remaining.delete(previous);
    if ('value' in previous) previous.value = entry.text;
    else previous.content = entry.text;
    previous.updatedAt = now;
  }
  for (const deleted of remaining) {
    deleted.active = false;
    deleted.updatedAt = now;
  }
  return added;
}

export class MarkdownMemoryStore extends FileLayeredStore {
  protected serialize(snapshot: LayeredMemorySnapshot): string {
    // Base64 prevents arbitrary metadata from terminating the HTML comment.
    const data = Buffer.from(JSON.stringify(snapshot)).toString('base64');
    return [
      '# Personal Memory',
      section('Profiles', snapshot.profiles),
      section('Memories', snapshot.items),
      `${footer}${data} -->\n`,
    ].join('\n\n');
  }

  protected parse(text: string): LayeredMemorySnapshot {
    const lines = text.split(/\r?\n/);
    const metadata = lines.find((line) => line.startsWith(footer));
    let snapshot = emptySnapshot();
    if (metadata) {
      if (!metadata.endsWith(' -->'))
        throw new SyntaxError('Incomplete memory metadata.');
      const encoded = metadata.slice(footer.length, -4);
      snapshot = parseLayeredSnapshot(
        Buffer.from(encoded, 'base64').toString('utf8'),
      );
    }
    const entries = readEntries(lines);
    const now = Date.now();
    for (const entry of reconcile(snapshot.profiles, entries.profiles, now)) {
      snapshot.profiles.push({
        id: randomUUID(),
        scope: entry.scope,
        entityId: entry.entityId,
        key: entry.name,
        value: entry.text,
        active: true,
        confidence: 1,
        createdAt: now,
        updatedAt: now,
      });
    }
    for (const entry of reconcile(snapshot.items, entries.items, now)) {
      snapshot.items.push({
        id: randomUUID(),
        scope: entry.scope,
        entityId: entry.entityId,
        kind: 'episodic',
        subject: entry.name,
        content: entry.text,
        active: true,
        tags: [],
        importance: 0.5,
        createdAt: now,
        updatedAt: now,
        lastAccessedAt: now,
        accessCount: 0,
      });
    }
    return snapshot;
  }
}
