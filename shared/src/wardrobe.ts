import { Solar } from 'lunar-javascript';
import { calculatePersonalProfile, parseBirthDate } from './bazi.js';
import {
  GAN_ELEMENT,
  toTraditional,
  WUXING_CONTROLLED_BY,
  WUXING_CONTROLS,
  WUXING_GENERATED_BY,
  WUXING_GENERATES,
  ZHI_CHONG,
  ZHI_ELEMENT,
  ZHI_ZODIAC,
} from './trad.js';
import type {
  AccessoryBlueprint,
  BrandLogoProfile,
  BrandMatchResult,
  ColorSwatch,
  DailyDressingReport,
  DailyDressingTier,
  LifePathReport,
  MaterialStyleId,
  PersonalProfile,
  SchoolMethodReport,
  ShapeStyleId,
  WardrobeAnalysisResult,
  WardrobeItemCategory,
  WardrobeItemCheckRequest,
  WardrobeItemCheckResult,
  WardrobeOccasion,
  WardrobeRequest,
  WuXing,
  WuXingStyleProfile,
  ZodiacGuardianInfo,
} from './types.js';

export const WUXING_STYLE_MAP: Record<WuXing, WuXingStyleProfile> = {
  木: {
    element: '木',
    swatches: [
      { name: '松柏綠', hex: '#2F6B4F', element: '木', tone: '沉穩生機' },
      { name: '豆沙青', hex: '#5D8C6A', element: '木', tone: '溫潤知性' },
      { name: '橄欖綠', hex: '#6B7D3E', element: '木', tone: '自然俐落' },
      { name: '竹青色', hex: '#88A88A', element: '木', tone: '清新書卷' },
    ],
    shapes: ['修長直條形', '直立長方形', '葉片／枝芽弧線', '竹節流線'],
    patterns: ['直條紋', '植物花草', '四葉草', '森林／羽毛圖騰'],
    clothingStyles: ['修長風衣／長版襯衫', '直筒落地褲', '棉麻自然層次感', '植物染文藝剪裁'],
    fabrics: ['純棉', '亞麻', '天絲（Tencel）', '竹纖維針織'],
    jewelryMaterials: ['綠幽靈水晶', '綠髮晶', '東陵玉', '翡翠（青綠）', '沉香／檀香木珠', '橄欖石'],
    watchShapes: ['修長矩形錶殼（如 Tank 造型）', '深綠錶盤＋皮革或帆布錶帶'],
    logoMotifs: ['植物葉片', '樹木／花朵', '四葉草', '直立細長字標', '綠色標誌'],
    energyVibe: '向上生長、舒展仁厚、催旺文昌靈感與貴人拓展力',
  },
  火: {
    element: '火',
    swatches: [
      { name: '硃砂紅', hex: '#B83B2A', element: '火', tone: '旺氣吸睛' },
      { name: '酒紅色', hex: '#7D2935', element: '火', tone: '低調貴氣' },
      { name: '薰衣草紫', hex: '#7B528C', element: '火', tone: '靈感尊貴' },
      { name: '珊瑚暖橘', hex: '#D46A43', element: '火', tone: '熱情好人緣' },
    ],
    shapes: ['三角形／尖角設計', '菱形切割', '星芒／多角放射', 'V 字領／飛翼剪裁'],
    patterns: ['菱格紋', '太陽／星辰', '閃電／火焰線條', '幾何銳角拼色'],
    clothingStyles: ['V 領上衣／修身西裝', '亮眼重點單品（絲巾、內搭、紅鞋）', '俐落收腰剪裁'],
    fabrics: ['真絲光澤料', '絲絨', '天鵝絨', '亮面機能布料'],
    jewelryMaterials: ['紫水晶', '紅瑪瑙', '石榴石', '紅紋石', '草莓晶', '太陽石', '硃砂'],
    watchShapes: ['多邊形／八角形錶殼', '酒紅或玫瑰金暖色錶盤'],
    logoMotifs: ['三角形', '星形／皇冠尖角', '太陽／翅膀／駿馬', '紅橘紫色標誌'],
    energyVibe: '光明熱情、提升名望曝光、行動破局與增強舞台魅力',
  },
  土: {
    element: '土',
    swatches: [
      { name: '暖卡其', hex: '#B59B72', element: '土', tone: '穩重百搭' },
      { name: '大地棕', hex: '#7E5A3B', element: '土', tone: '厚實可靠' },
      { name: '燕麥米黃', hex: '#D9C59E', element: '土', tone: '柔和親和' },
      { name: '琥珀薑黃', hex: '#C4923A', element: '土', tone: '聚財貴氣' },
    ],
    shapes: ['正方形', '四平八穩橫矩形', '方正厚實結構', '山峰／階梯廓形'],
    patterns: ['格紋／千鳥格', '大地色拼接色塊', '山川幾何', '厚實編織紋理'],
    clothingStyles: ['挺括西裝外套', '針織開衫', '經典風衣（卡其／駝色）', '寬版落地長褲'],
    fabrics: ['羊毛／羊絨', '粗花呢（Tweed）', '燈芯絨', '厚磅斜紋棉', '麂皮'],
    jewelryMaterials: ['黃水晶', '鈦晶／金髮晶', '虎眼石', '和田玉（黃玉／糖玉）', '琥珀蜜蠟', '陶瓷'],
    watchShapes: ['正方形錶殼', '厚實大地色皮革錶帶＋香檳／米黃錶盤'],
    logoMotifs: ['方框印章造型', '山峰／城堡', '格子老花', '暖棕黃色系標誌'],
    energyVibe: '誠信載物、聚財守成、讓人產生高度信任與穩定安全感',
  },
  金: {
    element: '金',
    swatches: [
      { name: '珍珠純白', hex: '#EFECE6', element: '金', tone: '潔淨俐落' },
      { name: '鎏金香檳', hex: '#C5A25A', element: '金', tone: '權威精準' },
      { name: '月光銀灰', hex: '#9BA0A8', element: '金', tone: '冷靜專業' },
      { name: '淺霧杏白', hex: '#E3DDD2', element: '金', tone: '高級極簡' },
    ],
    shapes: ['圓形／正圓', '橢圓弧線', '雙環相扣', '拱門／盾牌俐落線條'],
    patterns: ['極簡素面', '金屬徽章／環扣', '圓弧幾何', '銀白細條紋'],
    clothingStyles: ['精剪白襯衫／結構感西裝', '金屬扣件大衣', '極簡都會俐落套裝'],
    fabrics: ['硬挺精紡羊毛', '府綢純白棉', '金屬絲混紡', '微光緞面'],
    jewelryMaterials: ['白水晶', '銀髮晶', '天然珍珠', 'K金／黃金／鉑金', '925 純銀', '鈦鋼／精鋼'],
    watchShapes: ['經典正圓錶殼', '不鏽鋼／精鋼金屬鍊帶', '銀白或香檳金錶盤'],
    logoMotifs: ['圓形徽章', '雙C／雙G互扣環', '金屬浮雕標誌', '皇冠／盾牌', '白銀金色系'],
    energyVibe: '決斷果敢、提升專業威信、精準談判與梳理混亂局面',
  },
  水: {
    element: '水',
    swatches: [
      { name: '深海藏青', hex: '#1F3A56', element: '水', tone: '智慧沉靜' },
      { name: '玄墨黑', hex: '#26292E', element: '水', tone: '內斂聚氣' },
      { name: '海藍靛青', hex: '#3B6E8C', element: '水', tone: '靈動溝通' },
      { name: '冰川水藍', hex: '#7DA8C4', element: '水', tone: '清透減壓' },
    ],
    shapes: ['波浪曲線', 'S 形流動線條', '水滴／淚滴形', '波卡圓點／流蘇垂墜'],
    patterns: ['波浪／雲水紋', '點點（波卡點）', '暈染漸層', '抽象流動線條'],
    clothingStyles: ['垂墜感襯衫／洋裝', '經典黑／藏青西裝', '單寧牛仔單品', '飄逸雪紡與披肩'],
    fabrics: ['雪紡', '真絲垂墜料', '蕾絲', '丹寧牛仔布', '滑順莫代爾'],
    jewelryMaterials: ['黑曜石', '海藍寶', '藍寶石／托帕石', '拉長石', '黑髮晶', '琉璃／水晶玻璃'],
    watchShapes: ['流線弧面／橢圓水滴錶殼', '深藍或純黑錶盤'],
    logoMotifs: ['波浪／海洋／勾形流線', '水滴／魚尾／船錨', '黑藍冷色系標誌'],
    energyVibe: '智慧變通、人脈流動、圓融說服力與深層情緒防護',
  },
};

export const SHAPE_META: Record<ShapeStyleId, { label: string; element: WuXing; desc: string }> = {
  round_arc: { label: '圓形／橢圓／雙環弧線', element: '金', desc: '圓融收斂、帶金屬決斷氣場，利和諧與效率' },
  long_vertical: { label: '長直條／修長矩形／植物枝葉', element: '木', desc: '向上生長舒展，利文昌、人脈與事業拓展' },
  pointed_triangle: { label: '三角形／菱形／星芒尖角', element: '火', desc: '銳利聚焦、具突破與曝光魅力，宜適量避免過剛' },
  square_block: { label: '正方形／方正厚實／格紋塊面', element: '土', desc: '四平八穩、增強信任感、貴人承載與守財力' },
  wave_fluid: { label: '波浪曲線／水滴／流蘇垂墜', element: '水', desc: '靈動變通、柔和氣場，利溝通協調與財水流動' },
  irregular_hollow: { label: '不規則／大面積鏤空／多尖刺', element: '火', desc: '造型搶眼但易「漏氣或帶煞」，重要正式場合與體弱時慎用' },
};

export const MATERIAL_META: Record<MaterialStyleId, { label: string; element: WuXing; desc: string }> = {
  cotton_linen: { label: '純棉／亞麻／竹纖維', element: '木', desc: '天然草木纖維，透氣舒展，最能溫和補木氣' },
  wood_agarwood: { label: '沉香／檀香／天然木珠', element: '木', desc: '天然靈木定心安神，助文昌思緒與柔和氣場' },
  silk_velvet: { label: '絲綢光澤／絲絨／雪紡亮面', element: '火', desc: '華麗光彩屬火（飄逸雪紡兼水），提振精神與魅力' },
  leather: { label: '真皮／麂皮皮革', element: '土', desc: '厚實包覆帶土火之氣，穩固防禦、提升質感份量' },
  wool_knit: { label: '羊毛／羊絨／粗針織／燈芯絨', element: '土', desc: '溫暖厚實屬土，聚氣保暖、予人可靠親和印象' },
  jade_ceramic: { label: '天然玉石／翡翠／陶瓷／蜜蠟', element: '土', desc: '山石地氣凝結屬土（綠翡翠兼木），極佳護身守財' },
  precious_metal: { label: '金銀 K 金／鉑金／精鋼／珍珠', element: '金', desc: '純粹金行收斂定氣，提升決斷力與事業專業度' },
  crystal_clear: { label: '白水晶／銀髮晶／月光石', element: '金', desc: '淨化提神屬金，助思慮清晰與排解雜氣' },
  crystal_colored: { label: '紫水晶／粉晶／石榴石／紅瑪瑙', element: '火', desc: '暖頻能量屬火，催旺貴人、桃花與領導曝光' },
  obsidian_water: { label: '黑曜石／海藍寶／拉長石／琉璃', element: '水', desc: '深沉流動屬水，利智慧溝通，黑曜石尤擅化煞排濁' },
};

