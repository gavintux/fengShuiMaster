import { Solar } from 'lunar-javascript';
import { calculatePersonalProfile } from './bazi.js';
import { findMountain24 } from './bazhai.js';
import type {
  Direction8,
  SchoolPosition,
  SectorCompositeScore,
  Trigram,
  WealthWenchangRequest,
  WealthWenchangResult,
} from './types.js';
import {
  DIRECTION_ORDER,
  DIRECTION_TRIGRAM,
  getBazhaiStar,
  OPPOSITE_DIRECTION,
  STAR_META,
  toTraditional,
  TRIGRAM_DIRECTION,
} from './trad.js';

/** 台灣八宅固定「宅文昌位」（依坐山定） */
const HOUSE_WENCHANG: Record<Trigram, Direction8> = {
  震: '西北',
  巽: '正南',
  離: '東南',
  坤: '正西',
  兌: '西南',
  乾: '正東',
  坎: '東北',
  艮: '正北',
};

const FLYING_STAR_INFO: Record<
  number,
  { name: string; nature: '大吉' | '吉' | '平' | '凶'; role: string }
> = {
  1: { name: '一白貪狼星', nature: '吉', role: '桃花人緣、偏財與文職貴人星' },
  2: { name: '二黑巨門星', nature: '凶', role: '病符星（宜靜、忌動土，需銅鈴/葫蘆化煞）' },
  3: { name: '三碧祿存星', nature: '凶', role: '是非爭執星（忌綠色雜亂，宜紅燈/紅地墊化洩）' },
  4: { name: '四綠文曲星', nature: '吉', role: '流年文昌星（主讀書考試、智慧靈感與升遷）' },
  5: { name: '五黃廉貞星', nature: '凶', role: '五黃大煞（最忌動土裝修與紅黃雜物，宜放金屬/六帝錢化洩）' },
  6: { name: '六白武曲星', nature: '吉', role: '偏財驛馬星（主權威、投資偏財、遠方財源）' },
  7: { name: '七赤破軍星', nature: '凶', role: '破財口舌星（防竊盜漏財與刀傷是非）' },
  8: { name: '八白左輔星', nature: '大吉', role: '正財星（主勤勞致富、置產與穩定進財）' },
  9: { name: '九紫右弼星', nature: '大吉', role: '九運當旺大財星與喜慶星（2024–2043 最旺財源！）' },
};

/**
 * 計算任意公曆年之玄空流年紫白九星落宮
 * 2026 丙午年：一白入中宮 -> 中1、西北2、正西3、東北4、正南5、正北6、西南7、正東8、東南9
 */
export function computeAnnualFlyingStars(year: number): {
  centerStar: number;
  byDirection: Record<Direction8, number>;
} {
  const centerStar = (((2026 - year) % 9) + 9) % 9 + 1;
  // 洛書飛星順序：中(0) -> 西北(+1) -> 正西(+2) -> 東北(+3) -> 正南(+4) -> 正北(+5) -> 西南(+6) -> 正東(+7) -> 東南(+8)
  const order: Direction8[] = [
    '西北',
    '正西',
    '東北',
    '正南',
    '正北',
    '西南',
    '正東',
    '東南',
  ];
  const byDirection = {} as Record<Direction8, number>;
  order.forEach((dir, idx) => {
    const s = ((centerStar - 1 + (idx + 1)) % 9) + 1;
    byDirection[dir] = s;
  });
  return { centerStar, byDirection };
}

/** 計算大門斜對角 45° 明財位（巒頭形家派） */
function getMingCaiWeiDirections(
  doorDirection: Direction8,
  doorPosition: 'left' | 'center' | 'right',
): { dirs: Direction8[]; label: string } {
  // 大門所在方位的正對面是內牆中心，斜對角 45° 為對面的左/右相鄰宮位
  const opposite = OPPOSITE_DIRECTION[doorDirection];
  const oppIdx = DIRECTION_ORDER.indexOf(opposite);
  const leftDiag = DIRECTION_ORDER[(oppIdx + 7) % 8];
  const rightDiag = DIRECTION_ORDER[(oppIdx + 1) % 8];

  if (doorPosition === 'left') {
    return {
      dirs: [rightDiag],
      label: `${rightDiag}（由大門進入之右前方斜對角 45° 實牆角落）`,
    };
  }
  if (doorPosition === 'right') {
    return {
      dirs: [leftDiag],
      label: `${leftDiag}（由大門進入之左前方斜對角 45° 實牆角落）`,
    };
  }
  return {
    dirs: [leftDiag, rightDiag],
    label: `${leftDiag} 與 ${rightDiag}（大門居中，入內左右斜對角 45° 皆為明財位，擇實牆無門窗處為主）`,
  };
}

