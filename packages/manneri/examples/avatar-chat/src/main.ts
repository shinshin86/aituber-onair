import { portrait } from './avatar';
import { conversation, demoQuestions, type Group, type Language } from './chat';
import type { StalenessSignal } from '../../../src/index';
import './styles.css';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const child = (id: string, tag: string) =>
  $(id).querySelector(tag) as HTMLElement;
const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const sparkle = svg(
  'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6'
);
const groups: Group[] = ['fresh', 'same', 'repeat'];
const icons = [
  sparkle,
  svg('M4 10a8 8 0 1 1 1 7M4 4v6h6'),
  svg('M4 9V6h16l-3-3m3 3-3 3M20 15v3H4l3 3m-3-3 3-3'),
];
$('app').innerHTML = `
<header><div class="title"><span class="logo">${sparkle}</span><h1>Manneri Chat</h1></div>
<select aria-label="Language" id="language"><option value="en">English</option><option value="ja">日本語</option></select>
<p id="intro"></p></header>
<section>
<div class="stage">
<div id="scene"><canvas id="miko" role="img" aria-label="Miko"></canvas>
<div id="loading"></div>
<div class="effects" aria-hidden="true"><span class="stars">✦</span><span class="stars">✦</span><span class="stars">✦</span><span class="stars">✦</span><span class="dots">···</span>
<svg class="drop" viewBox="0 0 24 32"><path d="M12 2 C10 8 2 15 2 21 A10 10 0 0 0 22 21 C22 15 14 8 12 2Z"/></svg></div>
<strong id="bubble"></strong></div>
<div class="side">
<div class="line mode"><div id="switch" role="group" aria-label="Manneri"><b>Manneri</b><button id="off">OFF</button><button id="on">ON</button></div><small id="scripted"></small></div>
<div id="meter">
<div class="line"><h2 id="title"></h2><strong id="badge" aria-live="polite"></strong></div>
<div class="line"><div class="track"><div id="fill"></div></div><strong id="score"></strong><span>/100</span></div>
<p id="why"></p></div>
<div id="chat" role="log"></div>
<aside id="result" role="status" hidden></aside>
</div></div>
<div class="line actions"><h2 id="try"></h2><button id="demo"></button><button id="reset">${svg('M4 10a8 8 0 1 1 1 7M4 4v6h6')}<span></span></button></div>
<div id="chips">${groups.map((group, i) => `<button id="${group}">${icons[i]}<strong></strong><span></span></button>`).join('')}</div>
<form><input id="message" maxlength="500" required autocomplete="off"><button id="send">${svg('M22 2 2 10l8 4 4 8 8-20ZM10 14 22 2')}<span></span></button></form>
</section>`;
let lang: Language = 'en';
const t = (en: string, ja: string) => (lang === 'ja' ? ja : en);
const input = $('message') as HTMLInputElement;
const form = document.querySelector('form') as HTMLFormElement;
let chat = conversation(lang);

let timer: number | undefined;
let failed = false;
let enabled = true;
function mode(on: boolean) {
  enabled = on;
  $('on').setAttribute('aria-pressed', String(on));
  $('off').setAttribute('aria-pressed', String(!on));
}
$('on').onclick = () => mode(true);
$('off').onclick = () => mode(false);
const avatar = portrait($('miko') as HTMLCanvasElement, (error) => {
  failed = error;
  $('loading').hidden = !error;
  loading();
});
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) avatar.destroy();
});
function loading() {
  $('loading').textContent = failed
    ? t(
        'Avatar unavailable. Chat still works.',
        'アバターを表示できません。チャットは使えます。'
      )
    : t('Loading Miko…', 'ミコを読み込み中…');
}
function reason(signal: StalenessSignal | null) {
  if (!signal)
    return t(
      'Try the ramen questions or play the demo.',
      'ラーメンの質問かデモ再生で試せます。'
    );
  const word = signal.evidence;
  switch (signal.type) {
    case 'topic_bias':
      return t(
        `Miko mentioned “${word}” in ${signal.count} replies.`,
        `ミコが「${word}」に${signal.count}回触れました。`
      );
    case 'repeated_opening':
      return t(
        `Miko keeps starting with “${word}”.`,
        `「${word}」で始まる返事が続いています。`
      );
    case 'repeated_ending':
      return t(
        `Miko keeps ending with “${word}”.`,
        `「${word}」で終わる返事が続いています。`
      );
    case 'repeated_user_message':
      return t(
        'Miko has answered this before.',
        'ミコが前にも答えた質問です。'
      );
    case 'repeated_reply':
      return t(
        `Miko gave ${signal.count} similar replies.`,
        `似た返事が${signal.count}回ありました。`
      );
  }
}
function line(text: string, you = false) {
  const row = document.createElement('div');
  row.className = you ? 'you' : 'miko';
  const label = document.createElement('strong');
  label.textContent = you ? t('You', 'あなた') : t('Miko', 'ミコ');
  const p = document.createElement('p');
  p.textContent = text;
  row.append(label, p);
  $('chat').append(row);
}
$('chat').onscroll = () =>
  $('chat').classList.toggle('scrolled', $('chat').scrollTop > 0);
