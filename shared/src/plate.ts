import { calculatePersonalProfile } from './bazi.js';
import type {
  BazhaiStar,
  DigitPairAnalysis,
  PersonalProfile,
  PhoneGoal,
  PlateAnalysisResult,
  PlateRequest,
  PlateScoreResult,
  Trigram,
} from './types.js';
import {
  getBazhaiStar,
  STAR_META,
  TRIGRAM_ELEMENT,
  WUXING_CONTROLLED_BY,
  WUXING_GENERATES,
} from './trad.js';

interface PairMeta {
  star: BazhaiStar;
  level: 1 | 2 | 3 | 4;
  meaning: string;
}

/**
 * 游年星訣（八星數字磁場）完整對照表
 * 四吉星：生氣、天醫、延年、伏位
 * 四凶星：絕命、五鬼、六煞、禍害
 */
const PAIR_TABLE: Record<string, PairMeta> = {
  // 生氣（貴人、樂觀、生機、轉機）
  '14': { star: '生氣', level: 1, meaning: '一級生氣：大貴人運、樂觀開朗、遇難呈祥、人脈財源通達。' },
  '41': { star: '生氣', level: 1, meaning: '一級生氣：貴人相助、思緒靈活、行車與事業皆得順緣。' },
  '67': { star: '生氣', level: 2, meaning: '二級生氣：人緣佳、好相處、常有意外助力與好機會。' },
  '76': { star: '生氣', level: 2, meaning: '二級生氣：和氣生財、心態從容、化險為夷。' },
  '39': { star: '生氣', level: 3, meaning: '三級生氣：溫和貴人、思路清明、平順進展。' },
  '93': { star: '生氣', level: 3, meaning: '三級生氣：文雅貴人、溝通順暢、漸入佳境。' },
  '28': { star: '生氣', level: 4, meaning: '四級生氣：細水長流之貴人緣、心平氣和。' },
  '82': { star: '生氣', level: 4, meaning: '四級生氣：穩定小貴人、緩步上揚。' },

  // 天醫（財富、智慧、正桃花、健康）
  '13': { star: '天醫', level: 1, meaning: '一級天醫：大財富星、聰明善決策、財庫豐盈與福慧雙全。' },
  '31': { star: '天醫', level: 1, meaning: '一級天醫：正財旺、資質佳、身心安泰與財源廣進。' },
  '68': { star: '天醫', level: 2, meaning: '二級天醫：財源穩健、氣質誠懇、能聚財守業。' },
  '86': { star: '天醫', level: 2, meaning: '二級天醫：踏實進財、理財有道、人緣誠摯。' },
  '49': { star: '天醫', level: 3, meaning: '三級天醫：中財星、才智出眾、穩中求富。' },
  '94': { star: '天醫', level: 3, meaning: '三級天醫：智慧生財、文財順遂。' },
  '27': { star: '天醫', level: 4, meaning: '四級天醫：小財不斷、細膩謹慎、逢凶有解。' },
  '72': { star: '天醫', level: 4, meaning: '四級天醫：靈活進財、平順聚福。' },

  // 延年（專業、領導、事業、穩健、守財、行車沉穩）
  '19': { star: '延年', level: 1, meaning: '一級延年：強大領導力、專業權威、駕馭掌控力極佳、事業長虹。' },
  '91': { star: '延年', level: 1, meaning: '一級延年：責任感強、守財穩固、作風果斷有擔當。' },
  '78': { star: '延年', level: 2, meaning: '二級延年：專業能力優異、處事條理分明、長久安穩。' },
  '87': { star: '延年', level: 2, meaning: '二級延年：穩重可靠、壓力抗性強、行車沉著。' },
  '34': { star: '延年', level: 3, meaning: '三級延年：柔和專業、管理細膩、持家理財得宜。' },
  '43': { star: '延年', level: 3, meaning: '三級延年：穩健自律、進退有度。' },
  '26': { star: '延年', level: 4, meaning: '四級延年：溫和理財、踏實守成、安全感佳。' },
  '62': { star: '延年', level: 4, meaning: '四級延年：細心穩重、長遠安康。' },

  // 伏位（蓄勢、平穩、等待、延續）
  '11': { star: '伏位', level: 1, meaning: '一級伏位：蓄勢待發、耐心沉穩、保守安全。' },
  '22': { star: '伏位', level: 1, meaning: '一級伏位：細膩踏實、按部就班、穩中求進。' },
  '88': { star: '伏位', level: 2, meaning: '二級伏位：厚積薄發、穩定守成、財氣延續。' },
  '99': { star: '伏位', level: 2, meaning: '二級伏位：長久持續、毅力堅定。' },
  '66': { star: '伏位', level: 3, meaning: '三級伏位：順勢延續、平穩無波。' },
  '77': { star: '伏位', level: 3, meaning: '三級伏位：謹慎思考、穩定蓄能。' },
  '33': { star: '伏位', level: 4, meaning: '四級伏位：平和安定、小步累積。' },
  '44': { star: '伏位', level: 4, meaning: '四級伏位：保守謹慎、靜待時機。' },
  '00': { star: '伏位', level: 4, meaning: '空伏位：氣場內斂隱藏，宜有吉星引動。' },
  '55': { star: '伏位', level: 3, meaning: '顯伏位：氣場強化顯露，視前後星曜定吉凶。' },

  // 絕命（大起大落、衝動、投資拼搏、官非意外）
  '12': { star: '絕命', level: 1, meaning: '一級絕命：敢衝敢拚、兩極分化，容易急躁衝動，車牌宜配天醫化解。' },
  '21': { star: '絕命', level: 1, meaning: '一級絕命：行動極快但易耗財起落，行車須防搶快。' },
  '69': { star: '絕命', level: 2, meaning: '二級絕命：果敢重義氣，但易招官非或突發破費。' },
  '96': { star: '絕命', level: 2, meaning: '二級絕命：好勝心強，須防投資與行車過急。' },
  '48': { star: '絕命', level: 3, meaning: '三級絕命：執著直接，理財與情緒宜放慢節奏。' },
  '84': { star: '絕命', level: 3, meaning: '三級絕命：易大起大落，宜有天醫收尾穩住。' },
  '37': { star: '絕命', level: 4, meaning: '四級絕命：小幅波動與衝動消費，整體較輕。' },
  '73': { star: '絕命', level: 4, meaning: '四級絕命：思路跳躍，宜穩健控速。' },

  // 五鬼（多變、聰明、血光車關、突發變動）
  '18': { star: '五鬼', level: 1, meaning: '一級五鬼：點子多但極易突發變故，用於車牌須特別防範意外血光。' },
  '81': { star: '五鬼', level: 1, meaning: '一級五鬼：思維敏銳卻心神不寧，車牌最忌無制化之大五鬼。' },
  '79': { star: '五鬼', level: 2, meaning: '二級五鬼：變動頻繁、易走偏鋒或夜間行車疲勞。' },
  '97': { star: '五鬼', level: 2, meaning: '二級五鬼：瞬息萬變、破財耗神，須以生氣＋天醫＋延年制化。' },
  '36': { star: '五鬼', level: 3, meaning: '三級五鬼：想法多變、易生突發插曲。' },
  '63': { star: '五鬼', level: 3, meaning: '三級五鬼：主不定與反覆，宜避開結尾。' },
  '24': { star: '五鬼', level: 4, meaning: '四級五鬼：輕度變動與疑慮，忌疊加其他凶星。' },
  '42': { star: '五鬼', level: 4, meaning: '四級五鬼：小幅波折，行車注意專注。' },

  // 六煞（人際糾紛、猶豫、偏桃花、情緒敏感）
  '16': { star: '六煞', level: 1, meaning: '一級六煞：外緣桃花旺但易生人際糾葛與猶豫不決。' },
  '61': { star: '六煞', level: 1, meaning: '一級六煞：情感細膩卻易煩憂耗神，宜用延年制化。' },
  '47': { star: '六煞', level: 2, meaning: '二級六煞：重視門面人際，但易因他人事煩心。' },
  '74': { star: '六煞', level: 2, meaning: '二級六煞：心思多變、決斷易受情緒牽動。' },
  '38': { star: '六煞', level: 3, meaning: '三級六煞：敏感多慮，人際溝通須明快。' },
  '83': { star: '六煞', level: 3, meaning: '三級六煞：易生小誤會，延年星可有效壓制。' },
  '29': { star: '六煞', level: 4, meaning: '四級六煞：輕微糾結與人情耗費。' },
  '92': { star: '六煞', level: 4, meaning: '四級六煞：溫和偏桃花，宜有延年定心。' },

  // 禍害（口舌、是非、小病痛、擦撞小損）
  '17': { star: '禍害', level: 1, meaning: '一級禍害：口才犀利但易招口舌爭執與小意外擦撞，宜配生氣化解。' },
  '71': { star: '禍害', level: 1, meaning: '一級禍害：直言易起紛爭，行車忌路怒爭道。' },
  '89': { star: '禍害', level: 2, meaning: '二級禍害：愛面子、易因小事耗損精力或口角。' },
  '98': { star: '禍害', level: 2, meaning: '二級禍害：言語直接易生摩擦，需生氣星潤滑。' },
  '46': { star: '禍害', level: 3, meaning: '三級禍害：偶發碎念或小耗損，影響中等。' },
  '64': { star: '禍害', level: 3, meaning: '三級禍害：小口舌是非，宜保持和氣。' },
  '23': { star: '禍害', level: 4, meaning: '四級禍害：輕微口舌或小毛病，無大礙但仍不及吉星。' },
  '32': { star: '禍害', level: 4, meaning: '四級禍害：小幅波折，配吉星即可安穩。' },
};

