import { describe, it, expect } from 'vitest';
import { PersonalMemoryEngine } from '../src/index.js';

const day = 86400000;
const base = { scope: 'user', kind: 'episodic' } as const;
const preview = { touchOnRecall: false };
type Memories = Record<string, [subject: string, content: string]>;
type QueryCase = [query: string, expected: string[], allowed?: string[]];

const interests: Memories = {
  cat: ['ペット', 'ねこを飼っている。名前はムギ'],
  jazz: ['好きな音楽', 'ジャズが好き'],
  live: ['金曜のライブ', 'ジャズのライブに行った'],
  food: ['好きな食べ物', 'からあげが好き'],
  job: ['仕事', '看護師をしている。夜勤が多い'],
  trip: ['旅行', '来月、北海道へ旅行に行く予定'],
  game: ['ゲーム', '格闘ゲームをよく遊んでいる'],
  horror: ['苦手なもの', 'ホラー映画が苦手'],
  sis: ['家族', '妹が大学生になった'],
  coffee: ['Drinks', 'Likes black coffee in the morning'],
  dog: ['Pet', 'Has a dog named Biscuit'],
  kyoto: ['Travel', 'Visited Kyoto with a friend last spring'],
};

const interestsCases: QueryCase[] = [
  ['ねこ元気？', ['cat']],
  ['ただいま！ねこと遊んでた', ['cat'], ['game']],
  ['今日はねこと昼寝してたよ', ['cat']],
  ['うちのねこ、今日も元気だよ', ['cat']],
  [
    '昨日は仕事が終わってから友だちとジャズのライブを見てきたんだ',
    ['live'],
    ['jazz', 'job'],
  ],
  ['そういえば今度の休みに北海道でおいしいものを食べようと思ってる', ['trip']],
  ['やばい、からあげ食べすぎてお腹いっぱいなんだけどw', ['food']],
  ['えーまじか、夜勤明けでめっちゃ眠いんだよね今', ['job']],
  ['How is my dog doing?', ['dog']],
  [
    'Hey, I just got home from work and my dog was so happy to see me today',
    ['dog'],
  ],
  [
    'I am so tired this week, I think I really need some coffee before we start',
    ['coffee'],
  ],
  ['今日はいい天気だね', []],
  ['昨日カレーを食べに行ったよ', []],
  ['新しいパソコンを買ったんだけど、設定がむずかしくて困っている', []],
  ['そうなんだ、それはよかったね', []],
  ['今日はずっと本を読んでいるよ', []],
  ['はじめまして、よろしくお願いします', []],
  ['I went to the store with my brother in the rain', []],
  ['What a nice day, the weather is great in the city', []],
  ['ジャズ流して', ['jazz', 'live']],
  ['夜勤いってくる', ['job']],
  ['さっき帰ってきたら、ねこが玄関で待っててくれてすごくうれしかった', ['cat']],
  [
    '週末に友だちとホラー映画を見ることになってちょっと不安なんだよね',
    ['horror'],
  ],
  [
    'ねこがさー、またキーボードの上に乗ってきて全然作業できないんだがw',
    ['cat'],
  ],
  ['もう格闘ゲームで全然勝てなくて泣きそうなんだけどどうしよ', ['game']],
  [
    'We are planning to go back to Kyoto again next year if we can save enough money',
    ['kyoto'],
  ],
  ['Biscuit ate my homework', ['dog']],
  ['電車が遅れていて、まだ駅にいるんだ', []],
  ['この前話していた映画の主題歌、すごくいい曲だった', [], ['horror']],
  ['洗濯物を取りこんでから、ゆっくりお風呂に入った', []],
  ['最近ちょっと運動するようになったんだ', []],
  ['そのことについて、もう少しくわしく教えてくれる？', []],
  ['新しい靴が好きじゃないから返品したいと思っている', [], ['jazz', 'food']],
  ['はやく来月にならないかな、給料日が待ち遠しい', [], ['trip']],
  ['Can you tell me a story about the moon and the stars in the sky?', []],
  ['Good morning everyone, thanks for having me on the stream', [], ['coffee']],
];

const activities: Memories = {
  swim: ['趣味', '毎週プールで泳いでいる'],
  piano: ['習い事', 'ピアノを習い始めた'],
  run: ['日課', '朝に川沿いを走っている'],
  ramen: ['好物', '味噌ラーメンが大好き'],
  exam: ['目標', '簿記の試験に合格したい'],
  move: ['引っ越し', '昨日、大阪に引っ越した'],
  plant: ['ベランダ', 'トマトを育てている'],
  bday: ['誕生日', '誕生日は七月'],
  fish: ['休日', '父と釣りに行った'],
  guitar: ['Hobby', 'Plays the guitar in a small band'],
  allergy: ['Health', 'Is allergic to peanuts'],
  book: ['読書', '推理小説をよく読む'],
};

