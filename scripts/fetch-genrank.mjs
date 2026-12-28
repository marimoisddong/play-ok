// GenRank.com API v2에서 순위와 실제 AI 답변을 받는다. 키는 환경 변수 GENRANK_API_KEY로만 받는다.
import { readFile, writeFile } from 'node:fs/promises';
import { CATS, TARGETS, readAnswer, countAnswers, countQuiet, firstPass } from '../src/core.js';
import { shape } from './data.mjs';
const KEY = process.env.GENRANK_API_KEY;
if (!KEY) { console.error('GENRANK_API_KEY 환경 변수가 없어요.'); process.exit(1); }
const BASE = process.env.GENRANK_BASE_URL || 'https://www.genrank.com/api/v2'; const GAP = process.env.GENRANK_BASE_URL ? 1 : 6500; // 분당 10회 제한
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = async (f) => JSON.parse(await readFile(f, 'utf8')); const save = (f, v) => writeFile(f, `${JSON.stringify(v, null, 1)}\n`);
async function get(path) {
  for (let n = 1; ; n++) {
    let wait = n * 3000;
    try {
      const r = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(20000) });
      if (r.ok) { const j = await r.json(); return j.data || j; }
      const retry = r.status === 429 || r.status >= 500; wait = Math.min(60, Number(r.headers.get('retry-after')) || n * 3) * 1000;
      if (!retry || n >= 4) throw Object.assign(new Error(`${path}: HTTP ${r.status}`), { fatal: true });
    } catch (e) { if (e.fatal || n >= 4) throw e; }
    await sleep(wait);
  }
}
// 1. 분야별 순위
const old = await read('data/rankings.json'), categories = [], weeks = new Set(); let methodology;
for (const c of CATS) {
  const d = await get(`/categories/${c.key}/rankings?language=ko&limit=50`); if (!d.rankings?.length || !d.week_start) throw new Error(`${c.key}: 응답에 순위가 없어요.`);
  weeks.add(d.week_start); methodology = d.methodology_version; categories.push({ id: c.id, key: c.key, items: d.rankings.map((i) => ({ rank: i.rank, name: i.name, slug: i.slug, prev: i.previous_rank ?? null })) }); await sleep(GAP);
}
if (weeks.size > 1) throw new Error(`분야마다 측정 주가 달라요: ${[...weeks].join(', ')}`);
const week = [...weeks][0]; if (week < old.week) throw new Error(`받은 주(${week})가 저장된 주(${old.week})보다 오래됐어요.`);
const next = { week, methodology, source: 'GenRank API v2', categories }; const ratings = await read('data/ratings.json'), questions = await read('data/questions.json');
const data = shape(next, ratings, questions); const first = {}; for (const k of Object.keys(TARGETS)) first[k] = firstPass(data.cats[1], data.works, TARGETS[k]).hit?.rank ?? null;
next.history = [...(old.history || []).filter((h) => h.week !== week), { week, first }].slice(-26);
await save('data/rankings.json', next); console.log(`순위 저장: ${week}, ${categories.length}개 분야`);
// 2. 질문별 실제 답변. 원문은 저장하지 않고 작품 목록과 개수만 남긴다. 실패하면 지난 값을 유지한다.
try {
  const items = [], texts = [], by = {};
  for (const q of questions.items) {
    const d = await get(`/questions/${encodeURIComponent(q.slug)}/results?language=ko`); if (d.week_start && d.week_start !== week) throw new Error(`${q.slug}: 측정 주가 달라요.`);
    const t = (d.responses || []).map((x) => x.response_text).filter(Boolean); if (!t.length) throw new Error(`${q.slug}: 답변이 비어 있어요.`);
    const all = t.flatMap((x) => readAnswer(x, data)); texts.push(...t); by[q.slug] = countQuiet(t); items.push({ ...q, hidden: 0, text: d.question?.text || q.text, works: [...new Set(all.map((f) => f.slug).filter(Boolean))], unknown: new Set(all.filter((f) => !f.slug).map((f) => f.name)).size, missing: [...new Set(all.filter((f) => !f.slug).map((f) => f.name))].slice(0, 40) }); await sleep(GAP);
  }
  await save('data/questions.json', { week, items }); await save('data/answers.json', { week, ...countAnswers(texts, data), by }); console.log(`답변 ${texts.length}개 집계 저장`);
} catch (e) { console.warn(`답변 집계는 지난 값을 유지해요. ${e.message}`); }
