import {
  ManneriDetector,
  type Message,
  type Staleness,
} from '../../../src/index';

export type Level = Staleness['level'];
export type Language = 'en' | 'ja';
type Line = [string, string];
interface Turn {
  en: Line;
  ja: Line;
  match: RegExp;
}
const fresh: Turn[] = [
  {
    en: ['Any music picks?', 'A little jazz makes me want to dance!'],
    ja: ['好きな音楽は？', 'ジャズを聴くと踊りたくなるよ！'],
    match: /\b(music|jazz)\b|音楽|ジャズ/i,
  },
  {
    en: ['Where should we go?', 'Let’s camp by the lake and count stars.'],
    ja: ['旅行するなら？', '湖でキャンプして、星を数えようよ！'],
    match: /\b(travel|camp(ing)?)\b|旅行|キャンプ/i,
  },
  {
    en: ['Cats or dogs?', 'Cats! Mine sleeps on my keyboard.'],
    ja: ['猫派？ 犬派？', '猫派！うちの子はキーボードの上で寝るんだ。'],
    match: /\b(cats?|dogs?)\b|猫|犬/i,
  },
  {
    en: ['What are you reading?', 'A mystery set on a night train!'],
    ja: ['今読んでる本は？', '夜行列車が舞台のミステリーだよ！'],
    match: /\b(books?|read(ing)?)\b|読書|小説/i,
  },
  {
    en: ['Do you play games?', 'I just built a castle in a farming game.'],
    ja: ['ゲームしてる？', '牧場ゲームでお城を建てたところ！'],
    match: /\bgames?\b|ゲーム/i,
  },
  {
    en: ['Favorite sport?', 'Swimming feels like flying underwater.'],
    ja: ['好きなスポーツは？', '水泳かな。水の中を飛んでるみたい。'],
    match: /\b(sports?|swim(ming)?)\b|スポーツ|水泳/i,
  },
];
const same: Turn[] = [
  {
    en: ['What’s for lunch?', 'I’m craving a bowl of ramen!'],
    ja: ['お昼は何にする？', '今日はラーメンを食べたいな！'],
    match: /\b(lunch|ramen)\b|昼ご|ラーメン/i,
  },
  {
    en: ['Which broth?', 'Miso ramen warms me right up.'],
    ja: ['スープは何味？', '味噌ラーメンは体が温まるよ。'],
    match: /\b(broth|miso)\b|スープ|味噌/i,
  },
  {
    en: ['Any toppings?', 'A soft egg goes perfectly with ramen.'],
    ja: ['トッピングは？', 'ラーメンには半熟卵が合うんだ。'],
    match: /\b(toppings?|eggs?)\b|トッピング|卵/i,
  },
  {
    en: ['Where do you eat?', 'There’s a ramen shop by the station.'],
    ja: ['どこで食べる？', '駅前にラーメン屋があるよ。'],
    match: /ramen shop|ラーメン屋/i,
  },
  {
    en: ['Anything else?', 'Thin noodles for my ramen, I guess.'],
    ja: ['ほかには？', '細麺のラーメンかな……。'],
    match: /\bnoodles?\b|麺/i,
  },
  {
    en: ['Where to next?', 'The new spicy ramen place downtown.'],
    ja: ['次はどこに行く？', '街で話題の激辛ラーメンのお店！'],
    match: /\bspicy\b|辛い/i,
  },
  {
    en: ['Any weekend plans?', 'A ramen tour with friends!'],
    ja: ['週末の予定は？', '友達とラーメン屋巡り！'],
    match: /weekend|週末/i,
  },
];
const repeat: Turn = {
  en: ['Favorite color?', 'My favorite color is lavender.'],
  ja: ['好きな色は？', '好きな色はラベンダーだよ。'],
  match: /\bcolou?rs?\b|色(?!々|んな)/i,
};
const fillers: Line[] = [
  ['Tell me a bit more!', 'もう少し詳しく聞かせて！'],
  ['That reminds me of a funny story.', '面白い話を思い出したよ。'],
  ['Oh, I hadn’t thought of that.', 'その発想はなかったなあ。'],
  ['What would you do next?', '次はどうしてみたい？'],
  ['I’ll give it a try tomorrow.', '明日試してみようかな。'],
  ['Sounds like an adventure!', '冒険みたいで楽しそう！'],
];
export type Group = 'fresh' | 'same' | 'repeat';
export const demoQuestions = (lang: Language) => same.map((t) => t[lang][0]);

