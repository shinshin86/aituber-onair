import type { SignalType } from '../src/index.js';

interface Fixture {
  name: string;
  expected: SignalType | null;
  turns: string[];
}
export const fixtures: Fixture[] = [
  {
    name: 'ja topic',
    expected: 'topic_bias',
    turns: [
      '駅前でラーメンの行列を見かけたよ。',
      '熱々のラーメンには海苔を乗せたい。',
      '北海道なら味噌ラーメンが有名だね。',
      'ラーメンを食べ歩く旅を計画中です。',
      '昨夜は屋台でラーメンを注文しました。',
    ],
  },
  {
    name: 'en topic',
    expected: 'topic_bias',
    turns: [
      'Try ramen, especially with garlic.',
      'How about ramen!',
      'A rainy day calls for ramen.',
      'We found a tiny ramen shop nearby.',
      'Lunch was a bowl of ramen?',
    ],
  },
  {
    name: 'ja four of five',
    expected: 'topic_bias',
    turns: [
      '水族館は朝から混んでいたよ。',
      '旅行先で水族館を探しているんだ。',
      '植物園のバラが見頃らしい。',
      '新しくできた水族館にはイルカもいる。',
      'その水族館の入場料を教えて。',
    ],
  },
  {
    name: 'en four of five',
    expected: 'topic_bias',
    turns: [
      'Build a greenhouse in spring.',
      'The greenhouse roof needs repairs.',
      'Pass me a shovel please.',
      'Buy seeds for our greenhouse.',
      'Humidity matters inside a greenhouse.',
    ],
  },
  {
    name: 'ja opening',
    expected: 'repeated_opening',
    turns: [
      '[happy] そうですね、桜が満開ですよ。',
      '[sad] そうですね、電車は遅れました。',
      'そうですね、夕飯を作りましょう。',
    ],
  },
  {
    name: 'en ending',
    expected: 'repeated_ending',
    turns: [
      'I bought a guitar. What do you all think?',
      'The lake looks calm. What do you all think?',
      'Dogs love these treats. What do you all think?',
    ],
  },
  {
    name: 'en opening',
    expected: 'repeated_opening',
    turns: [
      'On another note, birds are nesting.',
      'On another note, coffee tastes bitter.',
      'On another note, the server crashed.',
    ],
  },
  {
    name: 'ja ending',
    expected: 'repeated_ending',
    turns: [
      '週末は散歩しよう。みんなはどう思う？',
      '図書館で勉強したい。みんなはどう思う？',
      '次は夏祭りだね。みんなはどう思う？',
    ],
  },
  {
    name: 'ja sustained',
    expected: 'repeated_reply',
    turns: [
      'まずは、少し休憩を取ったら窓を開けて新鮮な空気を吸いながらゆっくり体を伸ばそう。朝日がとてもきれいだ。',
      'そうだな、少し休憩を取ったら窓を開けて新鮮な空気を吸いながらゆっくり体を伸ばそう。気分も変わるでしょう。',
      'それなら、少し休憩を取ったら窓を開けて新鮮な空気を吸いながらゆっくり体を伸ばそう。無理せずに休もうね。',
    ],
  },
  {
    name: 'en exact',
    expected: 'repeated_reply',
    turns: Array(4).fill('Welcome back to the show!'),
  },
  {
    name: 'ja exact',
    expected: 'repeated_reply',
    turns: Array(4).fill('今日はみんなで遊ぼうよ！'),
  },
  {
    name: 'en alternating',
    expected: 'repeated_reply',
    turns: [
      'Come on inside!',
      'Grab a chair.',
      'Come on inside!',
      'Grab a chair.',
    ],
  },
  {
    name: 'ja similar grammar',
    expected: null,
    turns: [
      '雨ですね。',
      '晴れですね。',
      '曇りですね。',
      '雪ですね。',
      '風ですね。',
    ],
  },
  {
    name: 'ja similar endings',
    expected: null,
    turns: [
      '明日は海へ行きたいですね。',
      '夕食は野菜を食べたいですね。',
      '春には京都を訪れたいですね。',
    ],
  },
  {
    name: 'project progress',
    expected: null,
    turns: [
      'The project starts with a prototype.',
      'We drafted a database schema.',
      'Migration tests failed on Windows.',
      'A patch fixed the deployment.',
      'The project shipped this morning.',
    ],
  },
  {
    name: 'ja progress',
    expected: null,
    turns: [
      '企画書に予算を書き込んだ。',
      '次に撮影場所を予約しました。',
      '台本を出演者に配ります。',
      '本番では照明に気をつけよう。',
      '編集が終わって動画を公開したよ。',
    ],
  },
  {
    name: 'ja recovery',
    expected: null,
    turns: [
      ...Array(4).fill('新しい映画を見に行こうよ。'),
      '夕方から雨が降る予報だね。',
      '庭のヒマワリが咲いていたよ。',
      '列車の発車時刻を調べました。',
    ],
  },
  {
    name: 'en recovery',
    expected: null,
    turns: [
      ...Array(5).fill('Pass the popcorn please.'),
      'A cat stole my pen.',
      'Python supports generators.',
      'Clouds gather over Paris.',
    ],
  },
  {
    name: 'en one turn burst',
    expected: null,
    turns: [
      'Stars stars stars stars stars!',
      'Paint the wall green.',
      'Sugar goes into tea.',
      'Cameras need batteries.',
      'Turn off the radio.',
    ],
  },
  {
    name: 'ja common tags',
    expected: null,
    turns: [
      '[happy] 夜景の写真を見せてくれる？',
      '[happy] 読書会で感想を共有したよ。',
      '[happy] 明日の朝食はパンにしよう。',
    ],
  },
  {
    name: 'en two openings',
    expected: null,
    turns: ['By the way, lemons are sour.', 'By the way, tomorrow is Friday.'],
  },
  {
    name: 'en distinct',
    expected: null,
    turns: [
      'Where did the lights go?',
      'I ran a marathon yesterday.',
      'Bananas contain potassium.',
      'Never feed wild animals.',
    ],
  },
  {
    name: 'ja two mentions',
    expected: null,
    turns: [
      '新幹線から富士山が見えます。',
      '温泉に入ると疲れが取れるね。',
      '富士山の標高を知っている？',
    ],
  },
  {
    name: 'en common words',
    expected: null,
    turns: [
      'I think you should leave.',
      'Do you think cats dream?',
      'What do they think of the design?',
      'Let me think about lunch.',
      'We think that sounds great.',
    ],
  },
  {
    name: 'ja changing subject',
    expected: null,
    turns: ['猫が好きです', '犬が好きです', '鳥が好きです'],
  },
  {
    name: 'ja shared grammar on both ends',
    expected: null,
    turns: ['今日は晴れですね', '今日は雨ですね', '今日は曇りですね'],
  },
];
