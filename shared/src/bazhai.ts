import { calculatePersonalProfile } from './bazi.js';
import type {
  BazhaiAnalysisResult,
  BazhaiRequest,
  BazhaiSectorDetail,
  Direction8,
  Mountain24Info,
  Trigram,
  WuXing,
} from './types.js';
import {
  DIRECTION_ORDER,
  DIRECTION_TRIGRAM,
  EAST_TRIGRAMS,
  getBazhaiStar,
  OPPOSITE_DIRECTION,
  STAR_META,
  TRIGRAM_ELEMENT,
} from './trad.js';

interface RawMountain {
  name: string;
  centerDeg: number;
  trigram: Trigram;
  direction: Direction8;
  element: WuXing;
  yinYang: '陽' | '陰';
  category: '天干' | '地支' | '四維';
  description: string;
}

const RAW_MOUNTAINS_24: RawMountain[] = [
  { name: '子', centerDeg: 0, trigram: '坎', direction: '正北', element: '水', yinYang: '陰', category: '地支', description: '正北坎宮中山，水氣最純，主智慧、腎水與流動財源。' },
  { name: '癸', centerDeg: 15, trigram: '坎', direction: '正北', element: '水', yinYang: '陰', category: '天干', description: '坎宮右山（偏東北），陰水靈動，利文思與細水長流之財。' },
  { name: '丑', centerDeg: 30, trigram: '艮', direction: '東北', element: '土', yinYang: '陰', category: '地支', description: '艮宮左山，金庫濕土，主積蓄不動產與穩健聚財。' },
  { name: '艮', centerDeg: 45, trigram: '艮', direction: '東北', element: '土', yinYang: '陽', category: '四維', description: '東北艮宮中山，陽土厚重，主少男、文昌根基與靠山。' },
  { name: '寅', centerDeg: 60, trigram: '艮', direction: '東北', element: '木', yinYang: '陽', category: '地支', description: '艮宮右山，木氣萌發之地，主功名、生發與開創新局。' },
  { name: '甲', centerDeg: 75, trigram: '震', direction: '正東', element: '木', yinYang: '陽', category: '天干', description: '震宮左山，純陽喬木，主長男、事業衝勁與領導氣勢。' },
  { name: '卯', centerDeg: 90, trigram: '震', direction: '正東', element: '木', yinYang: '陰', category: '地支', description: '正東震宮中山，日出東方，主生機、人緣與活絡財氣。' },
  { name: '乙', centerDeg: 105, trigram: '震', direction: '正東', element: '木', yinYang: '陰', category: '天干', description: '震宮右山，柔韌花木，主文藝、溝通協調與靈活變通。' },
  { name: '辰', centerDeg: 120, trigram: '巽', direction: '東南', element: '土', yinYang: '陽', category: '地支', description: '巽宮左山，水庫濕土，主財庫蓄積與業務拓展。' },
  { name: '巽', centerDeg: 135, trigram: '巽', direction: '東南', element: '木', yinYang: '陰', category: '四維', description: '東南巽宮中山，風行草偃，主長女、名聲、文昌與利市三倍。' },
  { name: '巳', centerDeg: 150, trigram: '巽', direction: '東南', element: '火', yinYang: '陰', category: '地支', description: '巽宮右山，驛馬文明之火，主商貿往來與遠方貴人。' },
  { name: '丙', centerDeg: 165, trigram: '離', direction: '正南', element: '火', yinYang: '陽', category: '天干', description: '離宮左山，太陽陽火，主光明聲望、權威與高能見度。' },
  { name: '午', centerDeg: 180, trigram: '離', direction: '正南', element: '火', yinYang: '陰', category: '地支', description: '正南離宮中山，離明當空，主名譽、文化、美學與中女。' },
  { name: '丁', centerDeg: 195, trigram: '離', direction: '正南', element: '火', yinYang: '陰', category: '天干', description: '離宮右山，燈燭陰火，主文雅、長壽（南極壽星）與專精技藝。' },
  { name: '未', centerDeg: 210, trigram: '坤', direction: '西南', element: '土', yinYang: '陰', category: '地支', description: '坤宮左山，木庫燥土，主守成、倉儲與地產增值。' },
  { name: '坤', centerDeg: 225, trigram: '坤', direction: '西南', element: '土', yinYang: '陰', category: '四維', description: '西南坤宮中山，厚德載物，主女主人、包容力與家族和睦。' },
  { name: '申', centerDeg: 240, trigram: '坤', direction: '西南', element: '金', yinYang: '陽', category: '地支', description: '坤宮右山，傳送驛馬金，主行動力、貿易往來與改革。' },
  { name: '庚', centerDeg: 255, trigram: '兌', direction: '正西', element: '金', yinYang: '陽', category: '天干', description: '兌宮左山，剛健陽金，主武職、決斷力與財務紀律。' },
  { name: '酉', centerDeg: 270, trigram: '兌', direction: '正西', element: '金', yinYang: '陰', category: '地支', description: '正西兌宮中山，金氣純正，主口才、悅澤、金融與少女。' },
  { name: '辛', centerDeg: 285, trigram: '兌', direction: '正西', element: '金', yinYang: '陰', category: '天干', description: '兌宮右山，珠玉陰金，主精緻產業、審美、名貴與人緣。' },
  { name: '戌', centerDeg: 300, trigram: '乾', direction: '西北', element: '土', yinYang: '陽', category: '地支', description: '乾宮左山，火庫燥土，主權責、宗教哲學與遠見。' },
  { name: '乾', centerDeg: 315, trigram: '乾', direction: '西北', element: '金', yinYang: '陽', category: '四維', description: '西北乾宮中山，天門尊位，主男主人、領導威信、事業格局與貴人。' },
  { name: '亥', centerDeg: 330, trigram: '乾', direction: '西北', element: '水', yinYang: '陰', category: '地支', description: '乾宮右山，登明驛馬水，主智慧謀略、跨境發展與福澤。' },
  { name: '壬', centerDeg: 345, trigram: '坎', direction: '正北', element: '水', yinYang: '陽', category: '天干', description: '坎宮左山，江河陽水，主氣魄宏大、財源奔流與機敏應變。' },
];

