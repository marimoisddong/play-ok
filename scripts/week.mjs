// 새 측정 주 확인. .github/workflows/deploy.yml이 월·화 10:17(한국 시간, cron '17 1 * * 1,2')에 fetch-genrank.mjs를 돌리고,
// 그때 받은 주차를 저장된 주차와 견준다.
export function checkWeek(received, saved) {
  const weeks = [...new Set(received)];
  if (!weeks.length) throw new Error('응답에 측정 주가 없어요.');
  if (weeks.length > 1) throw new Error(`분야마다 측정 주가 달라요: ${weeks.join(', ')}`);
  const [week] = weeks;
  if (week < saved) throw new Error(`받은 주(${week})가 저장된 주(${saved})보다 오래됐어요.`);
  return { week, isNew: week > saved, message: week > saved ? `새 측정 주 ${week}을 받았어요 (저장된 주 ${saved}).` : `측정 주가 그대로예요 (${week}). 같은 주 자료를 다시 저장해요.` };
}
