import { calculatePersonalProfile } from './bazi.js';
import { findMountain24 } from './bazhai.js';
import type {
  Direction8,
  OfficeAnalysisResult,
  OfficeRequest,
  OfficeSpotRecommendation,
  WuXing,
} from './types.js';
import {
  DIRECTION_ORDER,
  DIRECTION_TRIGRAM,
  getBazhaiStar,
  OPPOSITE_DIRECTION,
  STAR_META,
  WUXING_COLORS,
} from './trad.js';

const ELEMENT_OFFICE_ITEMS: Record<WuXing, string[]> = {
  木: ['開運竹／發財樹（常綠闊葉盆栽）', '原木質筆筒或木紋桌墊', '青綠色系筆記本或資料夾'],
  火: ['暖光檯燈／鹽燈', '紅瑪瑙或紫水晶擺件', '磚紅／暖橘色系椅墊或名片座'],
  土: ['黃水晶洞或陶瓷杯墊／聚寶盆', '米黃／大地色系滑鼠墊', '玉石鎮紙或穩重陶藝小品'],
  金: ['金屬質地筆座／銅製文昌塔', '白水晶柱或銀白色桌面收納', '簡約圓形金屬框架飾品'],
  水: ['深藍／墨黑色桌墊與文具', '流動感山水畫（背後靠山圖）', '黑曜石或海藍寶辦公擺飾'],
};

/**
 * 判斷兩個方位之間的角度差（以 45° 為單位，回傳 0..4）
 */
function dirStepDiff(a: Direction8, b: Direction8): number {
  const ia = DIRECTION_ORDER.indexOf(a);
  const ib = DIRECTION_ORDER.indexOf(b);
  const diff = Math.abs(ia - ib);
  return Math.min(diff, 8 - diff);
}