const activitiesCases: QueryCase[] = [
  ['仕事のあとにピアノの練習をしていたら、もうこんな時間になってた', ['piano']],
  ['ラーメン食いてえ〜、でも太るからなあ、どうしよっかな', ['ramen']],
  [
    '来週いよいよ試験なんだけど、ぜんぜん勉強が進んでいなくてあせってる',
    ['exam'],
  ],
  ['大阪の生活にもだいぶ慣れてきて、近所のお店も覚えてきました', ['move']],
  [
    'ベランダのトマトがやっと赤くなってきたので、そろそろ収穫しようと思います',
    ['plant'],
  ],
  ['誕生日いつだっけ？', ['bday']],
  [
    '天気がよかったので、父といっしょに釣りをしてのんびり過ごしました',
    ['fish'],
  ],
  ['推理小説の犯人ぜんっぜんわからんくて、ずっともやもやしてるわ', ['book']],
  ['川沿いの桜がきれいに咲いていたので、写真をたくさん撮ってきました', ['run']],
  [
    'I practiced guitar for two hours tonight and now my fingers hurt a lot',
    ['guitar'],
  ],
  [
    'Someone brought peanuts to the office party so I had to leave early',
    ['allergy'],
  ],
  ['昨日はよく眠れなくて、朝からずっとぼんやりしている', []],
  ['コンビニに行ったら、ほしかったお菓子が売り切れていた', []],
  ['配信を見に来てくれてありがとうございます、ゆっくりしていってね', []],
  ['イヤホンが片方だけ聞こえなくなってしまったんだけど、直せるかな', []],
  ['その服、とても似合っていますね', []],
  ['昨日のことはもう気にしていないから大丈夫だよ', []],
  ['雨が降り始めたから、急いで洗濯物を取りこんだ', []],
  ['冬の朝は布団から出るのがつらい', []],
  ['This is the first time I have been to a big concert in a long time', []],
  ['Is it going to rain tomorrow or not?', []],
];

const dailyLife: Memories = {
  bike: ['趣味', '週末はロードバイクに乗る'],
  sushi: ['好きな食べ物', 'サーモンのお寿司'],
  cat: ['家族', 'ねこのムギと暮らしている'],
  moved: ['近況', '先月から一人暮らしを始めた'],
  tea: ['飲み物', 'お茶をよく飲む'],
  school: ['学校', '美術部に入っている'],
  anime: ['好きなアニメ', 'ロボットアニメに詳しい'],
  hurt: ['体調', '腰を痛めている'],
  song: ['特技', '歌うのが得意'],
  cook: ['Hobby', 'Enjoys baking sourdough bread'],
  son: ['Family', 'Her son started school this year'],
  tokyo: ['Home', 'Lives in Tokyo near the river'],
};

const dailyLifeCases: QueryCase[] = [
  ['ムギは元気？', ['cat']],
  ['お寿司たべたい', ['sushi']],
  [
    '今朝はロードバイクで海まで走ってきたんだけど、風が強くて大変だったよ',
    ['bike'],
  ],
  [
    '一人暮らしって思っていたよりお金がかかるんだなって実感してるところ',
    ['moved'],
    ['cat'],
  ],
  ['文化祭が近いから美術部のみんなで大きな看板を作っているんだ', ['school']],
  ['ねこに朝四時に起こされてさ、もうねむくてしょうがないわ', ['cat']],
  ['さっき見たロボットアニメの最終回まじで泣いたんだが', ['anime']],
  [
    'I spent the whole afternoon baking and the kitchen is still a mess',
    ['cook'],
  ],
  [
    'It has been raining in Tokyo all week so I stayed inside and played games',
    ['tokyo'],
  ],
  ['ただいま、やっと帰ってこれたよ', []],
  ['それって本当なの？信じられないんだけど', []],
  ['スマホの充電が切れそうだから、そろそろ落ちるね', []],
  ['さっきのゲーム、最後まであきらめなくてよかったね', []],
  ['髪を切ったら思ったより短くなってしまった', []],
  ['明日は早起きしないといけないから、もう寝ようと思います', []],
  ['その話、前にも聞いたことがある気がする', []],
  ['部屋を片づけていたら、なつかしい写真が出てきた', []],
  ['Do you think it will be cold this weekend?', []],
  ["I don't know what to do with all of these boxes", []],
  ['That was the best stream I have seen in months', []],
];

const mixedScripts: Memories = {
  development: ['開発', 'UnityのSDKを触っている'],
  pets: ['ペット', 'ねこを3匹飼っている'],
  plans: ['予定', '10月に引っ越す'],
};

const mixedScriptCases: QueryCase[] = [
  ['昨日からBlenderのUIがぜんぜんわからなくて困ってるんだよね', []],
  ['今朝は3時に目が覚めてしまって、それからずっと眠れなかった', []],
  ['夜の10時から配信を始めるので、よかったら見に来てください', []],
  ['I have 3 meetings tomorrow and a report to finish before lunch', []],
  ['UnityのSDK、更新したら動かなくなって困ってるんだよね', ['development']],
  ['10月の予定は？', ['plans']],
];

