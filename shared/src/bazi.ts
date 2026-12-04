import { Solar } from 'lunar-javascript';
import type {
  Direction8,
  Gender,
  PersonalProfile,
  PersonInput,
  PillarInfo,
  WuXing,
} from './types.js';
import {
  DIRECTION_ORDER,
  DIRECTION_TRIGRAM,
  EAST_TRIGRAMS,
  GAN_ELEMENT,
  getBazhaiStar,
  hourToShichenLabel,
  KUA_TO_TRIGRAM,
  STAR_META,
  TIANYI_NOBLE,
  toTraditional,
  TRIGRAM_ELEMENT,
  WENCHANG_BY_GAN,
  WUXING_COLORS,
  WUXING_CONTROLLED_BY,
  WUXING_CONTROLS,
  WUXING_GENERATED_BY,
  WUXING_GENERATES,
  WUXING_NUMBERS,
  ZHI_CHONG,
  ZHI_ELEMENT,
  ZHI_HAI,
  ZHI_LIUHE,
  ZHI_SANHE,
  ZHI_XING,
  ZHI_ZODIAC,
} from './trad.js';

function digitalRoot(n: number): number {
  let s = Math.abs(Math.trunc(n));
  while (s >= 10) {
    let next = 0;
    while (s > 0) {
      next += s % 10;
      s = Math.floor(s / 10);
    }
    s = next;
  }
  return s;
}

/**
 * 計算三元命卦（八宅明鏡，依立春換年）
 * 男寄坤(2)、女寄艮(8)
 */
export function computeKuaNumber(
  lichunYear: number,
  gender: Gender,
): { kua: number; note?: string } {
  const s = digitalRoot(lichunYear);
  let raw = gender === 'male' ? (11 - s) % 9 : (s + 4) % 9;
  if (raw === 0) raw = 9;
  if (raw === 5) {
    if (gender === 'male') {
      return { kua: 2, note: '原入五黃中宮，依八宅明鏡「男寄坤、女寄艮」歸屬二黑坤卦（西四命）。' };
    }
    return { kua: 8, note: '原入五黃中宮，依八宅明鏡「男寄坤、女寄艮」歸屬八白艮卦（西四命）。' };
  }
  return { kua: raw };
}

function makePillar(gan: string, zhi: string, naYinRaw: string): PillarInfo {
  const g = toTraditional(gan);
  const z = toTraditional(zhi);
  return {
    gan: g,
    zhi: z,
    ganZhi: `${g}${z}`,
    ganElement: GAN_ELEMENT[g] ?? '土',
    zhiElement: ZHI_ELEMENT[z] ?? '土',
    naYin: toTraditional(naYinRaw),
  };
}