export const MOUNTAINS_24: Mountain24Info[] = RAW_MOUNTAINS_24.map((m, idx) => {
  const startDeg = (m.centerDeg - 7.5 + 360) % 360;
  const endDeg = (m.centerDeg + 7.5) % 360;
  const opposite = RAW_MOUNTAINS_24[(idx + 12) % 24];
  return {
    ...m,
    index: idx,
    startDeg,
    endDeg,
    oppositeMountain: opposite.name,
    oppositeDirection: OPPOSITE_DIRECTION[m.direction],
  };
});

export const TRIGRAM_MOUNTAINS: Record<Trigram, string[]> = {
  坎: ['壬', '子', '癸'],
  艮: ['丑', '艮', '寅'],
  震: ['甲', '卯', '乙'],
  巽: ['辰', '巽', '巳'],
  離: ['丙', '午', '丁'],
  坤: ['未', '坤', '申'],
  兌: ['庚', '酉', '辛'],
  乾: ['戌', '乾', '亥'],
};

const HOUSE_DESCRIPTIONS: Record<Trigram, string> = {
  坎: '坐北朝南，屬「東四宅」，五行屬水。冬暖夏涼採光佳，旺智慧、流動財源與長遠發展，最適東四命（坎、離、震、巽命）居住。',
  離: '坐南朝北，屬「東四宅」，五行屬火。氣勢明朗、旺聲名、文化創意與高能見度，利事業名望，最適東四命居住。',
  震: '坐東朝西，屬「東四宅」，五行屬木。紫氣東來、生機勃勃，利創業打拚與開疆闢土，最適東四命居住。',
  巽: '坐東南朝西北，屬「東四宅」，五行屬木。溫潤生發，旺文昌、人脈與商貿財利，最適東四命居住。',
  乾: '坐西北朝東南，屬「西四宅」，五行屬金。格局尊貴穩健，利領導威信、事業權責與貴人提攜，最適西四命（乾、坤、艮、兌命）居住。',
  坤: '坐西南朝東北，屬「西四宅」，五行屬土。厚重包容，主家庭和睦、守財聚富與穩定發展，最適西四命居住。',
  艮: '坐東北朝西南，屬「西四宅」，五行屬土。氣場沉穩踏實，利積蓄資產、文教研究與後代子孫，最適西四命居住。',
  兌: '坐西朝東，屬「西四宅」，五行屬金。靈動悅澤，旺口才、金融投資、服務業與人際桃花，最適西四命居住。',
};

export function normalizeDegree(deg: number): number {
  const n = deg % 360;
  return n < 0 ? n + 360 : n;
}

export function degreeToMountain24(deg: number): Mountain24Info {
  const d = normalizeDegree(deg);
  const idx = Math.floor(((d + 7.5) % 360) / 15);
  return MOUNTAINS_24[idx];
}

