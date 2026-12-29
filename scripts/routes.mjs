// 주소와 페이지별 메타. build.mjs가 이 표대로 작품, 분야, 질문마다 따로 열리는 정적 HTML을 만든다.
//   작품 dist/m/기생충/index.html          -> https://marimoisddong.github.io/play-ok/m/기생충/
//   분야 dist/c/content-tv-anime/index.html -> …/c/content-tv-anime/
//   질문 dist/q/{GenRank 질문 slug}/index.html -> …/q/{slug}/
import { GRADE, levelText, reason } from '../src/core.js';

export const ADDRESS = {
  work: (slug) => `m/${slug}/`,
  category: (key) => `c/${key}/`,
  question: (slug) => `q/${slug}/`,
  companion: (who) => `with/${who}/`,
};

// 페이지마다 그 내용에 맞는 title, description, 공유 그림 문구
export const PAGE = {
  question: ({ q, results, week }) => {
    const line = results.map(([t, r]) => `${t.label} ${r.n - r.ask}편 중 ${r.danger}편 걸림`);
    return {
      title: `“${q.text}” AI 추천작, 같이 봐도 될까?`,
      desc: `“${q.text}”에 AI가 답한 작품 ${q.works.length}편을 영등위 내용정보로 판정했어요. ${line.join(', ')}. ${week} 주차.`,
      og: { big: `“${q.text}”`, sub: line.slice(0, 3).join(' · ') },
    };
  },
  category: ({ c, count, hits, week }) => ({
    title: `AI 추천 ${c.label} ${count}편, 같이 봐도 될까? 상황별 판정`,
    desc: `${hits.map(([t, h]) => `${t.label} ${h ? `${h.rank}위부터` : '50위 안에 없음'}`).join(', ')} 통과. AI 추천 ${c.label} 순위를 영등위 내용정보로 판정했어요. ${week} 주차.`,
    og: { big: `AI 추천 ${c.label}, 틀어도 돼요?`, sub: hits.map(([t, h]) => `${t.label} ${h ? `${h.rank}위부터` : '없음'}`).join(' · ') },
  }),
  work: ({ w, passed, blocked }) => ({
    title: `${w.n}, 부모님과 봐도 될까? 관람등급과 내용정보`,
    desc: w.g == null
      ? `${w.n}의 영등위 등급을 아직 찾지 못했어요. 확인 전까지는 확인 필요로 표시해요.`
      : `${w.n}은(는) ${GRADE[w.g]}. ${passed.length ? `${passed.join(', ')} 상황에서 통과` : '네 상황 모두 통과 못 함'}${w.a ? `. ${levelText(w, true)}` : ''}${blocked ? `, ${blocked[1].label} 기준에서는 ${reason(blocked[2])}로 걸려요` : ''}.`,
  }),
};

// <head>에 들어가는 검색, 공유 태그. 공유 그림은 og.mjs가 페이지마다 한 장씩 그린다.
export const metaTags = ({ title, desc, url, image, alt }) => [
  `<title>${title}</title>`,
  `<meta name="description" content="${desc}">`,
  `<link rel="canonical" href="${url}">`,
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="ko_KR">',
  '<meta property="og:site_name" content="틀어도 돼요?">',
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${desc}">`,
  `<meta property="og:url" content="${url}">`,
  `<meta property="og:image" content="${image}">`,
  `<meta property="og:image:alt" content="${alt}">`,
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
].join('\n');