function note(text: string, muted = false) {
  const row = document.createElement('div');
  row.className = muted ? 'note muted' : 'note';
  row.textContent = text;
  $('chat').append(row);
}
function render(text = '') {
  $('result').hidden = true;
  $('chat').hidden = false;
  const { state, instruction, recovering } = chat.send(text, enabled);
  const level = state.level;
  const labels = {
    fresh: t('Fresh', '新鮮'),
    warming: t('Warming', 'やや単調'),
    stale: t('Stale', 'マンネリ'),
    critical: t('Critical', '限界'),
  };
  const pose = instruction || recovering ? 'fresh' : level;
  $('app').dataset.level = level;
  $('scene').dataset.face = pose;
  $('app').classList.toggle('recovered', !!instruction);
  $('badge').textContent = recovering
    ? t('Recovering', '改善中')
    : labels[level];
  $('score').textContent = String(state.score);
  $('fill').style.width = `${state.score}%`;
  $('why').textContent =
    instruction && !recovering
      ? t(
          'Recovered · Miko tried a new angle.',
          '改善しました。ミコが答え方を変えました。'
        )
      : recovering
        ? t(
            'Miko changed the subject. The score drops over the next replies.',
            '話題を変えました。次の返事から少しずつ下がります。'
          )
        : !text
          ? reason(null)
          : state.primarySignal
            ? reason(state.primarySignal)
            : t(
                'Miko is varying her replies.',
                'ミコは毎回違う返事をしています。'
              );
  $('bubble').textContent = instruction
    ? t('I’ve got a new angle!', '別の話もしてみよう！')
    : {
        fresh: text
          ? t('That reminds me!', 'そういえばね！')
          : t('Hi there!', 'やっほー！'),
        warming: t('Wait…', 'あれ？'),
        stale: enabled
          ? t('Did I say that already?', 'この話、さっきもしたかも…')
          : t('Umm…', 'えーっと…'),
        critical: enabled
          ? t('I’m stuck on repeat…', 'また同じ話しちゃってる…')
          : t('I can’t think of anything else…', 'ほかの話が出てこない…'),
      }[pose];
  for (const group of groups)
    child(group, 'span').textContent = chat.chip(group);
  if (text) {
    line(text, true);
    if (instruction) note(`Manneri → AI: ${instruction}`);
    if (!enabled && state.score >= 70)
      note(
        t('OFF: no instruction is sent', 'OFF：AIへの指示はありません'),
        true
      );
    line(chat.messages[chat.messages.length - 1].content);
  } else {
    $('chat').replaceChildren();
    line(
      t('Hi, I’m Miko! What should we talk about?', 'ミコだよ！何の話をする？')
    );
  }
  $('chat').scrollTop = $('chat').scrollHeight;
  avatar.pose(pose, !!text);
  return state.score;
}
function controls(playing: boolean) {
  $('demo').innerHTML =
    (playing ? svg('M6 6h12v12H6z') : svg('M6 4v16l13-8z')) +
    (playing ? t('Stop demo', '停止') : t('Play demo', 'デモ再生'));
  for (const el of document.querySelectorAll<
    HTMLButtonElement | HTMLInputElement
  >('#chips button,form button,input,#switch button'))
    el.disabled = playing;
}
function stop() {
  window.clearTimeout(timer);
  timer = undefined;
  controls(false);
}
function reset() {
  stop();
  mode(true);
  chat = conversation(lang);
  input.value = '';
  render();
}
function card(title: string, ...details: (string | Node)[]) {
  $('chat').hidden = true;
  $('result').hidden = false;
  const heading = document.createElement('strong');
  heading.textContent = title;
  $('result').replaceChildren(heading, ...details);
}
interface Run {
  on: boolean;
  peak: number;
  final: number;
}
function comparison({ on, peak, final }: Run) {
  const row = document.createElement('div');
  row.className = on ? 'run good' : 'run';
  const name = document.createElement('b');
  name.textContent = on ? 'ON' : 'OFF';
  const story = document.createElement('span');
  story.textContent = on
    ? t('Changed the subject herself', '自分で話題を変えた')
    : t('Ramen until the end', '最後までラーメンの話');
  const score = document.createElement('em');
  score.textContent = t(
    `Peak ${peak} → Final ${final}`,
    `最高 ${peak} → 最後 ${final}`
  );
  const track = document.createElement('div');
  track.className = 'track';
  const bar = document.createElement('div');
  bar.style.width = `${final}%`;
  track.append(bar);
  row.append(name, story, score, track);
  return row;
}
$('demo').onclick = () => {
  if (timer !== undefined) {
    stop();
    $('result').hidden = true;
    $('chat').hidden = false;
    $('chat').scrollTop = $('chat').scrollHeight;
    return;
  }
  reset();
  controls(true);
  const questions = demoQuestions(lang);
  const results: Run[] = [];
  function run(on: boolean) {
    mode(on);
    chat = conversation(lang);
    render();
    let step = 0;
    let peak = 0;
    function play() {
      const score = render(questions[step++]);
      peak = Math.max(peak, score);
      if (step < questions.length) {
        timer = window.setTimeout(play, 2600);
        return;
      }
      results.push({ on, peak, final: score });
      timer = window.setTimeout(() => {
        if (on) {
          stop();
          card(
            t(
              'Same questions, different ending',
              '同じ質問でも、結果はこんなに違う'
            ),
            ...results.map(comparison)
          );
        } else {
          card(
            t('Next up · Manneri ON', '次は Manneri ON'),
            t(
              'Same questions. Will Miko change the subject?',
              '同じ質問で、ミコは自分から話題を変えるかな？'
            )
          );
          timer = window.setTimeout(() => run(true), 3500);
        }
      }, 2600);
    }
    play();
  }
  run(false);
};
$('reset').onclick = reset;
for (const group of groups) $(group).onclick = () => render(chat.chip(group));
let composing = false;
input.addEventListener('compositionstart', () => {
  composing = true;
});
input.addEventListener('compositionend', () => {
  composing = false;
});
input.onkeydown = (e) => {
  if (e.key === 'Enter' && (composing || e.isComposing || e.keyCode === 229))
    e.preventDefault();
};
form.onsubmit = (e) => {
  e.preventDefault();
  if (composing || timer !== undefined || !input.value.trim()) return;
  render(input.value.trim());
  input.value = '';
  input.focus();
};
function translate() {
  document.documentElement.lang = lang;
  $('intro').textContent = t(
    'OFF keeps Miko talking about ramen. With Manneri ON, she changes the subject herself.',
    'OFFだとラーメンの話ばかり。ONならミコが自分で気づいて話題を変えます。'
  );
  $('title').textContent = t(
    'How repetitive Miko’s replies are',
    'ミコの返事のマンネリ度'
  );
  $('try').textContent = t('Try a question', '質問を選ぶ');
  $('scripted').textContent = t(
    'Scripted replies simulate an LLM following instructions.',
    'AIが指示に従う様子を台本で再現します。'
  );
  input.placeholder = t('Write a message…', 'メッセージを入力…');
  input.setAttribute('aria-label', input.placeholder);
  child('send', 'span').textContent = t('Send', '送信');
  child('reset', 'span').textContent = t('Reset', 'リセット');
  const labels = [
    t('Ask about a new topic', '新しい話題を聞く'),
    t('Questions that lead to ramen', 'ラーメンの話になりがちな質問'),
    t('Repeat the question', '同じ質問を繰り返す'),
  ];
  groups.forEach((g, i) => {
    child(g, 'strong').textContent = labels[i];
  });
  loading();
  reset();
}
$('language').onchange = () => {
  lang = ($('language') as HTMLSelectElement).value === 'ja' ? 'ja' : 'en';
  translate();
};
translate();
