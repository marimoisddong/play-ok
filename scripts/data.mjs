// data/*.json 원본을 화면용 한 덩어리로 바꾼다. 빌드와 수집 스크립트가 함께 쓴다.
import { readFile } from 'node:fs/promises';
import { CATS } from '../src/core.js';
const read = async (f) => JSON.parse(await readFile(f, 'utf8'));
export const NOT_WORK = new Set(['넷플릭스', '라프텔', '디즈니+', '디즈니플러스', '티빙', 'TVING', '웨이브', '왓챠', '쿠팡플레이', '유튜브', 'YouTube', 'Netflix']);
export function shape(rankings, ratings, questions, answers = null) {
  const works = {};
  const put = (slug, name) => { if (works[slug]) return works[slug]; const r = ratings.works[slug] || {}; const latin = !/[가-힣]/.test(name); const n = r.title && latin ? `${r.title} (${name})` : name; const al = [...new Set([...(r.alias || []), r.title, name.replace(/\s*[(（].*?[)）]\s*/g, ' ').replace(/[〈〉]/g, '').trim(), latin ? name : null].filter((x) => x && x !== n))]; works[slug] = { n: n.replace(/[〈〉]/g, ''), ...(al.length ? { al } : {}), g: r.grade ?? null, a: r.axes || null, ...(r.src ? { s: r.src, u: r.url, d: r.date || null } : {}), ...(r.note ? { nt: r.note } : {}), c: [] }; return works[slug]; };
  const cats = CATS.map((c) => { const src = rankings.categories.find((x) => x.id === c.id); return { id: c.id, items: src.items.map((x) => { if (!NOT_WORK.has(x.name)) put(x.slug, x.name).c.push([c.id, x.rank]); return { rank: x.rank, slug: x.slug, ...(x.prev ? { prev: x.prev } : {}) }; }) }; });
  for (const [slug, r] of Object.entries(ratings.works)) if (!works[slug] && (r.name || r.title)) put(slug, r.name || r.title); // 순위에서 빠진 작품도 붙여 넣은 글에서는 계속 알아본다
  return { week: rankings.week, checkedAt: ratings.checkedAt, cats, works, questions: questions.items.map(({ missing, ...q }) => ({ ...q, works: q.works.filter((s) => works[s]) })), answers: answers?.rule >= 2 ? answers : null }; // 예전 규칙으로 센 값은 쓰지 않는다
}
export async function loadAll() {
  const [a, b, c] = await Promise.all([read('data/rankings.json'), read('data/ratings.json'), read('data/questions.json')]); let d = null; try { d = await read('data/answers.json'); } catch { /* 첫 수집 전 */ }
  return shape(a, b, c, d);
}
