import type { BazhaiStar, Direction8, Trigram, WuXing } from './types.js';

const S2T_MAP: Record<string, string> = {
  龙: '龍',
  马: '馬',
  鸡: '雞',
  猪: '豬',
  阴: '陰',
  阳: '陽',
  开: '開',
  满: '滿',
  执: '執',
  闭: '閉',
  动: '動',
  迁: '遷',
  进: '進',
  财: '財',
  纳: '納',
  签: '簽',
  约: '約',
  买: '買',
  卖: '賣',
  经: '經',
  营: '營',
  业: '業',
  竖: '豎',
  装: '裝',
  盖: '蓋',
  扫: '掃',
  斋: '齋',
  谢: '謝',
  还: '還',
  愿: '願',
  会: '會',
  亲: '親',
  订: '訂',
  采: '採',
  问: '問',
  礼: '禮',
  归: '歸',
  宁: '寧',
  启: '啟',
  攒: '攢',
  坟: '墳',
  坏: '壞',
  墙: '牆',
  补: '補',
  筑: '築',
  饰: '飾',
  梁: '樑',
  门: '門',
  户: '戶',
  厕: '廁',
  仓: '倉',
  库: '庫',
  货: '貨',
  养: '養',
  鱼: '魚',
  网: '網',
  猎: '獵',
  种: '種',
  针: '針',
  医: '醫',
  疗: '療',
  药: '藥',
  发: '髮',
  词: '詞',
  讼: '訟',
  举: '舉',
  远: '遠',
  车: '車',
  驾: '駕',
  驶: '駛',
  东: '東',
  冲: '沖',
  岁: '歲',
  贵: '貴',
  圣: '聖',
  时: '時',
  护: '護',
  宝: '寶',
  黄: '黃',
  陈: '陳',
  匮: '匱',
  腊: '臘',
  闰: '閏',
  惊: '驚',
  蛰: '蟄',
  谷: '穀',
  处: '處',
  节: '節',
  气: '氣',
  炉: '爐',
  剑: '劍',
  锋: '鋒',
  涧: '澗',
  驿: '驛',
  钗: '釵',
  钏: '釧',
  杨: '楊',
  长: '長',
  风: '風',
  灯: '燈',
  头: '頭',
  雳: '靂',
  矿: '礦',
  绝: '絕',
  离: '離',
  兑: '兌',
  厌: '厭',
  对: '對',
  摇: '搖',
  虚: '虛',
  复: '復',
  击: '擊',
  穷: '窮',
  丧: '喪',
  灾: '災',
  独: '獨',
  游: '遊',
  祸: '禍',
  续: '續',
  后: '後',
  临: '臨',
  鸣: '鳴',
  显: '顯',
  张: '張',
  毕: '畢',
  娄: '婁',
  轸: '軫',
  参: '參',
  账: '帳',
  证: '證',
  绘: '繪',
  挂: '掛',
  诸: '諸',
  余: '餘',
  无: '無',
};

export function toTraditional(text: string): string {
  if (!text) return '';
  let result = '';
  for (const ch of text) {
    result += S2T_MAP[ch] ?? ch;
  }
  return result;
}

export const GAN_ELEMENT: Record<string, WuXing> = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
};

export const ZHI_ELEMENT: Record<string, WuXing> = {
  子: '水',
  丑: '土',
  寅: '木',
  卯: '木',
  辰: '土',
  巳: '火',
  午: '火',
  未: '土',
  申: '金',
  酉: '金',
  戌: '土',
  亥: '水',
};

export const ZHI_ZODIAC: Record<string, string> = {
  子: '鼠',
  丑: '牛',
  寅: '虎',
  卯: '兔',
  辰: '龍',
  巳: '蛇',
  午: '馬',
  未: '羊',
  申: '猴',
  酉: '雞',
  戌: '狗',
  亥: '豬',
};

export const ZODIAC_ZHI: Record<string, string> = Object.fromEntries(
  Object.entries(ZHI_ZODIAC).map(([k, v]) => [v, k]),
);

export const ZHI_CHONG: Record<string, string> = {
  子: '午',
  午: '子',
  丑: '未',
  未: '丑',
  寅: '申',
  申: '寅',
  卯: '酉',
  酉: '卯',
  辰: '戌',
  戌: '辰',
  巳: '亥',
  亥: '巳',
};

