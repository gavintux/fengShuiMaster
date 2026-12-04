export type WuXing = '木' | '火' | '土' | '金' | '水';

export type Trigram = '乾' | '兌' | '離' | '震' | '巽' | '坎' | '艮' | '坤';

export type Direction8 = '正北' | '東北' | '正東' | '東南' | '正南' | '西南' | '正西' | '西北';

export type Direction9 = Direction8 | '中宮';

export type LifeGroup = '東四命' | '西四命';
export type HouseGroup = '東四宅' | '西四宅';

export type BazhaiStar =
  | '生氣'
  | '天醫'
  | '延年'
  | '伏位'
  | '絕命'
  | '五鬼'
  | '六煞'
  | '禍害';

export type Gender = 'male' | 'female';

export interface PersonInput {
  name?: string;
  gender: Gender;
  /** Solar birth date YYYY-MM-DD */
  birthDate: string;
  /** Birth hour 0-23 */
  birthHour: number;
  /** Birth minute 0-59 */
  birthMinute?: number;
}

export interface PillarInfo {
  gan: string;
  zhi: string;
  ganZhi: string;
  ganElement: WuXing;
  zhiElement: WuXing;
  naYin: string;
}

export interface PersonalProfile {
  name: string;
  gender: Gender;
  solarDate: string;
  birthHour: number;
  birthMinute: number;
  shichen: string;
  lunarDateText: string;
  zodiac: string;
  lichunYear: number;
  fourPillars: {
    year: PillarInfo;
    month: PillarInfo;
    day: PillarInfo;
    hour: PillarInfo;
  };
  dayMaster: string;
  dayMasterElement: WuXing;
  elementCounts: Record<WuXing, number>;
  strengthLabel: '偏旺' | '中和' | '偏弱';
  favorableElements: WuXing[];
  unfavorableElements: WuXing[];
  kuaNumber: number;
  kuaTrigram: Trigram;
  kuaElement: WuXing;
  lifeGroup: LifeGroup;
  kuaNote?: string;
  auspiciousDirections: { direction: Direction8; star: BazhaiStar; trigram: Trigram }[];
  inauspiciousDirections: { direction: Direction8; star: BazhaiStar; trigram: Trigram }[];
  nobleBranches: string[];
  wenchangByYearGan: { branch: string; direction: Direction8 };
  wenchangByDayGan: { branch: string; direction: Direction8 };
  sanHeZodiacs: string[];
  liuHeZodiac: string;
  chongZodiac: string;
  xingZodiacs: string[];
  haiZodiac: string;
  luckyColors: string[];
  luckyNumbers: number[];
}

export interface Mountain24Info {
  name: string;
  index: number;
  startDeg: number;
  centerDeg: number;
  endDeg: number;
  trigram: Trigram;
  direction: Direction8;
  element: WuXing;
  yinYang: '陽' | '陰';
  category: '天干' | '地支' | '四維';
  oppositeMountain: string;
  oppositeDirection: Direction8;
  description: string;
}

export interface BazhaiRequest {
  /** Either degree (0-360) or mountain24 name */
  degree?: number;
  mountain?: string;
  /** Whether the input angle/mountain is sitting (坐山) or facing (朝向) */
  inputMode: 'sitting' | 'facing';
  /** Optional door direction for 門轉星移 reference */
  doorDirection?: Direction8;
  person?: PersonInput;
}

export interface BazhaiSectorDetail {
  direction: Direction8;
  trigram: Trigram;
  trigramElement: WuXing;
  mountains: string[];
  houseStar: BazhaiStar;
  houseStarNature: '吉' | '凶';
  starAlias: string;
  starElement: WuXing;
  score: number;
  meaning: string;
  suitableRooms: string[];
  remedies: string[];
  personStar?: BazhaiStar;
  personStarNature?: '吉' | '凶';
  combinedVerdict?: '宅命雙吉（首選黃金方）' | '宅吉命凶（可用需調和）' | '宅凶命吉（以命補宅）' | '宅命雙凶（宜作衛浴儲藏並化煞）';
}

export interface BazhaiAnalysisResult {
  inputDegree: number;
  sittingDegree: number;
  facingDegree: number;
  sittingMountain: Mountain24Info;
  facingMountain: Mountain24Info;
  kongWangWarning: {
    level: 'none' | 'small' | 'big';
    message: string;
  };
  houseTrigram: Trigram;
  houseName: string;
  houseGroup: HouseGroup;
  houseElement: WuXing;
  houseDescription: string;
  sectors: BazhaiSectorDetail[];
  personProfile?: PersonalProfile;
  compatibility?: {
    matched: boolean;
    title: string;
    summary: string;
    adjustmentTips: string[];
    bestDirections: Direction8[];
  };
  doorSummary?: {
    doorDirection: Direction8;
    starAtDoor: BazhaiStar;
    assessment: string;
  };
}

