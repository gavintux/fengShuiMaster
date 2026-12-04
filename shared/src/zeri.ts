import { Solar } from 'lunar-javascript';
import { calculatePersonalProfile, parseBirthDate } from './bazi.js';
import { findMountain24 } from './bazhai.js';
import type {
  ZeriAnalysisResult,
  ZeriDayResult,
  ZeriEventType,
  ZeriHourSlot,
  ZeriReason,
  ZeriRequest,
} from './types.js';
import {
  GAN_ELEMENT,
  SHICHEN_LIST,
  toTraditional,
  WUXING_GENERATES,
  ZHI_CHONG,
  ZHI_ELEMENT,
  ZHI_HAI,
  ZHI_LIUHE,
  ZHI_SANHE,
  ZHI_XING,
  ZHI_ZODIAC,
} from './trad.js';

interface EventConfig {
  label: string;
  yiKeywords: string[];
  jiKeywords: string[];
  goodJianChu: string[];
  avoidJianChu: string[];
  preferBusinessHours: boolean;
}

export const ZERI_EVENT_CONFIGS: Record<ZeriEventType, EventConfig> = {
  kaigong: {
    label: '開工／開市／營業',
    yiKeywords: ['開市', '開張', '開工', '立券', '交易', '納財', '掛匾', '赴任'],
    jiKeywords: ['開市', '開張', '立券', '交易', '動土'],
    goodJianChu: ['開', '成', '滿', '定', '除'],
    avoidJianChu: ['破', '閉', '危'],
    preferBusinessHours: true,
  },
  ruzai: {
    label: '入宅／搬家／移徙',
    yiKeywords: ['入宅', '移徙', '安床', '安香', '安門', '進人口'],
    jiKeywords: ['入宅', '移徙', '動土'],
    goodJianChu: ['成', '開', '滿', '定', '除'],
    avoidJianChu: ['破', '閉', '建'],
    preferBusinessHours: true,
  },
  dongtu: {
    label: '動土／裝修／修造',
    yiKeywords: ['動土', '修造', '起基', '豎柱', '上樑', '裝修', '改造'],
    jiKeywords: ['動土', '修造', '破土'],
    goodJianChu: ['除', '定', '執', '成', '開'],
    avoidJianChu: ['破', '閉', '危', '建'],
    preferBusinessHours: true,
  },
  qianyue: {
    label: '簽約／交易／納財',
    yiKeywords: ['立券', '交易', '納財', '開市', '會親友', '赴任'],
    jiKeywords: ['立券', '交易', '納財', '詞訟'],
    goodJianChu: ['成', '滿', '定', '執', '開'],
    avoidJianChu: ['破', '閉', '危'],
    preferBusinessHours: true,
  },
  anchuang: {
    label: '安床',
    yiKeywords: ['安床', '移徙', '入宅', '嫁娶'],
    jiKeywords: ['安床', '動土'],
    goodJianChu: ['定', '成', '開', '滿', '除'],
    avoidJianChu: ['破', '閉', '危'],
    preferBusinessHours: true,
  },
  jiaqu: {
    label: '嫁娶／訂婚',
    yiKeywords: ['嫁娶', '訂盟', '納采', '納採', '會親友', '安床'],
    jiKeywords: ['嫁娶', '訂盟', '納采', '納採'],
    goodJianChu: ['成', '定', '開', '滿'],
    avoidJianChu: ['破', '閉', '危', '建'],
    preferBusinessHours: true,
  },
  anshen: {
    label: '安神／安香／開光',
    yiKeywords: ['安香', '開光', '祈福', '祭祀', '齋醮', '塑繪'],
    jiKeywords: ['開光', '祈福', '祭祀', '安香'],
    goodJianChu: ['定', '成', '開', '滿', '除'],
    avoidJianChu: ['破', '閉'],
    preferBusinessHours: true,
  },
  chuxing: {
    label: '出行／出差／遠行',
    yiKeywords: ['出行', '赴任', '移徙', '會親友'],
    jiKeywords: ['出行', '遠行'],
    goodJianChu: ['開', '成', '除', '滿', '定'],
    avoidJianChu: ['破', '閉', '危'],
    preferBusinessHours: true,
  },
  qifu: {
    label: '祈福／酬神／求嗣',
    yiKeywords: ['祈福', '齋醮', '酬神', '祭祀', '開光', '求嗣'],
    jiKeywords: ['祈福', '祭祀'],
    goodJianChu: ['開', '成', '滿', '定', '除'],
    avoidJianChu: ['破', '閉'],
    preferBusinessHours: true,
  },
};

