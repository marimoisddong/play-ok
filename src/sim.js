// 거실 시뮬레이터: 영등위 일곱 항목 x 같이 볼 사람 -> 세 장면 동안 소파에서 벌어지는 일.
// 장면이 몇 분에 나오는지는 공개 자료에 없다. 그래서 분 단위를 지어내지 않고, 약한 항목부터 센 항목 차례로 튼다.
import { AXES, LV, TARGETS, POINT, awkward, judge } from './core.js';
export const PHASES = ['오프닝', '중반 위기', '클라이맥스'];
// 항목마다 [12세급일 때, 15세급 이상일 때] 소파의 반응
export const ROOM = {
  parents: { up: '부모님이 물 마시러 일어날 확률', stay: '부모님이 끝까지 자리를 지킬 확률', gauges: [['헛기침 게이지', [0, 1, 3]], ['리모컨 뺏길 확률', [1, 2, 4, 5, 6]]],
    state: ['셋이서 과일을 먹으며 봐요', '헛기침이 한 번 들려요', '아빠가 리모컨을 찾고 엄마가 엉덩이를 들어요', '엄마 자리가 비었어요', '셋 다 현관을 봐요'], talk: ['', '흠흠', '리모컨 어디 있냐', '물 좀 마시고 올게', '이 시간에 누구지?'],
    calm: ['아빠가 배우 이름을 물어봐요', '엄마가 귤을 하나 더 까요', '다 같이 화면만 봐요'],
    axis: [['아빠가 무슨 얘기냐고 물어요', '엄마가 줄거리를 자꾸 되물어요'], ['엄마가 헛기침을 해요', '아빠가 천장을 보고 아무도 말이 없어요'], ['엄마가 눈을 살짝 돌려요', '아빠가 요즘 영화는 왜 이러냐고 해요'], ['거친 말 한마디에 아빠가 이쪽을 봐요', '욕이 나올 때마다 내가 음량을 줄여요'], ['엄마가 쿠션을 끌어안아요', '엄마가 갑자기 빨래가 생각나요'], ['아빠가 저거 술이냐고 물어요', '아빠가 뉴스나 보자고 해요'], ['따라 하지 말라는 말이 한 번 나와요', '저런 걸 보고 배운다는 말씀이 시작돼요']] },
  crush: { up: '막차 시간을 찾아볼 확률', stay: '막차를 잊고 끝까지 볼 확률', gauges: [['침묵 게이지', [0, 1, 3]], ['휴대폰 볼 확률', [2, 4, 5, 6]]],
    state: ['팔꿈치가 닿을 만큼 붙어 앉았어요', '둘 다 팝콘만 집어요', '둘 다 휴대폰을 켰어요', '한 사람이 겉옷을 챙겨요', '둘 다 현관을 봐요'], talk: ['', '팝콘 더 있어?', '아, 연락 왔다', '나 막차 있나 볼게', '택배 시켰어?'],
    calm: ['팝콘을 나눠 먹어요', '같은 장면에서 같이 웃어요', '어깨가 조금 가까워져요'],
    axis: [['잠깐 인생 이야기로 새요', '이 영화 왜 골랐냐고 물어요'], ['둘 다 팝콘 통만 봐요', '둘 다 숨소리까지 조심해요'], ['한 사람이 얼굴을 찡그려요', '이런 거 좋아하냐고 물어요'], ['센 말투에 웃음이 어색해져요', '욕이 이어지자 대화가 끊겨요'], ['놀란 척 어깨를 붙여요', '진짜 놀라서 팝콘을 쏟아요'], ['술 한잔하자는 말이 나와요', '화면 속 약 얘기에 분위기가 식어요'], ['저건 따라 하지 말자고 해요', '뉴스에서 본 것 같다고 해요']] },
  kid: { up: '어른이 급히 끌 확률', stay: '조카가 끝까지 볼 확률', gauges: [['질문 폭주 게이지', [0, 3, 5, 6]], ['눈 가려 줄 확률', [1, 2, 4]]],
    state: ['조카가 다리를 흔들며 봐요', '조카가 질문을 시작해요', '손으로 조카 눈을 가려요', '벌떡 일어나 TV를 꺼요', '조카가 현관을 봐요'], talk: ['', '저 사람 왜 그래?', '잠깐, 눈 감아', '우리 딴 거 보자', '누구 왔어?'],
    calm: ['조카가 주제가를 따라 불러요', '조카가 과자를 나눠 줘요', '조카가 또 보자고 해요'],
    axis: [['저 사람은 왜 우냐고 물어요', '설명할 말을 찾느라 멈춤을 눌러요'], ['뽀뽀 장면에 조카가 소리를 질러요', '리모컨을 찾다가 떨어뜨려요'], ['조카가 주먹을 휘둘러 봐요', '손바닥으로 조카 눈을 가려요'], ['새로 배운 말을 바로 써 봐요', '나쁜 말을 큰 소리로 따라 해요'], ['조카가 품으로 파고들어요', '조카가 오늘 같이 자자고 해요'], ['저건 무슨 주스냐고 물어요', '저 연기는 뭐냐고 끝까지 물어요'], ['조카가 소파에서 뛰어 봐요', '조카가 소파 등받이로 올라가요']] },
  alone: { up: '거실 불을 켤 확률', stay: '불 끄고 끝까지 볼 확률', gauges: [['이불 끌어올림 게이지', [2, 4]], ['문단속 다시 할 확률', [2, 6, 4]]],
    state: ['이불을 덮고 편하게 봐요', '이불을 턱까지 올렸어요', '이불 밖으로 눈만 내놨어요', '거실 불을 전부 켰어요', '부엌 쪽을 봐요'], talk: ['', '방금 무슨 소리지', '문 잠갔나', '불 켜고 보자', '아, 라면 물!'],
    calm: ['발끝만 이불 밖에 있어요', '과자 봉지 소리만 나요', '하품을 한 번 해요'],
    axis: [['괜히 지난 일이 생각나요', '끝나고 한참 천장을 볼 것 같아요'], ['혼자라서 괜찮아요', '혼자라서 다행이에요'], ['어깨가 움찔해요', '음량을 두 칸 줄여요'], ['센 대사에 자막을 다시 봐요', '이어폰을 꺼내 끼워요'], ['등 뒤를 한 번 봐요', '화장실을 참기로 해요'], ['물 한 잔이 당겨요', '속이 조금 안 좋아져요'], ['현관 쪽을 한 번 봐요', '문이 잠겼는지 보러 갔다 와요']] },
};
export const tierOf = (n) => (n >= 85 ? 3 : n >= 60 ? 2 : n >= 20 ? 1 : 0);
// 판정과 같은 수(민망 지수)를 쓴다. 마지막 장면의 확률 = 지수라서, 60% 이상이면 반드시 상영 불가다.
export function simulate(w, target, rule) {
  const at = awkward(w, target, rule); if (at == null) return null;
  const r = ROOM[target], k = TARGETS[target].w, cut = (rule || TARGETS[target]).cut, over = (i) => w.a[i] > cut[i], load = (i) => POINT[w.a[i]] * k[i];
  const on = AXES.map((_, i) => i).filter((i) => load(i) > 0 || over(i)).sort((a, b) => over(a) - over(b) || load(a) - load(b) || w.a[a] - w.a[b]);
  const last = on.slice(-1), rest = on.slice(0, -1), half = Math.floor(rest.length / 2), groups = [rest.slice(0, half), rest.slice(half), last], total = on.reduce((s, i) => s + load(i), 0) || 1; const seen = [];
  const steps = groups.map((g, p) => {
    seen.push(...g); const part = Math.round((at * seen.reduce((s, i) => s + load(i), 0)) / total), main = p === 2 ? at : seen.some(over) ? part : Math.min(59, part);
    const gauges = r.gauges.map(([name, ax]) => { const v = ax.map((i) => (seen.includes(i) ? POINT[w.a[i]] : 0)); return [name, Math.round(Math.max(...v) * 0.75 + (v.reduce((a, b) => a + b, 0) / v.length) * 0.25)]; });
    const log = [...g].reverse().map((i) => ({ i, v: w.a[i], over: over(i), text: r.axis[i][w.a[i] >= 15 ? 1 : 0] }));
    return { name: PHASES[p], main, tier: tierOf(main), gauges: [...gauges, [r.up, main]], log, calm: r.calm[p] };
  });
  const no = judge(w, rule || TARGETS[target]).code === 'no', when = steps.find((s) => s.main >= 60)?.name || '';
  const label = no ? `${PHASES[2]} 때 ${r.up}` : r.stay, n = no ? at : 100 - at; return { at, no, steps, when, label, n, line: `${label} ${n}%` };
}