export const ZHI_LIUHE: Record<string, string> = {
  子: '丑',
  丑: '子',
  寅: '亥',
  亥: '寅',
  卯: '戌',
  戌: '卯',
  辰: '酉',
  酉: '辰',
  巳: '申',
  申: '巳',
  午: '未',
  未: '午',
};

export const ZHI_SANHE: Record<string, string[]> = {
  申: ['子', '辰'],
  子: ['申', '辰'],
  辰: ['申', '子'],
  寅: ['午', '戌'],
  午: ['寅', '戌'],
  戌: ['寅', '午'],
  巳: ['酉', '丑'],
  酉: ['巳', '丑'],
  丑: ['巳', '酉'],
  亥: ['卯', '未'],
  卯: ['亥', '未'],
  未: ['亥', '卯'],
};

export const ZHI_HAI: Record<string, string> = {
  子: '未',
  未: '子',
  丑: '午',
  午: '丑',
  寅: '巳',
  巳: '寅',
  卯: '辰',
  辰: '卯',
  申: '亥',
  亥: '申',
  酉: '戌',
  戌: '酉',
};

export const ZHI_XING: Record<string, string[]> = {
  寅: ['巳', '申'],
  巳: ['申', '寅'],
  申: ['寅', '巳'],
  丑: ['戌', '未'],
  戌: ['未', '丑'],
  未: ['丑', '戌'],
  子: ['卯'],
  卯: ['子'],
  辰: ['辰'],
  午: ['午'],
  酉: ['酉'],
  亥: ['亥'],
};

/** 天乙貴人: 甲戊兼牛羊，乙己鼠猴鄉，丙丁豬雞位，壬癸兔蛇藏，庚辛逢虎馬 */
export const TIANYI_NOBLE: Record<string, string[]> = {
  甲: ['丑', '未'],
  戊: ['丑', '未'],
  乙: ['子', '申'],
  己: ['子', '申'],
  丙: ['亥', '酉'],
  丁: ['亥', '酉'],
  壬: ['卯', '巳'],
  癸: ['卯', '巳'],
  庚: ['寅', '午'],
  辛: ['寅', '午'],
};

/** 本命文昌貴人: 甲乙巳午報君知，丙戊申宮丁己雞，庚豬辛鼠壬逢虎，癸人見卯入雲梯 */
export const WENCHANG_BY_GAN: Record<string, { branch: string; direction: Direction8 }> = {
  甲: { branch: '巳', direction: '東南' },
  乙: { branch: '午', direction: '正南' },
  丙: { branch: '申', direction: '西南' },
  丁: { branch: '酉', direction: '正西' },
  戊: { branch: '申', direction: '西南' },
  己: { branch: '酉', direction: '正西' },
  庚: { branch: '亥', direction: '西北' },
  辛: { branch: '子', direction: '正北' },
  壬: { branch: '寅', direction: '東北' },
  癸: { branch: '卯', direction: '正東' },
};

/** 五行相生: key generates value */
export const WUXING_GENERATES: Record<WuXing, WuXing> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
};

/** 五行相剋: key controls value */
export const WUXING_CONTROLS: Record<WuXing, WuXing> = {
  木: '土',
  土: '水',
  水: '火',
  火: '金',
  金: '木',
};

export const WUXING_GENERATED_BY: Record<WuXing, WuXing> = {
  木: '水',
  火: '木',
  土: '火',
  金: '土',
  水: '金',
};

export const WUXING_CONTROLLED_BY: Record<WuXing, WuXing> = {
  木: '金',
  火: '水',
  土: '木',
  金: '火',
  水: '土',
};

export const WUXING_COLORS: Record<WuXing, string[]> = {
  木: ['青色', '翠綠', '原木色'],
  火: ['硃砂紅', '磚紅', '暖橘', '紫色'],
  土: ['米黃', '大地棕', '暖卡其', '陶土色'],
  金: ['銀白', '鎏金', '珍珠白', '淺灰'],
  水: ['墨黑', '深海藍', '靛青'],
};

