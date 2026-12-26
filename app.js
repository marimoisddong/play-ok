import { CATS, TARGETS, AGES, ruleOf, encodeCut, decodeCut, readAnswer } from './core.js';
import { factView, leadView, screenView, moversView, rankList, gradeGap, questionView, resultView, rulesView, errorView, ticketSvg } from './view.js';

const $ = (s) => document.querySelector(s);
const ROOT = document.documentElement.dataset.root || './';
const st = { root: ROOT, with: document.documentElement.dataset.with || 'parents', age: 'little', cat: document.documentElement.dataset.cat || 'korean', cut: null, more: false, found: null, shared: false };
let data = null, timer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2600); }
function query() {
  const p = [`with=${st.with}`]; if (st.with === 'kid' && st.age !== 'little') p.push(`age=${st.age}`); if (st.cat !== 'korean') p.push(`cat=${st.cat}`); if (st.cut) p.push(`cut=${encodeCut(st.cut)}`);
  if (st.found?.length) p.push(`w=${st.found.filter((f) => f.slug).map((f) => encodeURIComponent(f.slug)).join(',')}`);
  return `?${p.join('&')}`;
}
function render() {
  if (!data) return;
  $('#screen').innerHTML = screenView(st, data); $('#move').innerHTML = moversView(st, data);
  $('#lead').innerHTML = leadView(st, data); $('#ages').hidden = st.with !== 'kid'; document.querySelectorAll('[name=age]').forEach((r) => { r.checked = r.value === st.age; });
  $('#fact').innerHTML = factView(st, data); $('#ranks').innerHTML = rankList(st, data); $('#gap').innerHTML = gradeGap(st, data); $('#gapfold').hidden = !$('#gap').innerHTML; $('#qs').innerHTML = questionView(st, data); $('#cuts').innerHTML = rulesView(st);
  $('#result').hidden = !st.found; $('#result').innerHTML = st.found ? resultView(st, data) : '';
  document.querySelectorAll('[name=with]').forEach((r) => { r.checked = r.value === st.with; });
  try { history.replaceState(null, '', query() + location.hash); } catch { /* 파일로 연 미리보기 */ }
}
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
  render(); if (pending) { pending = false; run(); }
}
let pending = false;
function run() {
  const t = $('#text').value.trim(); if (!t) { $('#text').focus(); return toast('AI가 추천한 글을 먼저 붙여 넣어 주세요.'); }
  if (!data) { pending = true; return toast('작품 자료를 불러온 뒤 바로 판정할게요.'); }
  st.found = readAnswer(t, data); st.shared = false; st.play = true; render(); st.play = false; $('#text').blur(); $('#result').scrollIntoView();
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const d = document.execCommand('copy'); t.remove(); toast(d ? ok : '복사하지 못했어요. 주소창의 링크를 복사해 주세요.'); }
}
const shareUrl = () => { const base = document.querySelector('link[rel=canonical]')?.href; const here = /^https?:/.test(location.href) ? location.origin + location.pathname : base; return `${here}${query()}`; };
const EXAMPLE = (d) => `부모님이랑 주말에 보기 좋은 영화 추천이에요.\n${['기생충', '국제시장', '올드보이', '인투치블', '헤어질-결심'].filter((s) => d.works[s]).map((s, i) => `${i + 1}. ${d.works[s].n}: 작품성과 재미를 모두 갖춘 영화`).join('\n')}`;
const actions = {
  more() { st.more = true; render(); $('#ranks li:nth-child(11) a')?.focus(); },
  uncut() { st.cut = null; render(); $('#cuts select').focus(); },
  retry() { $('#result').innerHTML = '<p class="hint" role="status">다시 불러오는 중이에요.</p>'; start(); },
  sample() { if (!data) return toast('작품 자료를 불러온 뒤에 쓸 수 있어요.'); $('#text').value = EXAMPLE(data); run(); },
  reask() { copy($('#asktext').textContent, '문장을 복사했어요. 쓰는 AI에 붙여 넣어 보세요.'); },
  share() { copy(shareUrl(), '결과 링크를 복사했어요.'); },
  async ticket() {
    try {
      const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ticketSvg(st, data))}`; await img.decode();
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; c.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise((r) => c.toBlob(r, 'image/png')); const file = new File([blob], 'play-ok-ticket.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: '틀어도 돼요?' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('경보 티켓을 저장했어요.');
    } catch { toast('이미지를 만들지 못했어요. 결과 링크를 써 주세요.'); }
  },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act]?.(); });
document.addEventListener('change', (e) => {
  if (e.target.name === 'with') { st.with = e.target.value; st.cut = null; render(); }
  if (e.target.name === 'age') { st.age = e.target.value; st.cut = null; render(); }
  if (e.target.id === 'cat') { st.cat = e.target.value; st.more = false; render(); $('#cat').focus(); }
  if (e.target.dataset.cut) { const r = ruleOf(st.with, st.cut, st.age); const c = [r.top, ...r.cut]; c[+e.target.dataset.cut] = +e.target.value; st.cut = c; render(); $(`[data-cut="${e.target.dataset.cut}"]`).focus(); }
});
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); run(); });
start();
if ('serviceWorker' in navigator && !window.__DATA__ && window.isSecureContext) navigator.serviceWorker.register(`${ROOT}sw.js`).catch(() => {});