// Single-kanji stems can lose their shared bigram. Conversely, incidental
// matches such as "named", "small" or "りに" can retrieve unrelated memories.
const knownGaps: [
  memories: Memories,
  query: string,
  desired: string[],
  current: string[],
][] = [
  [
    interests,
    'お昼に妹から電話がかかってきて、一時間くらい話しこんじゃった',
    ['sis'],
    [],
  ],
  [interests, 'He has a new car and it was named after a ship', [], ['dog']],
  [
    activities,
    '今日は暑かったから、久しぶりにプールへ行って思いっきり泳いできたよ',
    ['swim'],
    ['swim', 'fish'],
  ],
  [
    activities,
    'The new phone is too small for me and I want to return it',
    [],
    ['guitar'],
  ],
  [
    dailyLife,
    '腰がまだ少し重いので、今日は無理をしないで早めに休みます',
    ['hurt'],
    [],
  ],
  [
    dailyLife,
    'カラオケで三時間も歌ったら、すっかり声がかれてしまいました',
    ['song'],
    [],
  ],
];

function checkQueries(memories: Memories, cases: QueryCase[]) {
  it.each(cases)('%s', async (query, expected, allowed = []) => {
    const engine = new PersonalMemoryEngine({ now: () => 0 });
    const keys = new Map<string, string>();
    for (const [key, [subject, content]] of Object.entries(memories)) {
      const item = await engine.remember({ ...base, subject, content });
      keys.set(item.id, key);
    }
    for (const days of [0, 30]) {
      const result = await engine.recall({
        ...preview,
        query,
        now: days * day,
      });
      const actual = result.items.map(({ item }) => keys.get(item.id));
      expect
        .soft(actual, `day ${days}`)
        .toEqual(expect.arrayContaining(expected));
      expect
        .soft([...expected, ...allowed], `day ${days}`)
        .toEqual(expect.arrayContaining(actual));
    }
  });
}

describe('Recall relevance', () => {
  checkQueries(interests, interestsCases);
  checkQueries(activities, activitiesCases);
  checkQueries(dailyLife, dailyLifeCases);
  checkQueries(mixedScripts, mixedScriptCases);

  describe('Known gaps in surface matching', () => {
    for (const [memories, query, desired, current] of knownGaps) {
      describe(`desired keys: ${desired.join(', ') || 'none'}`, () => {
        checkQueries(memories, [[query, current]]);
      });
    }
  });

  it.each([0, 7, 30, 180])(
    'recalls a pet only for its viewer after %i days',
    async (days) => {
      const engine = new PersonalMemoryEngine({ now: () => 0 });
      const [subject, content] = interests.cat;
      const pet = await engine.remember({
        ...base,
        scope: 'viewer',
        entityId: 'ali',
        subject,
        content,
      });
      const options = { ...preview, now: day * days };
      for (const query of ['ねこと遊んでた', 'ただいま！ねこと遊んでた']) {
        const result = await engine.recall({
          ...options,
          entityId: 'ali',
          query,
        });
        expect(result.items.map(({ item }) => item.id)).toEqual([pet.id]);
      }
      const other = await engine.recall({
        ...options,
        entityId: 'bob',
        query: 'ぼくのねこの名前、分かる？',
      });
      expect(other.promptText).toBe('');
    },
  );

  it('keeps a single match above the default cutoff even after years', async () => {
    const engine = new PersonalMemoryEngine({ now: () => 0 });
    await engine.remember({
      ...base,
      subject: 'Drinks',
      content: 'coffee',
      importance: 0,
    });
    const options = {
      ...preview,
      now: 3650 * day,
      query:
        'After walking through town past several shops near the river we stopped for coffee before heading home',
    };
    const { items } = await engine.recall(options);
    expect(items[0].score).toBeGreaterThanOrEqual(0.05);
    expect(items[0].breakdown.lexical).toBeCloseTo(0.7 / 6);
    expect((await engine.recall({ ...options, minScore: 0.1 })).items).toEqual(
      [],
    );
  });

  it('ranks more matching words higher', async () => {
    const engine = new PersonalMemoryEngine({ now: () => 0 });
    for (const content of ['coffee', 'black coffee']) {
      await engine.remember({ ...base, subject: 'Drinks', content });
    }
    const result = await engine.recall({
      ...preview,
      query:
        'black coffee after walking through town past several shops near the river',
    });
    expect(result.items.map(({ item }) => item.content)).toEqual([
      'black coffee',
      'coffee',
    ]);
    expect(result.items[0].score).toBeGreaterThan(result.items[1].score);
  });

  it('ignores grammatical overlap but retains the exact match bonus', async () => {
    const engine = new PersonalMemoryEngine({ now: () => 0 });
    await engine.remember({
      ...base,
      subject: 'Travel',
      content: 'Walk to the station',
    });
    expect(
      (await engine.recall({ ...preview, query: 'the to' })).items,
    ).toEqual([]);
    const result = await engine.recall({ ...preview, query: 'the' });
    expect(result.items[0].breakdown.lexical).toBe(0.3);
  });
});
