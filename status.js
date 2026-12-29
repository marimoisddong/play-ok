// 자료를 불러오다 생기는 일을 모두 화면에 알린다: 느린 응답, 시간 초과, 오프라인, 서버 오류, 깨진 응답, 빈 자료, 일부만 빈 자료, 오래된 자료.
// 조용히 실패하지 않는다. 저장해 둔 지난 자료가 있으면 그걸로 보여 주면서 언제 자료인지 밝힌다.
import { CATS } from './core.js';
export const SLOW_MS = 2500, TIMEOUT_MS = 8000, OLD_DAYS = 16;
export const NOTICE = {
  slow: { tone: 'wait', title: '응답이 느려요', help: '작품 자료를 계속 기다리고 있어요. 글은 먼저 붙여 넣어도 돼요.' },
  timeout: { tone: 'fail', title: '8초 안에 응답이 오지 않았어요', help: '잠시 뒤 다시 불러와 주세요.', retry: true },
  offline: { tone: 'fail', title: '인터넷이 끊겼어요', help: '연결되면 저절로 다시 불러와요.', retry: true },
  server: { tone: 'fail', title: '서버가 오류를 보냈어요', help: '잠시 뒤 다시 불러와 주세요.', retry: true },
  broken: { tone: 'fail', title: '받은 자료를 읽을 수 없어요', help: '다시 불러오면 대부분 풀려요.', retry: true },
  empty: { tone: 'fail', title: '받은 자료가 비어 있어요', help: '이번 주 순위가 아직 올라오지 않았을 수 있어요.', retry: true },
  saved: { tone: 'wait', title: '저장해 둔 자료로 보여 드려요', help: '새 자료를 받지 못했어요.', retry: true },
  partial: { tone: 'wait', title: '일부 분야의 순위가 비어 있어요', help: '나머지 분야는 그대로 판정할 수 있어요.' },
  old: { tone: 'wait', title: '새 순위가 아직 반영되지 않았어요', help: '지난 측정 주 자료로 판정해요.' },
};
export const bannerView = (kind, detail = '') => { const n = NOTICE[kind]; return `<div class="banner ${n.tone}" role="${n.tone === 'fail' ? 'alert' : 'status'}"><p><b>${n.title}</b> ${detail ? `${detail} ` : ''}${n.help}</p>${n.retry ? '<button type="button" class="btn" data-act="retry">다시 불러오기</button>' : ''}</div>`; };
// 한 구역만 비었을 때 그 자리에 남기는 말
export const emptyView = (what) => `<div class="banner wait" role="status"><p><b>${what} 자료가 비어 있어요.</b> 다음 측정 주에 다시 채워져요.</p></div>`;
export class LoadError extends Error { constructor(kind, detail = '') { super(NOTICE[kind].title); this.kind = kind; this.detail = detail; } }
// 받은 자료가 쓸 만한지: 아예 비었으면 empty, 일부 분야만 비었으면 이름을 돌려준다
export function checkData(d, now = new Date()) {
  const works = d && typeof d.works === 'object' && d.works ? Object.keys(d.works).length : 0; if (!works || !Array.isArray(d.cats) || !d.cats.some((c) => c.items?.length)) throw new LoadError('empty');
  d.cats = CATS.map((c) => d.cats.find((x) => x.id === c.id) || { id: c.id, items: [] }).map((c) => ({ ...c, items: Array.isArray(c.items) ? c.items : [] })); d.questions = Array.isArray(d.questions) ? d.questions : [];
  const blank = CATS.filter((c, i) => !d.cats[i].items.length).map((c) => c.label), age = (now - new Date(`${d.week}T00:00:00+09:00`)) / 864e5; return { data: d, notice: blank.length ? 'partial' : age > OLD_DAYS ? 'old' : null, detail: blank.length ? `${blank.join(', ')}.` : age > OLD_DAYS ? `측정 주: ${d.week} 주차.` : '' };
}
export async function loadData(url, { fetcher = fetch, saved = async () => null, online = () => true, onSlow = () => {}, slowMs = SLOW_MS, timeoutMs = TIMEOUT_MS, now } = {}) {
  const ac = new AbortController(), slow = setTimeout(onSlow, slowMs); let late; const timeout = new Promise((_, no) => { late = setTimeout(() => { ac.abort(); no(new LoadError('timeout')); }, timeoutMs); });
  const read = async () => {
    let r; try { r = await fetcher(url, { signal: ac.signal }); } catch { throw new LoadError(online() ? 'server' : 'offline', online() ? '연결이 끊겼어요.' : ''); }
    if (!r.ok) throw new LoadError('server', `오류 번호 ${r.status}.`);
    let d; try { d = await r.json(); } catch { throw new LoadError('broken'); } return checkData(d, now);
  };
  try { return await Promise.race([read(), timeout]); } catch (e) {
    const err = e instanceof LoadError ? e : new LoadError('broken'); let old = null; try { const d = await saved(); if (d) old = checkData(d, now); } catch { /* 저장본도 못 쓰면 오류를 알린다 */ }
    if (old) return { data: old.data, notice: 'saved', detail: `${err.message}. 측정 주: ${old.data.week} 주차.` }; throw err;
  } finally { clearTimeout(slow); clearTimeout(late); }
}