/** 先天八卦數：1乾、2兌、3離、4震、5巽、6坎、7艮、8坤 */
const XIANTIAN_TRIGRAM: Record<number, Trigram> = {
  1: '乾',
  2: '兌',
  3: '離',
  4: '震',
  5: '巽',
  6: '坎',
  7: '艮',
  8: '坤',
};

function toXiantianTrigram(num: number): Trigram {
  const r = num % 8;
  return XIANTIAN_TRIGRAM[r === 0 ? 8 : r];
}

function letterToNumber(ch: string): number {
  const code = ch.toUpperCase().charCodeAt(0);
  if (code >= 65 && code <= 90) return code - 64; // A=1..Z=26
  return 0;
}

/**
 * 解析數字串為八星磁場序列（完整處理 0 與 5 的橋接/隱藏/強化規則）
 */
function parseDigitPairs(digits: string): DigitPairAnalysis[] {
  const chars = digits.split('');
  if (chars.length < 2) return [];

  const pairs: DigitPairAnalysis[] = [];
  let i = 0;

  while (i < chars.length - 1) {
    const first = chars[i];
    let j = i + 1;
    let hasFive = false;
    let hasZero = false;

    // 若中間夾 5 或 0，往後找下一個非 0/5 數字進行橋接（如 154 -> 14 強化生氣；103 -> 13 隱藏天醫）
    if (first !== '0' && first !== '5') {
      while (j < chars.length && (chars[j] === '5' || chars[j] === '0')) {
        if (chars[j] === '5') hasFive = true;
        if (chars[j] === '0') hasZero = true;
        j++;
      }
      if (j < chars.length) {
        const second = chars[j];
        const raw = chars.slice(i, j + 1).join('');
        const eff = `${first}${second}`;
        const meta = PAIR_TABLE[eff] ?? {
          star: '伏位' as BazhaiStar,
          level: 3 as const,
          meaning: '伏位延續。',
        };
        let extra = '';
        if (hasFive) extra += '（中夾 5，能量顯現加倍！）';
        if (hasZero) extra += '（中夾 0，能量偏隱性或緩慢發酵）';
        pairs.push({
          raw,
          effectivePair: eff,
          star: meta.star,
          nature: STAR_META[meta.star].nature,
          level: meta.level,
          hasFiveAmplifier: hasFive,
          hasZeroHidden: hasZero,
          meaning: meta.meaning + extra,
        });
        i = j;
        continue;
      } else {
        // 結尾全為 0 或 5 -> 視為對前數的伏位延續
        const raw = chars.slice(i).join('');
        const isZeroEnd = chars[chars.length - 1] === '0';
        pairs.push({
          raw,
          effectivePair: `${first}${first}`,
          star: '伏位',
          nature: '吉',
          level: 3,
          hasFiveAmplifier: hasFive,
          hasZeroHidden: hasZero || isZeroEnd,
          meaning: isZeroEnd
            ? '尾數逢 0：伏位空轉，雖平緩但較不易聚氣留財。'
            : '尾數逢 5：伏位顯強，延續前組磁場力道。',
        });
        break;
      }
    } else {
      // 開頭即為 0 或 5
      const raw = `${chars[i]}${chars[i + 1]}`;
      const isZero = first === '0';
      pairs.push({
        raw,
        effectivePair: isZero ? '00' : '55',
        star: '伏位',
        nature: '吉',
        level: 4,
        hasFiveAmplifier: !isZero,
        hasZeroHidden: isZero,
        meaning: isZero
          ? '前導含 0：起氣偏隱斂，能量由後續數字主導。'
          : '前導含 5：起氣顯強，凸顯後續數字特質。',
      });
      i++;
    }
  }

  return pairs;
}