export function analyzeWealthWenchang(req: WealthWenchangRequest): WealthWenchangResult {
  const sitting = findMountain24(req.sittingMountain) ?? findMountain24('子')!;
  const houseTrigram = sitting.trigram;
  const houseName = `${houseTrigram}宅（坐${sitting.name}向${sitting.oppositeMountain}）`;
  const year = req.year || new Date().getFullYear();

  const yearSolar = Solar.fromYmd(year, 6, 15);
  const yearGanZhi = toTraditional(yearSolar.getLunar().getYearInGanZhiExact());

  const personProfile = req.person ? calculatePersonalProfile(req.person) : undefined;
  const { byDirection: flyingStars } = computeAnnualFlyingStars(year);

  const doorPosition = req.doorPosition ?? 'center';
  const mingCai = getMingCaiWeiDirections(req.doorDirection, doorPosition);

  // 找出八宅生氣、天醫、延年方
  const findBazhaiDir = (targetStar: '生氣' | '天醫' | '延年'): Direction8 => {
    for (const dir of DIRECTION_ORDER) {
      if (getBazhaiStar(houseTrigram, DIRECTION_TRIGRAM[dir]) === targetStar) return dir;
    }
    return '正東';
  };

  const bazhaiShengQi = findBazhaiDir('生氣');
  const bazhaiTianYi = findBazhaiDir('天醫');
  const bazhaiYanNian = findBazhaiDir('延年');

  // 找出流年九紫、八白、六白、一白、四綠落宮
  const findFlyingDir = (starNum: number): Direction8 | '中宮' => {
    for (const dir of DIRECTION_ORDER) {
      if (flyingStars[dir] === starNum) return dir;
    }
    return '中宮';
  };

  const dir9 = findFlyingDir(9);
  const dir8 = findFlyingDir(8);
  const dir6 = findFlyingDir(6);
  const dir4 = findFlyingDir(4);

  const wealthPositions: SchoolPosition[] = [
    {
      school: '形家巒頭派（明財位）',
      category: '財位',
      direction: mingCai.label,
      starOrTitle: '大門斜對角 45° 明財位',
      priority: '高',
      description:
        '台灣居家與商業空間最普及且見效最快的財位。從大門進來的斜對角 45° 處是氣流自然迴旋停駐的「聚氣角」，最講究「藏風聚氣」。',
      setupTips: [
        '必須有實牆依靠（不可背後是落地窗或走道門洞，否則為漏財）。',
        '擺放聚寶盆、黃水晶洞、金元寶或常綠圓葉植物（發財樹、金錢樹），並加一盞暖黃長明鹽燈催旺。',
      ],
      taboos: [
        '忌堆積雜物、垃圾桶或過重高櫃壓頂。',
        '忌擺放仙人掌等帶刺植物、假花或震動強烈的音響喇叭。',
      ],
      termId: 'ming-cai-wei',
    },
    {
      school: '八宅明鏡派（宅體暗財位）',
      category: '財位',
      direction: `${bazhaiShengQi}（大財位）／ ${bazhaiTianYi}（正財位）`,
      starOrTitle: `生氣方（${bazhaiShengQi}）・天醫方（${bazhaiTianYi}）・延年方（${bazhaiYanNian}）`,
      priority: '高',
      description: `依「${houseName}」大遊年推算，宅體固定的三大財富吉方長期不變，適合規劃保險箱、財務辦公桌、收銀台或固定聚財擺設。`,
      setupTips: [
        `生氣方（${bazhaiShengQi}）：屬木，主開拓與暴發財氣，適合放闊葉綠植或業務開發區。`,
        `天醫方（${bazhaiTianYi}）：屬土，主穩定正財與貴人，適合放聚寶盆、陶瓷器皿或黃水晶。`,
        `延年方（${bazhaiYanNian}）：屬金，主守財存庫，適合放置保險箱、存摺帳本。`,
      ],
      taboos: ['若宅暗財位正好落於廁所或廚房，務必保持乾爽除臭，並改以其他重疊吉方為主財位。'],
      termId: 'bazhai-overview',
    },
    {
      school: `玄空紫白飛星派（${year} ${yearGanZhi}年流年財位）`,
      category: '財位',
      direction: `九紫當旺大財位：${dir9} ／ 八白正財位：${dir8} ／ 六白偏財位：${dir6}`,
      starOrTitle: '下元九運・九紫最旺＋八白正財',
      priority: '高',
      description: `現正值「下元九運（2024–2043）」，九紫右弼星為當運第一大財星！${year}年九紫飛臨「${dir9}」、八白正財飛臨「${dir8}」、六白偏財飛臨「${dir6}」。每年立春更換，催財見效最快。`,
      setupTips: [
        `九紫當旺位（${dir9}）：五行屬火，宜放暖色燈光、紫水晶、紅/紫色擺飾或常綠植物（木生火）催發年度爆發財。`,
        `八白正財位（${dir8}）：五行屬土，宜放黃水晶、陶瓷聚寶盆穩固正職與本業財源。`,
      ],
      taboos: ['切勿與當年「五黃煞」或「二黑病符」混淆，流年財位每年立春後須重新調整位置。'],
      termId: 'zibai-feixing',
    },
  ];

  if (personProfile) {
    const personalShengQi = personProfile.auspiciousDirections.find((d) => d.star === '生氣');
    const personalTianYi = personProfile.auspiciousDirections.find((d) => d.star === '天醫');
    wealthPositions.push({
      school: '本命個人財位（命卦＋八字）',
      category: '財位',
      direction: `${personalShengQi?.direction ?? '正東'}（本命生氣）／ ${personalTianYi?.direction ?? '東南'}（本命天醫）`,
      starOrTitle: `${personProfile.name}（${personProfile.kuaTrigram}命・${personProfile.lifeGroup}）專屬財方`,
      priority: '中',
      description: `專屬於${personProfile.name}的終身旺財方位，特別適合用來擺放個人書桌、電腦、保險箱，或放置符合喜用五行（${personProfile.favorableElements.join('、')}）的開運物。`,
      setupTips: [
        `優先把工作桌或日常最常坐的沙發設於「${personalShengQi?.direction}」或「${personalTianYi?.direction}」。`,
        `搭配個人喜用色系（${personProfile.luckyColors.slice(0, 3).join('、')}）效果更佳。`,
      ],
      taboos: ['避免與居家五黃煞衝突；若空間受限，讓個人面朝此方位辦公亦能納氣。'],
    });
  }

  // ====== 文昌位三門派 ======
  const houseWenchangDir = HOUSE_WENCHANG[houseTrigram];
  const wenchangPositions: SchoolPosition[] = [
    {
      school: '八宅固定宅文昌（依坐山定）',
      category: '文昌位',
      direction: houseWenchangDir,
      starOrTitle: `${houseTrigram}宅永久文昌位（${houseWenchangDir}）`,
      priority: '高',
      description: `依台灣通書八宅口訣，坐${sitting.name}（${houseTrigram}宅）的固定宅文昌在「${houseWenchangDir}」。此方位不會隨年份變動，適合長期規劃為書房、孩子書桌或考證照/企劃思考區。`,
      setupTips: [
        '將書桌安放於此區，桌上擺放 4 支開運竹（水耕，寓意四綠文昌）或文昌塔、白水晶柱。',
        '保持桌面整潔、光線柔和充足，背後靠實牆。',
      ],
      taboos: ['忌書桌正對廁所門、背對房門或頭頂橫樑壓頂。'],
      termId: 'wenchang-wei',
    },
    {
      school: `玄空飛星流年文昌（${year} ${yearGanZhi}年）`,
      category: '文昌位',
      direction: dir4,
      starOrTitle: `四綠文曲星飛臨「${dir4}」`,
      priority: '高',
      description: `${year}年四綠文曲星入「${dir4}」，主當年考運、創意靈感、企劃簡報與職場升遷。對該年有大考、轉職、考證照或寫作需求者特別靈驗！`,
      setupTips: [
        `於「${dir4}」擺放四支富貴竹（水培）、毛筆筆架或青綠色文具擺件，助旺木氣文思。`,
        '書桌若無法搬移，可將當年重要教材、筆記或電腦常置於此方位充電收納。',
      ],
      taboos: ['忌放過多紅色物品（火洩木氣）或鋒利金屬剪刀（金剋木）。'],
      termId: 'zibai-feixing',
    },
  ];

  if (personProfile) {
    wenchangPositions.push({
      school: '本命文昌位（依出生干支定）',
      category: '文昌位',
      direction: `${personProfile.wenchangByYearGan.direction}（年干${personProfile.fourPillars.year.gan}→${personProfile.wenchangByYearGan.branch}）／ ${personProfile.wenchangByDayGan.direction}（日干${personProfile.fourPillars.day.gan}→${personProfile.wenchangByDayGan.branch}）`,
      starOrTitle: `${personProfile.name}終身專屬文昌貴人位`,
      priority: '高',
      description: `依古訣「甲乙巳午報君知，丙戊申宮丁己雞，庚豬辛鼠壬逢虎，癸人見卯入雲梯」，年干文昌在「${personProfile.wenchangByYearGan.direction}」，日干文昌在「${personProfile.wenchangByDayGan.direction}」。此位伴隨終身，最利個人專注力與臨場發揮。`,
      setupTips: [
        '在書房或辦公桌的對應角落擺放文昌筆、綠幽靈水晶或常用參考書。',
        '若同時與宅文昌或流年四綠重疊，則是百年難得的「雙重文昌黃金位」！',
      ],
      taboos: ['忌將該方位拿來堆放髒衣服或雜亂電線。'],
      termId: 'wenchang-wei',
    });
  }

  // ====== 九宮格綜合重疊評分矩陣 ======
  const sectorMatrix: SectorCompositeScore[] = DIRECTION_ORDER.map((dir) => {
    const trigram = DIRECTION_TRIGRAM[dir];
    const fStar = flyingStars[dir];
    const fInfo = FLYING_STAR_INFO[fStar];
    const bStar = getBazhaiStar(houseTrigram, trigram);
    const pStar = personProfile ? getBazhaiStar(personProfile.kuaTrigram, trigram) : undefined;

    const wealthTags: string[] = [];
    const wenchangTags: string[] = [];
    const riskTags: string[] = [];
    let wealthScore = 40;
    let wenchangScore = 40;

    // 明財位
    if (mingCai.dirs.includes(dir)) {
      wealthTags.push('明財位');
      wealthScore += 22;
    }

    // 八宅財星
    if (bStar === '生氣') {
      wealthTags.push('宅生氣(大財)');
      wealthScore += 20;
      wenchangScore += 8;
    } else if (bStar === '天醫') {
      wealthTags.push('宅天醫(正財)');
      wealthScore += 18;
    } else if (bStar === '延年') {
      wealthTags.push('宅延年(守財)');
      wealthScore += 14;
      wenchangScore += 8;
    } else if (bStar === '伏位') {
      wenchangTags.push('宅伏位(靜思)');
      wenchangScore += 10;
    } else {
      riskTags.push(`宅${bStar}`);
      wealthScore -= 12;
      wenchangScore -= 10;
    }

    // 流年飛星
    if (fStar === 9) {
      wealthTags.push(`${year}九紫當旺財`);
      wealthScore += 24;
    } else if (fStar === 8) {
      wealthTags.push(`${year}八白正財`);
      wealthScore += 20;
    } else if (fStar === 6) {
      wealthTags.push(`${year}六白偏財`);
      wealthScore += 14;
    } else if (fStar === 1) {
      wealthTags.push(`${year}一白貴人財`);
      wenchangTags.push(`${year}一白文職`);
      wealthScore += 10;
      wenchangScore += 10;
    } else if (fStar === 4) {
      wenchangTags.push(`${year}四綠流年文昌`);
      wenchangScore += 26;
    } else if (fStar === 5) {
      riskTags.push(`${year}五黃大煞`);
      wealthScore -= 28;
      wenchangScore -= 24;
    } else if (fStar === 2) {
      riskTags.push(`${year}二黑病符`);
      wealthScore -= 18;
      wenchangScore -= 16;
    } else if (fStar === 3 || fStar === 7) {
      riskTags.push(`${year}${fInfo.name.slice(0, 2)}煞`);
      wealthScore -= 10;
      wenchangScore -= 8;
    }

    // 宅文昌
    if (dir === houseWenchangDir) {
      wenchangTags.push('八宅固定文昌');
      wenchangScore += 26;
    }

    // 本命個人
    if (personProfile && pStar) {
      if (STAR_META[pStar].nature === '吉') {
        wealthTags.push(`本命${pStar}`);
        wealthScore += 12;
        wenchangScore += 10;
      } else {
        riskTags.push(`本命${pStar}`);
        wealthScore -= 8;
        wenchangScore -= 6;
      }

      if (dir === personProfile.wenchangByYearGan.direction) {
        wenchangTags.push('本命年干文昌');
        wenchangScore += 22;
      }
      if (dir === personProfile.wenchangByDayGan.direction) {
        wenchangTags.push('本命日干文昌');
        wenchangScore += 18;
      }
    }

    return {
      direction: dir,
      trigram,
      flyingStar: fStar,
      flyingStarName: fInfo.name,
      flyingStarNature: fInfo.nature,
      bazhaiStar: bStar,
      personStar: pStar,
      wealthTags,
      wenchangTags,
      riskTags,
      wealthScore: Math.max(5, Math.min(100, wealthScore)),
      wenchangScore: Math.max(5, Math.min(100, wenchangScore)),
    };
  });

  const bestWealth = [...sectorMatrix].sort((a, b) => b.wealthScore - a.wealthScore)[0];
  const bestWenchang = [...sectorMatrix].sort((a, b) => b.wenchangScore - a.wenchangScore)[0];

  const topWealthRecommendation = {
    direction: bestWealth.direction,
    reason: `綜合多門派加權後，「${bestWealth.direction}」得分最高（${bestWealth.wealthScore}分），匯聚「${bestWealth.wealthTags.join(' ＋ ') || '穩健財氣'}」${bestWealth.riskTags.length > 0 ? `；唯須留意帶有「${bestWealth.riskTags.join('、')}」，宜先靜化再催財` : '，且避開流年五黃與二黑煞氣，是最安全高效的催財首選'}。`,
    actionSteps: [
      `優先整理「${bestWealth.direction}」確保乾淨明亮、無堆積雜物。`,
      '擺放暖光鹽燈或聚寶盆／黃水晶，若該位屬木火氣可輔以常綠闊葉植物。',
      `同時兼顧「明財位（${mingCai.dirs.join('、')}）」的藏風聚氣格局，雙管齊下。`,
    ],
  };

  const topWenchangRecommendation = {
    direction: bestWenchang.direction,
    reason: `綜合八宅、流年與本命文昌後，「${bestWenchang.direction}」最推薦（${bestWenchang.wenchangScore}分），具備「${bestWenchang.wenchangTags.join(' ＋ ') || '安定思緒之氣'}」${bestWenchang.riskTags.length > 0 ? `；留意「${bestWenchang.riskTags.join('、')}」干擾，宜維持整潔靜謐` : '，氣場清淨最利讀書、決策與考運'}。`,
    actionSteps: [
      `將書桌或主要閱讀工作區設置於「${bestWenchang.direction}」，並確保背後有實牆靠山。`,
      '擺放四支水耕富貴竹（四綠文昌數）或白水晶文昌塔，照明明亮不刺眼。',
      '若空間受限無法搬桌，至少讓人在坐姿時「面朝」此方位或將文昌擺件置於該角落。',
    ],
  };

  const decisionGuide = [
    {
      title: '心法一：巒頭優先於理氣（形家壓倒一切）',
      principle: '再好的羅盤吉位，若現場是廁所、走道沖射、落地窗漏風或橫樑壓頂，皆不能硬用！',
      howToJudge:
        '先看現場有沒有「實牆靠山、乾淨整潔、光線柔和」。若首選門派的財位剛好在廁所，立刻放棄該位，改採分數第二高的乾淨實牆方位。',
    },
    {
      title: '心法二：重疊加乘原則（多門派交集最靈驗）',
      principle: '當「明財位」、「八宅生氣/天醫」、「流年九紫/八白」有兩個以上重疊在同一宮位時，能量倍增！',
      howToJudge:
        '直接查看上方九宮格矩陣中標籤最多、且無紅字煞氣的方位，即為本次最值得優先佈局的黃金位。',
    },
    {
      title: '心法三：先避煞、再催旺（見五黃二黑必停手）',
      principle: '流年五黃大煞與二黑病符「宜靜不宜動」，若明財位或文昌位當年剛好被五黃飛臨，切忌大舉催財！',
      howToJudge:
        '遇到五黃（今年在' +
        findFlyingDir(5) +
        '）或二黑（今年在' +
        findFlyingDir(2) +
        '）重疊時，先放置銅製葫蘆或六帝錢「以金洩土」化煞，該年度改用其他無煞財位催財。',
    },
    {
      title: '心法四：長期看宅體與本命，短期衝刺看流年',
      principle: '裝潢動線、書房與保險箱定位看「八宅＋本命」；今年衝業績、拚大考則加乘「流年九紫／四綠」。',
      howToJudge:
        '固定家具以永久的宅文昌與八宅財位為主，每年立春後再移動小擺飾（如富貴竹、鹽燈、聚寶盆）配合流年飛星微調。',
    },
  ];

  return {
    year,
    yearGanZhi,
    houseName,
    houseTrigram,
    personProfile,
    wealthPositions,
    wenchangPositions,
    sectorMatrix,
    topWealthRecommendation,
    topWenchangRecommendation,
    decisionGuide,
  };
}
