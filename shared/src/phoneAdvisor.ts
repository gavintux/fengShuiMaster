import { calculatePersonalProfile } from './bazi.js';
import {
  WUXING_GENERATED_BY,
  WUXING_GENERATES,
} from './trad.js';
import { getTongGuanBridge, WUXING_STYLE_MAP } from './wardrobe.js';
import type {
  PhoneAdvisorRequest,
  PhoneAdvisorResult,
  PhoneBrandProfile,
  PhoneBrandRecommendation,
  PhoneCaseRescuePlan,
  PhoneColorOption,
  PhoneGoal,
  PhoneNumberKeywordTip,
  WuXing,
} from './types.js';

export const PHONE_GOAL_LABELS: Record<PhoneGoal, { label: string; shortDesc: string }> = {
  balanced: {
    label: '全方位開運（財運＋貴人＋穩健）',
    shortDesc: '兼顧生氣、天醫、延年三大吉星，適合多數日常換機與換號客群',
  },
  wealth: {
    label: '業務業績・正偏財旺運',
    shortDesc: '強化天醫財富＋生氣客源，特別適合業務、老闆、電商與銷售族群',
  },
  career: {
    label: '升遷掌權・專業穩固守財',
    shortDesc: '強化延年領導＋天醫正財，適合主管、工程師、專業職人與創業者',
  },
  romance: {
    label: '好人緣・貴人桃花與社群魅力',
    shortDesc: '強化生氣人緣＋天醫正緣，避開孤僻絕命與無制化六煞爛桃花',
  },
  study: {
    label: '考運文昌・創意企劃專注',
    shortDesc: '強化生氣靈感＋伏位定心＋延年條理，適合學生、考生與設計企劃',
  },
};