function formatTaiwanPhone(digits: string): string {
  if (digits.length === 10 && digits.startsWith('09')) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return digits;
}

export function evaluateSinglePlate(
  rawPlate: string,
  personProfile: PersonalProfile,
  purpose: 'car' | 'phone' | 'general',
  phoneGoal: PhoneGoal = 'balanced',
): PlateScoreResult {
  const cleaned = rawPlate.trim().toUpperCase();
  const lettersOnly = cleaned.replace(/[^A-Z]/g, '');
  const digitsOnly = cleaned.replace(/[^0-9]/g, '');
  const isTaiwanMobile = purpose === 'phone' && digitsOnly.length === 10 && digitsOnly.startsWith('09');
  const displayPlate = lettersOnly
    ? `${lettersOnly}-${digitsOnly}`
    : isTaiwanMobile
      ? formatTaiwanPhone(digitsOnly)
      : digitsOnly;

  // ====== 維度一：八星數字磁場 ======
  // 台灣手機 09 開頭為電信固定識別碼，依游年星訣實務略過前兩碼「09」，以「後 8 碼」為核心磁場
  const effectiveDigitsForPairs = isTaiwanMobile ? digitsOnly.slice(2) : digitsOnly;
  const pairs = parseDigitPairs(effectiveDigitsForPairs);
  const starCounts: Record<BazhaiStar, number> = {
    生氣: 0,
    天醫: 0,
    延年: 0,
    伏位: 0,
    絕命: 0,
    五鬼: 0,
    六煞: 0,
    禍害: 0,
  };

  let magneticScore = 62;
  const resolutions: string[] = [];
  const warnings: string[] = [];

  for (let idx = 0; idx < pairs.length; idx++) {
    const p = pairs[idx];
    starCounts[p.star]++;
    const levelFactor = 5 - p.level; // level 1 -> 4, level 4 -> 1
    const isLast = idx === pairs.length - 1;
    const endWeight = isLast ? 1.35 : 1.0;

    const zeroFactor = p.hasZeroHidden ? 0.72 : 1.0;
    const fiveFactor = p.hasFiveAmplifier ? 1.15 : 1.0;

    // 手機需求目標加權係數
    const goalBoost = (star: BazhaiStar): number => {
      if (purpose !== 'phone') return 1.0;
      if (phoneGoal === 'wealth' && (star === '天醫' || star === '生氣')) return 1.2;
      if (phoneGoal === 'career' && (star === '延年' || star === '天醫')) return 1.2;
      if (phoneGoal === 'romance' && (star === '生氣' || star === '天醫')) return 1.18;
      if (phoneGoal === 'study' && (star === '生氣' || star === '伏位' || star === '延年')) return 1.18;
      return 1.0;
    };

    if (p.star === '生氣') {
      magneticScore += (9 + levelFactor * 2.2) * endWeight * fiveFactor * zeroFactor * goalBoost('生氣');
    } else if (p.star === '天醫') {
      magneticScore += (10 + levelFactor * 2.4) * endWeight * fiveFactor * zeroFactor * goalBoost('天醫');
    } else if (p.star === '延年') {
      magneticScore += (9.5 + levelFactor * 2.2) * endWeight * fiveFactor * zeroFactor * goalBoost('延年');
    } else if (p.star === '伏位') {
      magneticScore += (p.hasZeroHidden ? -2 : 4 * goalBoost('伏位')) * endWeight;
    } else if (p.star === '五鬼') {
      const carPenalty = purpose === 'car' ? 1.35 : 1.05;
      magneticScore -= (11 + levelFactor * 2.5) * endWeight * carPenalty * (p.hasFiveAmplifier ? 1.2 : 1);
    } else if (p.star === '絕命') {
      const carPenalty = purpose === 'car' ? 1.25 : 1.0;
      magneticScore -= (10 + levelFactor * 2.2) * endWeight * carPenalty * (p.hasFiveAmplifier ? 1.15 : 1);
    } else if (p.star === '六煞') {
      const romancePenalty = purpose === 'phone' && phoneGoal === 'romance' ? 1.15 : 1.0;
      magneticScore -= (7.5 + levelFactor * 1.8) * endWeight * romancePenalty;
    } else if (p.star === '禍害') {
      magneticScore -= (8 + levelFactor * 1.8) * endWeight;
    }
  }

  // 檢核游年星訣「制化組合（逢凶化吉）」
  const starSeq = pairs.map((p) => p.star);
  for (let i = 0; i < starSeq.length - 1; i++) {
    const cur = starSeq[i];
    const next = starSeq[i + 1];
    const next2 = starSeq[i + 2];

    if (cur === '絕命' && next === '天醫') {
      magneticScore += 14;
      resolutions.push('【絕命＋天醫】以天醫制化絕命：敢衝敢拚又懂得把成果化為實質財富，屬高爆發致富格。');
    }
    if (cur === '六煞' && next === '延年') {
      magneticScore += 11;
      resolutions.push('【六煞＋延年】以延年壓制六煞：人緣靈活且能理性控場，化解情感與人際紛擾。');
    }
    if (cur === '禍害' && next === '生氣') {
      magneticScore += next2 === '延年' ? 14 : 11;
      resolutions.push(
        next2 === '延年'
          ? '【禍害＋生氣＋延年】貴人化口舌再以專業服人：轉口才為說服力與實績！'
          : '【禍害＋生氣】貴人潤滑口舌：化是非為好人緣與說服力，溝通順暢。',
      );
    }
    if (cur === '五鬼' && next === '生氣' && (next2 === '天醫' || next2 === '延年')) {
      magneticScore += 15;
      resolutions.push('【五鬼＋生氣＋天醫/延年】經典制五鬼局：將突發變數轉化為創意、貴人與財富！');
    }
    if (cur === '生氣' && next === '天醫') {
      magneticScore += 10;
      resolutions.push('【生氣＋天醫】貴人帶財黃金組合：出門遇貴人、業務與正偏財源源不絕。');
    }
    if (cur === '天醫' && next === '延年') {
      magneticScore += 10;
      resolutions.push('【天醫＋延年】聚財守庫大吉組合：賺得到更能守得住，行車與事業皆沉穩。');
    }
    if (cur === '生氣' && next === '延年') {
      magneticScore += 8;
      resolutions.push('【生氣＋延年】貴人提攜升遷格：得力助推且具專業掌控力。');
    }
  }

  // 檢核尾數收氣（選號極重視最後一組磁場）
  const lastPair = pairs[pairs.length - 1];
  if (lastPair) {
    if (lastPair.star === '五鬼') {
      magneticScore -= purpose === 'car' ? 12 : 8;
      warnings.push(
        purpose === 'car'
          ? `尾數落「五鬼（${lastPair.raw}）」且無後續吉星制化，車牌選號最忌五鬼收尾，易招突發車關或夜間疲勞。`
          : `尾數落「五鬼（${lastPair.raw}）」，氣場收尾多變不穩。`,
      );
    } else if (lastPair.star === '絕命') {
      magneticScore -= purpose === 'car' ? 10 : 7;
      warnings.push(
        purpose === 'car'
          ? `尾數落「絕命（${lastPair.raw}）」無天醫化解，行車容易急躁搶快或破財維修。`
          : `尾數落「絕命（${lastPair.raw}）」，結尾起伏過大不易守成。`,
      );
    } else if (lastPair.star === '禍害') {
      warnings.push(
        purpose === 'phone'
          ? `尾數見「禍害（${lastPair.raw}）」，通話溝通容易有口角是非或客訴耗神。`
          : `尾數見「禍害（${lastPair.raw}）」，容易有小擦撞或口角耗損。`,
      );
    } else if (lastPair.star === '六煞') {
      warnings.push(
        purpose === 'phone'
          ? `尾數見「六煞（${lastPair.raw}）」，容易情緒煩躁、猶豫或招偏桃花糾紛。`
          : `尾數見「六煞（${lastPair.raw}）」，容易情緒煩躁或人際小糾紛。`,
      );
    }
  }

  if (digitsOnly.endsWith('0')) {
    magneticScore -= 5;
    warnings.push('號碼以 0 結尾，游年數理主氣場偏空轉，守財聚氣力道略減。');
  }

  // 台灣車牌常見民俗避諱小提醒（4 不必然凶，依磁場為主，但提醒參考）
  if (digitsOnly.includes('444') || digitsOnly.includes('4444')) {
    warnings.push('連續多組 4（伏位重複），台灣民俗較忌諧音，若在意觀感可改選 8/9/6/3 組合。');
  }

  magneticScore = Math.max(5, Math.min(100, Math.round(magneticScore)));

  // ====== 維度二：號碼起八卦 ＋ 個人三元命卦大遊年 ======
  const letterSum = lettersOnly.split('').reduce((acc, ch) => acc + letterToNumber(ch), 0);
  const digitArr = digitsOnly.split('').map((d) => Number(d));
  const half = Math.ceil(digitArr.length / 2);
  const upperRaw = letterSum + digitArr.slice(0, half).reduce((a, b) => a + b, 0);
  const lowerRaw = digitArr.slice(half).reduce((a, b) => a + b, 0) || upperRaw;
  const totalRaw = upperRaw + lowerRaw;

  const upperTrigram = toXiantianTrigram(upperRaw || 8);
  const lowerTrigram = toXiantianTrigram(lowerRaw || 8);
  const movingLine = (totalRaw % 6) || 6;
  // 以「下卦」為號碼體卦（若無字母則看整體和數卦與下卦呼應）
  const plateTrigram = lowerTrigram;
  const plateElement = TRIGRAM_ELEMENT[plateTrigram];

  const relationStar = getBazhaiStar(personProfile.kuaTrigram, plateTrigram);
  const relationNature = STAR_META[relationStar].nature;

  let guaScore = relationNature === '吉' ? 76 : 42;
  if (relationStar === '生氣') guaScore = 94;
  else if (relationStar === '天醫') guaScore = 90;
  else if (relationStar === '延年') guaScore = 92;
  else if (relationStar === '伏位') guaScore = 76;
  else if (relationStar === '禍害') guaScore = 44;
  else if (relationStar === '六煞') guaScore = 40;
  else if (relationStar === '五鬼') guaScore = 26;
  else if (relationStar === '絕命') guaScore = 22;

  let elementMatch: PlateScoreResult['guaAnalysis']['elementMatch'];
  if (
    personProfile.favorableElements.includes(plateElement) ||
    WUXING_GENERATES[plateElement] === personProfile.kuaElement
  ) {
    elementMatch = '相生大吉';
    guaScore = Math.min(100, guaScore + 8);
  } else if (plateElement === personProfile.kuaElement || plateElement === personProfile.dayMasterElement) {
    elementMatch = '比和助力';
    guaScore = Math.min(100, guaScore + 4);
  } else if (
    WUXING_CONTROLLED_BY[personProfile.kuaElement] === plateElement &&
    !personProfile.favorableElements.includes(plateElement)
  ) {
    elementMatch = '相剋宜慎';
    guaScore = Math.max(10, guaScore - 8);
  } else {
    elementMatch = '洩耗平穩';
  }

  const guaSummary = `號碼起卦得「上${upperTrigram}下${lowerTrigram}（動第${movingLine}爻）」，主卦為「${plateTrigram}（${plateElement}）」。與${personProfile.name}的本命「${personProfile.kuaTrigram}命（${personProfile.lifeGroup}）」行大遊年得「${relationStar}（${relationNature}）」，五行呈「${elementMatch}」。`;

  // ====== 綜合加權評分（60% 八星磁場 + 40% 命卦起卦游年） ======
  const totalScore = Math.max(5, Math.min(100, Math.round(magneticScore * 0.6 + guaScore * 0.4)));

  let tier: PlateScoreResult['tier'];
  if (totalScore >= 86) tier = '上上大吉';
  else if (totalScore >= 75) tier = '上吉';
  else if (totalScore >= 64) tier = '中吉';
  else if (totalScore >= 50) tier = '平';
  else tier = '慎選';

  const auspiciousStarsFound = (['生氣', '天醫', '延年'] as BazhaiStar[]).filter(
    (s) => starCounts[s] > 0,
  );
  const overallComment =
    tier === '上上大吉' || tier === '上吉'
      ? `首選良號！數字磁場匯聚「${auspiciousStarsFound.join('、') || '吉星'}」，且起卦與您「${personProfile.kuaTrigram}命」成「${relationStar}」，${purpose === 'car' ? '行車安穩又助貴人財運' : '助旺個人運勢與財庫'}。`
      : tier === '中吉'
        ? `中上平順之選，整體無重大硬傷；若想追求更佳助益，可優先挑選綜合分數 75 分以上且吉星收尾的號碼。`
        : `此號碼凶星比重較高或與本命卦氣相背（命卦落「${relationStar}」），${purpose === 'car' ? '用於車牌建議慎重避開' : '建議改選排行榜前段號碼'}。`;

  return {
    plate: displayPlate,
    digits: digitsOnly,
    prefix: lettersOnly,
    totalScore,
    tier,
    magneticScore,
    guaScore,
    pairs,
    starCounts,
    resolutions,
    warnings,
    guaAnalysis: {
      upperTrigram,
      lowerTrigram,
      movingLine,
      plateTrigram,
      plateElement,
      relationStar,
      relationNature,
      elementMatch,
      summary: guaSummary,
    },
    overallComment,
  };
}