export const OCCASION_CONFIGS: Record<
  WardrobeOccasion,
  {
    label: string;
    goal: string;
    preferredElements: WuXing[];
    chakraName: string;
    chakraColors: ColorSwatch[];
    clothingFormula: string;
    logoShapeTip: string;
    accessoryTip: string;
    avoidTip: string;
  }
> = {
  daily: {
    label: '日常開運穿搭',
    goal: '順應本命八字喜用與當日流日氣場，維持全天好心情與順遂步調',
    preferredElements: [],
    chakraName: '全脈輪平衡（依本命喜用調頻）',
    chakraColors: [WUXING_STYLE_MAP['木'].swatches[1], WUXING_STYLE_MAP['土'].swatches[2]],
    clothingFormula: '外衣占 60% 採用「天人合一色」或本命喜用色，鞋包／內搭以相生五行作呼應。',
    logoShapeTip: '挑選符合本命喜用五行幾何的簡潔 Logo，避免出現與本命生肖正沖的動物圖案。',
    accessoryTip: '左手配戴補喜用神的手飾（水晶／玉石／錶），隨身鑰匙或包包可掛三合／六合貴人吊飾。',
    avoidTip: '避免全身大面積單穿本命忌神色且撞到當日受剋色，若必穿制服請用通關色內搭或手鍊化解。',
  },
  business: {
    label: '商務談判・簽約面試',
    goal: '建立專業威信、思緒清晰、讓對方信賴並順利拍板成交',
    preferredElements: ['金', '土', '水'],
    chakraName: '喉輪（溝通表達）＋ 太陽神經叢（自信決策）',
    chakraColors: [WUXING_STYLE_MAP['水'].swatches[0], WUXING_STYLE_MAP['金'].swatches[1]],
    clothingFormula: '以深海藍、珍珠白、暖卡其或銀灰等挺括剪裁為主軸，內搭或領帶／絲巾點綴本命喜用色。',
    logoShapeTip: '首選「圓形／雙環（金）」或「方正印章（土）」等穩定低調 Logo，切忌過度花俏或尖銳攻擊感。',
    accessoryTip: '經典圓錶（金）或方錶（土）最顯可靠；左手可戴白水晶、海藍寶或黃水晶增強邏輯與信任感。',
    avoidTip: '忌全身過於浮誇螢光色、過多鏤空破洞或叮噹作響的繁雜飾品，以免分散說服氣場。',
  },
  wealth: {
    label: '求財跑業務・談業績',
    goal: '催旺正偏財氣、開拓客戶人脈、增加成交臨門一腳',
    preferredElements: ['土', '金', '火'],
    chakraName: '太陽神經叢（招財行動力）＋ 海底輪（穩固財庫）',
    chakraColors: [WUXING_STYLE_MAP['土'].swatches[3], WUXING_STYLE_MAP['火'].swatches[1]],
    clothingFormula: '採「當日招財色（我剋日支）」或本命財星／喜用色作視覺焦點，搭配大地色或鎏金色配件聚財。',
    logoShapeTip: '選擇飽滿封口、無缺角的 Logo（如圓環、方框、聚寶／植物生長意象），象徵財庫圓滿不漏財。',
    accessoryTip: '左手戴黃水晶、鈦晶、綠幽靈（正財）或金銀圓環手飾；吊飾宜選葫蘆、元寶或三合貴人。',
    avoidTip: '皮夾、包包與飾品忌破損掉漆或選大面積鏤空網狀設計（象意「漏財」）。',
  },
  romance: {
    label: '約會聯誼・人際桃花',
    goal: '柔和自身氣場、放大親和力與吸引力、吸引正緣與良善人脈',
    preferredElements: ['火', '木', '水'],
    chakraName: '心輪（柔和接納、好人緣）＋ 臍輪（魅力互動）',
    chakraColors: [WUXING_STYLE_MAP['火'].swatches[3], WUXING_STYLE_MAP['木'].swatches[3]],
    clothingFormula: '選用柔和暖色（珊瑚粉、燕麥米、豆沙青、淺水藍）搭配垂墜棉麻或絲柔材質，柔化剛硬邊角。',
    logoShapeTip: '挑選花葉、四葉草、水滴、圓潤雙環等溫柔曲線 Logo，避開冷硬尖刺或孤高猛獸圖騰。',
    accessoryTip: '左手配戴粉晶、草莓晶、月光石或天然珍珠耳飾／項鍊，線條以圓潤水滴或弧形為佳。',
    avoidTip: '忌全身死黑配大量尖銳金屬鉚釘或十字骷髏（易築起心理高牆、阻隔良緣）。',
  },
  study: {
    label: '考試提案・創意發想',
    goal: '開啟文昌智慧、安定心神專注、激發清晰靈感與表達流暢度',
    preferredElements: ['木', '水'],
    chakraName: '眉心輪（直覺洞見）＋ 喉輪（條理表達）',
    chakraColors: [WUXING_STYLE_MAP['木'].swatches[0], WUXING_STYLE_MAP['水'].swatches[2]],
    clothingFormula: '以青綠、竹青、靛藍或米白棉麻舒適穿搭為主，衣領寬鬆透氣有助頭腦清涼專注。',
    logoShapeTip: '修長直條、葉片、羽毛、書卷線條或流動水紋 Logo 最利思緒展開。',
    accessoryTip: '左手戴紫水晶（開智慧）、海藍寶（助表達）或綠幽靈／文昌竹節造型吊飾，筆袋可配青綠色小物。',
    avoidTip: '考前或寫企劃時忌穿大面積刺眼亮紅或過於緊繃厚重衣物，以免火旺焦躁分心。',
  },
  protection: {
    label: '避煞護身・探病出入雜場',
    goal: '穩固自身正氣防護罩、隔絕雜亂負能量與是非口舌',
    preferredElements: ['金', '土', '火'],
    chakraName: '海底輪（扎根守護）＋ 頂輪（淨化防護）',
    chakraColors: [WUXING_STYLE_MAP['火'].swatches[0], WUXING_STYLE_MAP['水'].swatches[1]],
    clothingFormula: '外搭簡潔俐落、肩線挺括（保護氣場），內貼身可配戴一點硃砂紅、暖黃或本命喜用色護心。',
    logoShapeTip: '選擇對稱平衡、封閉圓滿（平安扣、葫蘆、盾牌、方印）造型，忌詭異骷髏、殘缺裂紋或陰暗圖騰。',
    accessoryTip: '右手配戴黑曜石、黑碧璽、茶晶或純銀飾品「向外排濁化煞」；隨身帶本命佛、平安扣或沉香木珠。',
    avoidTip: '忌戴來路不明的古董二手飾品、斷裂修補過的玉石，回家後建議先用淨水洗手並替黑曜石消磁。',
  },
  wellness: {
    label: '身心舒壓・五行養生調補',
    goal: '依中醫五行對應五臟（肝心脾肺腎），以最缺或喜用五行色材溫養身心',
    preferredElements: ['木', '土', '水'],
    chakraName: '心輪（釋放壓力）＋ 臍輪（修復元氣）',
    chakraColors: [WUXING_STYLE_MAP['木'].swatches[2], WUXING_STYLE_MAP['土'].swatches[2]],
    clothingFormula: '優先選用純棉、亞麻、天絲、羊絨等天然透氣面料，主色採用命盤中最弱或喜用之五行色系。',
    logoShapeTip: '極簡無大面積膠印（減少悶熱壓迫），以自然草木、圓潤極簡標誌最為放鬆。',
    accessoryTip: '配戴天然沉香／檀香木珠、和田玉或月光石，避免配戴過重金屬鍊條造成肩頸緊繃。',
    avoidTip: '若命盤某五行已過旺（對應臟腑易過亢），當日減少該過旺五行色調，改用「洩化」五行舒緩。',
  },
};

export const ZODIAC_GUARDIAN_TABLE: Record<
  string,
  { guardianBuddha: string; blessing: string; auspiciousMotifs: string[] }
> = {
  鼠: {
    guardianBuddha: '千手觀音菩薩',
    blessing: '大慈大悲、化解阻滯、助人緣與關鍵時刻逢凶化吉',
    auspiciousMotifs: ['如意', '葫蘆', '蓮花', '水滴平安扣'],
  },
  牛: {
    guardianBuddha: '虛空藏菩薩',
    blessing: '主誠信聚財、生財聚富、提升記憶與穩健決策力',
    auspiciousMotifs: ['元寶', '平安扣', '方牌玉墜', '麥穗'],
  },
  虎: {
    guardianBuddha: '虛空藏菩薩',
    blessing: '助事業開疆闢土、聚財守庫、平抑急躁化小人',
    auspiciousMotifs: ['竹節', '山峰印章', '平安扣', '玉如意'],
  },
  兔: {
    guardianBuddha: '文殊菩薩',
    blessing: '主大智慧、催旺文昌學業、創意靈感與人際貴人',
    auspiciousMotifs: ['四葉草', '文昌筆／竹節', '祥雲', '圓珠手鍊'],
  },
  龍: {
    guardianBuddha: '普賢菩薩',
    blessing: '助事業大願實踐、權威得位、遠離是非口舌',
    auspiciousMotifs: ['祥雲如意', '圓環雙扣', '葫蘆', '龍鳳圓牌'],
  },
  蛇: {
    guardianBuddha: '普賢菩薩',
    blessing: '增強謀略洞察、貴人提攜、穩固長遠財祿',
    auspiciousMotifs: ['水滴墜飾', '蓮花', '金銀細環', '玉豆（四季豆）'],
  },
  馬: {
    guardianBuddha: '大勢至菩薩',
    blessing: '智慧明照、逢凶化吉、助事業奔騰與正財興旺',
    auspiciousMotifs: ['太陽星芒', '平安扣', '葫蘆', '竹報平安'],
  },
  羊: {
    guardianBuddha: '大日如來',
    blessing: '光明普照、增進貴人庇佑、柔中帶剛成大事',
    auspiciousMotifs: ['圓滿環扣', '四葉草', '暖玉方牌', '祥雲'],
  },
  猴: {
    guardianBuddha: '大日如來',
    blessing: '開拓機智靈感、穩住財運、避免聰明反被聰明誤',
    auspiciousMotifs: ['雙環金飾', '如意葫蘆', '水滴寶石', '方圓銅錢紋'],
  },
  雞: {
    guardianBuddha: '不動明王',
    blessing: '斬斷小人是非、堅定意志、遇難化煞為權',
    auspiciousMotifs: ['盾牌／圓牌', '平安扣', '麥穗羽翼', '五帝錢／古錢紋'],
  },
  狗: {
    guardianBuddha: '阿彌陀佛',
    blessing: '廣結善緣、護佑身心安泰、助事業長久穩固',
    auspiciousMotifs: ['暖玉平安扣', '葫蘆', '方形印章墜', '圓珠手串'],
  },
  豬: {
    guardianBuddha: '阿彌陀佛',
    blessing: '福慧雙修、催旺正偏財緣、逢人得助好運連連',
    auspiciousMotifs: ['水滴寶石', '圓潤珍珠', '富貴竹節', '聚寶葫蘆'],
  },
};