export function findMountain24(name: string): Mountain24Info | undefined {
  const clean = name.trim().replace(/山$/, '');
  return MOUNTAINS_24.find((m) => m.name === clean);
}

/**
 * 檢查是否落在大空亡（八卦界線 ±1.5°）或小空亡（二十四山界線 ±1.0°）
 */
export function checkKongWang(deg: number): { level: 'none' | 'small' | 'big'; message: string } {
  const d = normalizeDegree(deg);
  const bigBoundaries = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  for (const b of bigBoundaries) {
    const diff = Math.min(Math.abs(d - b), 360 - Math.abs(d - b));
    if (diff <= 1.5) {
      return {
        level: 'big',
        message: `測得度數 ${d.toFixed(1)}° 鄰近八卦交界（${b}°）±1.5°，屬羅盤「大空亡」騎縫線，氣場較駁雜；建議以羅盤多點複測（離金屬家電至少 1 公尺）確認坐山歸屬。`,
      };
    }
  }
  // 每 15° 一個山界：7.5, 22.5, 37.5, ...
  const mod = (d + 7.5) % 15;
  const distToEdge = Math.min(mod, 15 - mod);
  if (distToEdge <= 1.0) {
    return {
      level: 'small',
      message: `測得度數 ${d.toFixed(1)}° 接近二十四山分界線（±1°），屬「小空亡」兼向邊緣，實務上建議確認兼山吉凶並複測羅盤磁偏角。`,
    };
  }
  return {
    level: 'none',
    message: `度數 ${d.toFixed(1)}° 落於正針正向區間，卦氣純正無空亡騎縫之虞。`,
  };
}

