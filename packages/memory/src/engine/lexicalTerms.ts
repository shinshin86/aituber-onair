// Common function words and fragments left by splitting contractions.
const english = new Set(
  `a an the and or but if so of in on at to for from with by as
  is am are was were be been being do does did has have had
  i me my mine we us our you your he him his she her it its they them their
  this that these those there here what which who when where why how
  can could will would shall should may might must not no yes
  just very really some any all about up out go went get got
  ll re ve don didn doesn isn`.split(/\s+/),
);

// Frequent inflections, particles and fillers can match unrelated topics.
const japanese = new Set(
  `です ます まし した して しい ない なく なか かっ った って
  てい いる いた いて てる てた でる でた では には とは
  から まで より けど れど だけ だっ だよ よね だね
  たい たら れば なら なっ なる なん んだ んで ので のに のは のが のを のも
  こと もの する され れる られ せる ある あっ あり りま ませ せん でし
  しょ ょう よう とう そう この その あの どの これ それ あれ どれ そこ どこ
  いっ いう ても でも とか など ては ちゃ ゃっ えて けて べて くて きて みて
  ねえ かな かも しま いま いい よく もう また まだ とて とも
  にな にし によ をし がい がし さん たち でい きな んな めた えた べた いと いで`.split(
    /\s+/,
  ),
);

const relativeDays = new Set([
  '今日',
  '昨日',
  '明日',
  'today',
  'yesterday',
  'tomorrow',
]);
const hiragana = /\p{Script=Hiragana}/u;

export function termWeight(term: string): number {
  // Script boundaries can isolate a particle or a single letter.
  if (/^[a-zA-Z\p{Script=Hiragana}]$/u.test(term)) return 0;
  // Small numbers can refer to unrelated counts, dates or times.
  if (/^\d{1,2}$/.test(term)) return 0.5;
  if (english.has(term) || japanese.has(term) || relativeDays.has(term))
    return 0;
  const chars = Array.from(term);
  if (chars.length !== 2 || hiragana.test(chars[0]) === hiragana.test(chars[1]))
    return 1;
  // Mixed pairs often cross a word boundary or include an inflection.
  return /[はがをにへとでものか]/u.test(chars[0]) ? 0 : 0.5;
}