export type ZeriEventType =
  | 'kaigong'
  | 'ruzai'
  | 'dongtu'
  | 'qianyue'
  | 'anchuang'
  | 'jiaqu'
  | 'anshen'
  | 'chuxing'
  | 'qifu';

export interface ZeriRequest {
  person: PersonInput;
  eventType: ZeriEventType;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  /** Optional sitting mountain of the site for 扶山/避三煞 check */
  siteMountain?: string;
}

export interface ZeriReason {
  type: 'pro' | 'con' | 'warn';
  label: string;
  detail: string;
  termId?: string;
}

export interface ZeriHourSlot {
  zhi: string;
  ganZhi: string;
  timeRange: string;
  tianShen: string;
  tianShenType: '黃道' | '黑道';
  chongPerson: boolean;
  isBusinessHour: boolean;
  score: number;
  recommended: boolean;
  note: string;
}

export interface ZeriDayResult {
  date: string;
  weekday: string;
  lunarDateText: string;
  solarTerm?: string;
  ganZhiYear: string;
  ganZhiMonth: string;
  ganZhiDay: string;
  dayNaYin: string;
  dayElement: WuXing;
  jianChu: string;
  tianShen: string;
  tianShenType: '黃道' | '黑道';
  xiu: string;
  xiuLuck: string;
  chongDesc: string;
  shaDirection: string;
  yi: string[];
  ji: string[];
  jiShen: string[];
  xiongSha: string[];
  score: number;
  tier: '上上大吉' | '上吉' | '中吉' | '平' | '不宜';
  isVetoed: boolean;
  vetoReason?: string;
  summary: string;
  reasons: ZeriReason[];
  bestHours: ZeriHourSlot[];
  allHours: ZeriHourSlot[];
}

export interface ZeriAnalysisResult {
  personProfile: PersonalProfile;
  eventType: ZeriEventType;
  eventLabel: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  recommendedCount: number;
  rankedDays: ZeriDayResult[];
  topPicks: ZeriDayResult[];
}

export type PhoneGoal = 'balanced' | 'wealth' | 'career' | 'romance' | 'study';

export interface PlateRequest {
  person: PersonInput;
  mode: 'range' | 'candidates';
  purpose: 'car' | 'phone' | 'general';
  /** Prefix letters for Taiwan license plates (e.g. BKD) or phone digit prefix (e.g. 091234) */
  prefix?: string;
  /** Start number for range scan */
  rangeStart?: number;
  /** End number for range scan */
  rangeEnd?: number;
  /** Digit length (3, 4, or 6) for range padding */
  digitLength?: 3 | 4 | 6;
  /** Manual list of candidates (comma/newline separated strings) */
  candidates?: string[];
  /** Optional max results to return (default 30) */
  limit?: number;
  /** Optional phone goal weighting when purpose === 'phone' */
  phoneGoal?: PhoneGoal;
}

export interface DigitPairAnalysis {
  raw: string;
  effectivePair: string;
  star: BazhaiStar;
  nature: '吉' | '凶';
  level: 1 | 2 | 3 | 4;
  hasFiveAmplifier: boolean;
  hasZeroHidden: boolean;
  meaning: string;
}

export interface PlateScoreResult {
  plate: string;
  digits: string;
  prefix: string;
  totalScore: number;
  tier: '上上大吉' | '上吉' | '中吉' | '平' | '慎選';
  magneticScore: number;
  guaScore: number;
  pairs: DigitPairAnalysis[];
  starCounts: Record<BazhaiStar, number>;
  resolutions: string[];
  warnings: string[];
  guaAnalysis: {
    upperTrigram: Trigram;
    lowerTrigram: Trigram;
    movingLine: number;
    plateTrigram: Trigram;
    plateElement: WuXing;
    relationStar: BazhaiStar;
    relationNature: '吉' | '凶';
    elementMatch: '相生大吉' | '比和助力' | '洩耗平穩' | '相剋宜慎';
    summary: string;
  };
  overallComment: string;
}

