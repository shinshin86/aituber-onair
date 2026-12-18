import { portrait } from './avatar';
import {
  conversation,
  demo,
  type Group,
  type Language,
  type Level,
} from './chat';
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
<svg class="puff" viewBox="0 0 86 60"><path d="M3 8 Q20 13 36 11 C54 -8 82 9 74 26 C94 45 64 65 52 49 C31 63 19 42 26 31 Z"/></svg></div>
<strong id="bubble"></strong></div>
<div class="side">
<div id="meter">
<div class="line"><h2 id="title"></h2><strong id="badge" aria-live="polite"></strong></div>
<div class="line"><div class="track"><div id="fill"></div></div><strong id="score"></strong><span>/100</span></div>
<p id="why"></p></div>
<div id="chat" role="log"></div>
<aside id="hint" hidden><strong id="instruction"></strong><p id="prompt"></p></aside>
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
let level: Level = 'fresh';
let timer: number | undefined;
let failed = false;
let wasBored = false;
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
      'Try five questions on the same topic.',
      '同じ話題で5回質問してみよう。'
    );
  const word = signal.evidence;
  switch (signal.type) {
    case 'topic_bias':
      return t(
        `Miko mentioned “${word}” in ${signal.count} replies.`,
        `「${word}」の話が${signal.count}回出ています。`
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
      return t('You’ve asked this before.', '同じ質問が続いています。');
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
function render(text = '') {
  const { state, instruction } = chat.send(text);
  const recovered = !!text && wasBored && state.level === 'fresh';
  if (state.primarySignal?.triggered) wasBored = true;
  if (!text || recovered) wasBored = false;
  level = state.level;
  const labels = {
    fresh: t('Fresh', '新鮮'),
    warming: t('Warming', 'やや単調'),
    stale: t('Stale', 'マンネリ'),
    critical: t('Critical', '限界'),
  };
  $('app').dataset.level = level;
  $('app').classList.toggle('recovered', recovered);
  $('badge').textContent = labels[level];
  $('score').textContent = String(state.score);
  $('fill').style.width = `${state.score}%`;
  $('why').textContent = !text
    ? reason(null)
    : state.primarySignal
      ? reason(state.primarySignal)
      : t('Miko is enjoying the variety.', 'いろんな話題にミコも楽しそう。');
  $('hint').hidden = !instruction;
  $('prompt').textContent = instruction;
  $('bubble').textContent = recovered
    ? t('Now we’re talking!', 'やった、新しい話題だ！')
    : {
        fresh: t('Tell me more!', 'もっと聞かせて！'),
        warming: t('Hmm…', 'うーん…'),
        stale: t('This sounds familiar…', 'さっきも話したような…'),
        critical: t('Let’s change the topic!', '話題を変えよう！'),
      }[level];
  for (const group of groups)
    child(group, 'span').textContent = chat.chip(group);
  if (text) {
    line(text, true);
    line(chat.messages[chat.messages.length - 1].content);
  } else {
    $('chat').replaceChildren();
    line(
      t('Hi, I’m Miko! What should we talk about?', 'ミコだよ！何の話をする？')
    );
  }
  $('chat').scrollTop = $('chat').scrollHeight;
  avatar.pose(level, !!text);
}
function controls(playing: boolean) {
  $('demo').innerHTML =
    (playing ? svg('M6 6h12v12H6z') : svg('M6 4v16l13-8z')) +
    (playing ? t('Stop demo', '停止') : t('Play demo', 'デモ再生'));
  for (const el of document.querySelectorAll<
    HTMLButtonElement | HTMLInputElement
  >('#chips button,form button,input'))
    el.disabled = playing;
}
function stop() {
  window.clearTimeout(timer);
  timer = undefined;
  controls(false);
}
function reset() {
  stop();
  chat = conversation(lang);
  input.value = '';
  render();
}
$('demo').onclick = () => {
  if (timer !== undefined) {
    stop();
    return;
  }
  reset();
  controls(true);
  let step = 0;
  function play() {
    render(chat.chip(demo[step++]));
    if (step === demo.length) {
      stop();
      return;
    }
    timer = window.setTimeout(play, 4000);
  }
  play();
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
    'Repeat a topic to bore Miko. Switch it up to win her back!',
    '同じ話でミコが退屈に。話題を変えて元気にしよう！'
  );
  $('title').textContent = t('Manneri meter', 'マンネリメーター');
  $('try').textContent = t('Try a question', '質問を選ぶ');
  $('instruction').textContent = t('Instruction for the AI', 'AIへの指示');
  input.placeholder = t('Write a message…', 'メッセージを入力…');
  input.setAttribute('aria-label', input.placeholder);
  child('send', 'span').textContent = t('Send', '送信');
  child('reset', 'span').textContent = t('Reset', 'リセット');
  const labels = [
    t('New topic', '新しい話題'),
    t('Same topic', '同じ話題'),
    t('Same question again', '同じ質問を繰り返す'),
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