export const BRAND_LOGO_DATABASE: BrandLogoProfile[] = [
  // 運動休閒
  {
    id: 'nike',
    name: 'Nike（耐吉）',
    category: '運動休閒',
    logoDesc: 'Swoosh 銳利流線勾形（勝利女神之翼）',
    shapeElement: '火',
    colorElement: '水',
    primaryElements: ['火', '金', '水'],
    symbolMeaning: '流線帶尖尾，兼具火的爆發衝刺、金的俐落速度與水的流暢動能。',
    styleTag: '突破行動・速度開局',
  },
  {
    id: 'adidas-originals',
    name: 'Adidas（三葉草／三條紋）',
    category: '運動休閒',
    logoDesc: '三片舒展葉片或三道平行斜條紋',
    shapeElement: '木',
    colorElement: '水',
    primaryElements: ['木', '水'],
    symbolMeaning: '三葉草象意草木生發、三條紋呈直向延伸（三數屬木），利成長與人脈拓展。',
    styleTag: '生長向上・文昌活力',
  },
  {
    id: 'puma',
    name: 'PUMA（彪馬）',
    category: '運動休閒',
    logoDesc: '騰躍美洲豹側面剪影',
    shapeElement: '木',
    colorElement: '火',
    primaryElements: ['木', '火'],
    animalZodiac: '虎',
    symbolMeaning: '貓科猛獸歸寅虎類象，動感躍起帶木火之氣，助魄力與執行力（屬猴者慎選大 Logo）。',
    styleTag: '敏捷魄力・寅虎類象',
  },
  {
    id: 'lacoste',
    name: 'Lacoste（法國鱷魚）',
    category: '運動休閒',
    logoDesc: '翠綠色小鱷魚刺繡圖騰',
    shapeElement: '木',
    colorElement: '木',
    primaryElements: ['木', '水'],
    animalZodiac: '龍',
    symbolMeaning: '鱷魚為水澤地龍類象且標準色為翠綠，水木相生，利事業穩進與招貴人（屬狗者略留意）。',
    styleTag: '水木生發・辰龍類象',
  },
  {
    id: 'polo-ralph-lauren',
    name: 'Polo Ralph Lauren',
    category: '日常服飾',
    logoDesc: '馬球騎士與奔馬刺繡標誌',
    shapeElement: '火',
    colorElement: '水',
    primaryElements: ['火', '土'],
    animalZodiac: '馬',
    symbolMeaning: '奔馬屬午火，貴族馬球帶事業奔騰與名望象意（屬鼠者正沖午馬，宜選小標或配牛／猴飾品通關）。',
    styleTag: '名望奔騰・午馬類象',
  },
  {
    id: 'the-north-face',
    name: 'The North Face（北面）',
    category: '運動休閒',
    logoDesc: '三道半圓拱形山峰輪廓（Half Dome）',
    shapeElement: '土',
    colorElement: '水',
    primaryElements: ['土', '金'],
    symbolMeaning: '山峰屬艮土、半圓弧線兼帶金氣，土金相生，主靠山穩固、抗壓守護。',
    styleTag: '靠山厚實・土金相生',
  },
  {
    id: 'patagonia',
    name: 'Patagonia',
    category: '運動休閒',
    logoDesc: '菲茨羅伊群山剪影與夕陽彩帶',
    shapeElement: '土',
    colorElement: '火',
    primaryElements: ['土', '火', '水'],
    symbolMeaning: '大山厚土承載彩霞（火生土），能量溫厚包容，利戶外平安與穩健人緣。',
    styleTag: '火土相生・穩重包容',
  },
  {
    id: 'arcteryx',
    name: "Arc'teryx（始祖鳥）",
    category: '運動休閒',
    logoDesc: '始祖鳥化石骨架線條',
    shapeElement: '金',
    colorElement: '水',
    primaryElements: ['金', '火'],
    animalZodiac: '雞',
    symbolMeaning: '飛鳥羽翼屬酉雞／離火類象，骨架線條犀利帶金氣，助精準決斷（屬兔者留意大圖騰）。',
    styleTag: '犀利突破・飛鳥金火',
  },
  {
    id: 'le-coq-sportif',
    name: 'Le Coq Sportif（法國公雞）',
    category: '運動休閒',
    logoDesc: '三角形框內的昂首公雞',
    shapeElement: '火',
    colorElement: '火',
    primaryElements: ['金', '火'],
    animalZodiac: '雞',
    symbolMeaning: '公雞明確屬酉金、外框為火形三角，醒目有朝氣（屬兔者正沖酉雞，宜避開大公雞標）。',
    styleTag: '朝氣鮮明・酉雞圖騰',
  },
  {
    id: 'new-balance',
    name: 'New Balance',
    category: '運動休閒',
    logoDesc: '厚實斜切「N」字母與速度橫條',
    shapeElement: '土',
    colorElement: '金',
    primaryElements: ['土', '金'],
    symbolMeaning: '經典灰白配厚實 N 字，穩重踏實、土金相生，特別適合需要腳踏實地與長途奔波者。',
    styleTag: '穩健踏實・灰白土金',
  },
  {
    id: 'bape',
    name: 'A BATHING APE（BAPE）',
    category: '運動休閒',
    logoDesc: '經典猿人頭像圖騰',
    shapeElement: '金',
    colorElement: '土',
    primaryElements: ['金', '土'],
    animalZodiac: '猴',
    symbolMeaning: '猿猴屬申金，機智靈活、帶偏財創意氣息（屬鼠／龍者三合大吉；屬虎者正沖慎選）。',
    styleTag: '機智潮流・申猴圖騰',
  },
  {
    id: 'hush-puppies',
    name: 'Hush Puppies',
    category: '日常服飾',
    logoDesc: '巴吉度獵犬輪廓標誌',
    shapeElement: '土',
    colorElement: '土',
    primaryElements: ['土'],
    animalZodiac: '狗',
    symbolMeaning: '忠犬屬戌土，溫厚忠誠、助守成與人和（屬虎／馬／兔者合吉；屬龍者正沖宜避大標）。',
    styleTag: '忠厚人和・戌狗圖騰',
  },
  // 日常服飾
  {
    id: 'uniqlo',
    name: 'UNIQLO（優衣庫）',
    category: '日常服飾',
    logoDesc: '正紅色正方形印章框＋白色字體',
    shapeElement: '土',
    colorElement: '火',
    primaryElements: ['火', '土'],
    symbolMeaning: '方正印章（土）配正紅（火），火土相生且衣服本身極簡少外露 Logo，最容易依布料顏色自由調配五行。',
    styleTag: '火土印章・百搭調色',
  },
  {
    id: 'muji',
    name: 'MUJI（無印良品）',
    category: '日常服飾',
    logoDesc: '酒紅簡約無徽章方正字標（幾乎無外顯 Logo）',
    shapeElement: '土',
    colorElement: '木',
    primaryElements: ['木', '土'],
    symbolMeaning: '大量使用棉麻原木大地色，氣場純粹舒緩，特別適合需要「五行養生、減壓補木土」的人。',
    styleTag: '純粹棉麻・減壓養生',
  },
  {
    id: 'zara',
    name: 'ZARA',
    category: '日常服飾',
    logoDesc: '極致修長交疊襯線黑字標',
    shapeElement: '木',
    colorElement: '水',
    primaryElements: ['水', '木'],
    symbolMeaning: '修長豎筆屬木、純黑字色屬水，水木相生，帶都會俐落與前衛文藝氣息。',
    styleTag: '水木修長・都會摩登',
  },
  {
    id: 'cos',
    name: 'COS',
    category: '日常服飾',
    logoDesc: '圓潤極簡幾何字母與建築感廓形',
    shapeElement: '金',
    colorElement: '金',
    primaryElements: ['金', '水'],
    symbolMeaning: '極簡線條與建築結構感強，純淨金水氣場，極利商務專業、設計創意與提升氣質。',
    styleTag: '極簡建築・金水清貴',
  },
  {
    id: 'fred-perry',
    name: 'Fred Perry',
    category: '日常服飾',
    logoDesc: '圓形月桂葉桂冠刺繡',
    shapeElement: '金',
    colorElement: '木',
    primaryElements: ['木', '金'],
    symbolMeaning: '月桂葉屬木、圍成圓環屬金，象徵榮譽勝利與文昌考運，英倫斯文氣場極佳。',
    styleTag: '桂冠榮譽・文昌優雅',
  },
  {
    id: 'kenzo',
    name: 'KENZO',
    category: '日常服飾',
    logoDesc: '經典威猛虎頭或海棠花刺繡',
    shapeElement: '木',
    colorElement: '火',
    primaryElements: ['木', '火'],
    animalZodiac: '虎',
    symbolMeaning: '虎頭屬寅木（配亮色屬火），氣場強大能鎮壓小人（屬馬／狗／豬者三合六合大旺；屬猴者正沖避虎頭款）。',
    styleTag: '威嚴鎮煞・寅虎圖騰',
  },
  {
    id: 'maison-kitsune',
    name: 'Maison Kitsuné（小狐狸）',
    category: '日常服飾',
    logoDesc: '俏皮紅棕小狐狸刺繡',
    shapeElement: '火',
    colorElement: '火',
    primaryElements: ['火', '木'],
    symbolMeaning: '狐狸在民俗意象中主機敏、人緣魅力與桃花貴人，暖橘紅棕色帶火土生機。',
    styleTag: '魅力桃花・機敏人緣',
  },
  // 輕奢精品
  {
    id: 'chanel',
    name: 'CHANEL（香奈兒）',
    category: '輕奢精品',
    logoDesc: '經典黑金「雙 C 互扣圓弧」標誌',
    shapeElement: '金',
    colorElement: '水',
    primaryElements: ['金', '水'],
    symbolMeaning: '雙圓弧互扣屬純金、黑白經典配色屬金水相生，主高雅威信、貴婦貴人運與事業決斷力。',
    styleTag: '雙環金水・優雅威信',
  },
  {
    id: 'louis-vuitton',
    name: 'Louis Vuitton（LV）',
    category: '輕奢精品',
    logoDesc: '大地棕方格棋盤／四葉花與交疊 LV',
    shapeElement: '土',
    colorElement: '土',
    primaryElements: ['土', '金', '木'],
    symbolMeaning: '深棕老花厚土載金、四葉花藏木氣，象徵「財庫厚實、四方生財」，極利守財聚福。',
    styleTag: '厚土聚庫・四方生財',
  },
  {
    id: 'gucci',
    name: 'GUCCI',
    category: '輕奢精品',
    logoDesc: '雙 G 圓弧金屬互扣＋紅綠織帶',
    shapeElement: '金',
    colorElement: '木',
    primaryElements: ['金', '木', '火'],
    symbolMeaning: '金屬雙 G 屬金，經典紅綠織帶呈現「木生火」亮眼張力，氣場外放吸睛、利曝光與時尚人脈。',
    styleTag: '金扣華彩・木火吸睛',
  },
  {
    id: 'hermes',
    name: 'Hermès（愛馬仕）',
    category: '輕奢精品',
    logoDesc: '暖橘底色＋駿馬與馬車標誌',
    shapeElement: '火',
    colorElement: '火',
    primaryElements: ['火', '土'],
    animalZodiac: '馬',
    symbolMeaning: '暖橘火生皮革厚土，尊貴名望氣場極強（屬虎／狗／羊者超旺；屬鼠者若選 H 扣款可避馬車沖）。',
    styleTag: '火土尊貴・午馬馬車',
  },
  {
    id: 'coach',
    name: 'COACH',
    category: '輕奢精品',
    logoDesc: '復古馬車或圓潤金屬 C 字扣',
    shapeElement: '金',
    colorElement: '土',
    primaryElements: ['土', '金', '火'],
    animalZodiac: '馬',
    symbolMeaning: '選純「C 字圓扣」屬金土聚財；選「馬車標」則帶午馬火氣（屬鼠者優先挑 C 扣款）。',
    styleTag: '金土實用・馬車／C扣',
  },
  {
    id: 'burberry',
    name: 'Burberry',
    category: '輕奢精品',
    logoDesc: '經典駝色格紋（土）與戰馬騎士標',
    shapeElement: '土',
    colorElement: '土',
    primaryElements: ['土', '金'],
    animalZodiac: '馬',
    symbolMeaning: '卡其大地格紋是極經典的「土行穩重財庫象」；戰馬騎士帶午火威儀（屬鼠者挑純格紋無騎士標更穩）。',
    styleTag: '大地格紋・穩重守成',
  },
  {
    id: 'prada',
    name: 'PRADA',
    category: '輕奢精品',
    logoDesc: '經典倒三角形金屬珐瑯牌',
    shapeElement: '火',
    colorElement: '水',
    primaryElements: ['火', '金', '水'],
    symbolMeaning: '三角形屬火、金屬牌屬金、黑底屬水，氣場犀利冷冽具前衛權威感，適合喜火金者突顯氣勢。',
    styleTag: '銳角金屬・前衛權威',
  },
  {
    id: 'bottega-veneta',
    name: 'Bottega Veneta（BV）',
    category: '輕奢精品',
    logoDesc: '無外露 Logo、以 Intrecciato 菱格皮革編織聞名',
    shapeElement: '土',
    colorElement: '木',
    primaryElements: ['土', '木'],
    symbolMeaning: '無標勝有標，編織格紋象徵「緊密鎖財不漏」，招牌鸚鵡綠更添旺木生機，低調實效高。',
    styleTag: '編織鎖財・低調厚土',
  },
  // 珠寶腕錶
  {
    id: 'rolex',
    name: 'Rolex（勞力士）',
    category: '珠寶腕錶',
    logoDesc: '五尖金色皇冠＋深綠標準配色',
    shapeElement: '火',
    colorElement: '金',
    primaryElements: ['金', '木', '火'],
    symbolMeaning: '皇冠屬金火主地位權勢，品牌綠屬木，金屬圓錶強金氣，極利事業領導與談判鎮場。',
    styleTag: '皇冠權勢・金木旺業',
  },
  {
    id: 'cartier',
    name: 'Cartier（卡地亞）',
    category: '珠寶腕錶',
    logoDesc: '雙 C 交織、螺絲圓環（Love）、方錶（Tank）與美洲豹',
    shapeElement: '金',
    colorElement: '火',
    primaryElements: ['金', '火'],
    animalZodiac: '虎',
    symbolMeaning: '紅盒屬火、K金圓環屬金；Tank 長方錶兼木土；美洲豹屬寅虎（屬猴者選 Love／Tank 款更佳）。',
    styleTag: '金火貴氣・多形可選',
  },
  {
    id: 'van-cleef',
    name: 'Van Cleef & Arpels（梵克雅寶）',
    category: '珠寶腕錶',
    logoDesc: 'Alhambra 經典四葉幸運草墜飾',
    shapeElement: '木',
    colorElement: '金',
    primaryElements: ['木', '金'],
    symbolMeaning: '四葉草象意草木生發與好運祝福，搭配不同天然寶石（紅玉髓＝火、孔雀石＝木、白貝母＝金、縞瑪瑙＝水）可精準對位喜用神！',
    styleTag: '四葉生機・寶石任配',
  },
  {
    id: 'tiffany',
    name: 'Tiffany & Co.',
    category: '珠寶腕錶',
    logoDesc: '知更鳥青藍方盒＋簡約純銀／愛心／鑰匙／微笑線條',
    shapeElement: '水',
    colorElement: '木',
    primaryElements: ['木', '水', '金'],
    symbolMeaning: '知更鳥藍介於木水之間（生發＋流動），純銀與鑽石屬金，金生水→水生木，極利桃花人緣與溫柔貴氣。',
    styleTag: '金水木連生・優雅人緣',
  },
  {
    id: 'bulgari',
    name: 'BVLGARI（寶格麗）',
    category: '珠寶腕錶',
    logoDesc: 'Serpenti 靈蛇盤繞與 B.zero1 圓環',
    shapeElement: '火',
    colorElement: '金',
    primaryElements: ['火', '金'],
    animalZodiac: '蛇',
    symbolMeaning: '靈蛇屬巳火（智慧魅惑與蛻變再生）；屬雞／牛／猴者超契合，屬豬者正沖巳蛇建議改選 B.zero1 圓環款。',
    styleTag: '靈蛇蛻變・巳蛇圖騰',
  },
  {
    id: 'swarovski',
    name: 'Swarovski（施華洛世奇）',
    category: '珠寶腕錶',
    logoDesc: '優雅純白天鵝輪廓',
    shapeElement: '水',
    colorElement: '金',
    primaryElements: ['金', '水'],
    symbolMeaning: '水晶折射與天鵝曲線屬金水相生，氣場清透閃耀，利人緣桃花與演講吸睛。',
    styleTag: '天鵝金水・清透閃耀',
  },
  {
    id: 'chrome-hearts',
    name: 'Chrome Hearts（克羅心）',
    category: '珠寶腕錶',
    logoDesc: '哥德式尖銳十字架、寶劍與重工純銀',
    shapeElement: '火',
    colorElement: '金',
    primaryElements: ['金', '火'],
    symbolMeaning: '重工純銀強金氣加上尖銳哥德線條（火），個性張力與避邪鎮場力強，但氣場偏剛硬，約會柔和場合宜適度。',
    styleTag: '重工純銀・剛強鎮場',
  },
];