export interface PlateAnalysisResult {
  personProfile: PersonalProfile;
  purpose: 'car' | 'phone' | 'general';
  phoneGoal?: PhoneGoal;
  scannedCount: number;
  results: PlateScoreResult[];
}

// ====== 通訊行實戰：手機品牌、顏色、保護殼與門號一站式選配 ======

export interface PhoneBrandProfile {
  id: string;
  name: string;
  flagshipExamples: string;
  logoAndDesignDesc: string;
  primaryElements: WuXing[];
  shapeElement: WuXing;
  originVibe: string;
  bestForGoals: PhoneGoal[];
}

export interface PhoneBrandRecommendation {
  brand: PhoneBrandProfile;
  score: number;
  tier: '命格首選' | '相當合拍' | '平穩可用' | '宜靠機色／殼調和';
  reasons: string[];
  cautions: string[];
  suggestedColorNote: string;
}

export interface PhoneColorOption {
  element: WuXing;
  marketingNames: string[];
  swatches: ColorSwatch[];
  status: '本命最旺首選' | '相生次選' | '平穩百搭' | '本命忌神（建議配殼通關）';
  caseBridgeTip?: string;
}

export interface PhoneCaseRescuePlan {
  bodyColorElement: WuXing;
  bodyColorLabel: string;
  isFavorableBody: boolean;
  isUnfavorableBody: boolean;
  recommendedCaseElement: WuXing;
  recommendedCaseColors: string[];
  recommendedCaseMaterial: string;
  lanyardCharmTip: string;
  wallpaperTip: string;
  explanation: string;
}

export interface PhoneNumberKeywordTip {
  pattern: string;
  starsLabel: string;
  benefit: string;
}

export interface PhoneAdvisorRequest {
  person: PersonInput;
  goal?: PhoneGoal;
  /** Optional body color element currently in stock at the store to generate a case rescue plan */
  inStockBodyColorElement?: WuXing;
}

export interface PhoneAdvisorResult {
  personProfile: PersonalProfile;
  goal: PhoneGoal;
  goalLabel: string;
  brandRecommendations: PhoneBrandRecommendation[];
  colorRecommendations: PhoneColorOption[];
  caseRescuePlan: PhoneCaseRescuePlan;
  luckyTailKeywords: PhoneNumberKeywordTip[];
  luckySingleDigits: number[];
  avoidTailPatterns: string[];
  accessoryTips: string[];
  salesCopyText: string;
}

export interface WealthWenchangRequest {
  sittingMountain: string;
  doorDirection: Direction8;
  doorPosition?: 'left' | 'center' | 'right';
  year: number;
  person?: PersonInput;
}

export interface SchoolPosition {
  school: string;
  category: '財位' | '文昌位';
  direction: Direction8 | string;
  starOrTitle: string;
  priority: '高' | '中' | '參考';
  description: string;
  setupTips: string[];
  taboos: string[];
  termId?: string;
}

export interface SectorCompositeScore {
  direction: Direction8;
  trigram: Trigram;
  flyingStar: number;
  flyingStarName: string;
  flyingStarNature: '大吉' | '吉' | '平' | '凶';
  bazhaiStar: BazhaiStar;
  personStar?: BazhaiStar;
  wealthTags: string[];
  wenchangTags: string[];
  riskTags: string[];
  wealthScore: number;
  wenchangScore: number;
}

export interface WealthWenchangResult {
  year: number;
  yearGanZhi: string;
  houseName: string;
  houseTrigram: Trigram;
  personProfile?: PersonalProfile;
  wealthPositions: SchoolPosition[];
  wenchangPositions: SchoolPosition[];
  sectorMatrix: SectorCompositeScore[];
  topWealthRecommendation: {
    direction: Direction8;
    reason: string;
    actionSteps: string[];
  };
  topWenchangRecommendation: {
    direction: Direction8;
    reason: string;
    actionSteps: string[];
  };
  decisionGuide: {
    title: string;
    principle: string;
    howToJudge: string;
  }[];
}

export interface OfficeRequest {
  roomSittingMountain: string;
  doorDirection: Direction8;
  windowDirection?: Direction8;
  person: PersonInput;
  roleType?: 'executive' | 'creative' | 'sales' | 'tech' | 'general';
}

export interface OfficeSpotRecommendation {
  sector: Direction8;
  facingDirection: Direction8;
  backingWall: Direction8;
  score: number;
  rankLabel: '首選黃金位' | '次選吉位' | '可用平位' | '應避開區';
  houseStar: BazhaiStar;
  personStar: BazhaiStar;
  facingPersonStar: BazhaiStar;
  pros: string[];
  cons: string[];
}