// ---- 소파 장면. 같은 사람을 고르면 늘 같은 뼈대라서, 장면이 바뀔 때 style 값만 갈아 끼우면 CSS가 부드럽게 잇는다.
const mv = (x, y, extra = '') => `style="transform:translate(${x}px,${y}px)${extra}"`;
const SKIN = '#d8b48f';
function fig(o, p = {}) { // o: 생김새와 자리, p: 자세
  const { dx = 0, dy = 0, look = 0, down = 0, smile = 1, arm = 0, arm2 = 0, stand = 0, tilt = 0 } = p; const hair = { short: 'M-16-70c-2-14 6-20 16-20s18 6 16 20c-3-7-6-10-10-11-8 3-15 2-22 11z', bob: 'M-17-58c-4-22 4-33 17-33s21 11 17 33c-3 1-5 0-6-2 1-9-1-14-5-18-6 4-12 5-17 5 0 6 0 10-1 14-1 2-3 2-5 1z', curl: 'M-17-66c-5-4-3-10 1-12 0-7 6-11 11-9 4-5 12-4 14 1 6 0 9 6 7 10 3 4 2 8-1 10-3-6-6-9-10-10-7 3-14 3-19 3-1 2-2 4-3 7z' }[o.hair];
  return `<g transform="translate(${o.x} 142) scale(${o.s || 1})"><g ${mv(dx, dy)}><g ${mv(0, 0, ` scaleY(${stand ? 1.75 : 1})`)}><path d="M-15-8h12v32h-12zM3-8h12v32H3z" fill="${o.legs}"/></g><path d="M-23 0v-34c0-12 9-17 23-17s23 5 23 17V0z" fill="${o.top}"/><g ${mv(0, 0, ` rotate(${tilt}deg)`)}><path d="M-5-56h10v9H-5z" fill="${SKIN}"/><circle cy="-70" r="15" fill="${SKIN}"/><g ${mv(look, down)}><circle cx="-5" cy="-70" r="1.8" fill="#17191c"/><circle cx="5" cy="-70" r="1.8" fill="#17191c"/></g><g ${mv(0, -62, ` scaleY(${smile})`)}><path d="M-4 0q4 3.500 8 0" fill="none" stroke="#17191c" stroke-width="1.600" stroke-linecap="round"/></g><path d="${hair}" fill="${o.tone}"/>${o.glass ? '<path d="M-10-73h8v6h-8zM2-73h8v6H2zM-2-71h4" fill="none" stroke="#17191c" stroke-width="1.300"/>' : ''}</g>${[[-19, arm2, o.left], [19, arm, o.right]].map(([x, a, item]) => `<g transform="translate(${x} -40)"><g ${mv(0, 0, ` rotate(${a}deg)`)}><path d="M-5 0h10v27a5 5 0 01-10 0z" fill="${o.top}" stroke="#0d0f14" stroke-opacity=".25"/><circle cy="31" r="5.500" fill="${SKIN}"/>${item || ''}</g></g>`).join('')}</g></g>`;
}
const REMOTE = '<rect x="-3.500" y="28" width="7" height="19" rx="2" fill="#f3f0e6"/><circle cy="33" r="1.600" fill="#b81f17"/>', PHONE = '<rect x="-6" y="28" width="12" height="20" rx="2" fill="#f3f0e6"/>', CUP = '<path d="M-6 30h12l-2 13h-8z" fill="#f3f0e6"/>', CORN = '<path d="M-10-12h20l-3 18H-7z" fill="#b84a3c"/><path d="M-10-12c2-6 18-6 20 0z" fill="#f3f0e6"/>';
const CAST = {
  parents: [[{ x: 88, hair: 'short', tone: '#8b8f94', top: '#5f6b52', legs: '#39414b', glass: 1, right: REMOTE }, [{ arm: -18, arm2: 18 }, { arm: -18, arm2: 18, smile: 0.1, look: 2 }, { arm: -128, arm2: 18, smile: -0.8, look: 3, tilt: 5 }, { arm: -150, arm2: 18, smile: -1, down: -3, tilt: -7 }, { arm: -18, arm2: 18, look: 4, smile: 0.2, tilt: 5 }]],
    [{ x: 158, hair: 'short', tone: '#2a2320', top: '#c08a3a', legs: '#4b535d' }, [{ arm: -14, arm2: 14 }, { arm: -14, arm2: 14, smile: 0.1, look: -2 }, { arm: -20, arm2: 20, smile: -0.4, down: 2 }, { arm: -166, arm2: 166, smile: -1, down: 3 }, { arm: -14, arm2: 14, look: 4, smile: 1 }]],
    [{ x: 226, hair: 'curl', tone: '#4a3830', top: '#8f4b42', legs: '#39414b', left: CUP }, [{ arm: -14, arm2: 14 }, { arm: 146, arm2: 14, smile: 0.1, look: 2 }, { arm: -10, arm2: 34, dy: -15, dx: 8, look: 3, smile: -0.3 }, { arm: 10, arm2: 62, dx: 94, dy: -9, stand: 1, look: 4, smile: 0.1 }, { arm: -100, arm2: 14, look: 4, smile: 0.2, tilt: 6 }]]],
  crush: [[{ x: 122, hair: 'short', tone: '#2a2320', top: '#5f6b52', legs: '#39414b', left: PHONE }, [{ arm: -26, arm2: 14, dx: 10, look: 2 }, { arm: -14, arm2: 14, look: -2, smile: 0.3 }, { arm: -14, arm2: -38, dx: -14, down: 3, smile: 0.1 }, { arm: -160, arm2: 14, dx: -14, look: 3, smile: -0.8 }, { arm: -26, arm2: 14, dx: 8, look: 4, smile: 0.4 }]],
    [{ x: 196, hair: 'bob', tone: '#3a2a24', top: '#c08a3a', legs: '#4b535d', right: PHONE }, [{ arm: -14, arm2: 26, dx: -10, look: -2 }, { arm: -14, arm2: 14, look: 2, smile: 0.3 }, { arm: 38, arm2: 14, dx: 14, down: 3, smile: 0.1 }, { arm: 64, arm2: 14, dx: 120, dy: -9, stand: 1, down: 3, smile: 0.1 }, { arm: -100, arm2: 14, dx: -6, look: 4, smile: 0.4 }]]],
  kid: [[{ x: 120, hair: 'bob', tone: '#3a2a24', top: '#5f6b52', legs: '#39414b', left: REMOTE }, [{ arm: -14, arm2: 14 }, { arm: -14, arm2: 14, look: 3, smile: 0.1 }, { arm: -104, arm2: 14, look: 3, smile: -0.6, dx: 14, dy: -6 }, { arm: 10, arm2: 118, dx: -26, dy: -9, stand: 1, look: -3, smile: -1 }, { arm: -14, arm2: 14, look: 4, smile: 1 }]],
    [{ x: 186, s: 0.78, hair: 'short', tone: '#2a2320', top: '#c08a3a', legs: '#8f4b42' }, [{ arm: -18, arm2: 18 }, { arm: -150, arm2: 18, look: -3, smile: 0.4 }, { arm: -18, arm2: 18, smile: 0.1, look: -2, down: 1 }, { arm: -30, arm2: 30, look: -4, smile: -1 }, { arm: -140, arm2: 18, look: 4, smile: 0.6 }]]],
  alone: [[{ x: 160, hair: 'bob', tone: '#3a2a24', top: '#8f4b42', legs: '#39414b' }, [{ arm: -14, arm2: 14 }, { arm: -14, arm2: 14, look: 3, smile: 0.1 }, { arm: -14, arm2: 14, look: -4, smile: -1, dy: 6 }, { arm: -14, arm2: 14, smile: -0.5, look: 0, dy: 6 }, { arm: -14, arm2: 14, look: 4, smile: 1, tilt: 5 }]]],
};
const BUBBLE = { parents: [[226, 40], [88, 34], [282, 28], [214, 34]], crush: [[196, 40], [106, 34], [272, 28], [190, 40]], kid: [[186, 52], [120, 34], [96, 26], [196, 52]], alone: [[210, 44], [214, 52], [214, 52], [214, 44]] };
export function roomSvg(target, tier, attr = '') {
  const r = ROOM[target], talk = r.talk[tier], [bx, by] = BUBBLE[target][Math.max(0, tier - 1)], bw = Math.max(40, talk.length * 11.5 + 18), left = Math.min(352 - bw, Math.max(8, bx - bw / 2)), lit = target === 'alone' ? [0, 0.12, 0.35, 1, 0.12][tier] : 0, door = tier === 3 && (target === 'parents' || target === 'crush');
  return `<svg class="room" viewBox="0 0 360 190" ${attr || `role="img" aria-label="${r.state[tier]}"`}><rect width="360" height="190" fill="#1b2029"/><rect width="360" height="190" fill="#5b4c2f" style="opacity:${lit}"/><rect y="156" width="360" height="34" fill="#12161c"/><path d="M22 160V74" stroke="#59616b" stroke-width="4"/><path d="M8 76l7-26h14l7 26z" fill="#c9b27a" style="opacity:${target === 'alone' ? 0.25 + lit * 0.75 : 0.8}"/><rect x="300" y="34" width="50" height="122" fill="${door ? '#07080b' : '#2a313b'}"/><g transform="translate(300 34)"><g ${mv(0, 0, ` scaleX(${door ? 0.22 : 1})`)}><rect width="50" height="122" fill="#39424e"/><circle cx="42" cy="64" r="3" fill="#c9b27a"/></g></g><rect x="128" y="18" width="62" height="34" fill="none" stroke="#39424e" stroke-width="3"/><path d="M134 46l14-16 11 11 8-7 17 12" fill="none" stroke="#39424e" stroke-width="3"/>
<path d="M50 150V98c0-8 6-13 14-13h188c8 0 14 5 14 13v52z" fill="#36404c"/><path d="M46 134h226v28H46z" fill="#2c353f"/>${CAST[target].map(([o, poses]) => fig(o, poses[tier])).join('')}${target === 'alone' ? `<g ${mv(0, [0, -26, -39, -30, 0][tier])}><path d="M100 176v-34c0-12 24-20 60-20s60 8 60 20v90H100z" fill="#4d5f6e"/><path d="M100 150c30-10 90-10 120 0" fill="none" stroke="#7f93a3" stroke-width="3"/></g><rect y="176" width="360" height="14" fill="#12161c"/>` : ''}<path d="M34 164v-42c0-7 5-11 11-11s11 4 11 11v42zM262 164v-42c0-7 5-11 11-11s11 4 11 11v42z" fill="#414c59"/>${target === 'crush' || target === 'kid' ? `<g ${mv(target === 'crush' ? 159 : 238, 150)}>${CORN}</g>` : ''}
<g style="opacity:${talk ? 1 : 0}"><rect x="${left}" y="${by - 24}" width="${bw}" height="25" rx="3" fill="#f3f0e6"/><path d="M${Math.min(left + bw - 14, Math.max(left + 6, bx - 4))} ${by}h9l-4 7z" fill="#f3f0e6"/><text x="${left + bw / 2}" y="${by - 7}" text-anchor="middle" font-size="13" font-weight="700" fill="#17191c">${talk}</text></g></svg>`;
}