const LIFE_PATH_META: Record<
  number,
  {
    archetype: string;
    luckyColors: ColorSwatch[];
    balanceColors: ColorSwatch[];
    luckyShapes: string[];
    accessoryTip: string;
  }
> = {
  1: {
    archetype: '開創領袖數（太陽動能）',
    luckyColors: [WUXING_STYLE_MAP['火'].swatches[0], WUXING_STYLE_MAP['金'].swatches[1]],
    balanceColors: [WUXING_STYLE_MAP['水'].swatches[3]],
    luckyShapes: ['俐落直線', '太陽圓芒', '單一焦點徽章'],
    accessoryTip: '適合質感鮮明、單一主角感的手錶或吊飾，配一點淺水藍可柔化過於強勢的鋒芒。',
  },
  2: {
    archetype: '協調外交數（月光柔和）',
    luckyColors: [WUXING_STYLE_MAP['金'].swatches[0], WUXING_STYLE_MAP['水'].swatches[3]],
    balanceColors: [WUXING_STYLE_MAP['火'].swatches[3]],
    luckyShapes: ['雙環相扣', '月牙弧線', '成對對稱造型'],
    accessoryTip: '最適合珍珠、月光石或雙環造型飾品，善用暖橘／珊瑚粉可提升果斷力。',
  },
  3: {
    archetype: '創意表達數（木星活潑）',
    luckyColors: [WUXING_STYLE_MAP['土'].swatches[3], WUXING_STYLE_MAP['火'].swatches[2]],
    balanceColors: [WUXING_STYLE_MAP['水'].swatches[0]],
    luckyShapes: ['三角形', '星芒', '三瓣花／三葉草'],
    accessoryTip: '適合有設計感與亮色點綴的胸針、吊飾；正式場合以深海藍收斂氣場更顯專業。',
  },
  4: {
    archetype: '穩健建築數（大地秩序）',
    luckyColors: [WUXING_STYLE_MAP['木'].swatches[0], WUXING_STYLE_MAP['土'].swatches[1]],
    balanceColors: [WUXING_STYLE_MAP['火'].swatches[3]],
    luckyShapes: ['正方形', '四葉草', '結構格紋'],
    accessoryTip: '方錶、玉石方牌或挺括皮革配件最能放大你的信賴感；加入一點暖色小物能增加彈性靈感。',
  },
  5: {
    archetype: '自由變通數（水星流動）',
    luckyColors: [WUXING_STYLE_MAP['水'].swatches[2], WUXING_STYLE_MAP['金'].swatches[2]],
    balanceColors: [WUXING_STYLE_MAP['土'].swatches[0]],
    luckyShapes: ['波浪流線', '五角星', '可替換疊戴細鍊'],
    accessoryTip: '適合疊戴細手鍊、可變換墜飾或海藍寶；重要定案日搭大地卡其色幫助定心聚焦。',
  },
  6: {
    archetype: '和諧美感數（金星滋養）',
    luckyColors: [WUXING_STYLE_MAP['火'].swatches[3], WUXING_STYLE_MAP['木'].swatches[1]],
    balanceColors: [WUXING_STYLE_MAP['金'].swatches[0]],
    luckyShapes: ['圓潤心形', '花朵', '柔和橢圓'],
    accessoryTip: '天然玉石、粉晶、四葉草與柔和剪裁最能襯托你的貴人磁場與好人緣。',
  },
  7: {
    archetype: '洞察智慧數（海王星深邃）',
    luckyColors: [WUXING_STYLE_MAP['火'].swatches[2], WUXING_STYLE_MAP['水'].swatches[0]],
    balanceColors: [WUXING_STYLE_MAP['土'].swatches[2]],
    luckyShapes: ['水滴形', '極簡幾何', '細長墜飾'],
    accessoryTip: '紫水晶、拉長石、極簡銀飾最合氣場；與人社交時多穿燕麥米黃可拉近距離。',
  },
  8: {
    archetype: '豐盛掌權數（土星財庫）',
    luckyColors: [WUXING_STYLE_MAP['金'].swatches[1], WUXING_STYLE_MAP['土'].swatches[3]],
    balanceColors: [WUXING_STYLE_MAP['木'].swatches[3]],
    luckyShapes: ['雙圈∞無限環', '厚實圓錶', '印章方戒'],
    accessoryTip: '黃水晶、鈦晶、質感精鋼腕錶或雙環 Logo（如雙C/雙G）能大幅催化事業與財富磁場。',
  },
  9: {
    archetype: '大愛圓滿數（火星圓融）',
    luckyColors: [WUXING_STYLE_MAP['火'].swatches[1], WUXING_STYLE_MAP['金'].swatches[0]],
    balanceColors: [WUXING_STYLE_MAP['木'].swatches[0]],
    luckyShapes: ['正圓平安扣', '蓮花', '流暢飄逸垂墜'],
    accessoryTip: '平安扣、沉香木珠、紫水晶與低調高級的酒紅／純白穿搭最能展現你的格局與影響力。',
  },
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 計算五行通關元素：當不得不接觸「忌神／不利五行 badEl」，要通關轉化成「喜用五行 goodEl」
 */
export function getTongGuanBridge(
  badEl: WuXing,
  goodEl: WuXing,
): { bridge: WuXing; relationDesc: string } {
  if (badEl === goodEl) {
    return { bridge: goodEl, relationDesc: `${badEl}氣比和相助` };
  }
  if (WUXING_GENERATES[badEl] === goodEl) {
    return {
      bridge: goodEl,
      relationDesc: `${badEl}生${goodEl}（直接洩化轉用，補上${goodEl}色配件即可順暢轉化）`,
    };
  }
  if (WUXING_CONTROLS[badEl] === goodEl) {
    // 忌神直剋喜用神：最標準的通關＝忌神所生之五行（bad -> bridge -> good）
    const bridge = WUXING_GENERATES[badEl];
    return {
      bridge,
      relationDesc: `原為「${badEl}剋${goodEl}」，加入「${bridge}」作通關橋樑，形成「${badEl}生${bridge} → ${bridge}生${goodEl}」化敵為友！`,
    };
  }
  if (WUXING_CONTROLS[goodEl] === badEl) {
    // 喜用神去剋忌神：可用忌神所生者洩化忌神
    const bridge = WUXING_GENERATES[badEl];
    return {
      bridge,
      relationDesc: `以「${bridge}」溫和洩化過旺之${badEl}（${badEl}生${bridge}），避免正面硬碰硬。`,
    };
  }
  // goodEl generates badEl (喜用神被洩)
  const bridge = WUXING_GENERATED_BY[goodEl];
  return {
    bridge,
    relationDesc: `${goodEl}氣易被${badEl}洩耗，建議補上「${bridge}」源頭生助（${bridge}生${goodEl}）穩固氣場。`,
  };
}

/**
 * 計算西方畢達哥拉斯生命靈數（Life Path Number）
 */
export function computeLifePathNumber(birthDate: string): LifePathReport {
  const { year, month, day } = parseBirthDate(birthDate);
  const digits = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`
    .split('')
    .map(Number);

  let sum = digits.reduce((acc, n) => acc + n, 0);
  let masterNumber: number | undefined;
  while (sum >= 10) {
    if (sum === 11 || sum === 22 || sum === 33) {
      masterNumber = sum;
    }
    sum = String(sum)
      .split('')
      .map(Number)
      .reduce((acc, n) => acc + n, 0);
  }

  const meta = LIFE_PATH_META[sum] ?? LIFE_PATH_META[1];
  return {
    number: sum,
    masterNumber,
    ...meta,
  };
}

/**
 * 計算每日干支「五行穿衣指南」並與個人八字喜用神交叉比對
 */
export function computeDailyDressing(dateStr: string, profile: PersonalProfile): DailyDressingReport {
  const { year, month, day } = parseBirthDate(dateStr);
  const solar = Solar.fromYmdHms(year, month, day, 12, 0, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const dayGan = toTraditional(ec.getDayGan());
  const dayZhi = toTraditional(ec.getDayZhi());
  const dayGanZhi = `${dayGan}${dayZhi}`;
  const dayGanElement = GAN_ELEMENT[dayGan] ?? '土';
  const dayZhiElement = ZHI_ELEMENT[dayZhi] ?? '土';
  const dayNaYin = toTraditional(ec.getDayNaYin());
  const lunarDateText = toTraditional(
    `農曆 ${lunar.getYearInGanZhiExact()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
  );

  // 標準每日五行穿衣（以當日地支五行為地氣環境基準）
  const nobleEl = WUXING_GENERATES[dayZhiElement]; // 當日生衣色 → 大吉貴人
  const harmonyEl = dayZhiElement; // 同當日 → 次吉合作
  const wealthEl = WUXING_CONTROLLED_BY[dayZhiElement]; // 衣色剋當日 → 平吉招財
  const drainEl = WUXING_GENERATED_BY[dayZhiElement]; // 衣色生當日 → 較平消耗
  const clashEl = WUXING_CONTROLS[dayZhiElement]; // 當日剋衣色 → 不宜受剋

  const rawTiers: {
    tier: DailyDressingTier['tier'];
    relationLabel: string;
    element: WuXing;
    effectSummary: string;
    isPositiveDayTier: boolean;
  }[] = [
    {
      tier: '大吉・貴人色',
      relationLabel: `當日地支「${dayZhi}（${dayZhiElement}）」生服裝「${nobleEl}」`,
      element: nobleEl,
      effectSummary: '大環境滋養你，最容易遇見貴人提攜、辦事順心省力，適合重要拜訪與關鍵行程。',
      isPositiveDayTier: true,
    },
    {
      tier: '次吉・合作色',
      relationLabel: `服裝「${harmonyEl}」與當日地支「${dayZhi}（${dayZhiElement}）」比和`,
      element: harmonyEl,
      effectSummary: '與當日氣場同頻共振，利於團隊協作、商務洽談、社交聚會與拉近距離。',
      isPositiveDayTier: true,
    },
    {
      tier: '平吉・招財色',
      relationLabel: `服裝「${wealthEl}」剋當日地支「${dayZhi}（${dayZhiElement}）」`,
      element: wealthEl,
      effectSummary: '「我剋者為財」，需要主動出擊付出心力，但極利於衝業績、拿訂單與求財談判。',
      isPositiveDayTier: true,
    },
    {
      tier: '較平・消耗色',
      relationLabel: `服裝「${drainEl}」生當日地支「${dayZhi}（${dayZhiElement}）」`,
      element: drainEl,
      effectSummary: '你去滋養環境、付出較多，容易感覺疲累；適合創意輸出或輕鬆休閒，重要談判宜少用。',
      isPositiveDayTier: false,
    },
    {
      tier: '不宜・受剋色',
      relationLabel: `當日地支「${dayZhi}（${dayZhiElement}）」剋服裝「${clashEl}」`,
      element: clashEl,
      effectSummary: '大環境壓制衣色，行事阻力較大、易遇挑剔或節外生枝，今日建議避開大面積穿著。',
      isPositiveDayTier: false,
    },
  ];

  const primaryFav = profile.favorableElements[0] ?? '木';

  const tiers: DailyDressingTier[] = rawTiers.map((t) => {
    const matchesFav = profile.favorableElements.includes(t.element);
    const clashesUnfav = profile.unfavorableElements.includes(t.element);

    let personalSynergyLabel: DailyDressingTier['personalSynergyLabel'];
    let bridgeElement: WuXing | undefined;
    let bridgeTip: string | undefined;

    if (t.tier === '不宜・受剋色') {
      personalSynergyLabel = '建議避開';
    } else if (t.isPositiveDayTier && matchesFav) {
      personalSynergyLabel = '天人合一首選';
    } else if (clashesUnfav) {
      personalSynergyLabel = '需配件通關';
      const bridge = getTongGuanBridge(t.element, primaryFav);
      bridgeElement = bridge.bridge;
      const bridgeColors = WUXING_STYLE_MAP[bridge.bridge].swatches
        .slice(0, 2)
        .map((c) => c.name)
        .join('／');
      bridgeTip = `此色雖合流日但屬本命忌神（${t.element}），建議搭配「${bridge.bridge}行」小物（${bridgeColors}絲巾、錶帶或水晶手鍊）作通關轉化！`;
    } else if (t.isPositiveDayTier) {
      personalSynergyLabel = '順勢可用';
    } else {
      personalSynergyLabel = matchesFav ? '順勢可用' : '建議避開';
    }

    return {
      tier: t.tier,
      relationLabel: t.relationLabel,
      element: t.element,
      swatches: WUXING_STYLE_MAP[t.element].swatches,
      effectSummary: t.effectSummary,
      matchesPersonalFavorable: matchesFav,
      clashesPersonalUnfavorable: clashesUnfav,
      personalSynergyLabel,
      bridgeElement,
      bridgeTip,
    };
  });

  // 選出今日「天人合一」或最佳色票
  const bestTiers = tiers.filter((t) => t.personalSynergyLabel === '天人合一首選');
  let bestOverallColors: ColorSwatch[];
  let bestOverallSummary: string;

  if (bestTiers.length > 0) {
    bestOverallColors = bestTiers.flatMap((t) => t.swatches.slice(0, 2)).slice(0, 4);
    bestOverallSummary = `今日「${bestTiers.map((t) => `${t.element}行（${t.tier}）`).join('、')}」同時命中您的本命喜用神，屬於「天時 × 本命」雙重加乘的天人合一首選色！`;
  } else {
    const fallbackTier = tiers.find((t) => t.personalSynergyLabel === '順勢可用') ?? tiers[0];
    bestOverallColors = [
      ...WUXING_STYLE_MAP[primaryFav].swatches.slice(0, 2),
      ...fallbackTier.swatches.slice(0, 2),
    ];
    bestOverallSummary = `今日流日吉色與本命喜用神「${profile.favorableElements.join('、')}」分屬不同五行，建議採「上衣／重點配件用本命喜用（${primaryFav}），外層／下著順應流日（${fallbackTier.element}・${fallbackTier.tier}）」雙軌並用最穩妥！`;
  }

  // 檢查是否沖本命生肖
  const userYearZhi = profile.fourPillars.year.zhi;
  let dayClashWarning: string | undefined;
  if (ZHI_CHONG[dayZhi] === userYearZhi) {
    dayClashWarning = `今日為「${dayGanZhi}日」，地支「${dayZhi}（${ZHI_ZODIAC[dayZhi]}）」與您的本命生肖「${profile.zodiac}」相沖（日破沖生肖）！今日穿搭宜低調柔和、忌大紅尖刺，建議右手戴黑曜石／銀飾或隨身配戴六合貴人（${profile.liuHeZodiac}）吊飾穩住氣場。`;
  }

  return {
    date: dateStr,
    lunarDateText,
    dayGanZhi,
    dayGanElement,
    dayZhiElement,
    dayNaYin,
    tiers,
    bestOverallColors,
    bestOverallSummary,
    dayClashWarning,
  };
}

function buildZodiacGuardian(profile: PersonalProfile): ZodiacGuardianInfo {
  const g = ZODIAC_GUARDIAN_TABLE[profile.zodiac] ?? ZODIAC_GUARDIAN_TABLE['鼠'];
  const tianYiZodiacs = Array.from(
    new Set(profile.nobleBranches.map((b) => ZHI_ZODIAC[b]).filter(Boolean)),
  );
  const avoidZodiacs = Array.from(
    new Set([profile.chongZodiac, profile.haiZodiac].filter(Boolean)),
  );

  return {
    zodiac: profile.zodiac,
    guardianBuddha: g.guardianBuddha,
    blessing: g.blessing,
    bestMotifs: g.auspiciousMotifs,
    sanHeZodiacs: profile.sanHeZodiacs,
    liuHeZodiac: profile.liuHeZodiac,
    tianYiZodiacs,
    avoidZodiacs,
    avoidNote: `生肖「${profile.zodiac}」與「${profile.chongZodiac}」為地支六沖（正沖），與「${profile.haiZodiac}」為六害。挑選吊飾、墜子、鑰匙圈與大面積動物 Logo 服飾時，優先避開「${profile.chongZodiac}」造型；若因品牌喜愛必須穿戴，可搭配六合貴人「${profile.liuHeZodiac}」小物化解。`,
  };
}

function buildAccessoryBlueprint(
  profile: PersonalProfile,
  guardian: ZodiacGuardianInfo,
): AccessoryBlueprint {
  const fav1 = profile.favorableElements[0] ?? '木';
  const fav2 = profile.favorableElements[1] ?? WUXING_GENERATED_BY[fav1];
  const style1 = WUXING_STYLE_MAP[fav1];
  const style2 = WUXING_STYLE_MAP[fav2];

  const leftHandItems = [
    `補本命主喜用【${fav1}】：${style1.jewelryMaterials.slice(0, 3).join('、')}`,
    `補輔助喜用【${fav2}】：${style2.jewelryMaterials.slice(0, 3).join('、')}`,
    '催旺正財／事業：黃水晶、鈦晶、綠幽靈或天然翡翠（左手吸納進氣）',
  ];

  const rightHandItems = [
    '化煞擋小人／排負能量：黑曜石、黑碧璽、茶晶（右手排濁出氣）',
    '淨化避雜氣／探病出入醫院：925 純銀手環、白水晶或天然沉香珠',
  ];

  const watchRecommendation = `首選【${fav1}行】錶殼與錶盤：${style1.watchShapes.join('；')}。若偏愛【${fav2}行】風格，可選「${style2.watchShapes[0]}」。日常男左女左（依左進右出戴左手吸納事業運；若當日化煞談判可短暫換右手）。`;

  const ringRecommendation = `食指（助事業與自信）或無名指（招貴人與穩定感情）優先選擇「${style1.shapes[0]}」或「${style2.shapes[0]}」線條戒款，材質以${fav1 === '金' || fav2 === '金' ? 'K金／鉑金／純銀為主' : `鑲嵌${style1.jewelryMaterials[0]}或溫潤金屬細戒為佳`}。`;

  return {
    handJewelry: {
      title: '手飾・手鍊・腕錶挑選指南（左進右出氣脈法）',
      leftHandTitle: '左手配戴（吸納進氣：招財、貴人、補喜用）',
      leftHandItems,
      rightHandTitle: '右手配戴（排濁防護：化煞、防小人、去病氣）',
      rightHandItems,
      watchRecommendation,
      ringRecommendation,
      careRules: [
        '「左進右出」是華人配戴水晶手飾最高效原則：招福補能量戴左手，排濁擋煞（如黑曜石、黑碧璽）務必戴右手。',
        '同手疊戴避免硬玉／金屬大力摩擦軟晶石（如珍珠、月光石），以免靈石刮傷裂損。',
        '睡覺、洗澡泡溫泉時建議取下水晶與金屬飾品，讓自身氣脈放鬆；每 2–4 週以流水、白水晶碎石或月光溫和淨化消磁。',
      ],
    },
    charmsAndPendants: {
      title: '吊飾・項鍊・隨身掛件指南（生肖貴人 × 本命守護）',
      recommendedShapes: [...style1.shapes.slice(0, 2), ...style2.shapes.slice(0, 2)],
      recommendedMotifs: [
        `六合暗貴人（最貼身）：${guardian.liuHeZodiac}造型`,
        `三合明貴人（助事業）：${guardian.sanHeZodiacs.join('、')}造型`,
        `天乙貴人（逢凶化吉）：${guardian.tianYiZodiacs.join('、')}造型`,
        `吉祥開運形制：${guardian.bestMotifs.join('、')}`,
      ],
      recommendedMaterials: [
        ...style1.jewelryMaterials.slice(0, 2),
        ...style2.jewelryMaterials.slice(0, 2),
      ],
      avoidMotifs: [
        `本命正沖生肖：${profile.chongZodiac}造型（切忌貼身配戴）`,
        `地支六害生肖：${profile.haiZodiac}造型（盡量減少）`,
        '尖銳凶煞／殘缺裂紋／骷髏頭或張牙舞爪的負面意象',
      ],
      guardianBuddha: guardian.guardianBuddha,
      guardianBlessing: guardian.blessing,
      wearingTips: [
        '貼身項鍊墜子最靠近心輪與膻中穴，建議優先以「本命喜用材質＋圓潤無尖刺造型（如平安扣、葫蘆、水滴或本命佛）」為主。',
        '鑰匙圈、包包掛飾、車內吊飾（空間流動快）最適合掛「三合／六合貴人生肖」或「葫蘆／竹節」，兼具轉運與防漏財。',
      ],
    },
    ornamentsAndDecor: {
      title: '胸針・領帶絲巾・隨身與居家裝飾品',
      recommendedColors: [...style1.swatches.slice(0, 2), ...style2.swatches.slice(0, 2)],
      recommendedShapes: [...style1.shapes.slice(0, 2), ...style2.shapes.slice(0, 1)],
      recommendedItems: [
        `服裝點睛配件（領帶／絲巾／胸針）：選「${style1.swatches[0].name}、${style2.swatches[0].name}」搭配「${style1.patterns[0]}」`,
        `眼鏡框與髮飾：${fav1 === '金' ? '金／銀圓細金屬框' : fav1 === '木' ? '長方玳瑁或木紋框' : fav1 === '水' ? '深藍／透明流線框' : fav1 === '土' ? '琥珀／大地棕方框' : '多邊形或酒紅玫瑰金框'}`,
        `辦公／居家桌面擺件：${style1.jewelryMaterials[0]}、${style2.jewelryMaterials[0]}，造型採「${style1.shapes[0]}」為佳`,
      ],
      bridgingTips: [
        '裝飾品最神妙的用法是「小兵立大功・五行通關」：當衣服因公司規定必須穿本命忌神色時，靠一條絲巾、胸針、手錶或吊飾補上通關五行，就能瞬間扭轉整體氣場！',
        '飾品數量貴精不貴多：全身視覺焦點飾品維持 2–3 件（例如：錶＋項鍊，或手鍊＋耳飾），氣場才不會雜亂分散。',
      ],
    },
  };
}

export function scoreBrandForProfile(
  brand: BrandLogoProfile,
  profile: PersonalProfile,
): BrandMatchResult {
  let score = 68;
  const reasons: string[] = [];
  const cautions: string[] = [];

  const fav = profile.favorableElements;
  const unfav = profile.unfavorableElements;

  const matchedFav = brand.primaryElements.filter((el) => fav.includes(el));
  const matchedUnfav = brand.primaryElements.filter((el) => unfav.includes(el));

  if (matchedFav.length >= 2) {
    score += 20;
    reasons.push(`品牌 Logo 同時蘊含您的雙重喜用五行「${matchedFav.join('、')}」，氣場共振極佳。`);
  } else if (matchedFav.length === 1) {
    score += 12;
    reasons.push(`Logo 形色帶有本命喜用「${matchedFav[0]}行」，能自然補益氣運。`);
  }

  if (matchedUnfav.length > 0 && matchedFav.length === 0) {
    score -= 14;
    cautions.push(`Logo 主五行偏向本命忌神「${matchedUnfav.join('、')}」，建議挑選本命喜用色單品或小標款。`);
  } else if (matchedUnfav.length > 0) {
    score -= 5;
    cautions.push(`雖含喜用「${matchedFav.join('、')}」，亦略帶「${matchedUnfav.join('、')}」氣，建議留意商品底色搭配。`);
  }

  // 生肖動物 Logo 核對
  if (brand.animalZodiac) {
    if (brand.animalZodiac === profile.liuHeZodiac) {
      score += 16;
      reasons.push(`動物標誌屬「${brand.animalZodiac}」，正好是您屬${profile.zodiac}的「六合暗貴人」，極助人緣與貼身好運！`);
    } else if (profile.sanHeZodiacs.includes(brand.animalZodiac)) {
      score += 14;
      reasons.push(`動物標誌屬「${brand.animalZodiac}」，與您屬${profile.zodiac}構成「三合貴人局」，催旺事業助力！`);
    } else if (profile.nobleBranches.some((b) => ZHI_ZODIAC[b] === brand.animalZodiac)) {
      score += 10;
      reasons.push(`動物標誌屬「${brand.animalZodiac}」，命中您的「天乙貴人」，關鍵時刻易得相助。`);
    } else if (brand.animalZodiac === profile.chongZodiac) {
      score -= 24;
      cautions.push(`動物標誌屬「${brand.animalZodiac}」，與您本命生肖「${profile.zodiac}」形成【地支正沖】！建議避開大面積動物 Logo 款，改選純色／字母素雅款。`);
    } else if (brand.animalZodiac === profile.haiZodiac) {
      score -= 10;
      cautions.push(`動物標誌屬「${brand.animalZodiac}」，與本命生肖略帶六害，重要談判或低潮期宜改選小標款。`);
    }
  }

  // 日主五行相生微調
  if (brand.primaryElements.includes(WUXING_GENERATED_BY[profile.dayMasterElement])) {
    score += 4;
    reasons.push(`含有生助日主「${profile.dayMaster}（${profile.dayMasterElement}）」之印星氣息，穿戴較有安全感。`);
  }

  score = Math.max(25, Math.min(99, score));

  let verdict: BrandMatchResult['verdict'];
  if (score >= 86) verdict = '極佳契合';
  else if (score >= 74) verdict = '加分推薦';
  else if (score >= 58) verdict = '平穩可用';
  else verdict = '須留意化解';

  const primaryFav = fav[0] ?? '木';
  const favColorNames = WUXING_STYLE_MAP[primaryFav].swatches
    .slice(0, 2)
    .map((s) => s.name)
    .join('／');

  let stylingTip: string;
  if (brand.animalZodiac === profile.chongZodiac) {
    stylingTip = `若非常喜歡 ${brand.name}，建議挑選「無動物標／純字母款」或「${favColorNames}」配色，並隨身配戴六合貴人（${profile.liuHeZodiac}）飾品化解。`;
  } else if (matchedUnfav.length > 0 && matchedFav.length === 0) {
    const bridge = getTongGuanBridge(matchedUnfav[0], primaryFav);
    const bridgeColor = WUXING_STYLE_MAP[bridge.bridge].swatches[0].name;
    stylingTip = `挑選該品牌時優先選「${favColorNames}」或通關色「${bridgeColor}（${bridge.bridge}行）」商品，即可借品牌質感又合本命五行。`;
  } else {
    stylingTip = `挑選該品牌「${favColorNames}」或經典款即可直接發揮「${brand.styleTag}」的加分效果！`;
  }

  return {
    brand,
    score,
    verdict,
    reasons: reasons.length > 0 ? reasons : [`Logo 呈「${brand.shapeElement}形・${brand.colorElement}色」，氣場中性平穩，依單品底色彈性搭配即可。`],
    cautions,
    stylingTip,
  };
}

function buildSchoolReports(
  profile: PersonalProfile,
  daily: DailyDressingReport,
  guardian: ZodiacGuardianInfo,
  lifePath: LifePathReport,
  occasionCfg: (typeof OCCASION_CONFIGS)[WardrobeOccasion],
): SchoolMethodReport[] {
  const favText = profile.favorableElements.join('、');
  const fav1 = profile.favorableElements[0] ?? '木';
  const fav2 = profile.favorableElements[1] ?? fav1;
  const dayTopTier = daily.tiers[0];

  return [
    {
      id: 'bazi-wuxing',
      schoolName: '學派一：八字五行喜用＆通關派',
      originTag: '子平命理・本命體質核心',
      effectivenessRating: '★★★★★ 長期底層最穩',
      bestFor: '決定衣櫃主色調、常戴腕錶／玉石／高單價精品、以及化解公司制服忌神色',
      corePrinciple:
        '以日主強弱推出「喜用神」與「忌神」，透過顏色、材質、外型補足命盤偏缺；遇上忌神色不硬剋，改採「五行通關」以小配件把忌神轉化生旺喜用。',
      personalConclusion: `您日主為「${profile.dayMaster}（${profile.dayMasterElement}）」，八字格局「${profile.strengthLabel}」，核心喜用五行為【${favText}】（年柱納音：${profile.fourPillars.year.naYin}），宜避開大面積【${profile.unfavorableElements.join('、')}】；長期穿戴以「${WUXING_STYLE_MAP[fav1].swatches.slice(0, 2).map((s) => s.name).join('、')}」與「${WUXING_STYLE_MAP[fav2].swatches.slice(0, 2).map((s) => s.name).join('、')}」最養運。`,
      actionableTips: [
        `買貴的（大衣、西裝、皮包、手錶）一律優先照「八字喜用【${favText}】」挑選，使用率高且越戴越順。`,
        `若需穿忌神色（如${profile.unfavorableElements[0]}行），用通關色絲巾／錶帶／水晶銜接即可化煞為用。`,
      ],
      termId: 'wuxing-tongguan',
    },
    {
      id: 'daily-ganzhi',
      schoolName: '學派二：每日干支「五行穿衣指南」派',
      originTag: '黃帝內經五運六氣・流日順勢法',
      effectivenessRating: '★★★★★ 當天最有體感',
      bestFor: '每天出門前 30 秒決定今日上衣／外套顏色，順應當天大環境地氣',
      corePrinciple:
        '以每日地支五行為當日環境能量場：當日生衣色＝大吉貴人、同當日＝次吉合作、衣色剋當日＝平吉招財、衣色生當日＝消耗、當日剋衣色＝受剋阻礙。',
      personalConclusion: `目標日 ${daily.date}（${daily.dayGanZhi}日，地支屬${daily.dayZhiElement}）大吉貴人色為【${dayTopTier.element}行】（${dayTopTier.swatches.slice(0, 2).map((s) => s.name).join('、')}）。與您的本命喜用交叉後：${daily.bestOverallSummary}`,
      actionableTips: [
        '平常日看「天人合一首選色」，重要簽約／業績日可改穿「平吉・招財色」主動出擊。',
        '避開「不宜・受剋色」作最大面積穿搭，可明顯減少當日無端卡關與情緒煩躁。',
      ],
      termId: 'wuxing-dressing',
    },
    {
      id: 'zodiac-noble',
      schoolName: '學派三：生肖三合・六合・天乙貴人＆本命佛派',
      originTag: '地支刑沖合害・隨身護身開運法',
      effectivenessRating: '★★★★★ 挑吊飾／動物 Logo 最準',
      bestFor: '挑選吊飾、項鍊墜子、鑰匙圈、包包掛件、以及檢核衣服／精品上的動物 Logo',
      corePrinciple:
        '地支三合聚明貴人、六合聚暗貴人、天乙貴人主逢凶化吉；反之「六沖（正沖）」動物圖騰會沖散自身磁場。搭配十二生肖八大本命佛，構成最經典的隨身開運體系。',
      personalConclusion: `您屬「${guardian.zodiac}」，六合暗貴人為【${guardian.liuHeZodiac}】、三合貴人為【${guardian.sanHeZodiacs.join('、')}】、天乙貴人生肖為【${guardian.tianYiZodiacs.join('、')}】、本命守護神為【${guardian.guardianBuddha}】；吊飾與動物 Logo 務必避開正沖【${profile.chongZodiac}】。`,
      actionableTips: [
        `想買動物造型吊飾、鑰匙圈或品牌 Logo，優先鎖定「${guardian.liuHeZodiac}、${guardian.sanHeZodiacs.join('、')}」直接加分！`,
        `若喜歡的精品帶有正沖「${profile.chongZodiac}」標誌，改買該品牌的無標款、字母扣款或幾何款即可安心擁有。`,
      ],
      termId: 'sanhe-liuhe',
    },
    {
      id: 'meihua-logo',
      schoolName: '學派四：易經梅花象數「形氣與 Logo 解讀」派',
      originTag: '萬物類象・外型剪裁與商標心法',
      effectivenessRating: '★★★★☆ 挑外型樣式與品牌必看',
      bestFor: '判斷衣服剪裁、飾品外型（圓／方／長／尖／波浪）、品牌 Logo 幾何是否旺運',
      corePrinciple:
        '「有其形必有其氣」：除了看顏色，飾品與 Logo 的外型輪廓本身就帶有強烈五行氣場——圓弧屬金、直長屬木、尖角三角屬火、方正厚實屬土、波浪水滴屬水。',
      personalConclusion: `對您最加分的飾品與 Logo 幾何輪廓是：【${WUXING_STYLE_MAP[fav1].shapes[0]}（${fav1}）】與【${WUXING_STYLE_MAP[fav2].shapes[0]}（${fav2}）】；挑選腕錶、眼鏡框、耳環與品牌徽章時，先看「形」再看「色」，雙重命中威力加倍。`,
      actionableTips: [
        '貼身吊飾與手飾優先挑「圓潤飽滿、封口完整」的形制（如平安扣、葫蘆、雙環、方牌），避免過多尖刺或大面積破口漏氣。',
        '衣服上文字或圖騰意象亦屬「象數」：避開負面沮喪英文標語、破碎裂紋與陰暗骷髏圖案。',
      ],
      termId: 'logo-xiangshu',
    },
    {
      id: 'western-meridian',
      schoolName: '學派五：生命靈數 × 脈輪色彩心理 × 中醫左進右出派',
      originTag: '中西跨派實效整合（心理＋經絡＋數秘）',
      effectivenessRating: '★★★★☆ 臨場情緒、人際與水晶配戴超實用',
      bestFor: '依當下場合情緒選色（面試／約會／舒壓）、決定水晶手鍊戴左手或右手、西方色彩靈感',
      corePrinciple:
        '結合「畢達哥拉斯生命靈數（天生色彩頻率）」、「印度脈輪色彩心理學（針對場景調頻）」與「中醫經絡氣脈左進右出法則（左手吸納、右手排濁）」，補足傳統命理在現代職場心理與配戴手法上的細節。',
      personalConclusion: `您的生命靈數為【${lifePath.number} 號${lifePath.masterNumber ? `（大師數 ${lifePath.masterNumber}）` : ''}・${lifePath.archetype}】，天賦色為「${lifePath.luckyColors.map((c) => c.name).join('、')}」，平衡色為「${lifePath.balanceColors.map((c) => c.name).join('、')}」。針對您目前所選「${occasionCfg.label}」，建議啟動「${occasionCfg.chakraName}」。`,
      actionableTips: [
        '手飾實戰鐵律：招財／貴人／桃花／喜用神水晶戴「左手」，化煞／排負能量（黑曜石、黑碧璽、茶晶、排濁銀飾）戴「右手」。',
        '色彩心理學小技巧：想讓人覺得可靠選大地色／深藍，想快速破冰選珊瑚暖色／豆沙青，想鎮場主導選純白金灰＋俐落肩線。',
      ],
      termId: 'accessory-leftright',
    },
  ];
}

/**
 * 完整個人穿搭、品牌 Logo、開運飾品與五大跨學派整合分析
 */
export function analyzeWardrobe(req: WardrobeRequest): WardrobeAnalysisResult {
  const profile = calculatePersonalProfile(req.person);
  const date = req.date?.trim() || getTodayDateString();
  const occasion: WardrobeOccasion = req.occasion ?? 'daily';
  const occasionCfg = OCCASION_CONFIGS[occasion];

  const favorableStyleProfiles = profile.favorableElements.map((el) => WUXING_STYLE_MAP[el]);
  const primaryFav = profile.favorableElements[0] ?? '木';

  const tongGuanGuide = profile.unfavorableElements.map((unfavEl) => {
    const { bridge, relationDesc } = getTongGuanBridge(unfavEl, primaryFav);
    const unfavColor = WUXING_STYLE_MAP[unfavEl].swatches[0].name;
    const bridgeColor = WUXING_STYLE_MAP[bridge].swatches[0].name;
    const targetColor = WUXING_STYLE_MAP[primaryFav].swatches[0].name;

    return {
      unfavorableElement: unfavEl,
      bridgeElement: bridge,
      targetElement: primaryFav,
      explanation: relationDesc,
      exampleCombo: `若需穿「${unfavColor}（${unfavEl}）」外套或制服 → 搭配「${bridgeColor}（${bridge}）」絲巾／領帶／手錶帶，再配一件「${targetColor}（${primaryFav}）」小物或水晶手鍊，即可化解不順！`,
    };
  });

  const dailyDressing = computeDailyDressing(date, profile);
  const zodiacGuardian = buildZodiacGuardian(profile);
  const lifePath = computeLifePathNumber(profile.solarDate);
  const accessoryBlueprint = buildAccessoryBlueprint(profile, zodiacGuardian);

  const brandMatches = BRAND_LOGO_DATABASE.map((brand) =>
    scoreBrandForProfile(brand, profile),
  ).sort((a, b) => b.score - a.score);

  const schoolReports = buildSchoolReports(
    profile,
    dailyDressing,
    zodiacGuardian,
    lifePath,
    occasionCfg,
  );

  const integrationRules = [
    {
      title: '原則一：大件長用看「八字喜用」，每日替換看「流日交集」',
      priority: '最優先核心',
      detail:
        '大衣、西裝、手錶、玉石項鍊等會陪你好幾年的單品，一律以「本命八字喜用神」為基底；每天早上決定穿哪件 T-shirt 或襯衫，就拿「當日五行穿衣」與本命喜用的交集（天人合一色）來挑，又準又不衝突！',
    },
    {
      title: '原則二：吊飾與動物 Logo 必先過「生肖合沖」這關',
      priority: '飾品關鍵',
      detail:
        '無論材質多昂貴，只要是貼身吊飾或大面積動物 Logo，避開「本命正沖生肖」、優先選擇「三合／六合／天乙貴人」與吉祥形制（葫蘆、平安扣、四葉草），體感最直接。',
    },
    {
      title: '原則三：看懂「形、色、材」三層權重（色 50% ＞ 形 30% ＞ 材 20%）',
      priority: '實戰比例',
      detail:
        '衣服面積大，以「顏色五行」影響最顯著，其次是布料與剪裁／Logo 形狀；手飾與小吊飾面積小且貼身，則「材質（玉石／水晶／金屬／木）＋外型輪廓」與顏色同等重要。',
    },
    {
      title: '原則四：善用「五行通關」與「左進右出」，不必因忌諱丟掉愛衣',
      priority: '化解心法',
      detail:
        '命理是用來「加分與調和」而不是綁手綁腳。碰到公司規定或特別喜歡的忌神色單品，靠一條通關色配件（絲巾、錶帶、手鍊）銜接生旺，並遵守手飾「左進右出」，就能自在穿出好氣場。',
    },
  ];

  return {
    personProfile: profile,
    date,
    occasion,
    occasionLabel: occasionCfg.label,
    occasionGuide: {
      goal: occasionCfg.goal,
      preferredElements:
        occasionCfg.preferredElements.length > 0
          ? occasionCfg.preferredElements
          : profile.favorableElements,
      chakraName: occasionCfg.chakraName,
      chakraColors: occasionCfg.chakraColors,
      clothingFormula: occasionCfg.clothingFormula,
      logoShapeTip: occasionCfg.logoShapeTip,
      accessoryTip: occasionCfg.accessoryTip,
      avoidTip: occasionCfg.avoidTip,
    },
    favorableStyleProfiles,
    unfavorableElements: profile.unfavorableElements,
    tongGuanGuide,
    dailyDressing,
    zodiacGuardian,
    lifePath,
    accessoryBlueprint,
    brandMatches,
    schoolReports,
    integrationRules,
  };
}

const ITEM_CATEGORY_LABELS: Record<WardrobeItemCategory, string> = {
  clothing: '衣服／外套／洋裝',
  bracelet_watch: '手飾／手鍊／腕錶',
  charm_pendant: '吊飾／項鍊／掛件',
  ornament: '裝飾品／胸針／擺件',
};

/**
 * 單品與品牌 Logo 即時綜合診斷器（跨四大學派評分＋通關建議）
 */
export function evaluateWardrobeItem(req: WardrobeItemCheckRequest): WardrobeItemCheckResult {
  const profile = calculatePersonalProfile(req.person);
  const date = req.date?.trim() || getTodayDateString();
  const occasion: WardrobeOccasion = req.occasion ?? 'daily';
  const occasionCfg = OCCASION_CONFIGS[occasion];
  const daily = computeDailyDressing(date, profile);

  const shapeInfo = SHAPE_META[req.shapeStyle];
  const matInfo = MATERIAL_META[req.materialStyle];
  const colorEl = req.colorElement;
  const shapeEl = shapeInfo.element;
  const matEl = matInfo.element;

  // 依品項類型決定主導五行（衣服色為主；飾品色材形並重）
  const weights: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  if (req.itemCategory === 'clothing') {
    weights[colorEl] += 5;
    weights[shapeEl] += 3;
    weights[matEl] += 2;
  } else {
    weights[colorEl] += 3.5;
    weights[matEl] += 3.5;
    weights[shapeEl] += 3;
  }
  const dominantElement = (['木', '火', '土', '金', '水'] as WuXing[]).sort(
    (a, b) => weights[b] - weights[a],
  )[0];

  const pros: string[] = [];
  const warnings: string[] = [];
  const tongGuanSolutions: string[] = [];

  const fav = profile.favorableElements;
  const unfav = profile.unfavorableElements;
  const primaryFav = fav[0] ?? '木';

  // 1. 八字五行生剋評分 (滿分 40)
  let baziScore = 24;
  const scoreElement = (el: WuXing, weight: number, label: string) => {
    if (fav.includes(el)) {
      baziScore += weight;
      pros.push(`${label}屬「${el}行」，正好命中本命喜用神，直接補氣加分。`);
    } else if (unfav.includes(el)) {
      baziScore -= weight;
      warnings.push(`${label}屬「${el}行」，落在您的本命忌神範圍。`);
      const bridge = getTongGuanBridge(el, primaryFav);
      const bridgeColor = WUXING_STYLE_MAP[bridge.bridge].swatches[0].name;
      tongGuanSolutions.push(
        `針對${label}偏「${el}」：${bridge.relationDesc} 實務可搭配「${bridgeColor}（${bridge.bridge}行）」配件中和。`,
      );
    }
  };

  if (req.itemCategory === 'clothing') {
    scoreElement(colorEl, 9, '衣服主色');
    scoreElement(shapeEl, 4, '外型／Logo輪廓');
    scoreElement(matEl, 3, '布料材質');
  } else {
    scoreElement(colorEl, 6, '飾品色澤');
    scoreElement(matEl, 6, '材質氣場');
    scoreElement(shapeEl, 4, '外型輪廓');
  }
  baziScore = Math.max(4, Math.min(40, Math.round(baziScore)));

  // 2. 生肖合沖與圖騰意象評分 (滿分 25)
  let motifScore = 17;
  const zodiac = req.animalZodiac && req.animalZodiac !== 'none' ? req.animalZodiac : undefined;
  const motif = req.motifType ?? (zodiac ? 'animal' : 'none');

  if (zodiac) {
    if (zodiac === profile.liuHeZodiac) {
      motifScore += 8;
      pros.push(`動物圖騰「${zodiac}」是您的六合暗貴人，貼身配戴極利人緣與逢凶化吉！`);
    } else if (profile.sanHeZodiacs.includes(zodiac)) {
      motifScore += 7;
      pros.push(`動物圖騰「${zodiac}」與本命構成三合貴人局，事業合作助力大增！`);
    } else if (profile.nobleBranches.some((b) => ZHI_ZODIAC[b] === zodiac)) {
      motifScore += 5;
      pros.push(`動物圖騰「${zodiac}」對應您的天乙貴人，關鍵時刻易得援手。`);
    } else if (zodiac === profile.chongZodiac) {
      motifScore -= 15;
      warnings.push(`警告：圖騰「${zodiac}」與您的本命生肖「${profile.zodiac}」形成【正沖】，貼身配戴易招口舌阻滯！`);
      tongGuanSolutions.push(
        `生肖正沖化解：建議避免將「${zodiac}」作為貼身項鍊或大面積胸前 Logo；若已購入，可同時配戴六合貴人「${profile.liuHeZodiac}」掛飾或平安扣緩衝。`,
      );
    } else if (zodiac === profile.haiZodiac) {
      motifScore -= 7;
      warnings.push(`圖騰「${zodiac}」與本命生肖略帶六害，重要談判日宜避開。`);
    } else {
      pros.push(`動物圖騰「${zodiac}」與本命生肖無沖害，氣場平穩可用。`);
    }
  } else if (motif === 'gourd_peace') {
    motifScore += 7;
    pros.push('葫蘆／平安扣／如意屬於傳統「納氣護身、圓滿不漏」的上吉形制，百搭不挑人！');
  } else if (motif === 'plant_flower') {
    motifScore += 5;
    pros.push('花葉／四葉草／竹節意象生機蓬勃，助人緣與文昌靈感。');
  } else if (motif === 'pixiu_dragon') {
    motifScore += 6;
    pros.push('貔貅／祥龍瑞獸具強力招財鎮宅氣場（注意貔貅頭宜朝外吸財，且忌他人隨意撫摸眼睛）。');
  } else if (motif === 'cross_skull') {
    motifScore -= 9;
    warnings.push('骷髏／尖刺／殘缺圖騰易帶肅殺陰沉或孤立氣場，約會、商務談判與體弱時期建議避開。');
    tongGuanSolutions.push('若偏愛個性暗黑風，內搭暖色棉質衣物或搭配圓潤金屬環扣可柔化銳氣。');
  } else if (req.shapeStyle === 'irregular_hollow') {
    motifScore -= 5;
    warnings.push('大面積鏤空或不規則尖角在易經形氣上容易「漏氣／招是非」，重要場合慎用。');
  }
  motifScore = Math.max(2, Math.min(25, Math.round(motifScore)));

  // 3. 易經形氣「色・形・材」內部共振評分 (滿分 20)
  let harmonyScore = 14;
  if (colorEl === shapeEl && shapeEl === matEl) {
    harmonyScore += 6;
    pros.push(`單品「色、形、材」同屬純粹「${colorEl}行」，氣場專一不雜亂，能量集中度極高！`);
  } else if (
    WUXING_GENERATES[matEl] === colorEl ||
    WUXING_GENERATES[colorEl] === matEl ||
    WUXING_GENERATES[shapeEl] === colorEl
  ) {
    harmonyScore += 5;
    pros.push(`單品內部的顏色（${colorEl}）、外型（${shapeEl}）與材質（${matEl}）呈現「五行相生」，氣場流轉和諧耐看。`);
  } else if (WUXING_CONTROLS[colorEl] === matEl || WUXING_CONTROLS[matEl] === colorEl) {
    harmonyScore -= 5;
    warnings.push(`單品顏色（${colorEl}）與材質（${matEl}）內部略見相剋，配戴久了氣場較易內耗不協調。`);
    const mid = getTongGuanBridge(colorEl, matEl);
    tongGuanSolutions.push(
      `單品內耗調和：搭配「${WUXING_STYLE_MAP[mid.bridge].swatches[0].name}（${mid.bridge}行）」外衣或配飾，可讓整體形成順生循環。`,
    );
  }
  harmonyScore = Math.max(4, Math.min(20, Math.round(harmonyScore)));

  // 4. 當日流日與場合契合度評分 (滿分 15)
  let contextScore = 9;
  const matchedTier = daily.tiers.find((t) => t.element === dominantElement);
  if (matchedTier) {
    if (matchedTier.tier === '大吉・貴人色' || matchedTier.tier === '次吉・合作色') {
      contextScore += 4;
      pros.push(`主導氣場「${dominantElement}行」符合 ${date} 當日流日「${matchedTier.tier}」，天時順勢加分！`);
    } else if (matchedTier.tier === '平吉・招財色') {
      contextScore += 3;
      pros.push(`主導氣場「${dominantElement}行」對應當日「平吉・招財色」，利於主動衝刺進財。`);
    } else if (matchedTier.tier === '不宜・受剋色') {
      contextScore -= 4;
      warnings.push(`主導氣場「${dominantElement}行」恰逢 ${date} 流日受剋，今天使用阻力偏高，改日穿戴更佳。`);
    }
  }
  if (
    occasionCfg.preferredElements.length > 0 &&
    occasionCfg.preferredElements.includes(dominantElement)
  ) {
    contextScore += 2;
    pros.push(`與「${occasionCfg.label}」所重視的氣場高度吻合。`);
  }
  contextScore = Math.max(2, Math.min(15, Math.round(contextScore)));

  const totalScore = Math.max(15, Math.min(100, baziScore + motifScore + harmonyScore + contextScore));

  let tier: WardrobeItemCheckResult['tier'];
  if (totalScore >= 85) tier = '上上絕配';
  else if (totalScore >= 70) tier = '開運加分';
  else if (totalScore >= 52) tier = '平穩可用';
  else tier = '氣場偏沖（建議通關化解）';

  // 專屬配戴建議（包含左進右出法則）
  let wearingAdvice: string;
  if (req.itemCategory === 'bracelet_watch') {
    if (req.materialStyle === 'obsidian_water' || occasion === 'protection') {
      wearingAdvice =
        '【右手配戴（排濁防護）】此單品具化煞／深水防禦氣場，依「左進右出」法則建議戴在右手，助您擋小人、排雜氣並穩定情緒。';
    } else {
      wearingAdvice =
        '【左手配戴（吸納進氣）】此手飾／腕錶主補益與招福氣場，依「左進右出」法則建議戴在左手，將好運、貴人與財氣引入自身經絡。';
    }
  } else if (req.itemCategory === 'charm_pendant') {
    wearingAdvice =
      totalScore >= 70
        ? '適合作為貼身項鍊、包包吊飾或鑰匙圈長期配戴，建議保持潔淨光亮、避免與尖銳硬物碰撞刮花。'
        : '建議改作外層包包掛飾而非緊貼胸口配戴，並依下方通關建議加上本命喜用色繩結或小珠平衡氣場。';
  } else if (req.itemCategory === 'ornament') {
    wearingAdvice = `可作為胸針、領帶夾或辦公桌面點綴；若放辦公桌，${dominantElement === '木' || dominantElement === '水' ? '建議擺在桌面的「左青龍位」催旺貴人與流動' : '建議擺在桌面整潔明亮處，呼應本命喜用方向'}。`;
  } else {
    wearingAdvice =
      totalScore >= 70
        ? `這件服飾與您的氣場相當契合，直接作為今日主視覺單品穿著即可，配件選「${WUXING_STYLE_MAP[primaryFav].swatches[0].name}」更加分！`
        : `這件服飾氣場略偏逆勢，若喜歡想穿，建議採「外搭／內搭疊穿法」降低面積比例，並利用下方通關配件把氣場拉回正軌。`;
  }

  const brandInfo = req.brandId ? BRAND_LOGO_DATABASE.find((b) => b.id === req.brandId) : undefined;
  const labelName = req.itemName?.trim() || brandInfo?.name || ITEM_CATEGORY_LABELS[req.itemCategory];

  if (tongGuanSolutions.length === 0) {
    tongGuanSolutions.push(
      `此單品整體五行和諧無需特別化解！若想錦上添花，可再點綴「${WUXING_STYLE_MAP[primaryFav].swatches[0].name}（${primaryFav}行）」小物，放大本命喜用能量。`,
    );
  }

  return {
    score: totalScore,
    tier,
    itemSummary: `${labelName}（${ITEM_CATEGORY_LABELS[req.itemCategory]}｜色:${colorEl}・形:${shapeEl}・材:${matEl}｜主導氣場:${dominantElement}行）`,
    elementBreakdown: {
      colorElement: colorEl,
      shapeElement: shapeEl,
      materialElement: matEl,
      dominantElement,
    },
    schoolScores: [
      {
        school: '八字五行喜用生剋',
        score: baziScore,
        maxScore: 40,
        note: `主導氣場「${dominantElement}行」，對照本命喜用「${fav.join('、')}」`,
      },
      {
        school: '生肖貴人與圖騰象意',
        score: motifScore,
        maxScore: 25,
        note: zodiac ? `檢核動物「${zodiac}」與本命生肖「${profile.zodiac}」之合沖` : '檢核外型吉祥意象與開運形制',
      },
      {
        school: '易經形色材共振',
        score: harmonyScore,
        maxScore: 20,
        note: `單品色(${colorEl})・形(${shapeEl})・材(${matEl}) 內部順生協調度`,
      },
      {
        school: '當日流日與場合脈輪',
        score: contextScore,
        maxScore: 15,
        note: `${date}（${daily.dayGanZhi}日）× ${occasionCfg.label}`,
      },
    ],
    pros: pros.length > 0 ? pros : ['整體風格中性耐看，容易與衣櫃既有單品混搭。'],
    warnings,
    wearingAdvice,
    tongGuanSolutions: Array.from(new Set(tongGuanSolutions)),
  };
}
