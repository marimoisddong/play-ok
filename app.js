import { CATS, TARGETS, AGES, ruleOf, judge, encodeCut, decodeCut, readAnswer, exampleText } from './core.js';
import { bannerView, emptyView, loadData, checkData } from './status.js';
import { SOUNDS, ROUNDS, firstSound, faceOf, nextStage } from './escape.js';
import { escapeView, coverView, factView, rankList, firstView, nextView, inviteLine, quizView, boxView, resultView, rulesView, ticketSvg, shareLine, simView, sofaSvg } from './view.js';

const $ = (s) => document.querySelector(s);
const ROOT = document.documentElement.dataset.root || './';
const st = { root: ROOT, with: document.documentElement.dataset.with || 'parents', age: 'little', cat: document.documentElement.dataset.cat || 'korean', cut: null, more: false, found: null, shared: false, sim: null, phase: 2, sound: null, cover: 'picks', src: null, pick: null };
let data = null, timer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2600); }
function query() {
  const p = [`with=${st.with}`]; if (st.with === 'kid' && st.age !== 'little') p.push(`age=${st.age}`); if (st.cat !== 'korean') p.push(`cat=${st.cat}`); if (st.cut) p.push(`cut=${encodeCut(st.cut)}`);
  if (st.found?.length) p.push(`w=${st.found.filter((f) => f.slug).map((f) => encodeURIComponent(f.slug)).join(',')}`);
  return `?${p.join('&')}`;
}
// 한 구역의 자료가 비거나 어긋나도 그 자리에만 안내를 남기고 나머지 화면은 살린다
function paint(at, what, draw) { try { $(at).innerHTML = draw(); } catch (e) { console.error(what, e); $(at).innerHTML = emptyView(what); } }
const banner = (kind, detail) => { $('#banner').innerHTML = kind ? bannerView(kind, detail) : ''; };
function render() {
  if (!data) return;
  $('#scene').textContent = TARGETS[st.with].scene; $('#sofa').innerHTML = sofaSvg(st.with); $('#go').textContent = $('#text').value.trim() ? '판정하기' : '바로 판정하기';
  paint('#first', '이번 주 순위', () => firstView(st, data)); drawEscape(); drawBox(); drawQuiz();
  $('#ages').hidden = st.with !== 'kid'; document.querySelectorAll('[name=age]').forEach((r) => { r.checked = r.value === st.age; });
  paint('#fact', '분야별 순위', () => factView(st, data)); paint('#ranks', '분야별 순위', () => rankList(st, data)); $('#cuts').innerHTML = rulesView(st);
  $('#result').hidden = !st.found; paint('#result', '판정', () => (st.found ? resultView(st, data) : ''));
  document.querySelectorAll('[name=with]').forEach((r) => { r.checked = r.value === st.with; });
  try { history.replaceState(null, '', query() + location.hash); } catch { /* 파일로 연 미리보기 */ }
}
// 보관함: 이 기기의 localStorage에만 둔다. 막혀 있으면 화면을 닫을 때까지만 기억한다
const KEY = 'play-ok:box', SEEN = 'play-ok:week'; let mem = [];
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return null; } };
const getBox = () => { const b = store(KEY) || mem; return Array.isArray(b) ? b.filter((x) => x && typeof x.s === 'string' && Object.hasOwn(TARGETS, x.w || '')) : []; };
const setBox = (b) => { mem = b.slice(0, 60); store(KEY, mem); drawBox(); };
function drawBox() { const b = getBox(); $('#boxn').textContent = b.length; $('#boxlink').hidden = !b.length; $('#boxlink').classList.toggle('has', b.length > 0); if (data) $('#box').innerHTML = boxView(st, data, b, new Date()); }
const QUIZ = 'play-ok:quiz'; let memQuiz = {};
const getQuiz = () => { const q = store(QUIZ) || memQuiz; return q && typeof q === 'object' && !Array.isArray(q) ? q : {}; };
function drawEscape() { const open = $('#escape details')?.open; $('#escape').innerHTML = escapeView(st, data, +store(ESC) || 0); if (open) $('#escape details').open = true; }
function drawQuiz() { paint('#quiz', '이번 주 퀴즈', () => quizView(st, data, getQuiz(), new Date())); }
// 같은 뼈대의 두 그림을 겹쳐 속성만 바꾼다. 그래야 소파 사람들이 순간 이동하지 않고 움직인다
function morph(a, b) {
  if (a.nodeType === 3 && b.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeName !== b.nodeName || a.childNodes.length !== b.childNodes.length) { a.replaceWith(b.cloneNode(true)); return; }
  for (const { name, value } of [...(b.attributes || [])]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...(a.attributes || [])]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  const kids = [...b.childNodes]; [...a.childNodes].forEach((c, i) => morph(c, kids[i]));
}
// ---- 폰 뒤집기 탈출
const ESC = 'play-ok:escape'; let audio = null, live = null;
const soundKey = () => st.sound || firstSound(st.with);
function wakeAudio() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } }
function ring(rounds = 1) { // 음표를 미리 예약해 두면 화면이 느려져도 박자가 흔들리지 않는다
  if (!audio) return () => {}; const s = SOUNDS[soundKey()], out = audio.createGain(), t0 = audio.currentTime + 0.03; out.gain.value = 0.9; out.connect(audio.destination);
  const all = []; for (let k = 0; k < rounds; k++) for (const n of s.notes) { const o = audio.createOscillator(), g = audio.createGain(), at = t0 + k * s.every + n.at; o.type = n.wave; o.frequency.setValueAtTime(n.f, at); if (n.to) o.frequency.exponentialRampToValueAtTime(n.to, at + n.len); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(n.gain, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + n.len); o.connect(g).connect(out); o.start(at); o.stop(at + n.len + 0.02); all.push(o); }
  return () => { out.gain.value = 0; for (const o of all) { try { o.stop(); } catch { /* 이미 끝난 음 */ } } out.disconnect(); };
}
const lockScreen = async () => { try { if (live && document.visibilityState === 'visible') live.lock = await navigator.wakeLock.request('screen'); } catch { /* 지원하지 않으면 기기 설정을 따른다 */ } };
function paintEscape() {
  const d = $('#guard'), s = SOUNDS[soundKey()]; d.dataset.stage = live.stage; d.classList.toggle('tilt', live.sensor === true); $('#guard-text').innerHTML = { wait: '<b>화면이 위로 오게 두세요</b>폰이 위를 보면 준비가 끝나요', ready: `<b>탈출 대기 중</b>${live.sensor === false ? '이 기기는 뒤집기를 읽지 못해요. 아래 단추로 울리세요' : '민망한 장면이 오면 폰을 뒤집으세요'}`, ring: `<b>${s.word}</b>${s.excuse}`, cover: '' }[live.stage];
  $('#guard-cover').innerHTML = live.stage === 'cover' ? coverView(st, data) : '';
}
function toStage(stage) {
  if (!live || stage === live.stage) return; live.stage = stage;
  if (stage === 'ready') navigator.vibrate?.(60);
  if (stage === 'ring') { live.hush = ring(ROUNDS); store(ESC, (+store(ESC) || 0) + 1); }
  if (stage === 'cover') live.hush?.();
  paintEscape(); if (stage === 'cover') $('#guard-cover button, #guard [data-act=rearm]')?.focus();
}
function onTilt(e) { if (!live) return; const f = faceOf(e.beta, e.gamma); if (!f) return; if (!live.sensor) { if (live.stage === 'ready') live.stage = 'wait'; live.sensor = true; paintEscape(); } if (f !== live.face) { live.face = f; live.since = e.timeStamp; clearTimeout(live.hold); live.hold = setTimeout(() => toStage(nextStage(live.stage, f)), 220); } }
function disarm() { if (!live) return; live.hush?.(); clearTimeout(live.hold); clearTimeout(live.probe); live.lock?.release?.().catch(() => {}); live = null; window.removeEventListener('deviceorientation', onTilt); drawEscape(); }
document.addEventListener('visibilitychange', lockScreen); $('#guard').addEventListener('close', disarm);
let reel = [];
function toPhase(el, phase, slug = el.dataset.slug) {
  const films = [...el.querySelectorAll('[data-film] option')].map((o) => o.value), t = document.createElement('template'); t.innerHTML = simView(st, data, { slug, phase, films });
  if (st.found) { st.phase = phase; st.sim = slug; } const next = t.content.firstElementChild; if (slug !== el.dataset.slug) { el.replaceWith(next); return next; } morph(el, next); return el;
}
function roll(el, wait = 0) { reel.forEach(clearTimeout); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { toPhase(el, 2); return; } toPhase(el, 0); reel = [1, 2].map((p) => setTimeout(() => { if (el.isConnected) toPhase(el, p); }, wait + p * 1500)); }
// 서비스 워커가 저장해 둔 지난 자료. 새 자료를 못 받았을 때만 꺼낸다
const savedData = async () => { if (!('caches' in window)) return null; const r = await caches.match(new URL(`${ROOT}data/app.json`, location.href).href); return r ? r.json() : null; };
let failed = false, stale = false; // stale: 저장본으로 보여 주는 중
async function start() {
  $('#go').setAttribute('aria-busy', 'true'); $('#load').textContent = '작품 자료를 불러오는 중이에요.'; failed = false; stale = false;
  try {
    const got = window.__DATA__ ? checkData(window.__DATA__) : await loadData(`${ROOT}data/app.json`, { saved: savedData, online: () => navigator.onLine, onSlow: () => banner('slow') });
    data = got.data; if (navigator.onLine || window.__DATA__) banner(got.notice, got.detail); else { stale = true; banner('saved', `인터넷이 끊겨 있어요. 측정 주: ${data.week} 주차.`); }
    if (got.notice === 'saved') stale = true;
  } catch (e) { failed = true; banner(e.kind || 'broken', e.detail); $('#banner button')?.focus({ preventScroll: true }); return; } finally { $('#go').removeAttribute('aria-busy'); $('#load').textContent = ''; }
  const p = new URLSearchParams(location.search);
  if (Object.hasOwn(TARGETS, p.get('with') || '')) st.with = p.get('with');
  if (CATS.some((c) => c.id === p.get('cat'))) st.cat = p.get('cat');
  if (Object.hasOwn(AGES, p.get('age') || '')) st.age = p.get('age');
  st.cut = decodeCut(p.get('cut'));
  if (p.get('w')) { const l = p.get('w').split(',').filter((s) => Object.hasOwn(data.works, s)).slice(0, 40); if (l.length) { st.found = l.map((slug) => ({ slug })); st.shared = true; } else toast('링크에 든 작품을 지금 자료에서 찾지 못했어요.'); }
  render(); const seen = store(SEEN); store(SEEN, data.week); if (seen && seen < data.week) toast(`${data.week} 주차 새 순위가 반영됐어요.${getBox().length ? ' 보관함도 다시 판정했어요.' : ''}`);
  if (pending) { pending = false; run(); }
}
window.addEventListener('online', () => { if (failed || stale) start(); }); window.addEventListener('offline', () => { if (!data) { failed = true; banner('offline'); } });
let pending = false;
function run() {
  const t = $('#text').value.trim(); if (!data) { pending = true; if (failed) start(); return toast('작품 자료를 불러온 뒤 바로 판정할게요.'); }
  if (!t) return actions.real(); // 빈칸이면 GenRank가 AI에게 실제로 받은 답을 판정한다
  st.found = readAnswer(t, data); st.shared = false; st.src = null; st.pick = null; st.sim = null; st.phase = 2; st.play = true; render(); st.play = false; $('#text').blur(); $('#result').scrollIntoView();
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const d = document.execCommand('copy'); t.remove(); toast(d ? ok : '복사하지 못했어요. 주소창의 링크를 복사해 주세요.'); }
}
const shareUrl = () => { const base = document.querySelector('link[rel=canonical]')?.href; const here = /^https?:/.test(location.href) ? location.origin + location.pathname : base; return `${here}${query()}`; };
const actions = {
  async arm() {
    if (!data) return toast('작품 자료를 불러온 뒤에 쓸 수 있어요.'); wakeAudio(); reel.forEach(clearTimeout); let allowed = true; const D = window.DeviceOrientationEvent;
    if (D?.requestPermission) { try { allowed = (await D.requestPermission()) === 'granted'; } catch { allowed = false; } }
    live = { stage: 'wait', sensor: null, face: null }; $('#guard').showModal(); paintEscape(); lockScreen();
    window.addEventListener('deviceorientation', onTilt); // 거절했으면 값이 오지 않고, 아래에서 단추로 바꾼다
    live.probe = setTimeout(() => { if (live && !live.sensor) { live.sensor = false; live.stage = 'ready'; paintEscape(); } }, D && allowed ? 1200 : 0);
  },
  ringnow() { if (!live) return; toStage('ring'); live.hold = setTimeout(() => toStage('cover'), 2400); },
  rearm() { if (!live) return; clearTimeout(live.hold); live.stage = live.sensor ? 'wait' : 'ready'; live.face = null; paintEscape(); },
  leave() { $('#guard').close(); },
  poweroff() { $('#guard-cover').innerHTML = coverView(st, data, true); $('#guard [data-act=rearm]').focus(); },
  listen() { wakeAudio(); ring(1); toast(`${SOUNDS[soundKey()].word}. ${audio ? '안 들리면 무음을 풀어 주세요.' : '이 기기는 소리를 내지 못해요.'}`); },
  phase(el) { reel.forEach(clearTimeout); toPhase(el.closest('.sim'), +el.dataset.to); },
  replay(el) { const s = el.closest('.sim'); s.scrollIntoView(); roll(s); },
  guess(el) { const q = getQuiz(), i = [...document.querySelectorAll('#quiz li')].indexOf(el.closest('li')); q[data.week] = { ...q[data.week], [el.dataset.slug]: el.dataset.say }; memQuiz = q; store(QUIZ, q); drawQuiz(); $(`#quiz li:nth-child(${i + 1}) a`)?.focus({ preventScroll: true }); },
  more() { st.more = true; render(); $('#ranks li:nth-child(11) a')?.focus(); },
  uncut() { st.cut = null; render(); $('#cuts select').focus(); },
  retry() { $('#banner').innerHTML = '<p class="hint" role="status">다시 불러오는 중이에요.</p>'; start(); },
  real() { if (!data) return toast('작품 자료를 불러온 뒤에 쓸 수 있어요.'); const rule = ruleOf(st.with, st.cut, st.age), bad = (x) => x.works.filter((slug) => judge(data.works[slug], rule).code === 'no').length, q = data.questions.filter((x) => x.with.includes(st.with)).sort((a, b) => bad(b) - bad(a))[0] || data.questions[0]; if (!q) return banner('partial', 'AI 질문.'); $('#text').value = ''; st.found = q.works.map((slug) => ({ slug })); st.src = q; st.shared = true; st.sim = null; st.pick = null; st.phase = 2; st.play = true; render(); st.play = false; $('#result').scrollIntoView(); },
  async invite() { const text = inviteLine(st, data); if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(text, '보낼 말을 복사했어요. 단톡방에 붙여 넣으세요.'); },
  sample() { if (!data) return toast('작품 자료를 불러온 뒤에 쓸 수 있어요.'); $('#text').value = exampleText(data); run(); },
  reask() { copy($('#asktext').textContent, '문장을 복사했어요. 쓰는 AI에 붙여 넣어 보세요.'); },
  async share() { const text = shareLine(st, data), url = shareUrl(); if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(`${text}\n${url}`, '판정 문구와 링크를 복사했어요. 단톡방에 붙여 넣으세요.'); },
  post() { window.open(`https://x.com/intent/post?text=${encodeURIComponent(shareLine(st, data))}&url=${encodeURIComponent(shareUrl())}`, '_blank', 'noopener'); },
  keep() { const rule = ruleOf(st.with, st.cut, st.age), b = getBox(); let n = 0; for (const f of st.found) if (f.slug && judge(data.works[f.slug], rule).code === 'ok' && !b.some((x) => x.s === f.slug && x.w === st.with)) { b.unshift({ s: f.slug, w: st.with, ...(st.with === 'kid' ? { a: st.age } : {}) }); n += 1; } setBox(b); toast(n ? `${n}편을 보관함에 담았어요.` : '이미 보관함에 있어요.'); },
  drop(el) { setBox(getBox().filter((x) => !(x.s === el.dataset.slug && x.w === el.dataset.who))); toast('보관함에서 뺐어요.'); $('#box').querySelector('button,a')?.focus(); },
  async ticket() {
    try {
      const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ticketSvg(st, data))}`; await img.decode();
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; c.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise((r) => c.toBlob(r, 'image/png')); const file = new File([blob], 'play-ok-ticket.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: shareLine(st, data) }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('티켓을 저장했어요.');
    } catch { toast('이미지를 만들지 못했어요. 결과 링크를 써 주세요.'); }
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act]?.(b); });
document.addEventListener('change', (e) => {
  if (e.target.name === 'with') { st.with = e.target.value; st.cut = null; reel.forEach(clearTimeout); render(); }
  if (e.target.name === 'sound') { st.sound = e.target.value; wakeAudio(); ring(1); }
  if (e.target.name === 'pick') { st.pick = e.target.value; $('#next').outerHTML = nextView(st, data); $('#next [name=pick]:checked').focus(); }
  if (e.target.name === 'cover') st.cover = e.target.value;
  if (e.target.name === 'age') { st.age = e.target.value; st.cut = null; render(); }
  if (e.target.id === 'cat') { st.cat = e.target.value; st.more = false; render(); $('#cat').focus(); }
  if (e.target.matches('[data-film]')) { const s = toPhase(e.target.closest('.sim'), 2, e.target.value); s.querySelector('[data-film]').focus(); }
  if (e.target.dataset.cut) { const r = ruleOf(st.with, st.cut, st.age); const c = [r.top, ...r.cut]; c[+e.target.dataset.cut] = +e.target.value; st.cut = c; render(); $(`[data-cut="${e.target.dataset.cut}"]`).focus(); }
});
$('#text').addEventListener('input', () => { $('#go').textContent = $('#text').value.trim() ? '판정하기' : '바로 판정하기'; });
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); run(); });
drawBox(); start();
if ('serviceWorker' in navigator && !window.__DATA__ && window.isSecureContext) navigator.serviceWorker.register(`${ROOT}sw.js`).catch(() => {});