export const WUXING_NUMBERS: Record<WuXing, number[]> = {
  水: [1, 6],
  火: [2, 7],
  木: [3, 8],
  金: [4, 9],
  土: [5, 0],
};

export const TRIGRAM_ELEMENT: Record<Trigram, WuXing> = {
  坎: '水',
  離: '火',
  震: '木',
  巽: '木',
  乾: '金',
  兌: '金',
  艮: '土',
  坤: '土',
};

export const TRIGRAM_DIRECTION: Record<Trigram, Direction8> = {
  坎: '正北',
  艮: '東北',
  震: '正東',
  巽: '東南',
  離: '正南',
  坤: '西南',
  兌: '正西',
  乾: '西北',
};

export const DIRECTION_TRIGRAM: Record<Direction8, Trigram> = {
  正北: '坎',
  東北: '艮',
  正東: '震',
  東南: '巽',
  正南: '離',
  西南: '坤',
  正西: '兌',
  西北: '乾',
};

export const DIRECTION_ORDER: Direction8[] = [
  '正北',
  '東北',
  '正東',
  '東南',
  '正南',
  '西南',
  '正西',
  '西北',
];

export const OPPOSITE_DIRECTION: Record<Direction8, Direction8> = {
  正北: '正南',
  東北: '西南',
  正東: '正西',
  東南: '西北',
  正南: '正北',
  西南: '東北',
  正西: '正東',
  西北: '東南',
};

/**
 * 3-bit Trigram representation (top, middle, bottom; 1=陽, 0=陰)
 * Exact mathematical proof of 大遊年歌!
 */
const TRIGRAM_BITS: Record<Trigram, number> = {
  乾: 0b111,
  兌: 0b011,
  離: 0b101,
  震: 0b001,
  巽: 0b110,
  坎: 0b010,
  艮: 0b100,
  坤: 0b000,
};

const XOR_TO_STAR: Record<number, BazhaiStar> = {
  0b000: '伏位',
  0b100: '生氣',
  0b011: '天醫',
  0b111: '延年',
  0b010: '絕命',
  0b110: '五鬼',
  0b101: '六煞',
  0b001: '禍害',
};

export function getBazhaiStar(baseTrigram: Trigram, targetTrigram: Trigram): BazhaiStar {
  const diff = TRIGRAM_BITS[baseTrigram] ^ TRIGRAM_BITS[targetTrigram];
  return XOR_TO_STAR[diff];
}

export const STAR_META: Record<
  BazhaiStar,
  {
    nature: '吉' | '凶';
    alias: string;
    element: WuXing;
    score: number;
    meaning: string;
    suitableRooms: string[];
    remedies: string[];
  }