export interface OfficeAnalysisResult {
  personProfile: PersonalProfile;
  houseName: string;
  doorDirection: Direction8;
  windowDirection?: Direction8;
  recommendations: OfficeSpotRecommendation[];
  bestSpot: OfficeSpotRecommendation;
  deskSetupChecklist: {
    title: string;
    status: '必守原則' | '加分佈局' | '避煞提醒';
    detail: string;
    termId?: string;
  }[];
  elementEnhancement: {
    elements: WuXing[];
    colors: string[];
    items: string[];
    dragonSideTip: string;
    tigerSideTip: string;
  };
}

export interface GlossaryEntry {
  id: string;
  term: string;
  aliases?: string[];
  category:
    | '五行與人體'
    | '二十四山與羅盤'
    | '八卦基礎'
    | '八宅明鏡'
    | '紅書擇日'
    | '游年星訣選號'
    | '財位文昌與辦公'
    | '穿搭與開運飾品';
  shortDef: string;
  detailedExplanation: string;
  practicalUsage: string;
  relatedIds?: string[];
}

export interface FiveElementDetail {
  element: WuXing;
  colorHex: string;
  colors: string[];
  direction: string;
  season: string;
  generates: WuXing;
  controls: WuXing;
  generatedBy: WuXing;
  controlledBy: WuXing;
  zangOrgan: string; // 五臟
  fuOrgan: string;   // 六腑
  senseOrgan: string; // 五官/開竅
  tissue: string;    // 五體
  emotion: string;   // 五志
  taste: string;     // 五味
  healthWarning: string;
  fengshuiItems: string[];
  trigrams: Trigram[];
}

// ====== 五行穿搭、品牌 Logo 與開運飾品模組 ======

export type WardrobeOccasion =
  | 'daily'
  | 'business'
  | 'wealth'
  | 'romance'
  | 'study'
  | 'protection'
  | 'wellness';

export type WardrobeItemCategory = 'clothing' | 'bracelet_watch' | 'charm_pendant' | 'ornament';

export type ShapeStyleId =
  | 'round_arc'
  | 'long_vertical'
  | 'pointed_triangle'
  | 'square_block'
  | 'wave_fluid'
  | 'irregular_hollow';

export type MaterialStyleId =
  | 'cotton_linen'
  | 'wood_agarwood'
  | 'silk_velvet'
  | 'leather'
  | 'wool_knit'
  | 'jade_ceramic'
  | 'precious_metal'
  | 'crystal_clear'
  | 'crystal_colored'
  | 'obsidian_water';

export interface ColorSwatch {
  name: string;
  hex: string;
  element: WuXing;
  tone: string;
}

export interface WuXingStyleProfile {
  element: WuXing;
  swatches: ColorSwatch[];
  shapes: string[];
  patterns: string[];
  clothingStyles: string[];
  fabrics: string[];
  jewelryMaterials: string[];
  watchShapes: string[];
  logoMotifs: string[];
  energyVibe: string;
}

export interface DailyDressingTier {
  tier: '大吉・貴人色' | '次吉・合作色' | '平吉・招財色' | '較平・消耗色' | '不宜・受剋色';
  relationLabel: string;
  element: WuXing;
  swatches: ColorSwatch[];
  effectSummary: string;
  matchesPersonalFavorable: boolean;
  clashesPersonalUnfavorable: boolean;
  personalSynergyLabel: '天人合一首選' | '順勢可用' | '需配件通關' | '建議避開';
  bridgeElement?: WuXing;
  bridgeTip?: string;
}

export interface DailyDressingReport {
  date: string;
  lunarDateText: string;
  dayGanZhi: string;
  dayGanElement: WuXing;
  dayZhiElement: WuXing;
  dayNaYin: string;
  tiers: DailyDressingTier[];
  bestOverallColors: ColorSwatch[];
  bestOverallSummary: string;
  dayClashWarning?: string;
}

export interface BrandLogoProfile {
  id: string;
  name: string;
  category: '運動休閒' | '日常服飾' | '輕奢精品' | '珠寶腕錶';
  logoDesc: string;
  shapeElement: WuXing;
  colorElement: WuXing;
  primaryElements: WuXing[];
  animalZodiac?: string; // 對應十二生肖（如 馬、虎、猴、龍、雞、狗、兔、蛇）
  symbolMeaning: string;
  styleTag: string;
}