export function analyzeOffice(req: OfficeRequest): OfficeAnalysisResult {
  const personProfile = calculatePersonalProfile(req.person);
  const sitting = findMountain24(req.roomSittingMountain) ?? findMountain24('子')!;
  const houseTrigram = sitting.trigram;
  const houseName = `${houseTrigram}宅辦公空間（坐${sitting.name}向${sitting.oppositeMountain}）`;

  const doorDir = req.doorDirection;
  const windowDir = req.windowDirection;
  const oppositeDoor = OPPOSITE_DIRECTION[doorDir];

  const recommendations: OfficeSpotRecommendation[] = DIRECTION_ORDER.map((sector) => {
    const trigram = DIRECTION_TRIGRAM[sector];
    const houseStar = getBazhaiStar(houseTrigram, trigram);
    const personStar = getBazhaiStar(personProfile.kuaTrigram, trigram);

    // 坐在該區（靠該區外牆）時，人臉自然朝向其「正對面方位」
    const backingWall = sector;
    const facingDirection = OPPOSITE_DIRECTION[sector];
    const facingPersonStar = getBazhaiStar(
      personProfile.kuaTrigram,
      DIRECTION_TRIGRAM[facingDirection],
    );

    let score = 50;
    const pros: string[] = [];
    const cons: string[] = [];

    // 1. 巒頭形家：大門關係（最關鍵！忌背門、忌正沖門、喜斜對角45°掌握全局）
    const stepFromDoor = dirStepDiff(sector, doorDir);
    if (sector === doorDir) {
      score -= 35;
      cons.push('此處為入口大門動線區，氣流雜亂且人員進出頻繁，絕對不宜擺放辦公桌（會背門或擋門）。');
    } else if (sector === oppositeDoor) {
      score -= 18;
      cons.push('位於大門正對面，易形成「門沖煞」，直受氣流衝擊，易分心勞累；若無他選須加屏風或矮櫃阻隔。');
    } else if (stepFromDoor === 3) {
      // 大門斜對角 45°（辦公風水最黃金的「帝王位／明財位」：背靠實牆又能斜看大門動態！）
      score += 24;
      pros.push('位於大門斜對角 45°「指揮官黃金位（兼明財位）」！背靠實牆、視野完整掌握門口動態且不受門沖。');
    } else if (stepFromDoor === 2) {
      score += 10;
      pros.push('位於大門側邊，避開直接門沖，能兼顧專注度與出入觀察。');
    } else if (stepFromDoor === 1) {
      score -= 12;
      cons.push('緊鄰大門側旁，開關門干擾較多，且背牆鄰近出入口較欠安穩。');
    }

    // 2. 窗戶靠山檢核（忌背窗無靠，喜側邊採光）
    if (windowDir) {
      if (backingWall === windowDir) {
        score -= 16;
        cons.push('背後正好是採光窗，犯「背窗無靠（背後空虛）」，易欠貴人提攜且光線反光螢幕；若使用須拉上厚實窗簾並用高背椅補靠。');
      } else if (dirStepDiff(sector, windowDir) === 2) {
        score += 6;
        pros.push('自然採光從側面照入，不刺眼、不反光，且背後可保留實牆靠山。');
      }
    }

    // 3. 個人三元命卦吉凶（座位落宮＋面朝納氣方向）
    if (STAR_META[personStar].nature === '吉') {
      score += personStar === '生氣' ? 16 : personStar === '延年' ? 14 : personStar === '天醫' ? 13 : 9;
      pros.push(`座位落於您個人命卦「${personStar}方（${STAR_META[personStar].alias}）」，得本命吉氣加持。`);
    } else {
      score -= 10;
      cons.push(`座位落於個人命卦「${personStar}方」，氣場略顯消耗。`);
    }

    if (STAR_META[facingPersonStar].nature === '吉') {
      score += facingPersonStar === '生氣' ? 15 : facingPersonStar === '延年' ? 14 : 11;
      pros.push(`坐此位面朝「${facingDirection}」，正是您本命「${facingPersonStar}」納氣吉向！抬頭納吉氣，利於決策與升遷。`);
    } else {
      score -= 6;
      cons.push(`面朝「${facingDirection}」為個人「${facingPersonStar}向」，可微調桌位角度 15°–30° 改迎鄰近吉方。`);
    }

    // 4. 宅卦吉凶加分
    if (STAR_META[houseStar].nature === '吉') {
      score += 8;
      pros.push(`亦合乎此辦公空間之宅卦「${houseStar}吉位」，空間大氣場順暢。`);
    } else {
      score -= 5;
      cons.push(`落於宅卦「${houseStar}方」，建議保持此區格外整潔並輔以五行開運物化解。`);
    }

    // 5. 文昌位加分（本命文昌）
    if (
      sector === personProfile.wenchangByYearGan.direction ||
      sector === personProfile.wenchangByDayGan.direction
    ) {
      score += 10;
      pros.push('重疊您的「本命文昌貴人位」！極利於思考企劃、專案決策、考試與專業精進。');
    }

    // 6. 職務類型微調
    if (req.roleType === 'executive' && (personStar === '延年' || facingPersonStar === '延年')) {
      score += 5;
      pros.push('合乎主管／管理者所需的「延年武曲」權威掌控氣場。');
    } else if (req.roleType === 'sales' && (personStar === '生氣' || facingPersonStar === '生氣')) {
      score += 5;
      pros.push('合乎業務／創業所需的「生氣貪狼」人脈拓客氣場。');
    } else if (
      (req.roleType === 'creative' || req.roleType === 'tech') &&
      (personStar === '伏位' || personStar === '天醫')
    ) {
      score += 5;
      pros.push('合乎研發／創意所需的沉穩專注與靈感氣場。');
    }

    const clamped = Math.max(5, Math.min(100, Math.round(score)));
    let rankLabel: OfficeSpotRecommendation['rankLabel'];
    if (clamped >= 78) rankLabel = '首選黃金位';
    else if (clamped >= 64) rankLabel = '次選吉位';
    else if (clamped >= 48) rankLabel = '可用平位';
    else rankLabel = '應避開區';

    return {
      sector,
      facingDirection,
      backingWall,
      score: clamped,
      rankLabel,
      houseStar,
      personStar,
      facingPersonStar,
      pros,
      cons,
    };
  });

  recommendations.sort((a, b) => b.score - a.score);
  const bestSpot = recommendations[0];

  const favElements = personProfile.favorableElements;
  const elementEnhancement = {
    elements: favElements,
    colors: Array.from(new Set(favElements.flatMap((el) => WUXING_COLORS[el]))),
    items: Array.from(new Set(favElements.flatMap((el) => ELEMENT_OFFICE_ITEMS[el]))),
    dragonSideTip:
      '【左青龍宜高、宜動】：坐姿左手邊代表貴人與事業動力。適合放螢幕副屏、電話、文件檔案架、開運小盆栽或較高的檯燈，讓青龍抬頭招貴人。',
    tigerSideTip:
      '【右白虎宜低、宜靜】：坐姿右手邊代表防小人與穩健守成。保持清爽低矮、少堆雜物與高聳文件塔，滑鼠與常用紙筆整齊歸位即可，切忌白虎過高壓青龍。',
  };

  const deskSetupChecklist: OfficeAnalysisResult['deskSetupChecklist'] = [
    {
      title: '背後有靠（坐實朝空）',
      status: '必守原則',
      detail: `將辦公桌設於「${bestSpot.sector}」背靠實牆，切忌背對大門或走道；若不得已背窗，務必使用高背靠椅、拉上窗簾，或在牆面掛「無水厚實山景畫」補靠山。`,
      termId: 'office-fengshui',
    },
    {
      title: '面朝本命吉方、視野開闊（明堂開朗）',
      status: '必守原則',
      detail: `推薦面朝「${bestSpot.facingDirection}（本命${bestSpot.facingPersonStar}）」，桌前預留開闊明堂空間，不要直接緊貼牆壁面壁思過，以利事業格局開展。`,
      termId: 'bazhai-overview',
    },
    {
      title: '避開橫樑壓頂與冷氣直吹',
      status: '避煞提醒',
      detail: '座位正上方不可有外露結構大樑或強風冷氣出風口直吹頭頂，易造成偏頭痛與決策壓力；若無法移位，可稍微前移桌面或以天花板平釘包樑化解。',
      termId: 'office-fengshui',
    },
    {
      title: '避開門沖、柱角壁刀與廁所門',
      status: '避煞提醒',
      detail: '座位不可正對辦公室大門、走廊直線沖射或尖銳柱角；若受限於開放式隔間，可在桌緣沖射方向放置常綠圓葉植物（如黃金葛、發財樹）擋煞緩衝。',
    },
    {
      title: `結合個人喜用五行（${favElements.join('、')}）點綴桌面`,
      status: '加分佈局',
      detail: `您八字日主為「${personProfile.dayMaster}（${personProfile.dayMasterElement}，${personProfile.strengthLabel}）」，桌面佈置善用「${elementEnhancement.colors.slice(0, 3).join('、')}」色系與「${elementEnhancement.items[0]}」，無形中提升專注與貴人運。`,
      termId: 'wuxing-shengke',
    },
  ];

  return {
    personProfile,
    houseName,
    doorDirection: doorDir,
    windowDirection: windowDir,
    recommendations,
    bestSpot,
    deskSetupChecklist,
    elementEnhancement,
  };
}