> = {
  生氣: {
    nature: '吉',
    alias: '貪狼木星',
    element: '木',
    score: 96,
    meaning: '第一大吉星，主生機勃勃、貴人提攜、財運興旺、事業大展與添丁旺氣。',
    suitableRooms: ['大門', '客廳', '主臥室', '書房', '主管辦公室', '財位'],
    remedies: ['保持明亮通風、整潔開闊，可放常綠闊葉植物或聚寶盆助旺木氣。'],
  },
  延年: {
    nature: '吉',
    alias: '武曲金星',
    element: '金',
    score: 90,
    meaning: '第二大吉星，主事業穩固、人際和諧、長壽安康、感情穩定與守財有道。',
    suitableRooms: ['主臥室', '大門', '客廳', '書房', '會議室'],
    remedies: ['適合做長久居住或辦公決策區，擺放白水晶、金屬飾品或維持整齊即旺。'],
  },
  天醫: {
    nature: '吉',
    alias: '巨門土星',
    element: '土',
    score: 88,
    meaning: '第三大吉星，主身心康泰、正財收入、化病消災、遇難呈祥與良醫良友。',
    suitableRooms: ['主臥室', '長輩房', '餐桌區', '客廳', '財位'],
    remedies: ['最宜安床養生與聚正財，可擺放黃水晶、陶瓷器皿或暖黃燈光。'],
  },
  伏位: {
    nature: '吉',
    alias: '左輔木星',
    element: '木',
    score: 76,
    meaning: '第四小吉星，主平順安定、思慮沉穩、蓄勢待發，利於讀書、思考與守成。',
    suitableRooms: ['書房', '神明廳', '靜修區', '次臥'],
    remedies: ['宜靜不宜過動，適合作書桌或靜心閱讀區，保持柔和照明。'],
  },
  禍害: {
    nature: '凶',
    alias: '祿存土星',
    element: '土',
    score: 42,
    meaning: '小凶星，主口舌是非、小病耗財、計畫反覆與情緒煩躁。',
    suitableRooms: ['儲藏室', '廁所', '雜物間', '走廊'],
    remedies: ['土氣重宜用「金」洩化（如銅鈴、白色金屬擺飾、白水晶）並保持乾燥整潔。'],
  },
  六煞: {
    nature: '凶',
    alias: '文曲水星',
    element: '水',
    score: 36,
    meaning: '次凶星，主爛桃花、人際糾紛、猶豫失眠、家宅不寧與偏財耗損。',
    suitableRooms: ['衛浴', '洗衣間', '儲藏室'],
    remedies: ['水氣滯宜用「木」洩化（如常綠植物、原木色裝修）並加強照明通風。'],
  },
  五鬼: {
    nature: '凶',
    alias: '廉貞火星',
    element: '火',
    score: 26,
    meaning: '大凶星，主突發變故、火災血光、小人暗算、破財與心神焦躁。',
    suitableRooms: ['廚房（火壓五鬼，灶口朝吉方）', '廁所', '倉庫'],
    remedies: ['火煞重宜用「土」或「水」調和（陶瓷葫蘆、黃玉、保持陰涼整潔，忌堆放紅色易燃雜物）。'],
  },
  絕命: {
    nature: '凶',
    alias: '破軍金星',
    element: '金',
    score: 18,
    meaning: '最凶之星，主健康耗損、決策失誤、意外災厄、破大財與孤獨感。',
    suitableRooms: ['廁所', '儲藏室', '廚房（鎮壓凶星，灶口向吉方）'],
    remedies: ['金煞肅殺宜用「水」或「天然葫蘆」洩化，切忌作主臥床位或大門；若無法避開，須調整床頭／座位朝向本命吉方。'],
  },
};

export const KUA_TO_TRIGRAM: Record<number, Trigram> = {
  1: '坎',
  2: '坤',
  3: '震',
  4: '巽',
  6: '乾',
  7: '兌',
  8: '艮',
  9: '離',
};

export const EAST_TRIGRAMS: Trigram[] = ['坎', '離', '震', '巽'];
export const WEST_TRIGRAMS: Trigram[] = ['乾', '坤', '艮', '兌'];

export const SHICHEN_LIST = [
  { zhi: '子', label: '子時', range: '23:00–01:00', repHour: 0, isBusiness: false },
  { zhi: '丑', label: '丑時', range: '01:00–03:00', repHour: 2, isBusiness: false },
  { zhi: '寅', label: '寅時', range: '03:00–05:00', repHour: 4, isBusiness: false },
  { zhi: '卯', label: '卯時', range: '05:00–07:00', repHour: 6, isBusiness: true },
  { zhi: '辰', label: '辰時', range: '07:00–09:00', repHour: 8, isBusiness: true },
  { zhi: '巳', label: '巳時', range: '09:00–11:00', repHour: 10, isBusiness: true },
  { zhi: '午', label: '午時', range: '11:00–13:00', repHour: 12, isBusiness: true },
  { zhi: '未', label: '未時', range: '13:00–15:00', repHour: 14, isBusiness: true },
  { zhi: '申', label: '申時', range: '15:00–17:00', repHour: 16, isBusiness: true },
  { zhi: '酉', label: '酉時', range: '17:00–19:00', repHour: 18, isBusiness: true },
  { zhi: '戌', label: '戌時', range: '19:00–21:00', repHour: 20, isBusiness: false },
  { zhi: '亥', label: '亥時', range: '21:00–23:00', repHour: 22, isBusiness: false },
] as const;

export function hourToShichenLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 23 || h === 0) return '子時 (23:00–01:00)';
  const idx = Math.floor((h + 1) / 2);
  const item = SHICHEN_LIST[idx];
  return `${item.label} (${item.range})`;
}
