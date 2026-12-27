import { CATS, TARGETS, AGES, ruleOf, judge, encodeCut, decodeCut, readAnswer, exampleText } from './core.js';
import { factView, leadView, statView, twistView, boxView, shareLine, simView, demoView, exitView, quizView, sofaSvg, moversView, rankList, gradeGap, questionView, resultView, rulesView, errorView, ticketSvg } from './view.js';

const $ = (s) => document.querySelector(s);
const ROOT = document.documentElement.dataset.root || './';
const st = { root: ROOT, with: document.documentElement.dataset.with || 'parents', age: 'little', cat: document.documentElement.dataset.cat || 'korean', cut: null, more: false, found: null, shared: false, sim: null, phase: 2 };
let data = null, timer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2600); }
function query() {
  const p = [`with=${st.with}`]; if (st.with === 'kid' && st.age !== 'little') p.push(`age=${st.age}`); if (st.cat !== 'korean') p.push(`cat=${st.cat}`); if (st.cut) p.push(`cut=${encodeCut(st.cut)}`);
  if (st.found?.length) p.push(`w=${st.found.filter((f) => f.slug).map((f) => encodeURIComponent(f.slug)).join(',')}`);
  return `?${p.join('&')}`;
}
function render() {
  if (!data) return;
  $('#scene').textContent = TARGETS[st.with].scene; $('#sofa').innerHTML = sofaSvg(st.with); $('#stat').innerHTML = statView(st, data); $('#exit').innerHTML = exitView(st, data); drawQuiz(); $('#sim').hidden = Boolean(st.found); $('#sim').innerHTML = st.found ? '' : demoView(st, data, null, 2); $('#twist').innerHTML = twistView(st, data); drawBox(); $('#move').innerHTML = moversView(st, data);
  $('#lead').innerHTML = leadView(st, data); $('#ages').hidden = st.with !== 'kid'; document.querySelectorAll('[name=age]').forEach((r) => { r.checked = r.value === st.age; });
  $('#fact').innerHTML = factView(st, data); $('#ranks').innerHTML = rankList(st, data); $('#gap').innerHTML = gradeGap(st, data); $('#gapfold').hidden = !$('#gap').innerHTML; $('#qs').innerHTML = questionView(st, data); $('#cuts').innerHTML = rulesView(st);
  $('#result').hidden = !st.found; $('#result').innerHTML = st.found ? resultView(st, data) : '';
  document.querySelectorAll('[name=with]').forEach((r) => { r.checked = r.value === st.with; });
  try { history.replaceState(null, '', query() + location.hash); } catch { /* 파일로 연 미리보기 */ }
}
// 보관함: 이 기기의 localStorage에만 둔다. 막혀 있으면 화면을 닫을 때까지만 기억한다
const KEY = 'play-ok:box', SEEN = 'play-ok:week'; let mem = [];
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return null; } };
const getBox = () => { const b = store(KEY) || mem; return Array.isArray(b) ? b.filter((x) => x && typeof x.s === 'string' && Object.hasOwn(TARGETS, x.w || '')) : []; };
const setBox = (b) => { mem = b.slice(0, 60); store(KEY, mem); drawBox(); };
function drawBox() { const b = getBox(); $('#boxn').textContent = b.length; $('#boxlink').classList.toggle('has', b.length > 0); if (data) $('#box').innerHTML = boxView(st, data, b, new Date()); }
const QUIZ = 'play-ok:quiz'; let memQuiz = {};
const getQuiz = () => { const q = store(QUIZ) || memQuiz; return q && typeof q === 'object' && !Array.isArray(q) ? q : {}; };
function drawQuiz() { $('#quiz').innerHTML = quizView(st, data, getQuiz(), new Date()); }
// 같은 뼈대의 두 그림을 겹쳐 속성만 바꾼다. 그래야 소파 사람들이 순간 이동하지 않고 움직인다
function morph(a, b) {
  if (a.nodeType === 3 && b.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeName !== b.nodeName || a.childNodes.length !== b.childNodes.length) { a.replaceWith(b.cloneNode(true)); return; }
  for (const { name, value } of [...(b.attributes || [])]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...(a.attributes || [])]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  const kids = [...b.childNodes]; [...a.childNodes].forEach((c, i) => morph(c, kids[i]));
}
let reel = [];
function toPhase(el, phase, slug = el.dataset.slug) {
  const films = [...el.querySelectorAll('[data-film] option')].map((o) => o.value), t = document.createElement('template'); t.innerHTML = simView(st, data, { slug, phase, films });
  if (st.found) { st.phase = phase; st.sim = slug; } const next = t.content.firstElementChild; if (slug !== el.dataset.slug) { el.replaceWith(next); return next; } morph(el, next); return el;
}
function roll(el, wait = 0) { reel.forEach(clearTimeout); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { toPhase(el, 2); return; } toPhase(el, 0); reel = [1, 2].map((p) => setTimeout(() => { if (el.isConnected) toPhase(el, p); }, wait + p * 1500)); }
async function load() {
  if (window.__DATA__) return window.__DATA__;
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(`${ROOT}data/app.json`, { signal: ac.signal }); if (!r.ok) throw new Error(`서버가 ${r.status} 오류를 보냈어요.`);
    const d = await r.json(); if (!d?.cats?.length || !d.works) throw new Error('받은 자료가 비어 있어요.'); return d;
  } catch (e) { throw new Error(e.name === 'AbortError' ? '8초 안에 응답이 오지 않았어요.' : e.name === 'TypeError' ? '인터넷 연결을 확인해 주세요.' : e.name === 'SyntaxError' ? '받은 자료를 읽을 수 없어요.' : e.message); } finally { clearTimeout(t); }
}
async function start() {
  $('#go').setAttribute('aria-busy', 'true'); $('#load').textContent = '작품 자료를 불러오는 중이에요.';
  try { data = await load(); } catch (e) { $('#result').hidden = false; $('#result').innerHTML = errorView(e.message); return; } finally { $('#go').removeAttribute('aria-busy'); $('#load').textContent = ''; }
  const p = new URLSearchParams(location.search);
  if (Object.hasOwn(TARGETS, p.get('with') || '')) st.with = p.get('with');
  if (CATS.some((c) => c.id === p.get('cat'))) st.cat = p.get('cat');
  if (Object.hasOwn(AGES, p.get('age') || '')) st.age = p.get('age');
  st.cut = decodeCut(p.get('cut'));
  if (p.get('w')) { const l = p.get('w').split(',').filter((s) => Object.hasOwn(data.works, s)).slice(0, 40); if (l.length) { st.found = l.map((slug) => ({ slug })); st.shared = true; } else toast('링크에 든 작품을 지금 자료에서 찾지 못했어요.'); }
  render(); const seen = store(SEEN); store(SEEN, data.week); if (seen && seen < data.week) toast(`${data.week} 주차 새 순위가 반영됐어요.${getBox().length ? ' 보관함도 다시 판정했어요.' : ''}`);
  if (pending) { pending = false; run(); }
}
let pending = false;
function run() {
  const t = $('#text').value.trim(); if (!t) { $('#text').focus(); return toast('AI가 추천한 글을 먼저 붙여 넣어 주세요.'); }
  if (!data) { pending = true; return toast('작품 자료를 불러온 뒤 바로 판정할게요.'); }
  st.found = readAnswer(t, data); st.shared = false; st.sim = null; st.phase = 2; st.play = true; render(); st.play = false; $('#text').blur(); $('#result').scrollIntoView(); const s = $('#result .sim'); if (s) roll(s, 1500);
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const d = document.execCommand('copy'); t.remove(); toast(d ? ok : '복사하지 못했어요. 주소창의 링크를 복사해 주세요.'); }
}
const shareUrl = () => { const base = document.querySelector('link[rel=canonical]')?.href; const here = /^https?:/.test(location.href) ? location.origin + location.pathname : base; return `${here}${query()}`; };
const actions = {
  phase(el) { reel.forEach(clearTimeout); toPhase(el.closest('.sim'), +el.dataset.to); },
  replay(el) { const s = el.closest('.sim'); s.scrollIntoView(); roll(s); },
  guess(el) { const q = getQuiz(), i = [...document.querySelectorAll('#quiz li')].indexOf(el.closest('li')); q[data.week] = { ...q[data.week], [el.dataset.slug]: el.dataset.say }; memQuiz = q; store(QUIZ, q); drawQuiz(); $(`#quiz li:nth-child(${i + 1}) a`).focus(); },
  more() { st.more = true; render(); $('#ranks li:nth-child(11) a')?.focus(); },
  uncut() { st.cut = null; render(); $('#cuts select').focus(); },
  retry() { $('#result').innerHTML = '<p class="hint" role="status">다시 불러오는 중이에요.</p>'; start(); },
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
  if (e.target.name === 'age') { st.age = e.target.value; st.cut = null; render(); }
  if (e.target.id === 'cat') { st.cat = e.target.value; st.more = false; render(); $('#cat').focus(); }
  if (e.target.matches('[data-film]')) { const s = toPhase(e.target.closest('.sim'), 2, e.target.value); s.querySelector('[data-film]').focus(); }
  if (e.target.dataset.cut) { const r = ruleOf(st.with, st.cut, st.age); const c = [r.top, ...r.cut]; c[+e.target.dataset.cut] = +e.target.value; st.cut = c; render(); $(`[data-cut="${e.target.dataset.cut}"]`).focus(); }
});
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); run(); });
drawBox(); start();
if ('serviceWorker' in navigator && !window.__DATA__ && window.isSecureContext) navigator.serviceWorker.register(`${ROOT}sw.js`).catch(() => {});