export const PHONE_BRAND_DATABASE: PhoneBrandProfile[] = [
  {
    id: 'apple',
    name: 'Apple（iPhone）',
    flagshipExamples: 'iPhone 16 / 17 系列、Pro 鈦金屬系列',
    logoAndDesignDesc: '蘋果果實象意屬「木」、精工鋁／鈦金屬圓角極簡系統屬「金」',
    primaryElements: ['金', '木'],
    shapeElement: '金',
    originVibe: '俐落高質感、專業權威與生態系創意兼具',
    bestForGoals: ['career', 'wealth', 'balanced'],
  },
  {
    id: 'samsung',
    name: 'Samsung（三星 Galaxy）',
    flagshipExamples: 'Galaxy S Ultra 系列、Z Fold / Flip 摺疊系列',
    logoAndDesignDesc: '品牌深海藍屬「水」、三星星宿光彩屬「火」、旗艦金屬方正機身帶「金土」',
    primaryElements: ['水', '火', '金'],
    shapeElement: '水',
    originVibe: '水火既濟、功能全能，摺疊系列更具靈活變通與破局氣場',
    bestForGoals: ['wealth', 'career', 'balanced'],
  },
  {
    id: 'google-pixel',
    name: 'Google Pixel',
    flagshipExamples: 'Pixel 9 / 10 系列、Pixel Pro',
    logoAndDesignDesc: '彩色圓環 G 標屬「金」統攝五行、AI 智慧運算與流動介面屬「水木」',
    primaryElements: ['水', '金', '木'],
    shapeElement: '金',
    originVibe: '智慧清晰、文昌思維極佳，適合資訊、設計、研究與重視邏輯者',
    bestForGoals: ['study', 'career', 'balanced'],
  },
  {
    id: 'oppo',
    name: 'OPPO',
    flagshipExamples: 'Find X 旗艦系列、Reno 人像系列',
    logoAndDesignDesc: '招牌翠綠標準色屬「木」、雙 O 圓潤對稱字母屬「金」，人像柔光利人緣',
    primaryElements: ['木', '金'],
    shapeElement: '金',
    originVibe: '溫潤親和、極旺人緣桃花與社群溝通魅力',
    bestForGoals: ['romance', 'balanced', 'wealth'],
  },
  {
    id: 'vivo',
    name: 'vivo',
    flagshipExamples: 'X 系列蔡司影像旗艦、V 系列人像機',
    logoAndDesignDesc: '品牌亮藍流線字標屬「水」、蔡司光學與紅藍鍍膜屬「火」，靈動吸睛',
    primaryElements: ['水', '火'],
    shapeElement: '水',
    originVibe: '靈活變通、強化曝光與人脈流動，適合業務、自媒體與社群創作者',
    bestForGoals: ['romance', 'wealth'],
  },
  {
    id: 'xiaomi',
    name: 'Xiaomi（小米／Redmi）',
    flagshipExamples: 'Xiaomi 旗艦、Redmi Note / K 系列',
    logoAndDesignDesc: '暖橘方圓標誌（火生土）＋「米」字穀物財庫象意屬「土」',
    primaryElements: ['土', '火'],
    shapeElement: '土',
    originVibe: '火土相生、踏實務實與高性價比聚財感，守財不虛華',
    bestForGoals: ['wealth', 'balanced'],
  },
  {
    id: 'sony',
    name: 'SONY（Xperia）',
    flagshipExamples: 'Xperia 1 旗艦系列、Xperia 10 輕量系列',
    logoAndDesignDesc: '經典修長直立機身屬「木」、專業光學顯影屬「火」、日系極簡黑銀屬「水金」',
    primaryElements: ['木', '火', '水'],
    shapeElement: '木',
    originVibe: '文藝專注、匠人細膩感強，利創作、攝影與靜心研究',
    bestForGoals: ['study', 'career'],
  },
  {
    id: 'asus-rog',
    name: 'ASUS（Zenfone / ROG Phone）',
    flagshipExamples: 'Zenfone Ultra、ROG Phone 電競系列',
    logoAndDesignDesc: 'ROG 銳利邪眼與炫光燈效屬強「火＋金」；Zenfone 俐落實用偏「金土」',
    primaryElements: ['火', '金'],
    shapeElement: '火',
    originVibe: '爆發力強、搶攻突破與競爭勝出，適合需要衝勁與開創局面的族群',
    bestForGoals: ['wealth', 'career'],
  },
  {
    id: 'nothing',
    name: 'Nothing Phone',
    flagshipExamples: 'Nothing Phone (2a) / (3) 系列',
    logoAndDesignDesc: '透明玻璃機背屬「水」、Glyph 發光燈條屬「火」、極簡白黑幾何屬「金水」',
    primaryElements: ['水', '火', '金'],
    shapeElement: '水',
    originVibe: '打破框架、創意吸睛，特別適合設計、行銷與需要差異化記憶點的人',
    bestForGoals: ['study', 'romance'],
  },
  {
    id: 'motorola',
    name: 'Motorola（razr / edge）',
    flagshipExamples: 'razr 摺疊系列、edge 曲面系列',
    logoAndDesignDesc: '圓圈包覆雙尖 M 翼（圓金＋尖火），小巧翻蓋帶轉機象意',
    primaryElements: ['金', '火'],
    shapeElement: '金',
    originVibe: '輕巧時尚、帶「翻轉轉運」的活力與好人緣記憶點',
    bestForGoals: ['romance', 'balanced'],
  },
  {
    id: 'sharp',
    name: 'SHARP（AQUOS）',
    flagshipExamples: 'AQUOS R 系列、AQUOS sense 系列',
    logoAndDesignDesc: '日系方正簡約與護眼自然顯色，帶溫和「金、木、土」平衡氣場',
    primaryElements: ['金', '木', '土'],
    shapeElement: '土',
    originVibe: '沉穩省心、低調耐看，適合講求穩定耐用與長輩日常使用',
    bestForGoals: ['balanced', 'study'],
  },
];

export const PHONE_COLOR_CATALOG: Record<
  WuXing,
  { marketingNames: string[]; caseMaterial: string; wallpaperDesc: string }