export function parseBirthDate(dateStr: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`國曆日期格式錯誤，請使用 YYYY-MM-DD（收到：${dateStr}）`);
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function calculatePersonalProfile(input: PersonInput): PersonalProfile {
  const { year, month, day } = parseBirthDate(input.birthDate);
  const hour = Math.max(0, Math.min(23, Math.trunc(input.birthHour ?? 12)));
  const minute = Math.max(0, Math.min(59, Math.trunc(input.birthMinute ?? 0)));

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(2); // 標準子時日柱交界（23:00 算次日子時或依晚子時）

  const yearPillar = makePillar(ec.getYearGan(), ec.getYearZhi(), ec.getYearNaYin());
  const monthPillar = makePillar(ec.getMonthGan(), ec.getMonthZhi(), ec.getMonthNaYin());
  const dayPillar = makePillar(ec.getDayGan(), ec.getDayZhi(), ec.getDayNaYin());
  const hourPillar = makePillar(ec.getTimeGan(), ec.getTimeZhi(), ec.getTimeNaYin());

  // 判斷立春換年（若農曆立春尚未到，干支年屬前一年）
  const jieQiTable = lunar.getJieQiTable();
  const liChunSolar = jieQiTable['立春'];
  let lichunYear = year;
  if (liChunSolar) {
    const birthTs = new Date(year, month - 1, day, hour, minute).getTime();
    const lcTs = new Date(
      liChunSolar.getYear(),
      liChunSolar.getMonth() - 1,
      liChunSolar.getDay(),
      liChunSolar.getHour(),
      liChunSolar.getMinute(),
    ).getTime();
    if (liChunSolar.getYear() === year && birthTs < lcTs) {
      lichunYear = year - 1;
    }
  }

  const { kua, note: kuaNote } = computeKuaNumber(lichunYear, input.gender);
  const kuaTrigram = KUA_TO_TRIGRAM[kua];
  const kuaElement = TRIGRAM_ELEMENT[kuaTrigram];
  const lifeGroup = EAST_TRIGRAMS.includes(kuaTrigram) ? '東四命' : '西四命';

  // 五行統計（月支權重 2.0 反映月令旺衰，其餘干支各 1.0）
  const elementCounts: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const addEl = (el: WuXing, weight = 1) => {
    elementCounts[el] = Number((elementCounts[el] + weight).toFixed(1));
  };
  addEl(yearPillar.ganElement, 1);
  addEl(yearPillar.zhiElement, 1);
  addEl(monthPillar.ganElement, 1);
  addEl(monthPillar.zhiElement, 2);
  addEl(dayPillar.ganElement, 1);
  addEl(dayPillar.zhiElement, 1.2);
  addEl(hourPillar.ganElement, 1);
  addEl(hourPillar.zhiElement, 1);

  const dayMaster = dayPillar.gan;
  const dayMasterElement = dayPillar.ganElement;
  const resourceElement = WUXING_GENERATED_BY[dayMasterElement]; // 印星（生我）
  const outputElement = WUXING_GENERATES[dayMasterElement];      // 食傷（我生）
  const wealthElement = WUXING_CONTROLS[dayMasterElement];       // 財星（我剋）
  const officerElement = WUXING_CONTROLLED_BY[dayMasterElement]; // 官殺（剋我）

  const supportScore = elementCounts[dayMasterElement] + elementCounts[resourceElement];
  const drainScore =
    elementCounts[outputElement] + elementCounts[wealthElement] + elementCounts[officerElement];

  let strengthLabel: '偏旺' | '中和' | '偏弱';
  let favorableElements: WuXing[];
  let unfavorableElements: WuXing[];

  if (supportScore >= drainScore + 1.2) {
    strengthLabel = '偏旺';
    // 身旺喜剋洩耗（官殺、財星、食傷中擇最弱者優先）
    const candidates: WuXing[] = [wealthElement, officerElement, outputElement].sort(
      (a, b) => elementCounts[a] - elementCounts[b],
    );
    favorableElements = candidates.slice(0, 2);
    unfavorableElements = [dayMasterElement, resourceElement];
  } else if (drainScore >= supportScore + 1.2) {
    strengthLabel = '偏弱';
    // 身弱喜生扶（印星、比劫）
    favorableElements = [resourceElement, dayMasterElement];
    unfavorableElements = [officerElement, wealthElement];
  } else {
    strengthLabel = '中和';
    // 中和以補足全盤最缺之五行為主，輔以財星或印星
    const sortedAll = (['木', '火', '土', '金', '水'] as WuXing[]).sort(
      (a, b) => elementCounts[a] - elementCounts[b],
    );
    favorableElements = [sortedAll[0], sortedAll[1]];
    unfavorableElements = [sortedAll[4]];
  }

  // 計算個人命卦八方吉凶
  const auspiciousDirections: { direction: Direction8; star: ReturnType<typeof getBazhaiStar>; trigram: typeof kuaTrigram }[] = [];
  const inauspiciousDirections: { direction: Direction8; star: ReturnType<typeof getBazhaiStar>; trigram: typeof kuaTrigram }[] = [];

  for (const dir of DIRECTION_ORDER) {
    const trigram = DIRECTION_TRIGRAM[dir];
    const star = getBazhaiStar(kuaTrigram, trigram);
    if (STAR_META[star].nature === '吉') {
      auspiciousDirections.push({ direction: dir, star, trigram });
    } else {
      inauspiciousDirections.push({ direction: dir, star, trigram });
    }
  }

  // 依吉凶強度排序（生氣 > 延年 > 天醫 > 伏位）
  auspiciousDirections.sort((a, b) => STAR_META[b.star].score - STAR_META[a.star].score);
  inauspiciousDirections.sort((a, b) => STAR_META[a.star].score - STAR_META[b.star].score);

  const yearZhi = yearPillar.zhi;
  const zodiac = ZHI_ZODIAC[yearZhi] ?? toTraditional(lunar.getYearShengXiaoExact());

  // 天乙貴人（合併年干與日干）
  const nobleSet = new Set<string>([
    ...(TIANYI_NOBLE[yearPillar.gan] ?? []),
    ...(TIANYI_NOBLE[dayPillar.gan] ?? []),
  ]);

  const wenchangByYearGan = WENCHANG_BY_GAN[yearPillar.gan] ?? { branch: '巳', direction: '東南' };
  const wenchangByDayGan = WENCHANG_BY_GAN[dayPillar.gan] ?? { branch: '巳', direction: '東南' };

  const sanHeZodiacs = (ZHI_SANHE[yearZhi] ?? []).map((z) => ZHI_ZODIAC[z]);
  const liuHeZodiac = ZHI_ZODIAC[ZHI_LIUHE[yearZhi]] ?? '';
  const chongZodiac = ZHI_ZODIAC[ZHI_CHONG[yearZhi]] ?? '';
  const xingZodiacs = (ZHI_XING[yearZhi] ?? []).map((z) => ZHI_ZODIAC[z]);
  const haiZodiac = ZHI_ZODIAC[ZHI_HAI[yearZhi]] ?? '';

  const luckyColors = Array.from(
    new Set(favorableElements.flatMap((el) => WUXING_COLORS[el])),
  );
  const luckyNumbers = Array.from(
    new Set(favorableElements.flatMap((el) => WUXING_NUMBERS[el])),
  );

  const lunarDateText = toTraditional(
    `農曆 ${lunar.getYearInGanZhiExact()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
  );

  return {
    name: input.name?.trim() || '命主',
    gender: input.gender,
    solarDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    birthHour: hour,
    birthMinute: minute,
    shichen: hourToShichenLabel(hour),
    lunarDateText,
    zodiac,
    lichunYear,
    fourPillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    dayMaster,
    dayMasterElement,
    elementCounts,
    strengthLabel,
    favorableElements,
    unfavorableElements,
    kuaNumber: kua,
    kuaTrigram,
    kuaElement,
    lifeGroup,
    kuaNote,
    auspiciousDirections,
    inauspiciousDirections,
    nobleBranches: Array.from(nobleSet),
    wenchangByYearGan,
    wenchangByDayGan,
    sanHeZodiacs,
    liuHeZodiac,
    chongZodiac,
    xingZodiacs,
    haiZodiac,
    luckyColors,
    luckyNumbers,
  };
}