export function analyzeBazhai(req: BazhaiRequest): BazhaiAnalysisResult {
  let inputDegree: number;
  if (typeof req.degree === 'number' && !Number.isNaN(req.degree)) {
    inputDegree = normalizeDegree(req.degree);
  } else if (req.mountain) {
    const found = findMountain24(req.mountain);
    if (!found) {
      throw new Error(`找不到指定的二十四山方位：${req.mountain}`);
    }
    inputDegree = found.centerDeg;
  } else {
    inputDegree = 0; // 預設坐子向午
  }

  const sittingDegree =
    req.inputMode === 'facing' ? normalizeDegree(inputDegree + 180) : inputDegree;
  const facingDegree = normalizeDegree(sittingDegree + 180);

  const sittingMountain = degreeToMountain24(sittingDegree);
  const facingMountain = degreeToMountain24(facingDegree);
  const kongWangWarning = checkKongWang(sittingDegree);

  const houseTrigram = sittingMountain.trigram;
  const houseName = `${houseTrigram}宅（坐${sittingMountain.name}向${facingMountain.name}）`;
  const houseGroup = EAST_TRIGRAMS.includes(houseTrigram) ? '東四宅' : '西四宅';
  const houseElement = TRIGRAM_ELEMENT[houseTrigram];

  const personProfile = req.person ? calculatePersonalProfile(req.person) : undefined;

  const sectors: BazhaiSectorDetail[] = DIRECTION_ORDER.map((dir) => {
    const trigram = DIRECTION_TRIGRAM[dir];
    const houseStar = getBazhaiStar(houseTrigram, trigram);
    const meta = STAR_META[houseStar];

    let personStar: BazhaiSectorDetail['personStar'];
    let personStarNature: BazhaiSectorDetail['personStarNature'];
    let combinedVerdict: BazhaiSectorDetail['combinedVerdict'];

    if (personProfile) {
      personStar = getBazhaiStar(personProfile.kuaTrigram, trigram);
      personStarNature = STAR_META[personStar].nature;
      if (meta.nature === '吉' && personStarNature === '吉') {
        combinedVerdict = '宅命雙吉（首選黃金方）';
      } else if (meta.nature === '吉' && personStarNature === '凶') {
        combinedVerdict = '宅吉命凶（可用需調和）';
      } else if (meta.nature === '凶' && personStarNature === '吉') {
        combinedVerdict = '宅凶命吉（以命補宅）';
      } else {
        combinedVerdict = '宅命雙凶（宜作衛浴儲藏並化煞）';
      }
    }

    return {
      direction: dir,
      trigram,
      trigramElement: TRIGRAM_ELEMENT[trigram],
      mountains: TRIGRAM_MOUNTAINS[trigram],
      houseStar,
      houseStarNature: meta.nature,
      starAlias: meta.alias,
      starElement: meta.element,
      score: meta.score,
      meaning: meta.meaning,
      suitableRooms: meta.suitableRooms,
      remedies: meta.remedies,
      personStar,
      personStarNature,
      combinedVerdict,
    };
  });

  let compatibility: BazhaiAnalysisResult['compatibility'];
  if (personProfile) {
    const matched =
      (personProfile.lifeGroup === '東四命' && houseGroup === '東四宅') ||
      (personProfile.lifeGroup === '西四命' && houseGroup === '西四宅');

    const bestDirections = sectors
      .filter((s) => s.personStarNature === '吉')
      .sort((a, b) => {
        const aScore = (a.houseStarNature === '吉' ? 50 : 0) + STAR_META[a.personStar!].score;
        const bScore = (b.houseStarNature === '吉' ? 50 : 0) + STAR_META[b.personStar!].score;
        return bScore - aScore;
      })
      .map((s) => s.direction);

    if (matched) {
      compatibility = {
        matched: true,
        title: `宅命相配（${personProfile.lifeGroup} 居 ${houseGroup}・上吉格局）`,
        summary: `${personProfile.name}為「${personProfile.kuaTrigram}命（${personProfile.lifeGroup}）」，此宅為「${houseTrigram}宅（${houseGroup}）」，宅命同氣相求，四吉方高度重疊！建議將主臥、書桌、神明桌優先安排於雙吉方位（${bestDirections.slice(0, 3).join('、')}）。`,
        adjustmentTips: [
          `首選「${bestDirections[0]}」與「${bestDirections[1]}」作為主臥或核心工作區，最能引動貴人與財氣。`,
          '宅內四凶方（絕命、五鬼、六煞、禍害）剛好適合作為衛浴、儲藏室或廚房（壓煞），達到「吉方宜動、凶方宜靜」的八宅精髓。',
        ],
        bestDirections,
      };
    } else {
      compatibility = {
        matched: false,
        title: `宅命不配（${personProfile.lifeGroup} 居 ${houseGroup}・需以「命」調「宅」）`,
        summary: `${personProfile.name}為「${personProfile.kuaTrigram}命（${personProfile.lifeGroup}）」，但此宅為「${houseTrigram}宅（${houseGroup}）」。八宅明鏡講求「宅命不配，以床、門、灶化解」，不代表不能住，而是要優先依「個人本命四吉方」來決定房間與床頭/座位朝向！`,
        adjustmentTips: [
          `【第一要：選房與安床】優先選擇位於您本命吉方「${bestDirections.slice(0, 2).join('、')}」的房間，並讓睡覺床頭或辦公桌朝向本命「生氣 / 天醫 / 延年」方。`,
          '【第二要：玄關轉氣】若大門開在個人凶方，可在玄關設屏風、門簾或置放常綠植物導引氣流，使入室動線折向個人吉方。',
          '【第三要：安灶壓煞】瓦斯爐/電磁爐可安於宅之凶方，但爐口開關（或操作面向）對準個人吉方納氣。',
          '【五行通關】以五行相生色系緩衝宅卦與命卦之氣，保持空間明亮通風，切忌在宅凶方堆置雜物。',
        ],
        bestDirections,
      };
    }
  }

  let doorSummary: BazhaiAnalysisResult['doorSummary'];
  if (req.doorDirection) {
    const doorTrigram = DIRECTION_TRIGRAM[req.doorDirection];
    const starAtDoor = getBazhaiStar(houseTrigram, doorTrigram);
    const meta = STAR_META[starAtDoor];
    doorSummary = {
      doorDirection: req.doorDirection,
      starAtDoor,
      assessment:
        meta.nature === '吉'
          ? `大門開於「${req.doorDirection}」，落於此宅「${starAtDoor}（${meta.alias}）」吉方！大門為全宅納氣之口，開吉門則旺氣自來，務必保持門口寬敞明亮、鞋櫃整齊無異味。`
          : `大門開於「${req.doorDirection}」，落於此宅「${starAtDoor}（${meta.alias}）」凶方。八宅明鏡建議於玄關加設屏風/長明燈、鋪設相生色系地墊，或搭配五帝錢／天然葫蘆化解煞氣，以轉氣納吉。`,
    };
  }

  return {
    inputDegree,
    sittingDegree,
    facingDegree,
    sittingMountain,
    facingMountain,
    kongWangWarning,
    houseTrigram,
    houseName,
    houseGroup,
    houseElement,
    houseDescription: HOUSE_DESCRIPTIONS[houseTrigram],
    sectors,
    personProfile,
    compatibility,
    doorSummary,
  };
}