> = {
  木: {
    marketingNames: ['松嶺青', '鼠尾草綠', '薄荷綠', '墨綠', '森林綠'],
    caseMaterial: '木紋邊框、編織紋或青綠色矽膠／植物鞣皮革殼',
    wallpaperDesc: '森林綠意、竹林、植物花卉或柔和青色系桌布',
  },
  火: {
    marketingNames: ['珊瑚橘', '玫瑰粉', '薰衣草紫', '暗夜紫', '酒紅／赤紅'],
    caseMaterial: '酒紅／暖紫／珊瑚橘保護殼，或帶溫潤光澤烤漆殼',
    wallpaperDesc: '日出暖陽、紫霞星空、紅金幾何或溫暖珊瑚色系桌布',
  },
  土: {
    marketingNames: ['沙漠鈦金', '香檳金', '奶茶卡其', '暖杏色', '大地琥珀棕'],
    caseMaterial: '大地棕／卡其真皮皮革殼、麂皮質感或方正厚實防摔殼',
    wallpaperDesc: '壯闊山岳、黃金麥浪、暖沙大地或極簡奶茶金桌布',
  },
  金: {
    marketingNames: ['原色鈦金屬', '星光白', '冰川銀', '鈦灰', '陶瓷白'],
    caseMaterial: '銀白極簡殼、金屬鏡頭框、MagSafe 磁吸金屬環或珍珠白殼',
    wallpaperDesc: '極簡銀白、金色流光、雪山晴空或圓弧金屬質感桌布',
  },
  水: {
    marketingNames: ['曜石黑', '鈦黑', '午夜深藍', '冰川藍', '星空藍'],
    caseMaterial: '高透亮透明殼（水象）、深海藍／墨黑流線波浪殼',
    wallpaperDesc: '海洋浪花、深藍星河、水墨流動或靜謐極光藍桌布',
  },
};

const GOAL_TAIL_KEYWORDS: Record<PhoneGoal, PhoneNumberKeywordTip[]> = {
  balanced: [
    { pattern: '1419 / 4191', starsLabel: '生氣＋延年', benefit: '貴人提攜又掌專業主導權，事業與生活最穩健的黃金尾碼' },
    { pattern: '1319 / 3191', starsLabel: '天醫＋延年', benefit: '賺得到又守得住，正財聚庫與長久安穩首選' },
    { pattern: '6786 / 7686', starsLabel: '生氣＋延年＋天醫', benefit: '溫和好人緣帶出實質財富，不浮誇卻越用越順' },
    { pattern: '3913 / 9313', starsLabel: '生氣＋天醫', benefit: '文雅貴人引財入門，溝通順暢且正偏財兼得' },
  ],
  wealth: [
    { pattern: '1413 / 4131', starsLabel: '一級生氣＋一級天醫', benefit: '最強「貴人帶大財」密碼，業務拓客、老闆接大單首選！' },
    { pattern: '6768 / 7686', starsLabel: '二級生氣＋二級天醫', benefit: '人緣自然變現、客戶回購率高，穩定進財不操勞' },
    { pattern: '1319 / 6878', starsLabel: '天醫＋延年', benefit: '賺進來更能牢牢守住財庫，避免左手進右手出' },
    { pattern: '213 / 6949', starsLabel: '絕命＋天醫（制化格）', benefit: '敢衝敢拚高爆發致富格，適合投資、房仲、衝業績高手' },
  ],
  career: [
    { pattern: '1913 / 9131', starsLabel: '一級延年＋一級天醫', benefit: '專業權威直接轉化高薪與話語權，主管與高階職人最愛' },
    { pattern: '1419 / 6787', starsLabel: '生氣＋延年', benefit: '得上司貴人重用、升遷掌權、團隊帶得動' },
    { pattern: '8768 / 7868', starsLabel: '二級延年＋二級天醫', benefit: '處事條理分明、抗壓穩健、客戶高度信賴' },
    { pattern: '349 / 4313', starsLabel: '三級延年＋天醫', benefit: '溫和型管理者與女性主管首選，專業又不顯強勢' },
  ],
  romance: [
    { pattern: '1413 / 6727', starsLabel: '生氣＋天醫', benefit: '開朗吸睛招來良善正緣與貴人，戀愛與職場人緣雙贏' },
    { pattern: '619 / 478', starsLabel: '六煞＋延年（制化格）', benefit: '保留超強外緣魅力與親和力，並用延年擋掉爛桃花與糾紛' },
    { pattern: '3949 / 9313', starsLabel: '生氣＋天醫', benefit: '溫柔知性好相處，適合自媒體、公關、服務業與單身招正緣' },
    { pattern: '2868 / 8272', starsLabel: '生氣＋天醫', benefit: '細水長流型穩定好感，相處輕鬆沒壓力' },
  ],
  study: [
    { pattern: '1411 / 3933', starsLabel: '生氣＋伏位', benefit: '靈感源源不絕且坐得住、能沉心專注讀書與寫企劃' },
    { pattern: '3943 / 9343', starsLabel: '生氣＋延年', benefit: '思路清明有條理，考試發揮穩定、簡報邏輯清楚' },
    { pattern: '4134 / 6787', starsLabel: '生氣＋天醫＋延年', benefit: '得師長貴人指點、學以致用，考證照與升學大吉' },
    { pattern: '8878 / 6686', starsLabel: '伏位＋延年／天醫', benefit: '厚積薄發、穩紮穩打型，特別利長期備考與研發' },
  ],
};