export function analyzePlates(req: PlateRequest): PlateAnalysisResult {
  const personProfile = calculatePersonalProfile(req.person);
  const rawPrefix = (req.prefix ?? '').trim().toUpperCase();
  const prefix =
    req.purpose === 'phone'
      ? rawPrefix.replace(/[^0-9]/g, '')
      : rawPrefix.replace(/[^A-Z]/g, '');
  const phoneGoal: PhoneGoal = req.phoneGoal ?? 'balanced';
  const limit = Math.max(1, Math.min(100, req.limit ?? 30));

  const targetPlates: string[] = [];

  if (req.mode === 'candidates') {
    const rawList = req.candidates ?? [];
    for (const item of rawList) {
      const cleaned = item.trim();
      if (!cleaned) continue;
      // 檢查是否有數字
      if (!/\d/.test(cleaned)) continue;
      if (req.purpose === 'phone') {
        const onlyDigits = cleaned.replace(/[^0-9]/g, '');
        if (prefix && !onlyDigits.startsWith(prefix) && onlyDigits.length <= 6) {
          targetPlates.push(`${prefix}${onlyDigits}`);
        } else {
          targetPlates.push(onlyDigits);
        }
      } else if (!/[A-Za-z]/.test(cleaned) && prefix) {
        // 若使用者只打數字但有填全域 prefix，幫他補上
        targetPlates.push(`${prefix}-${cleaned}`);
      } else {
        targetPlates.push(cleaned);
      }
    }
  } else {
    const digitLen = req.digitLength ?? 4;
    const start = Math.max(0, Math.trunc(req.rangeStart ?? 1000));
    const end = Math.max(start, Math.trunc(req.rangeEnd ?? start + 200));
    const maxScan = 5000;
    const count = Math.min(end - start + 1, maxScan);
    for (let i = 0; i < count; i++) {
      const numStr = String(start + i).padStart(digitLen, '0');
      if (req.purpose === 'phone') {
        targetPlates.push(prefix ? `${prefix}${numStr}` : numStr);
      } else {
        targetPlates.push(prefix ? `${prefix}-${numStr}` : numStr);
      }
    }
  }

  const deduped = Array.from(new Set(targetPlates));
  const evaluated = deduped.map((p) =>
    evaluateSinglePlate(p, personProfile, req.purpose, phoneGoal),
  );

  evaluated.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.magneticScore !== a.magneticScore) return b.magneticScore - a.magneticScore;
    return a.plate.localeCompare(b.plate);
  });

  return {
    personProfile,
    purpose: req.purpose,
    phoneGoal: req.purpose === 'phone' ? phoneGoal : undefined,
    scannedCount: deduped.length,
    results: evaluated.slice(0, limit),
  };
}