export interface BrandMatchResult {
  brand: BrandLogoProfile;
  score: number;
  verdict: '極佳契合' | '加分推薦' | '平穩可用' | '須留意化解';
  reasons: string[];
  cautions: string[];
  stylingTip: string;
}

export interface LifePathReport {
  number: number;
  masterNumber?: number;
  archetype: string;
  luckyColors: ColorSwatch[];
  balanceColors: ColorSwatch[];
  luckyShapes: string[];
  accessoryTip: string;
}

export interface ZodiacGuardianInfo {
  zodiac: string;
  guardianBuddha: string;
  blessing: string;
  bestMotifs: string[];
  sanHeZodiacs: string[];
  liuHeZodiac: string;
  tianYiZodiacs: string[];
  avoidZodiacs: string[];
  avoidNote: string;
}

export interface SchoolMethodReport {
  id: string;
  schoolName: string;
  originTag: string;
  effectivenessRating: string;
  bestFor: string;
  corePrinciple: string;
  personalConclusion: string;
  actionableTips: string[];
  termId?: string;
}

export interface AccessoryBlueprint {
  handJewelry: {
    title: string;
    leftHandTitle: string;
    leftHandItems: string[];
    rightHandTitle: string;
    rightHandItems: string[];
    watchRecommendation: string;
    ringRecommendation: string;
    careRules: string[];
  };
  charmsAndPendants: {
    title: string;
    recommendedShapes: string[];
    recommendedMotifs: string[];
    recommendedMaterials: string[];
    avoidMotifs: string[];
    guardianBuddha: string;
    guardianBlessing: string;
    wearingTips: string[];
  };
  ornamentsAndDecor: {
    title: string;
    recommendedColors: ColorSwatch[];
    recommendedShapes: string[];
    recommendedItems: string[];
    bridgingTips: string[];
  };
}

export interface WardrobeRequest {
  person: PersonInput;
  /** Target date YYYY-MM-DD (defaults to today) */
  date?: string;
  occasion?: WardrobeOccasion;
}

export interface WardrobeAnalysisResult {
  personProfile: PersonalProfile;
  date: string;
  occasion: WardrobeOccasion;
  occasionLabel: string;
  occasionGuide: {
    goal: string;
    preferredElements: WuXing[];
    chakraName: string;
    chakraColors: ColorSwatch[];
    clothingFormula: string;
    logoShapeTip: string;
    accessoryTip: string;
    avoidTip: string;
  };
  favorableStyleProfiles: WuXingStyleProfile[];
  unfavorableElements: WuXing[];
  tongGuanGuide: {
    unfavorableElement: WuXing;
    bridgeElement: WuXing;
    targetElement: WuXing;
    explanation: string;
    exampleCombo: string;
  }[];
  dailyDressing: DailyDressingReport;
  zodiacGuardian: ZodiacGuardianInfo;
  lifePath: LifePathReport;
  accessoryBlueprint: AccessoryBlueprint;
  brandMatches: BrandMatchResult[];
  schoolReports: SchoolMethodReport[];
  integrationRules: {
    title: string;
    priority: string;
    detail: string;
  }[];
}

export interface WardrobeItemCheckRequest {
  person: PersonInput;
  itemCategory: WardrobeItemCategory;
  itemName?: string;
  colorElement: WuXing;
  shapeStyle: ShapeStyleId;
  materialStyle: MaterialStyleId;
  /** Optional zodiac animal on logo/charm (e.g. '馬', '龍', '虎') or 'none' */
  animalZodiac?: string;
  /** Optional motif type */
  motifType?: 'none' | 'plant_flower' | 'geometric' | 'mountain_star' | 'gourd_peace' | 'pixiu_dragon' | 'cross_skull' | 'animal';
  /** Optional brand ID from database */
  brandId?: string;
  occasion?: WardrobeOccasion;
  date?: string;
}

export interface WardrobeItemCheckResult {
  score: number;
  tier: '上上絕配' | '開運加分' | '平穩可用' | '氣場偏沖（建議通關化解）';
  itemSummary: string;
  elementBreakdown: {
    colorElement: WuXing;
    shapeElement: WuXing;
    materialElement: WuXing;
    dominantElement: WuXing;
  };
  schoolScores: {
    school: string;
    score: number;
    maxScore: number;
    note: string;
  }[];
  pros: string[];
  warnings: string[];
  wearingAdvice: string;
  tongGuanSolutions: string[];
}