/**
 * 通訊行實戰：依個人命格計算最適合的手機品牌、機身色、保護殼通關方案、黃金門號關鍵字與 LINE 建議文案
 */
export function analyzePhoneAdvisor(req: PhoneAdvisorRequest): PhoneAdvisorResult {
  const profile = calculatePersonalProfile(req.person);
  const goal: PhoneGoal = req.goal ?? 'balanced';
  const goalMeta = PHONE_GOAL_LABELS[goal];

  const fav = profile.favorableElements;
  const unfav = profile.unfavorableElements;
  const primaryFav = fav[0] ?? '木';
  const secondaryFav = fav[1] ?? WUXING_GENERATED_BY[primaryFav];

  // 1. 手機品牌命格適配排行
  const brandRecommendations: PhoneBrandRecommendation[] = PHONE_BRAND_DATABASE.map((brand) => {
    let score = 68;
    const reasons: string[] = [];
    const cautions: string[] = [];

    const matchedFav = brand.primaryElements.filter((el) => fav.includes(el));
    const matchedUnfav = brand.primaryElements.filter((el) => unfav.includes(el));

    if (matchedFav.length >= 2) {
      score += 20;
      reasons.push(`品牌基因同時命中您的雙重喜用五行「${matchedFav.join('、')}」，氣場共振極強！`);
    } else if (matchedFav.length === 1) {
      score += 12;
      reasons.push(`品牌設計與 Logo 蘊含您的喜用五行「${matchedFav[0]}行」，長期握持有助補運。`);
    }

    if (brand.bestForGoals.includes(goal)) {
      score += 7;
      reasons.push(`非常契合您本次「${goalMeta.label.split('（')[0]}」的換機需求。`);
    }

    if (brand.primaryElements.includes(WUXING_GENERATED_BY[profile.kuaElement])) {
      score += 4;
      reasons.push(`品牌五行生助您的本命「${profile.kuaTrigram}命（${profile.kuaElement}）」，使用手感順心。`);
    }

    if (matchedUnfav.length > 0 && matchedFav.length === 0) {
      score -= 13;
      cautions.push(`品牌主氣偏「${matchedUnfav.join('、')}」（落在忌神範圍），若偏好此品牌建議靠「${primaryFav}行機身色或保護殼」調和。`);
    } else if (matchedUnfav.length > 0) {
      score -= 4;
      cautions.push(`略帶「${matchedUnfav.join('、')}」氣，挑機身顏色時避開該色系即可。`);
    }

    score = Math.max(40, Math.min(99, score));

    let tier: PhoneBrandRecommendation['tier'];
    if (score >= 86) tier = '命格首選';
    else if (score >= 76) tier = '相當合拍';
    else if (score >= 64) tier = '平穩可用';
    else tier = '宜靠機色／殼調和';

    const favColorNames = PHONE_COLOR_CATALOG[primaryFav].marketingNames.slice(0, 2).join('／');
    const secColorNames = PHONE_COLOR_CATALOG[secondaryFav].marketingNames.slice(0, 2).join('／');
    const suggestedColorNote = `挑此品牌優先選「${favColorNames}（${primaryFav}）」或「${secColorNames}（${secondaryFav}）」機身或保護殼！`;

    return {
      brand,
      score,
      tier,
      reasons: reasons.length > 0 ? reasons : [`氣場中性百搭（${brand.primaryElements.join('、')}），可自由靠機身色調校喜用神。`],
      cautions,
      suggestedColorNote,
    };
  }).sort((a, b) => b.score - a.score);

  // 2. 五行機身顏色推薦排序
  const allElements: WuXing[] = ['木', '火', '土', '金', '水'];
  const colorRecommendations: PhoneColorOption[] = allElements
    .map((el) => {
      const cat = PHONE_COLOR_CATALOG[el];
      let status: PhoneColorOption['status'];
      let caseBridgeTip: string | undefined;

      if (fav.includes(el)) {
        status = '本命最旺首選';
      } else if (unfav.includes(el)) {
        status = '本命忌神（建議配殼通關）';
        const bridge = getTongGuanBridge(el, primaryFav);
        const bridgeColors = PHONE_COLOR_CATALOG[bridge.bridge].marketingNames.slice(0, 2).join('／');
        caseBridgeTip = `若現場只剩此色實機：改套「${bridgeColors}（${bridge.bridge}行）」保護殼作五行通關（${bridge.relationDesc}），立刻變忌為用！`;
      } else if (WUXING_GENERATES[el] === primaryFav) {
        status = '相生次選';
      } else {
        status = '平穩百搭';
      }

      return {
        element: el,
        marketingNames: cat.marketingNames,
        swatches: WUXING_STYLE_MAP[el].swatches,
        status,
        caseBridgeTip,
      };
    })
    .sort((a, b) => {
      const order: Record<PhoneColorOption['status'], number> = {
        本命最旺首選: 0,
        相生次選: 1,
        平穩百搭: 2,
        '本命忌神（建議配殼通關）': 3,
      };
      return order[a.status] - order[b.status];
    });

  // 3. 門市實機缺貨／保護殼通關救星方案
  const bodyEl: WuXing = req.inStockBodyColorElement ?? unfav[0] ?? '水';
  const bodyCat = PHONE_COLOR_CATALOG[bodyEl];
  const isFavorableBody = fav.includes(bodyEl);
  const isUnfavorableBody = unfav.includes(bodyEl);

  let recommendedCaseElement: WuXing;
  let explanation: string;
  if (isFavorableBody) {
    recommendedCaseElement = bodyEl === primaryFav ? secondaryFav : primaryFav;
    explanation = `現場這支「${bodyEl}行」實機顏色本身就是您的本命喜用神！建議搭配高透透明殼展現本色，或配「${recommendedCaseElement}行」保護殼／磁吸環形成雙喜用疊加。`;
  } else if (isUnfavorableBody) {
    const bridge = getTongGuanBridge(bodyEl, primaryFav);
    recommendedCaseElement = bridge.bridge;
    explanation = `現場實機色偏本命忌神「${bodyEl}行」，但免擔心退貨或苦等缺貨！手機保護殼佔視覺與手感 80% 以上，套上「${recommendedCaseElement}行」全包保護殼即可完美通關：${bridge.relationDesc}`;
  } else {
    recommendedCaseElement = primaryFav;
    explanation = `實機「${bodyEl}行」氣場中性平穩，直接配戴本命第一喜用「${primaryFav}行」的保護殼與桌布，即可把日常開運能量拉滿！`;
  }

  const caseCat = PHONE_COLOR_CATALOG[recommendedCaseElement];
  const caseRescuePlan: PhoneCaseRescuePlan = {
    bodyColorElement: bodyEl,
    bodyColorLabel: `${bodyCat.marketingNames.slice(0, 3).join('／')}（${bodyEl}行）`,
    isFavorableBody,
    isUnfavorableBody,
    recommendedCaseElement,
    recommendedCaseColors: caseCat.marketingNames.slice(0, 3),
    recommendedCaseMaterial: caseCat.caseMaterial,
    lanyardCharmTip: `手機掛繩／吊飾首選本命六合貴人「${profile.liuHeZodiac}」或三合「${profile.sanHeZodiacs.join('、')}」造型（避開正沖「${profile.chongZodiac}」），配色呼應「${PHONE_COLOR_CATALOG[primaryFav].marketingNames[0]}」。`,
    wallpaperTip: `鎖屏／主畫面桌布推薦：${PHONE_COLOR_CATALOG[primaryFav].wallpaperDesc}，每次解鎖都為自己補一次喜用氣場！`,
    explanation,
  };

  // 4. 門號選號關鍵字與禁忌提醒
  const luckyTailKeywords = GOAL_TAIL_KEYWORDS[goal];
  const avoidTailPatterns = [
    '尾數忌 0 結尾（如 XX80、XX10）：氣場空轉較難守財聚氣',
    '尾數忌無制化五鬼（18、81、79、97）：容易招突發變故、客戶臨時變卦或睡不好',
    '尾數忌無制化絕命（12、21、69、96）：開銷大起大落、容易衝動消費或溝通太硬',
    '尾數忌無制化禍害（17、71、89、98）：容易電話口角是非、客訴或小人碎念',
  ];

  const accessoryTips = [
    `手機常放位置：辦公時建議把手機放在桌面「左青龍位（左手邊）」並開啟正向通知，易接貴人與業績電話。`,
    `充電線與行動電源：可順手挑選喜用色「${PHONE_COLOR_CATALOG[primaryFav].marketingNames[0]}」或「${PHONE_COLOR_CATALOG[secondaryFav].marketingNames[0]}」，補電同時補運。`,
    `舊機換新機儀式：交機開通新門號或換新機當下，順便換上「${primaryFav}行」開運桌布並保持螢幕潔淨無裂痕（螢幕破裂象意破財漏氣，應盡速換保護貼）。`,
  ];

  // 5. 生成通訊行可直接複製貼到 LINE 給客人的專屬購機建議文案
  const topBrandsText = brandRecommendations
    .slice(0, 3)
    .map((b, i) => `${i + 1}. ${b.brand.name}（${b.score}分・${b.tier}）`)
    .join('\n');
  const topColorsText = colorRecommendations
    .filter((c) => c.status === '本命最旺首選')
    .map((c) => `• ${c.element}行色系：${c.marketingNames.slice(0, 4).join('、')}`)
    .join('\n');
  const tailText = luckyTailKeywords
    .slice(0, 3)
    .map((k) => `• ${k.pattern}（${k.starsLabel}）`)
    .join('\n');

  const salesCopyText = [
    `【${profile.name} 專屬換機＆開運門號建議】`,
    `命格速覽：${profile.kuaTrigram}命（${profile.lifeGroup}）｜屬${profile.zodiac}｜喜用五行【${fav.join('、')}】`,
    `換機目標：${goalMeta.label}`,
    ``,
    `📱 最適合您的手機品牌推薦：`,
    topBrandsText,
    ``,
    `🎨 開運機身色／保護殼首選：`,
    topColorsText,
    `（若熱門色缺貨，可改搭「${caseRescuePlan.recommendedCaseColors.slice(0, 2).join('／')}」保護殼通關補運，一樣超旺！）`,
    ``,
    `🔢 電信挑號黃金尾數關鍵字：`,
    tailText,
    `幸運尾數參考：${profile.luckyNumbers.join('、')}（尾數盡量避開 0、18/81、12/21、17/71）`,
    ``,
    `✨ 掛繩／吊飾加分：選「${profile.liuHeZodiac}」或「${profile.sanHeZodiacs.join('、')}」造型最招貴人，避開「${profile.chongZodiac}」圖案。`,
  ].join('\n');

  return {
    personProfile: profile,
    goal,
    goalLabel: goalMeta.label,
    brandRecommendations,
    colorRecommendations,
    caseRescuePlan,
    luckyTailKeywords,
    luckySingleDigits: profile.luckyNumbers,
    avoidTailPatterns,
    accessoryTips,
    salesCopyText,
  };
}