/** 楊公十三忌日 (農曆月-日) */
const YANGGONG_TABOOS = new Set([
  '1-13',
  '2-11',
  '3-9',
  '4-7',
  '5-5',
  '6-3',
  '7-1',
  '7-29',
  '8-27',
  '9-25',
  '10-23',
  '11-21',
  '12-19',
]);

/** 重大吉神清單（紅書高權重） */
const MAJOR_JISHEN = new Set([
  '天德',
  '月德',
  '天德合',
  '月德合',
  '天赦',
  '天願',
  '三合',
  '六合',
  '天喜',
  '時德',
  '民日',
  '玉宇',
  '金堂',
  '聖心',
  '益後',
  '續世',
  '普護',
  '敬安',
  '王日',
  '官日',
  '守日',
  '相日',
]);

/** 重大凶煞清單 */
const MAJOR_XIONGSHA = new Set([
  '月破',
  '歲破',
  '大耗',
  '四廢',
  '五墓',
  '往亡',
  '受死',
  '天罡',
  '月厭',
  '月刑',
  '大煞',
  '重日',
  '復日',
  '歸忌',
  '四擊',
  '四窮',
  '四耗',
]);

/** 三煞方對照（依地支三合局） */
function getSanShaDirection(zhi: string): string {
  if (['申', '子', '辰'].includes(zhi)) return '正南'; // 巳午未
  if (['寅', '午', '戌'].includes(zhi)) return '正北'; // 亥子丑
  if (['巳', '酉', '丑'].includes(zhi)) return '正東'; // 寅卯辰
  if (['亥', '卯', '未'].includes(zhi)) return '正西'; // 申酉戌
  return '';
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isSiLiOrSiJue(solar: ReturnType<typeof Solar.fromYmd>): string | null {
  // 檢查明天是否為春分/秋分/夏至/冬至（四離日）或立春/立夏/立秋/立冬（四絕日）
  const tomorrow = solar.next(1);
  const tomorrowJieQi = toTraditional(tomorrow.getLunar().getJieQi());
  if (['春分', '夏至', '秋分', '冬至'].includes(tomorrowJieQi)) {
    return `四離日（${tomorrowJieQi}前一日，氣場交替）`;
  }
  if (['立春', '立夏', '立秋', '立冬'].includes(tomorrowJieQi)) {
    return `四絕日（${tomorrowJieQi}前一日，節氣轉換）`;
  }
  return null;
}

export function analyzeZeri(req: ZeriRequest): ZeriAnalysisResult {
  const personProfile = calculatePersonalProfile(req.person);
  const config = ZERI_EVENT_CONFIGS[req.eventType] ?? ZERI_EVENT_CONFIGS.kaigong;

  const startParts = parseBirthDate(req.startDate);
  const endParts = parseBirthDate(req.endDate);

  const startDt = new Date(startParts.year, startParts.month - 1, startParts.day);
  const endDt = new Date(endParts.year, endParts.month - 1, endParts.day);

  if (endDt < startDt) {
    throw new Error('結束日期必須晚於或等於開始日期');
  }

  const diffDays = Math.floor((endDt.getTime() - startDt.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const maxDays = Math.min(diffDays, 180);

  const personYearZhi = personProfile.fourPillars.year.zhi;
  const personDayGan = personProfile.fourPillars.day.gan;
  const personDayZhi = personProfile.fourPillars.day.zhi;
  const siteMountainInfo = req.siteMountain ? findMountain24(req.siteMountain) : undefined;

  const rankedDays: ZeriDayResult[] = [];

  for (let i = 0; i < maxDays; i++) {
    const cur = new Date(startDt.getTime());
    cur.setDate(startDt.getDate() + i);
    const y = cur.getFullYear();
    const m = cur.getMonth() + 1;
    const d = cur.getDate();

    const solar = Solar.fromYmd(y, m, d);
    const lunar = solar.getLunar();

    const ganZhiYear = toTraditional(lunar.getYearInGanZhiExact());
    const ganZhiMonth = toTraditional(lunar.getMonthInGanZhiExact());
    const ganZhiDay = toTraditional(lunar.getDayInGanZhi());
    const dayGan = ganZhiDay[0];
    const dayZhi = ganZhiDay[1];
    const yearZhi = ganZhiYear[1];
    const monthZhi = ganZhiMonth[1];

    const dayElement = GAN_ELEMENT[dayGan] ?? '土';
    const dayZhiElement = ZHI_ELEMENT[dayZhi] ?? '土';
    const dayNaYin = toTraditional(lunar.getDayNaYin());

    const jianChu = toTraditional(lunar.getZhiXing());
    const tianShen = toTraditional(lunar.getDayTianShen());
    const tianShenTypeRaw = toTraditional(lunar.getDayTianShenType());
    const tianShenType: '黃道' | '黑道' = tianShenTypeRaw === '黃道' ? '黃道' : '黑道';
    const xiu = toTraditional(lunar.getXiu());
    const xiuLuck = toTraditional(lunar.getXiuLuck());
    const chongDesc = toTraditional(`沖${lunar.getDayChongDesc()}`);
    const shaDirection = toTraditional(lunar.getDaySha());

    const yi = lunar.getDayYi().map((s: string) => toTraditional(s));
    const ji = lunar.getDayJi().map((s: string) => toTraditional(s));
    const jiShen = lunar.getDayJiShen().map((s: string) => toTraditional(s));
    const xiongSha = lunar.getDayXiongSha().map((s: string) => toTraditional(s));
    const solarTerm = toTraditional(lunar.getJieQi()) || undefined;

    const lunarMonthNum = Math.abs(lunar.getMonth());
    const lunarDayNum = lunar.getDay();
    const lunarDateText = toTraditional(
      `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    );

    const reasons: ZeriReason[] = [];
    let score = 58; // 基準分
    let isVetoed = false;
    let vetoReason: string | undefined;

    // 1. 紅書「重大禁忌 / 一票否決」檢核
    if (ZHI_CHONG[personYearZhi] === dayZhi) {
      isVetoed = true;
      vetoReason = `日支「${dayZhi}」正沖命主生肖「${personProfile.zodiac}（${personYearZhi}）」`;
      score -= 45;
      reasons.push({
        type: 'con',
        label: '正沖本命生肖（大忌）',
        detail: `當日地支「${dayZhi}」與您本命生肖「${personProfile.zodiac}」相沖，紅書擇日首忌正沖主事者，務必避開。`,
        termId: 'chong-sha',
      });
    }

    if (ZHI_CHONG[personDayZhi] === dayZhi && dayGan !== personDayGan) {
      score -= 18;
      reasons.push({
        type: 'warn',
        label: '沖克本命日支',
        detail: `日支「${dayZhi}」沖您的八字日支「${personDayZhi}」，主事當天易感奔波勞心，若有更佳吉日建議優先替換。`,
        termId: 'chong-sha',
      });
    }

    // 歲破 / 月破
    if (ZHI_CHONG[yearZhi] === dayZhi) {
      isVetoed = true;
      vetoReason = vetoReason ?? `歲破日（日支${dayZhi}沖流年太歲${yearZhi}）`;
      score -= 35;
      reasons.push({
        type: 'con',
        label: '歲破大耗日',
        detail: `當日地支沖太歲「${yearZhi}」，紅書列為大事不宜之歲破日。`,
        termId: 'sui-po-yue-po',
      });
    }

    if (jianChu === '破' || ZHI_CHONG[monthZhi] === dayZhi) {
      isVetoed = true;
      vetoReason = vetoReason ?? `月破日（建除破日，日支${dayZhi}沖月建${monthZhi}）`;
      score -= 32;
      reasons.push({
        type: 'con',
        label: '月破日（建除破）',
        detail: `建除十二神逢「破」且沖月令「${monthZhi}」，主破散消耗，除拆卸清理外大事皆忌。`,
        termId: 'sui-po-yue-po',
      });
    }

    // 四離四絕
    const siLiJue = isSiLiOrSiJue(solar);
    if (siLiJue) {
      isVetoed = true;
      vetoReason = vetoReason ?? siLiJue;
      score -= 30;
      reasons.push({
        type: 'con',
        label: siLiJue.slice(0, 3),
        detail: `${siLiJue}，傳統通書認為天地氣機混沌，開工、嫁娶、入宅等重大起造宜避。`,
        termId: 'si-li-si-jue',
      });
    }

    // 楊公十三忌
    if (YANGGONG_TABOOS.has(`${lunarMonthNum}-${lunarDayNum}`)) {
      score -= 22;
      reasons.push({
        type: 'warn',
        label: '楊公忌日',
        detail: `農曆${lunarDateText}為傳統通書「楊公十三忌」之一，開張嫁娶通常建議迴避。`,
        termId: 'hongshu-zeri',
      });
    }

    // 2. 紅書「宜 / 忌」事項比對
    const matchedYi = config.yiKeywords.filter((kw) => yi.some((item: string) => item.includes(kw)));
    const matchedJi = config.jiKeywords.filter((kw) => ji.some((item: string) => item.includes(kw)));

    if (matchedYi.length > 0) {
      score += 18 + Math.min(6, (matchedYi.length - 1) * 3);
      reasons.push({
        type: 'pro',
        label: `紅書明宜「${matchedYi.slice(0, 3).join('、')}」`,
        detail: `當日通書明確記載宜「${matchedYi.join('、')}」，完全契合本次${config.label}需求。`,
        termId: 'hongshu-zeri',
      });
    }

    if (matchedJi.length > 0 || ji.includes('諸事不宜') || ji.includes('餘事勿取')) {
      const explicitBad = matchedJi.length > 0;
      if (explicitBad) {
        isVetoed = true;
        vetoReason = vetoReason ?? `紅書明文忌「${matchedJi.join('、')}」`;
        score -= 30;
      } else {
        score -= 14;
      }
      reasons.push({
        type: 'con',
        label: explicitBad ? `紅書明忌「${matchedJi.join('、')}」` : '通書註記餘事勿取／諸事不宜',
        detail: explicitBad
          ? `當日通書「忌」欄明確列出「${matchedJi.join('、')}」，不建議選用。`
          : '當日諸多事項受限，建議改選通書明確標示大吉之日。',
        termId: 'hongshu-zeri',
      });
    }

    // 3. 建除十二神
    if (config.goodJianChu.includes(jianChu)) {
      score += 10;
      reasons.push({
        type: 'pro',
        label: `建除「${jianChu}日」得氣`,
        detail: `建除十二神值「${jianChu}」，於${config.label}屬順遂圓滿之日課結構。`,
        termId: 'jian-chu',
      });
    } else if (config.avoidJianChu.includes(jianChu) && jianChu !== '破') {
      score -= 10;
      reasons.push({
        type: 'warn',
        label: `建除值「${jianChu}日」`,
        detail: `建除逢「${jianChu}」，氣場偏收斂或謹慎，不及開、成、定、滿日興旺。`,
        termId: 'jian-chu',
      });
    }

    // 4. 十二值神（黃道 / 黑道）
    if (tianShenType === '黃道') {
      score += 10;
      reasons.push({
        type: 'pro',
        label: `黃道吉日（${tianShen}值日）`,
        detail: `十二值神為「${tianShen}」黃道吉神主事，利百事推行順暢。`,
        termId: 'huangdao-heidao',
      });
    } else {
      score -= 6;
      reasons.push({
        type: 'warn',
        label: `黑道日（${tianShen}值日）`,
        detail: `值神為「${tianShen}」黑道；若紅書宜欄與吉神夠強仍可斟酌，否則優先選黃道日。`,
        termId: 'huangdao-heidao',
      });
    }

    // 5. 二十八宿
    if (xiuLuck === '吉') {
      score += 4;
    } else if (xiuLuck === '凶') {
      score -= 4;
    }

    // 6. 吉神宜趨 & 凶煞
    const goodShenHits = jiShen.filter((s: string) => MAJOR_JISHEN.has(s));
    if (goodShenHits.length > 0) {
      score += Math.min(10, goodShenHits.length * 3);
      reasons.push({
        type: 'pro',
        label: `吉神照臨（${goodShenHits.slice(0, 4).join('、')}）`,
        detail: `當日得「${goodShenHits.join('、')}」等重要吉神護持，可制化小煞、增強福澤。`,
        termId: 'hongshu-zeri',
      });
    }

    const badShaHits = xiongSha.filter((s: string) => MAJOR_XIONGSHA.has(s));
    if (badShaHits.length > 0) {
      score -= Math.min(12, badShaHits.length * 4);
      reasons.push({
        type: 'warn',
        label: `帶有凶煞（${badShaHits.slice(0, 3).join('、')}）`,
        detail: `通書凶煞欄見「${badShaHits.join('、')}」，若非必要宜另擇清淨之日。`,
      });
    }

    // 7. 個人命理相合（三合、六合、天乙貴人、五行喜用）
    if (ZHI_LIUHE[personYearZhi] === dayZhi) {
      score += 10;
      reasons.push({
        type: 'pro',
        label: `命主六合貴人日（${personProfile.zodiac}合${ZHI_ZODIAC[dayZhi]}）`,
        detail: `日支「${dayZhi}」與您的本命生肖「${personProfile.zodiac}」成六合，主貴人暗助、合作順心。`,
      });
    } else if ((ZHI_SANHE[personYearZhi] ?? []).includes(dayZhi)) {
      score += 8;
      reasons.push({
        type: 'pro',
        label: `命主三合旺日（${personProfile.zodiac}合${ZHI_ZODIAC[dayZhi]}）`,
        detail: `日支「${dayZhi}」與您的生肖成三合局，主眾人齊心、人氣財氣聚集。`,
      });
    }

    if (personProfile.nobleBranches.includes(dayZhi)) {
      score += 8;
      reasons.push({
        type: 'pro',
        label: `命主天乙貴人日（${dayZhi}）`,
        detail: `當日地支「${dayZhi}」正是您八字的天乙貴人，主逢凶化吉、關鍵時刻得貴人相助。`,
        termId: 'tianyi-noble',
      });
    }

    if (
      personProfile.favorableElements.includes(dayElement) ||
      personProfile.favorableElements.includes(dayZhiElement)
    ) {
      score += 6;
      reasons.push({
        type: 'pro',
        label: `五行補益喜用神（${dayElement}/${dayZhiElement}）`,
        detail: `日柱「${ganZhiDay}」五行涵蓋您的八字喜用五行（${personProfile.favorableElements.join('、')}），有助提振個人運勢。`,
        termId: 'wuxing-shengke',
      });
    }

    if (ZHI_HAI[personYearZhi] === dayZhi) {
      score -= 6;
      reasons.push({
        type: 'warn',
        label: '與本命生肖相害',
        detail: `日支「${dayZhi}」與您的生肖「${personProfile.zodiac}」相害，細節溝通宜多加留心。`,
      });
    } else if ((ZHI_XING[personYearZhi] ?? []).includes(dayZhi)) {
      score -= 6;
      reasons.push({
        type: 'warn',
        label: '與本命生肖相刑',
        detail: `日支「${dayZhi}」與本命相刑，簽約或動工細節宜審慎確認。`,
      });
    }

    // 8. 若有輸入場所坐山：檢查日煞 / 三煞（扶山相主）
    if (siteMountainInfo) {
      const sanShaDir = getSanShaDirection(dayZhi);
      if (sanShaDir && sanShaDir === siteMountainInfo.direction) {
        score -= 16;
        reasons.push({
          type: 'warn',
          label: `犯日三煞（坐山${siteMountainInfo.name}位於${sanShaDir}）`,
          detail: `當日三煞在「${sanShaDir}」，正好沖犯空間坐山「${siteMountainInfo.name}」，動土開工宜避開此日。`,
          termId: 'san-sha',
        });
      } else if (
        dayElement === siteMountainInfo.element ||
        WUXING_GENERATES[dayElement] === siteMountainInfo.element
      ) {
        score += 5;
        reasons.push({
          type: 'pro',
          label: `扶山生旺（助坐山${siteMountainInfo.name}${siteMountainInfo.element}）`,
          detail: `日干「${dayGan}（${dayElement}）」生扶場所坐山「${siteMountainInfo.name}（${siteMountainInfo.element}）」，合乎紅書「扶山補龍」原則。`,
        });
      }
    }

    // 限制分數範圍
    const clampedScore = Math.max(5, Math.min(100, Math.round(score)));
    const finalScore = isVetoed ? Math.min(clampedScore, 42) : clampedScore;

    let tier: ZeriDayResult['tier'];
    if (isVetoed || finalScore < 50) {
      tier = '不宜';
    } else if (finalScore >= 88) {
      tier = '上上大吉';
    } else if (finalScore >= 76) {
      tier = '上吉';
    } else if (finalScore >= 64) {
      tier = '中吉';
    } else {
      tier = '平';
    }

    // 9. 計算當日 12 時辰吉凶
    const allHours: ZeriHourSlot[] = SHICHEN_LIST.map((sc) => {
      const hSolar = Solar.fromYmdHms(y, m, d, sc.repHour, 30, 0);
      const hLunar = hSolar.getLunar();
      const hGanZhi = toTraditional(hLunar.getTimeInGanZhi());
      const hTianShen = toTraditional(hLunar.getTimeTianShen());
      const hTypeRaw = toTraditional(hLunar.getTimeTianShenType());
      const hType: '黃道' | '黑道' = hTypeRaw === '黃道' ? '黃道' : '黑道';
      const chongPerson = ZHI_CHONG[personYearZhi] === sc.zhi;

      let hScore = 60;
      if (hType === '黃道') hScore += 22;
      else hScore -= 10;
      if (chongPerson) hScore -= 35;
      if (config.preferBusinessHours && sc.isBusiness) hScore += 12;
      if (personProfile.nobleBranches.includes(sc.zhi)) hScore += 8;
      if (ZHI_LIUHE[personYearZhi] === sc.zhi || (ZHI_SANHE[personYearZhi] ?? []).includes(sc.zhi)) {
        hScore += 6;
      }

      const noteParts: string[] = [`${hTianShen}${hType}`];
      if (chongPerson) noteParts.push(`沖${personProfile.zodiac}忌用`);
      if (personProfile.nobleBranches.includes(sc.zhi)) noteParts.push('貴人時');
      if (sc.isBusiness && hType === '黃道' && !chongPerson) noteParts.push('白日首選');

      return {
        zhi: sc.zhi,
        ganZhi: hGanZhi,
        timeRange: `${sc.label} ${sc.range}`,
        tianShen: hTianShen,
        tianShenType: hType,
        chongPerson,
        isBusinessHour: sc.isBusiness,
        score: Math.max(0, Math.min(100, hScore)),
        recommended: !chongPerson && hType === '黃道' && (!config.preferBusinessHours || sc.isBusiness),
        note: noteParts.join('・'),
      };
    });

    const bestHours = [...allHours]
      .filter((h) => !h.chongPerson)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const summary = isVetoed
      ? `此日不宜${config.label}：${vetoReason}。建議參考上方優先推薦吉日。`
      : tier === '上上大吉' || tier === '上吉'
        ? `極適合${personProfile.name}辦理${config.label}！逢${tianShen}（${tianShenType}）、建除「${jianChu}日」，且與本命相得益彰，建議優先於「${bestHours[0]?.timeRange ?? '吉時'}」行事。`
        : tier === '中吉'
          ? `可作為${config.label}備選吉日，整體平順無大忌，擇選黃道吉時（${bestHours[0]?.timeRange ?? '吉時'}）進行更佳。`
          : `此日氣場平平，雖無重大沖犯，但吉神助力較少，建議優先考量評分更高的吉日。`;

    rankedDays.push({
      date: formatDate(cur),
      weekday: `週${WEEKDAYS[cur.getDay()]}`,
      lunarDateText,
      solarTerm,
      ganZhiYear,
      ganZhiMonth,
      ganZhiDay,
      dayNaYin,
      dayElement,
      jianChu,
      tianShen,
      tianShenType,
      xiu,
      xiuLuck,
      chongDesc,
      shaDirection,
      yi,
      ji,
      jiShen,
      xiongSha,
      score: finalScore,
      tier,
      isVetoed,
      vetoReason,
      summary,
      reasons,
      bestHours,
      allHours,
    });
  }

  // 依優先順序排序：非否決優先 -> 分數由高到低 -> 日期由近到遠
  rankedDays.sort((a, b) => {
    if (a.isVetoed !== b.isVetoed) return a.isVetoed ? 1 : -1;
    if (b.score !== a.score) return b.score - a.score;
    return a.date.localeCompare(b.date);
  });

  const topPicks = rankedDays.filter((d) => !d.isVetoed && d.score >= 64).slice(0, 12);

  return {
    personProfile,
    eventType: req.eventType,
    eventLabel: config.label,
    startDate: req.startDate,
    endDate: req.endDate,
    totalDays: rankedDays.length,
    recommendedCount: rankedDays.filter((d) => !d.isVetoed && d.score >= 64).length,
    rankedDays,
    topPicks,
  };
}
