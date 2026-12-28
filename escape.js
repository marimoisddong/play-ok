// 폰 뒤집기 탈출: 영화를 틀고 폰을 소파에 둔다. 민망한 장면이 오면 뒤집는다 -> 소리가 울린다 -> 다시 들면 위장 화면이 떠 있다.
// 센서 값 말고는 아무것도 받지 않는다. 소리도 파일 없이 음표로 만든다.
import { TARGETS, judge } from './core.js';
const bell = (at, f, len = 1.1) => [[1, 0.5], [2.01, 0.16], [3.02, 0.07]].map(([k, g]) => ({ at, f: f * k, len, gain: g, wave: 'sine' }));
const knock = (at) => [{ at, f: 190, to: 60, len: 0.11, gain: 0.95, wave: 'sine' }, { at, f: 620, to: 180, len: 0.035, gain: 0.35, wave: 'triangle' }];
export const SOUNDS = {
  bell: { label: '현관 초인종', word: '띵동', excuse: '누가 왔나 봐요', every: 3.2, notes: [...bell(0, 659.3), ...bell(0.55, 523.3, 1.5)] },
  parcel: { label: '택배 도착', word: '똑똑똑', excuse: '택배 왔나 봐요', every: 3.4, notes: [...knock(0), ...knock(0.24), ...knock(0.48), ...bell(1.25, 880, 0.5), ...bell(1.42, 1174.7, 0.8)] },
  ramen: { label: '라면 물 타이머', word: '삐비비빅', excuse: '라면 물 끓어요', every: 2.2, notes: [0, 0.12, 0.24, 0.36, 0.95, 1.07, 1.19, 1.31].map((at) => ({ at, f: 2050, len: 0.075, gain: 0.32, wave: 'square' })) },
};
export const COVERS = { picks: { label: '무해한 추천 목록', hint: '이 자리에서 통과한 작품만 보여요' }, remote: { label: '거실 TV 끄기 화면', hint: '리모컨처럼 보여요. 진짜 TV는 꺼지지 않아요' } };
export const ROUNDS = 3; // 들지 않아도 세 번 울리면 멈춘다
export const firstSound = (target) => ({ parents: 'bell', crush: 'parcel', kid: 'bell', alone: 'ramen' }[target]);
// 화면이 보는 방향의 위아래 성분. 1이면 천장, -1이면 바닥을 본다
export function faceOf(beta, gamma) { if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return null; const z = Math.cos((beta * Math.PI) / 180) * Math.cos((gamma * Math.PI) / 180); return z < -0.75 ? 'down' : z > 0.2 ? 'up' : 'side'; }
// 처음부터 엎어져 있던 폰은 울리지 않는다. 한 번 위를 본 뒤에 뒤집어야 울린다
export const nextStage = (stage, face) => (stage === 'wait' && face === 'up' ? 'ready' : stage === 'ready' && face === 'down' ? 'ring' : stage === 'ring' && face === 'up' ? 'cover' : stage);
export function safePicks(data, target, rule, n = 6) {
  const seen = new Set(); return data.cats.filter((c) => c.id !== 'film').flatMap((c) => c.items.map((x) => ({ ...x, cat: c.id, w: data.works[x.slug] }))).filter((x) => x.w && judge(x.w, rule || TARGETS[target]).code === 'ok').sort((a, b) => a.rank - b.rank).filter((x) => !seen.has(x.slug) && seen.add(x.slug)).slice(0, n);
}
// 세 칸 그림: 소파에 두기, 뒤집기, 다시 들기
export function flipSvg() {
  const sofa = (x) => `<path d="M${x} 92h104v26H${x}z" fill="#36404c"/><path d="M${x} 92h104" stroke="#59616b" stroke-width="3"/>`, cap = (x, t) => `<text x="${x + 52}" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="#f3f0e6">${t}</text>`;
  return `<svg class="flip" viewBox="0 0 360 152" role="img" aria-label="1 폰을 화면이 보이게 소파에 둔다. 2 민망한 장면에서 뒤집으면 초인종이 울린다. 3 다시 들면 무해한 추천 목록이 떠 있다."><rect width="360" height="152" fill="#1b2029"/>${sofa(10)}<path d="M28 88l10-13h54l-8 13z" fill="#0d0f14" stroke="#a9afb8" stroke-width="2"/><path d="M38 84l5-6" stroke="#5fd39a" stroke-width="3" stroke-linecap="round"/>${cap(10, '소파에 두기')}
${sofa(128)}<path d="M148 88l8-12h54l-10 12z" fill="#59616b" stroke="#a9afb8" stroke-width="2"/><circle cx="160" cy="82" r="2.500" fill="#1b2029"/><path d="M206 44a22 22 0 010 28M216 36a34 34 0 010 44M154 44a22 22 0 000 28M144 36a34 34 0 000 44" fill="none" stroke="#f0b84a" stroke-width="3" stroke-linecap="round"/><text x="180" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="#f0b84a">띵동</text>${cap(128, '뒤집기')}
<g transform="rotate(6 298 62)"><rect x="272" y="14" width="54" height="96" rx="7" fill="#f3f0e6" stroke="#a9afb8" stroke-width="2"/><path d="M280 28h28" stroke="#17191c" stroke-width="4" stroke-linecap="round"/>${[42, 58, 74, 90].map((y) => `<path d="M280 ${y}l3 3 5-6" fill="none" stroke="#0f6046" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><path d="M294 ${y}h24" stroke="#8d8a7e" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>${cap(246, '다시 들면 위장')}</svg>`;
}
