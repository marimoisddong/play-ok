// 순위에 새로 올라온 작품의 등급과 항목별 수위를 영등위 공식 API로 채운다 (공공데이터포털 15127668).
// 키(KMRB_API_KEY)가 없으면 조용히 끝나고, 화면에는 "확인 필요"로 나온다. 제목이 정확히 하나만 맞을 때만 저장한다.
// 이미 찾아봤지만 없던 작품(note)과 TV 애니는 건너뛴다. 제목만 같은 실사판이 붙는 일을 막기 위해서다.
import { readFile, writeFile } from 'node:fs/promises';
import { squash, gradeOf } from '../src/core.js';
import { NOT_WORK } from './data.mjs';
const KEY = process.env.KMRB_API_KEY; if (!KEY) { console.log('KMRB_API_KEY가 없어 새 작품 등급은 건너뛰어요.'); process.exit(0); }
const BASE = process.env.KMRB_BASE_URL || 'https://apis.data.go.kr/B551008/movie_v3'; const read = async (f) => JSON.parse(await readFile(f, 'utf8'));
const rankings = await read('data/rankings.json'), ratings = await read('data/ratings.json'); const today = new Date().toISOString().slice(0, 10);
const tag = (x, t) => (x.match(new RegExp(`<${t}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${t}>`)) || [])[1]?.trim() || '';
export const parse = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => ({ title: tag(x, 'useTitle'), grade: gradeOf(tag(x, 'gradeName')), axes: [1, 2, 3, 4, 5, 6, 7].map((n) => gradeOf(tag(x, `rtStdName${n}`))), no: tag(x, 'rtNo'), date: tag(x, 'rtDate') }));
const todo = new Map(); for (const c of rankings.categories.filter((x) => x.id !== 'anime')) for (const i of c.items) if (!ratings.works[i.slug] && !NOT_WORK.has(i.name)) todo.set(i.slug, i.name);
let n = 0;
for (const [slug, name] of [...todo].slice(0, 60)) {
  const title = name.replace(/\s*[(（].*?[)）]/g, '').trim();
  try {
    const r = await fetch(`${BASE}/movie_search_v3?${new URLSearchParams({ serviceKey: KEY, pageNo: '1', numOfRows: '20', title })}`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const hit = parse(await r.text()).filter((x) => squash(x.title) === squash(title) && x.grade !== null); if (hit.length !== 1) { console.log(`건너뜀 ${title}: 같은 제목 ${hit.length}건`); continue; }
    const h = hit[0]; ratings.works[slug] = { title: h.title, name, grade: h.grade, ...(h.axes.every((v) => v !== null) ? { axes: h.axes } : {}), src: 'kmrb', note: '제목이 같은 등급 기록 하나와 자동으로 맞춘 값', no: h.no, date: h.date, url: 'https://www.data.go.kr/data/15127668/openapi.do' }; n += 1;
  } catch (e) { console.warn(`${title}: ${String(e.message).replaceAll(KEY, '')}`); }
}
if (n) { ratings.checkedAt = today; await writeFile('data/ratings.json', `${JSON.stringify(ratings, null, 1)}\n`); } console.log(`새 등급 ${n}편 저장, 남은 작품 ${todo.size - n}편`);