const pivots: Line[] = [
  [
    'I keep saying the same thing! By the way, I joined a jazz band.',
    '同じ話ばっかりだね。そういえば、ジャズバンドを組んだよ！',
  ],
  [
    'We covered that one. Have you seen the meteor shower?',
    'それ、さっき話したね。流星群はもう見た？',
  ],
  [
    'Let me switch gears. My kitten learned a trick!',
    '話を変えるね。子猫が芸を覚えたんだ！',
  ],
  [
    'Time for something new. I tried pottery today.',
    '別の話もいい？ 今日、陶芸に挑戦したよ。',
  ],
];
const angles: Line[] = [
  [
    'I answered that one! For shoes, I’d pick red!',
    '前にも答えたね。靴なら赤かな！',
  ],
  ['Midnight blue looks great on stage.', 'ステージ衣装は紺色が映えるよ。'],
  ['For my room? Mint green.', '部屋の壁はミントグリーンにしたいな。'],
  [
    'Sunset orange reminds me of home.',
    '夕焼けのオレンジを見ると故郷を思い出すよ。',
  ],
  ['Silver makes a guitar stand out!', 'ギターは銀色だとかっこいいね！'],
  ['A yellow umbrella cheers me up.', '黄色い傘だと雨の日も楽しいよ。'],
];

const followUps: Line[] = [
  ['We’re playing at a café by the river.', '川沿いのカフェで演奏するよ。'],
  ['I’m going camping by the lake!', '湖でキャンプする予定だよ！'],
  ['How about a picnic in the park?', '公園でピクニックはどう？'],
  [
    'My brother makes a great pumpkin soup.',
    '弟の作るかぼちゃのスープが絶品なんだ。',
  ],
  ['Fresh basil from my balcony!', 'ベランダで育てたバジルをのせるよ！'],
  [
    'There’s a little bakery near the library.',
    '図書館の近くに小さなパン屋さんがあるよ。',
  ],
  ['I’ve started taking photos of birds.', '最近は野鳥の写真も撮ってるよ。'],
];

export function conversation(lang: Language) {
  const detector = new ManneriDetector({
    minMessageLength: 0,
    language: lang,
    repetitionRoles: ['assistant'],
    interventionCooldown: 0,
  });
  const local = (line: Line) => line[lang === 'ja' ? 1 : 0];
  let pivot = 0;
  let angle = 0;
  let followUp = 0;
  let continuing = false;
  let recovering = false;
  const redirected = new Set<string>();
  const turns = [...fresh, ...same, repeat];
  function topic(text: string) {
    return (
      turns.find((t) => t[lang][0] === text) ??
      turns.find((t) => t.match.test(text))
    );
  }
  const messages: Message[] = [];
  const answers = new Map<string, string>();
  let next = 0;
  function chip(group: Group) {
    const options =
      group === 'fresh' ? fresh : group === 'same' ? same : [repeat];
    const index = messages.filter(
      (m) => m.role === 'user' && options.some((t) => t[lang][0] === m.content)
    ).length;
    return options[index % options.length][lang][0];
  }
  function answer(text: string) {
    const key = text.toLowerCase();
    const saved = answers.get(key);
    if (saved) return saved;
    const used = new Set(answers.values());
    const exact = turns.find((t) => t[lang][0] === text);
    const matched = topic(text);
    // A new question on a known topic gets another line, not the same one.
    const turn =
      matched && !exact && used.has(matched[lang][1])
        ? same.includes(matched)
          ? same.find((t) => !used.has(t[lang][1]))
          : undefined
        : matched;
    const reply =
      turn?.[lang][1] ??
      fillers[next++ % fillers.length][lang === 'ja' ? 1 : 0];
    answers.set(key, reply);
    return reply;
  }
  function respond(content: string, enabled: boolean, instruction: string) {
    const key = content.toLowerCase();
    if (!enabled) {
      recovering = false;
      redirected.clear();
      return answer(content);
    }
    const match = topic(content);
    const ramen = match && same.includes(match);
    const subject = ramen ? 'ramen' : key;
    if (instruction) {
      redirected.add(subject);
      recovering = true;
    }
    if (!redirected.has(subject)) return answer(content);
    if (match === repeat) return local(angles[angle++ % angles.length]);
    if (instruction && !continuing)
      return local(pivots[pivot++ % pivots.length]);
    if (ramen) return local(followUps[followUp++ % followUps.length]);
    return local(fillers[next++ % fillers.length]);
  }

  function send(input: string, enabled = true) {
    const content = input.trim();
    let instruction = '';
    if (content) {
      messages.push({ role: 'user', content });
      if (enabled && detector.shouldIntervene(messages))
        instruction = detector.generateDiversificationPrompt(messages).content;
      messages.push({
        role: 'assistant',
        content: respond(content, enabled, instruction),
      });
      continuing = !!instruction;
    }
    const state = detector.getStaleness(messages);
    if (state.level === 'fresh') recovering = false;
    return { state, instruction, recovering };
  }
  return { messages, chip, send };
}
