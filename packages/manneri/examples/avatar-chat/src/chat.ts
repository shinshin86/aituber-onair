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
    en: ['Thick or thin noodles?', 'Thin noodles for my ramen, I guess.'],
    ja: ['麺の太さは？', '細麺のラーメンかな……。'],
    match: /\bnoodles?\b|麺/i,
  },
  {
    en: ['How spicy?', 'Spicy ramen is fine, too.'],
    ja: ['辛いのは平気？', '辛いラーメンでもいいよ。'],
    match: /\bspicy\b|辛い/i,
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
export const demo: Group[] = [
  'same',
  'same',
  'same',
  'same',
  'same',
  'fresh',
  'fresh',
  'fresh',
];

export function conversation(lang: Language) {
  const detector = new ManneriDetector({ minMessageLength: 0, language: lang });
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
    const turns = [...fresh, ...same, repeat];
    const used = new Set(answers.values());
    const exact = turns.find((t) => t[lang][0] === text);
    const matched = exact ?? turns.find((t) => t.match.test(text));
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
  function send(input: string) {
    const content = input.trim();
    if (content)
      messages.push(
        { role: 'user', content },
        { role: 'assistant', content: answer(content) }
      );
    const state = detector.getStaleness(messages);
    return {
      state,
      instruction: state.primarySignal?.triggered
        ? detector.generateDiversificationPrompt(messages).content
        : '',
    };
  }
  return { messages, chip, send };
}
