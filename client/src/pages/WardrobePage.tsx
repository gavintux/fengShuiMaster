import React, { useEffect, useMemo, useState } from 'react';
import {
  analyzeWardrobe,
  evaluateWardrobeItem,
  MATERIAL_META,
  OCCASION_CONFIGS,
  SHAPE_META,
  WUXING_STYLE_MAP,
} from '@fengshui/shared';
import type {
  BrandLogoProfile,
  ColorSwatch,
  MaterialStyleId,
  ShapeStyleId,
  WardrobeAnalysisResult,
  WardrobeItemCategory,
  WardrobeItemCheckResult,
  WardrobeOccasion,
  WuXing,
} from '@fengshui/shared';
import {
  AlertTriangle,
  Award,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Gem,
  Hand,
  Layers,
  Search,
  ShieldAlert,
  Shirt,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

type SubTab = 'dressing' | 'accessories' | 'evaluator' | 'schools';

const SUB_TABS: { id: SubTab; label: string; desc: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dressing', label: '今日穿搭與配色', desc: '本命喜用 × 流日穿衣 × 通關', icon: Shirt },
  { id: 'accessories', label: '飾品・吊飾・裝飾品', desc: '樣式外型 × 左進右出 × 貴人', icon: Gem },
  { id: 'evaluator', label: '品牌 Logo 與單品診斷', desc: '熱門品牌契合度 ＋ 即時評測', icon: Tag },
  { id: 'schools', label: '五大跨學派方法總覽', desc: '五行外的高效學派與取捨', icon: Layers },
];

const ZODIAC_OPTIONS = ['none', '鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'] as const;

const MOTIF_OPTIONS: {
  id: 'none' | 'plant_flower' | 'geometric' | 'mountain_star' | 'gourd_peace' | 'pixiu_dragon' | 'cross_skull' | 'animal';
  label: string;
}[] = [
  { id: 'none', label: '極簡素面／純文字' },
  { id: 'gourd_peace', label: '葫蘆／平安扣／如意' },
  { id: 'plant_flower', label: '花草葉片／四葉草／竹節' },
  { id: 'geometric', label: '幾何線條／圓環／格紋' },
  { id: 'mountain_star', label: '山川／星月／皇冠／羽毛' },
  { id: 'pixiu_dragon', label: '貔貅／瑞龍／鳳凰神獸' },
  { id: 'animal', label: '動物／生肖造型（選下方生肖）' },
  { id: 'cross_skull', label: '骷髏／銳利尖刺／暗黑十字' },
];

const ELEMENT_BADGE_STYLE: Record<WuXing, string> = {
  木: 'bg-[#2F6B4F]/12 text-[#1F563D] border-[#2F6B4F]/25',
  火: 'bg-[#B83B2A]/12 text-[#912618] border-[#B83B2A]/25',
  土: 'bg-[#A67C37]/15 text-[#75531B] border-[#A67C37]/30',
  金: 'bg-[#7A7D82]/15 text-[#494C52] border-[#7A7D82]/30',
  水: 'bg-[#254E70]/12 text-[#1A3A56] border-[#254E70]/25',
};

function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const SwatchPill: React.FC<{ swatch: ColorSwatch; compact?: boolean }> = ({ swatch, compact }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border border-[#DFD2BC] bg-white ${
      compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
    }`}
  >
    <span
      className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0 shadow-inner"
      style={{ backgroundColor: swatch.hex }}
    />
    <span className="font-semibold text-[#1F1B16]">{swatch.name}</span>
    {!compact && <span className="text-[10px] text-[#7A6E60]">({swatch.element})</span>}
  </span>
);

export const WardrobePage: React.FC = () => {
  const { person } = useProfile();

  const [subTab, setSubTab] = useState<SubTab>('dressing');
  const [date, setDate] = useState<string>(getTodayStr);
  const [occasion, setOccasion] = useState<WardrobeOccasion>('daily');
  const [result, setResult] = useState<WardrobeAnalysisResult>(() =>
    analyzeWardrobe({ person, date: getTodayStr(), occasion: 'daily' }),
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // 品牌篩選狀態
  const [brandCategory, setBrandCategory] = useState<string>('全部');
  const [brandQuery, setBrandQuery] = useState('');

  // 單品即時診斷器狀態
  const [itemCategory, setItemCategory] = useState<WardrobeItemCategory>('clothing');
  const [itemName, setItemName] = useState('');
  const [colorElement, setColorElement] = useState<WuXing>(result.personProfile.favorableElements[0] ?? '木');
  const [shapeStyle, setShapeStyle] = useState<ShapeStyleId>('round_arc');
  const [materialStyle, setMaterialStyle] = useState<MaterialStyleId>('cotton_linen');
  const [motifType, setMotifType] = useState<(typeof MOTIF_OPTIONS)[number]['id']>('none');
  const [animalZodiac, setAnimalZodiac] = useState<string>('none');
  const [selectedBrandId, setSelectedBrandId] = useState<string | undefined>(undefined);
  const [evalResult, setEvalResult] = useState<WardrobeItemCheckResult | null>(null);

  useEffect(() => {
    setSavedNotice(false);
    // 先即時本地運算避免閃爍，再同步呼叫 API
    const localRes = analyzeWardrobe({ person, date, occasion });
    setResult(localRes);
    api
      .analyzeWardrobe({ person, date, occasion })
      .then(setResult)
      .catch(() => {
        // 離線或純前端模式下已使用本地引擎結果
      });
  }, [person, date, occasion]);

  useEffect(() => {
    const req = {
      person,
      itemCategory,
      itemName: itemName || undefined,
      colorElement,
      shapeStyle,
      materialStyle,
      motifType,
      animalZodiac: motifType === 'animal' ? animalZodiac : 'none',
      brandId: selectedBrandId,
      occasion,
      date,
    };
    setEvalResult(evaluateWardrobeItem(req));
    api
      .evaluateWardrobeItem(req)
      .then(setEvalResult)
      .catch(() => {
        // fallback to local
      });
  }, [
    person,
    itemCategory,
    itemName,
    colorElement,
    shapeStyle,
    materialStyle,
    motifType,
    animalZodiac,
    selectedBrandId,
    occasion,
    date,
  ]);

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    return result.brandMatches.filter((m) => {
      if (brandCategory !== '全部' && m.brand.category !== brandCategory) return false;
      if (!q) return true;
      return (
        m.brand.name.toLowerCase().includes(q) ||
        m.brand.logoDesc.toLowerCase().includes(q) ||
        m.brand.styleTag.toLowerCase().includes(q) ||
        (m.brand.animalZodiac && m.brand.animalZodiac.includes(q))
      );
    });
  }, [result.brandMatches, brandCategory, brandQuery]);

  const handleLoadBrandIntoEvaluator = (brand: BrandLogoProfile) => {
    setSelectedBrandId(brand.id);
    setItemName(brand.name);
    setItemCategory(brand.category === '珠寶腕錶' ? 'bracelet_watch' : 'clothing');
    setColorElement(brand.colorElement);
    const shapeMap: Record<WuXing, ShapeStyleId> = {
      金: 'round_arc',
      木: 'long_vertical',
      火: 'pointed_triangle',
      土: 'square_block',
      水: 'wave_fluid',
    };
    setShapeStyle(shapeMap[brand.shapeElement]);
    if (brand.category === '珠寶腕錶') {
      setMaterialStyle('precious_metal');
    } else if (brand.category === '輕奢精品') {
      setMaterialStyle('leather');
    } else {
      setMaterialStyle('cotton_linen');
    }
    if (brand.animalZodiac) {
      setMotifType('animal');
      setAnimalZodiac(brand.animalZodiac);
    } else {
      setMotifType('geometric');
      setAnimalZodiac('none');
    }
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const handleSave = async () => {
    await api.createRecord({
      module: 'wardrobe',
      title: `${result.personProfile.name}・${result.occasionLabel}（${result.date}）`,
      summary: `喜用【${result.personProfile.favorableElements.join('、')}】｜今日最佳：${result.dailyDressing.bestOverallColors.map((c) => c.name).join('、')}｜六合貴人：${result.zodiacGuardian.liuHeZodiac}｜生命靈數：${result.lifePath.number}號`,
      payload: {
        date: result.date,
        occasion: result.occasion,
        favorableElements: result.personProfile.favorableElements,
        bestColors: result.dailyDressing.bestOverallColors,
      },
    });
    setSavedNotice(true);
  };

  const { personProfile, dailyDressing, zodiacGuardian, lifePath, accessoryBlueprint } = result;

  return (
    <div className="space-y-6">
      {/* 標題區 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
            <Shirt className="h-6 w-6 text-[#B33A2B]" />
            五行穿搭・品牌 Logo 與開運飾品選配
          </h1>
          <p className="mt-1 text-sm text-[#5E5448]">
            整合{' '}
            <TermBadge termId="wuxing-tongguan">八字喜用通關</TermBadge>、
            <TermBadge termId="wuxing-dressing">每日五行穿衣</TermBadge>、
            <TermBadge termId="sanhe-liuhe">生肖貴人與本命佛</TermBadge>、
            <TermBadge termId="logo-xiangshu">易經形氣 Logo</TermBadge> 與{' '}
            <TermBadge termId="accessory-leftright">左進右出×生命靈數×脈輪色彩</TermBadge>，解決挑衣服、品牌、手飾與吊飾的選擇困難。
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C3A7] bg-white px-3.5 py-2 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
        >
          <BookmarkCheck className="h-4 w-4" />
          {savedNotice ? '已收藏本次穿搭方案' : '收藏穿搭開運方案'}
        </button>
      </div>

      <PersonFormBar compact />

      {/* 日期與場合設定列 */}
      <section className="paper-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
            預計穿搭／出門日期（流日五行）
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          />
        </div>

        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
            本次場合與開運目標（脈輪＋易經形氣調頻）
          </label>
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value as WardrobeOccasion)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {(Object.keys(OCCASION_CONFIGS) as WardrobeOccasion[]).map((key) => (
              <option key={key} value={key}>
                {OCCASION_CONFIGS[key].label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 rounded-xl bg-[#FAF4E8] border border-[#E5DAC7] px-3.5 py-2.5 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[#7A6E60]">本命喜用五行</span>
            <span className="font-bold text-[#2C6B54]">
              {personProfile.favorableElements.join('、')}（忌：{personProfile.unfavorableElements.join('、')}）
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#7A6E60]">貴人生肖／靈數</span>
            <span className="font-bold text-[#1F1B16]">
              合「{zodiacGuardian.liuHeZodiac}・{zodiacGuardian.sanHeZodiacs.join('')}」｜{lifePath.number}號人
            </span>
          </div>
        </div>
      </section>

      {/* 四大功能子頁籤 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                active
                  ? 'border-[#B33A2B] bg-[#B33A2B] text-white shadow-sm'
                  : 'border-[#E2D4BC] bg-[#FFFDF8] text-[#1F1B16] hover:border-[#B33A2B]/50 hover:bg-[#FAF4E8]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-[#B33A2B]'}`} />
                <span className="font-serif-tc text-sm font-bold">{t.label}</span>
              </div>
              <div className={`mt-1 text-[11px] ${active ? 'text-white/85' : 'text-[#7A6E60]'}`}>
                {t.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* ================== 子頁籤 1：今日穿搭與配色 ================== */}
      {subTab === 'dressing' && (
        <div className="space-y-6">
          {/* 今日「天人合一」首選速覽 */}
          <section className="paper-card hongshu-border rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-xs text-[#8C5B16] font-semibold">
                  <Sparkles className="h-4 w-4 text-[#B08439]" />
                  {dailyDressing.date}（{dailyDressing.lunarDateText}｜日柱 {dailyDressing.dayGanZhi}・地支屬{dailyDressing.dayZhiElement}・{dailyDressing.dayNaYin}）
                </div>
                <h2 className="mt-1 font-serif-tc text-xl font-black text-[#1F1B16]">
                  今日天人合一開運穿搭首選
                </h2>
              </div>
              <span className="rounded-full bg-[#2C6B54]/12 px-3 py-1 text-xs font-bold text-[#1F5642]">
                場合：{result.occasionLabel}
              </span>
            </div>

            <p className="text-sm text-[#4A3F32] leading-relaxed">{dailyDressing.bestOverallSummary}</p>

            <div className="flex flex-wrap gap-2">
              {dailyDressing.bestOverallColors.map((sw, idx) => (
                <SwatchPill key={`${sw.name}-${idx}`} swatch={sw} />
              ))}
            </div>

            {dailyDressing.dayClashWarning && (
              <div className="rounded-xl bg-[#FDF2F0] border border-[#B33A2B]/30 p-3.5 text-xs text-[#8A2317] flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#B33A2B]" />
                <span>{dailyDressing.dayClashWarning}</span>
              </div>
            )}

            {/* 所選場合實戰配方 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#ECE2D0]">
              <div className="rounded-xl bg-[#FAF5EB] p-3 text-xs space-y-1">
                <div className="font-bold text-[#8C5B16]">場合穿搭比例</div>
                <p className="text-[#4A3F32] leading-relaxed">{result.occasionGuide.clothingFormula}</p>
              </div>
              <div className="rounded-xl bg-[#FAF5EB] p-3 text-xs space-y-1">
                <div className="font-bold text-[#8C5B16]">Logo 與剪裁外型</div>
                <p className="text-[#4A3F32] leading-relaxed">{result.occasionGuide.logoShapeTip}</p>
              </div>
              <div className="rounded-xl bg-[#FAF5EB] p-3 text-xs space-y-1">
                <div className="font-bold text-[#8C5B16]">場合加分飾品</div>
                <p className="text-[#4A3F32] leading-relaxed">{result.occasionGuide.accessoryTip}</p>
              </div>
              <div className="rounded-xl bg-[#FDF4F2] p-3 text-xs space-y-1">
                <div className="font-bold text-[#B33A2B]">場合避雷提醒</div>
                <p className="text-[#6E261E] leading-relaxed">{result.occasionGuide.avoidTip}</p>
              </div>
            </div>
          </section>

          {/* 每日五行穿衣五階對照表 */}
          <section className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                流日干支「每日五行穿衣」五階 × 本命喜用交叉對照
              </h3>
              <TermBadge termId="wuxing-dressing" className="text-xs">
                看懂流日穿衣原理
              </TermBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {dailyDressing.tiers.map((t) => {
                const isBest = t.personalSynergyLabel === '天人合一首選';
                const isAvoid = t.personalSynergyLabel === '建議避開';
                const isBridge = t.personalSynergyLabel === '需配件通關';
                return (
                  <div
                    key={t.tier}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between space-y-3 ${
                      isBest
                        ? 'border-[#2C6B54] bg-[#EEF7F3] shadow-sm'
                        : isAvoid
                          ? 'border-[#E6C5BE] bg-[#FDF6F5]'
                          : isBridge
                            ? 'border-[#E2C285] bg-[#FFFBF0]'
                            : 'border-[#E5DAC7] bg-[#FFFDF8]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif-tc text-xs font-black text-[#1F1B16]">
                          {t.tier}
                        </span>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[11px] font-bold ${ELEMENT_BADGE_STYLE[t.element]}`}
                        >
                          {t.element}行
                        </span>
                      </div>

                      <div
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isBest
                            ? 'bg-[#2C6B54] text-white'
                            : isBridge
                              ? 'bg-[#B08439] text-white'
                              : isAvoid
                                ? 'bg-[#B33A2B]/15 text-[#9A281A]'
                                : 'bg-[#EFE7D8] text-[#5A4423]'
                        }`}
                      >
                        {t.personalSynergyLabel}
                      </div>

                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {t.swatches.slice(0, 3).map((sw) => (
                          <SwatchPill key={sw.name} swatch={sw} compact />
                        ))}
                      </div>

                      <p className="text-[11px] text-[#5E5448] leading-relaxed">{t.effectSummary}</p>
                    </div>

                    <div className="pt-2 border-t border-black/5 space-y-1">
                      <div className="text-[10px] text-[#7A6E60]">{t.relationLabel}</div>
                      {t.bridgeTip && (
                        <div className="text-[11px] font-medium text-[#8C5B16] leading-snug">
                          💡 {t.bridgeTip}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 本命喜用五行穿搭色系與布料詳解 ＋ 忌神色通關解法 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                本命喜用神（{personProfile.favorableElements.join('、')}）長期衣櫃與材質藍圖
              </h3>
              <div className="space-y-3">
                {result.favorableStyleProfiles.map((sp) => (
                  <div
                    key={sp.element}
                    className="rounded-xl border border-[#E5DAC7] bg-[#FAF5EB] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 font-serif-tc text-sm font-black ${ELEMENT_BADGE_STYLE[sp.element]}`}
                      >
                        喜用【{sp.element}行】
                      </span>
                      <span className="text-xs text-[#6B5F50]">{sp.energyVibe}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {sp.swatches.map((sw) => (
                        <SwatchPill key={sw.name} swatch={sw} />
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A3F32] pt-1">
                      <div>
                        <strong>推薦布料：</strong>
                        {sp.fabrics.join('、')}
                      </div>
                      <div>
                        <strong>適合圖紋：</strong>
                        {sp.patterns.join('、')}
                      </div>
                      <div>
                        <strong>衣服版型：</strong>
                        {sp.clothingStyles.slice(0, 2).join('、')}
                      </div>
                      <div>
                        <strong>Logo 意象：</strong>
                        {sp.logoMotifs.slice(0, 3).join('、')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 paper-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                  穿到忌神色怎麼辦？五行通關化解法
                </h3>
                <TermBadge termId="wuxing-tongguan" className="text-xs">
                  通關原理
                </TermBadge>
              </div>
              <p className="text-xs text-[#5E5448] leading-relaxed">
                公司制服、西裝規定或遇到很喜歡的忌神色單品，不必忍痛割愛！利用「居中相生」的配件即可把忌神轉化生旺您的喜用神：
              </p>

              <div className="space-y-3">
                {result.tongGuanGuide.map((tg) => (
                  <div
                    key={tg.unfavorableElement}
                    className="rounded-xl border border-[#E2C285] bg-[#FFFBF2] p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[#1F1B16]">
                      <span className={`rounded px-1.5 py-0.5 border ${ELEMENT_BADGE_STYLE[tg.unfavorableElement]}`}>
                        忌：{tg.unfavorableElement}
                      </span>
                      <span>→ 經</span>
                      <span className={`rounded px-1.5 py-0.5 border ${ELEMENT_BADGE_STYLE[tg.bridgeElement]}`}>
                        通關：{tg.bridgeElement}
                      </span>
                      <span>→ 生</span>
                      <span className={`rounded px-1.5 py-0.5 border ${ELEMENT_BADGE_STYLE[tg.targetElement]}`}>
                        喜：{tg.targetElement}
                      </span>
                    </div>
                    <p className="text-[#5A4423] leading-relaxed">{tg.explanation}</p>
                    <div className="rounded-lg bg-white/80 border border-[#ECDAB4] px-3 py-2 text-[#1F1B16] leading-relaxed">
                      <strong>穿搭實例：</strong>
                      {tg.exampleCombo}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================== 子頁籤 2：飾品・吊飾・裝飾品指南 ================== */}
      {subTab === 'accessories' && (
        <div className="space-y-6">
          {/* 手飾・腕錶・左進右出法則 */}
          <section className="paper-card hongshu-border rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-tc text-lg font-black text-[#1F1B16] flex items-center gap-2">
                <Hand className="h-5 w-5 text-[#B33A2B]" />
                {accessoryBlueprint.handJewelry.title}
              </h2>
              <TermBadge termId="accessory-leftright" className="text-xs">
                左進右出氣脈法則
              </TermBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#EEF7F3] border border-[#2C6B54]/30 p-4 space-y-2">
                <div className="font-serif-tc text-sm font-black text-[#1B523D]">
                  ← {accessoryBlueprint.handJewelry.leftHandTitle}
                </div>
                <ul className="space-y-1.5 text-xs text-[#234C3C]">
                  {accessoryBlueprint.handJewelry.leftHandItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#2C6B54]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F4F6FA] border border-[#254E70]/25 p-4 space-y-2">
                <div className="font-serif-tc text-sm font-black text-[#1A3A56]">
                  → {accessoryBlueprint.handJewelry.rightHandTitle}
                </div>
                <ul className="space-y-1.5 text-xs text-[#264159]">
                  {accessoryBlueprint.handJewelry.rightHandItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#254E70]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3.5">
                <div className="font-bold text-[#8C5B16] mb-1">腕錶挑選建議（看錶殼形狀＋錶盤色）</div>
                <p className="text-[#4A3F32] leading-relaxed">
                  {accessoryBlueprint.handJewelry.watchRecommendation}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3.5">
                <div className="font-bold text-[#8C5B16] mb-1">戒指挑選與配戴手指</div>
                <p className="text-[#4A3F32] leading-relaxed">
                  {accessoryBlueprint.handJewelry.ringRecommendation}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#FFFDF8] border border-[#E5DAC7] p-3.5 text-xs text-[#5E5448] space-y-1">
              <div className="font-bold text-[#1F1B16]">保養與消磁心法：</div>
              {accessoryBlueprint.handJewelry.careRules.map((r, i) => (
                <div key={i}>• {r}</div>
              ))}
            </div>
          </section>

          {/* 吊飾・項鍊・掛件（生肖貴人與本命佛） */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                  {accessoryBlueprint.charmsAndPendants.title}
                </h3>
                <TermBadge termId="sanhe-liuhe" className="text-xs">
                  生肖三合六合
                </TermBadge>
              </div>

              {/* 本命守護神卡 */}
              <div className="rounded-xl bg-[#FAF4E8] border border-[#DFD1B8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-[#7A6E60]">
                    屬「{zodiacGuardian.zodiac}」專屬八大本命佛（護身墜飾首選）
                  </div>
                  <div className="font-serif-tc text-lg font-black text-[#B33A2B] mt-0.5">
                    {accessoryBlueprint.charmsAndPendants.guardianBuddha}
                  </div>
                  <div className="text-xs text-[#5E5448] mt-1">
                    {accessoryBlueprint.charmsAndPendants.guardianBlessing}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {zodiacGuardian.bestMotifs.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-white border border-[#DFD1B8] px-2.5 py-1 text-xs font-semibold text-[#5A4423]"
                    >
                      ✦ {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 p-3.5 space-y-1.5">
                  <div className="font-bold text-[#1B523D]">✅ 推薦樣式與貴人圖騰</div>
                  {accessoryBlueprint.charmsAndPendants.recommendedMotifs.map((m, i) => (
                    <div key={i} className="text-[#234C3C]">
                      • {m}
                    </div>
                  ))}
                  <div className="pt-1 text-[#234C3C]">
                    <strong>推薦外型：</strong>
                    {accessoryBlueprint.charmsAndPendants.recommendedShapes.join('、')}
                  </div>
                  <div className="text-[#234C3C]">
                    <strong>推薦材質：</strong>
                    {accessoryBlueprint.charmsAndPendants.recommendedMaterials.join('、')}
                  </div>
                </div>

                <div className="rounded-xl bg-[#FDF2F0] border border-[#B33A2B]/25 p-3.5 space-y-1.5">
                  <div className="font-bold text-[#9A281A]">⚠️ 吊飾與墜子務必避開</div>
                  {accessoryBlueprint.charmsAndPendants.avoidMotifs.map((m, i) => (
                    <div key={i} className="text-[#7D261C]">
                      • {m}
                    </div>
                  ))}
                  <p className="pt-1 text-[11px] text-[#7D261C] leading-relaxed">
                    {zodiacGuardian.avoidNote}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#5E5448] space-y-1">
                {accessoryBlueprint.charmsAndPendants.wearingTips.map((t, i) => (
                  <div key={i}>💡 {t}</div>
                ))}
              </div>
            </section>

            {/* 裝飾品與桌面小物 */}
            <section className="lg:col-span-5 paper-card rounded-2xl p-5 space-y-4">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                {accessoryBlueprint.ornamentsAndDecor.title}
              </h3>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#5E5448]">本命最旺配件色票</div>
                <div className="flex flex-wrap gap-1.5">
                  {accessoryBlueprint.ornamentsAndDecor.recommendedColors.map((sw, idx) => (
                    <SwatchPill key={`${sw.name}-${idx}`} swatch={sw} />
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#4A3F32]">
                <div className="font-semibold text-[#5E5448]">具體挑選建議</div>
                {accessoryBlueprint.ornamentsAndDecor.recommendedItems.map((it, idx) => (
                  <div key={idx} className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3 leading-relaxed">
                    {it}
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#FFFBF0] border border-[#E2C285] p-3.5 text-xs text-[#6B4A14] space-y-1.5">
                <div className="font-bold">飾品搭配心法：</div>
                {accessoryBlueprint.ornamentsAndDecor.bridgingTips.map((tip, i) => (
                  <p key={i} className="leading-relaxed">
                    • {tip}
                  </p>
                ))}
              </div>
            </section>
          </div>

          {/* 五行外型 × 材質速查對照卡（解決不知如何看外型與材質） */}
          <section className="paper-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                飾品與服裝「外型幾何 × 材質」五行速查表
              </h3>
              <TermBadge termId="logo-xiangshu" className="text-xs">
                萬物類象解讀
              </TermBadge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(['木', '火', '土', '金', '水'] as WuXing[]).map((el) => {
                const st = WUXING_STYLE_MAP[el];
                const isFav = personProfile.favorableElements.includes(el);
                const isUnfav = personProfile.unfavorableElements.includes(el);
                return (
                  <div
                    key={el}
                    className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                      isFav
                        ? 'border-[#2C6B54] bg-[#EEF7F3]/70'
                        : isUnfav
                          ? 'border-[#E6C5BE] bg-[#FDF7F6]'
                          : 'border-[#E5DAC7] bg-[#FFFDF8]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`rounded border px-2 py-0.5 font-serif-tc font-black ${ELEMENT_BADGE_STYLE[el]}`}>
                        {el}行
                      </span>
                      {isFav && <span className="text-[10px] font-bold text-[#2C6B54]">★ 本命喜用</span>}
                      {isUnfav && <span className="text-[10px] font-bold text-[#B33A2B]">忌神慎用</span>}
                    </div>
                    <div>
                      <div className="font-bold text-[#1F1B16]">外型輪廓</div>
                      <p className="text-[#5E5448]">{st.shapes.join('、')}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#1F1B16]">飾品材質</div>
                      <p className="text-[#5E5448]">{st.jewelryMaterials.slice(0, 4).join('、')}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#1F1B16]">色系代表</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {st.swatches.slice(0, 2).map((s) => (
                          <SwatchPill key={s.name} swatch={s} compact />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ================== 子頁籤 3：品牌 Logo 與單品即時診斷 ================== */}
      {subTab === 'evaluator' && (
        <div className="space-y-6">
          {/* 單品即時評測診斷器 */}
          <section className="paper-card hongshu-border rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-serif-tc text-lg font-black text-[#1F1B16] flex items-center gap-2">
                <Compass className="h-5 w-5 text-[#B33A2B]" />
                逛街選物即時診斷器（衣服／手飾／吊飾／裝飾品）
              </h2>
              <p className="text-xs text-[#5E5448] mt-1">
                看到猶豫不決的衣服、品牌 Logo 或飾品，選好它的顏色、外型、材質與圖騰（或點下方熱門品牌自動帶入），立刻幫你跨學派打分並給出配戴與通關方案！
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* 左側選擇表單 */}
              <div className="lg:col-span-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E5448] mb-1">品項類別</label>
                    <select
                      value={itemCategory}
                      onChange={(e) => {
                        setItemCategory(e.target.value as WardrobeItemCategory);
                        setSelectedBrandId(undefined);
                      }}
                      className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                    >
                      <option value="clothing">衣服／外套／洋裝／包包</option>
                      <option value="bracelet_watch">手飾／手鍊／腕錶／戒指</option>
                      <option value="charm_pendant">吊飾／項鍊／鑰匙圈／掛件</option>
                      <option value="ornament">裝飾品／胸針／領帶絲巾／擺件</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5E5448] mb-1">
                      單品或品牌名稱（選填）
                    </label>
                    <input
                      type="text"
                      value={itemName}
                      onChange={(e) => {
                        setItemName(e.target.value);
                        setSelectedBrandId(undefined);
                      }}
                      placeholder="例如：深藍羊毛大衣、綠幽靈手鍊..."
                      className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* 顏色五行按鈕組 */}
                <div>
                  <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
                    主要顏色所屬五行（點擊選擇）
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {(['木', '火', '土', '金', '水'] as WuXing[]).map((el) => {
                      const active = colorElement === el;
                      const sw = WUXING_STYLE_MAP[el].swatches[0];
                      const colorHint: Record<WuXing, string> = {
                        木: '綠／青',
                        火: '紅／紫／橘',
                        土: '黃／棕／卡其',
                        金: '白／銀／金',
                        水: '黑／深藍',
                      };
                      return (
                        <button
                          key={el}
                          type="button"
                          onClick={() => setColorElement(el)}
                          className={`rounded-xl border p-2 text-center transition cursor-pointer ${
                            active
                              ? 'border-[#B33A2B] bg-[#FAF4E8] ring-2 ring-[#B33A2B]/25'
                              : 'border-[#E2D4BC] bg-white hover:bg-[#FAF5EB]'
                          }`}
                        >
                          <div
                            className="mx-auto h-5 w-5 rounded-full border border-black/15"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <div className="mt-1 font-serif-tc text-xs font-bold text-[#1F1B16]">{el}</div>
                          <div className="text-[10px] text-[#7A6E60]">{colorHint[el]}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E5448] mb-1">
                      外型幾何／Logo 輪廓
                    </label>
                    <select
                      value={shapeStyle}
                      onChange={(e) => setShapeStyle(e.target.value as ShapeStyleId)}
                      className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                    >
                      {(Object.keys(SHAPE_META) as ShapeStyleId[]).map((k) => (
                        <option key={k} value={k}>
                          {SHAPE_META[k].label}（{SHAPE_META[k].element}）
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5E5448] mb-1">
                      布料或飾品材質
                    </label>
                    <select
                      value={materialStyle}
                      onChange={(e) => setMaterialStyle(e.target.value as MaterialStyleId)}
                      className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                    >
                      {(Object.keys(MATERIAL_META) as MaterialStyleId[]).map((k) => (
                        <option key={k} value={k}>
                          {MATERIAL_META[k].label}（{MATERIAL_META[k].element}）
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E5448] mb-1">
                      圖騰／Logo 意象
                    </label>
                    <select
                      value={motifType}
                      onChange={(e) =>
                        setMotifType(e.target.value as (typeof MOTIF_OPTIONS)[number]['id'])
                      }
                      className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                    >
                      {MOTIF_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {motifType === 'animal' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#5E5448] mb-1">
                        動物造型對應生肖
                      </label>
                      <select
                        value={animalZodiac}
                        onChange={(e) => setAnimalZodiac(e.target.value)}
                        className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                      >
                        {ZODIAC_OPTIONS.map((z) => (
                          <option key={z} value={z}>
                            {z === 'none' ? '請選擇動物／生肖' : `${z}（動物造型）`}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* 右側即時診斷分數卡片 */}
              {evalResult && (
                <div className="lg:col-span-6 rounded-2xl border border-[#E2D4BC] bg-[#FAF5EB] p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-[#7A6E60]">{evalResult.itemSummary}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                            evalResult.score >= 85
                              ? 'bg-[#2C6B54] text-white'
                              : evalResult.score >= 70
                                ? 'bg-[#B08439] text-white'
                                : evalResult.score >= 52
                                  ? 'bg-[#6B5F50] text-white'
                                  : 'bg-[#B33A2B] text-white'
                          }`}
                        >
                          {evalResult.tier}
                        </span>
                        <span className="text-xs text-[#5E5448]">
                          主導氣場：<strong>{evalResult.elementBreakdown.dominantElement}行</strong>
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-serif-tc text-3xl font-black text-[#1F1B16] tabular-nums leading-none">
                        {evalResult.score}
                        <span className="text-xs font-normal text-[#7A6E60]"> /100</span>
                      </div>
                    </div>
                  </div>

                  {/* 四維學派分項條 */}
                  <div className="space-y-2">
                    {evalResult.schoolScores.map((s) => {
                      const pct = Math.round((s.score / s.maxScore) * 100);
                      return (
                        <div key={s.school} className="space-y-0.5 text-xs">
                          <div className="flex justify-between">
                            <span className="font-semibold text-[#1F1B16]">{s.school}</span>
                            <span className="text-[#6B5F50] tabular-nums">
                              {s.score} / {s.maxScore}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#E8DEC9] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct >= 75 ? 'bg-[#2C6B54]' : pct >= 55 ? 'bg-[#B08439]' : 'bg-[#B33A2B]'
                              }`}
                              style={{ width: `${Math.max(8, pct)}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-[#7A6E60]">{s.note}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 優點與警示 */}
                  <div className="space-y-2 text-xs">
                    {evalResult.pros.map((p, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[#1F5642]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#2C6B54]" />
                        <span>{p}</span>
                      </div>
                    ))}
                    {evalResult.warnings.map((w, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[#9A281A]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#B33A2B]" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>

                  {/* 配戴建議與通關方案 */}
                  <div className="rounded-xl bg-white border border-[#E5DAC7] p-3 text-xs space-y-1.5">
                    <div className="font-bold text-[#1F1B16]">穿戴方式建議</div>
                    <p className="text-[#4A3F32] leading-relaxed">{evalResult.wearingAdvice}</p>
                    <div className="font-bold text-[#8C5B16] pt-1">通關與加分搭配</div>
                    {evalResult.tongGuanSolutions.map((sol, i) => (
                      <p key={i} className="text-[#5A4423] leading-relaxed">
                        • {sol}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 常見品牌 Logo 契合度排行資料庫 */}
          <section className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#B08439]" />
                  常見服飾與精品品牌 Logo 個人契合度排行（共 {result.brandMatches.length} 品牌）
                </h3>
                <p className="text-xs text-[#6B5F50] mt-0.5">
                  已依「{personProfile.name}」的八字喜用【{personProfile.favorableElements.join('、')}】與屬「{personProfile.zodiac}」生肖合沖自動排序；點任一品牌可帶入上方自訂不同顏色單品測試！
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7D6D]" />
                <input
                  type="text"
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                  placeholder="搜尋品牌名、動物或關鍵字（如：Nike、馬、鱷魚、四葉草、Rolex...）"
                  className="w-full rounded-xl border border-[#DDD0BA] bg-white pl-9 pr-3 py-2 text-xs focus:border-[#B33A2B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['全部', '運動休閒', '日常服飾', '輕奢精品', '珠寶腕錶'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBrandCategory(cat)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                      brandCategory === cat
                        ? 'bg-[#B33A2B] text-white'
                        : 'bg-[#F3ECE0] text-[#5E5448] hover:bg-[#E8DEC9]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredBrands.map((m) => {
                const isTop = m.verdict === '極佳契合';
                const isWarn = m.verdict === '須留意化解';
                return (
                  <div
                    key={m.brand.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 ${
                      isTop
                        ? 'border-[#2C6B54]/45 bg-[#EEF7F3]/50'
                        : isWarn
                          ? 'border-[#B33A2B]/35 bg-[#FDF5F3]'
                          : 'border-[#E5DAC7] bg-[#FFFDF8]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-[#7A6E60]">
                            {m.brand.category} ・ {m.brand.styleTag}
                          </div>
                          <h4 className="font-serif-tc text-sm font-black text-[#1F1B16]">
                            {m.brand.name}
                          </h4>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                              isTop
                                ? 'bg-[#2C6B54] text-white'
                                : m.verdict === '加分推薦'
                                  ? 'bg-[#B08439] text-white'
                                  : isWarn
                                    ? 'bg-[#B33A2B] text-white'
                                    : 'bg-[#E8DEC9] text-[#5A4423]'
                            }`}
                          >
                            {m.score}分・{m.verdict}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 text-[11px]">
                        {m.brand.primaryElements.map((el) => (
                          <span
                            key={el}
                            className={`rounded border px-1.5 py-0.5 font-semibold ${ELEMENT_BADGE_STYLE[el]}`}
                          >
                            {el}
                          </span>
                        ))}
                        {m.brand.animalZodiac && (
                          <span className="rounded bg-[#FAF4E8] border border-[#DFD1B8] px-1.5 py-0.5 font-semibold text-[#6B4A14]">
                            動物象：{m.brand.animalZodiac}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#5E5448] leading-relaxed">
                        <strong>Logo 拆解：</strong>
                        {m.brand.logoDesc}。{m.brand.symbolMeaning}
                      </p>

                      {m.reasons.map((r, i) => (
                        <div key={i} className="text-[11px] text-[#1F5642] leading-snug">
                          ✓ {r}
                        </div>
                      ))}
                      {m.cautions.map((c, i) => (
                        <div key={i} className="text-[11px] text-[#9A281A] font-medium leading-snug">
                          ⚠ {c}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-black/5 space-y-2">
                      <p className="text-[11px] text-[#6B5F50] leading-snug">
                        <strong>挑選撇步：</strong>
                        {m.stylingTip}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleLoadBrandIntoEvaluator(m.brand)}
                        className="w-full rounded-xl border border-[#DFD1B8] bg-white py-1.5 text-[11px] font-bold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] transition cursor-pointer"
                      >
                        帶入上方單品診斷器微調顏色／材質
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ================== 子頁籤 4：五大跨學派方法總覽 ================== */}
      {subTab === 'schools' && (
        <div className="space-y-6">
          {/* 生命靈數 & 色彩心理亮點卡 */}
          <section className="paper-card hongshu-border rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B33A2B]">
                <Sparkles className="h-4 w-4" />
                中西跨派補充：西方畢達哥拉斯「生命靈數色彩」× 印度脈輪
              </div>
              <h2 className="font-serif-tc text-xl font-black text-[#1F1B16]">
                {personProfile.name} 是【{lifePath.number} 號人】
                {lifePath.masterNumber && (
                  <span className="ml-2 text-sm text-[#B08439]">
                    （具大師數 {lifePath.masterNumber} 潛能）
                  </span>
                )}
                — {lifePath.archetype}
              </h2>
              <p className="text-xs text-[#4A3F32] leading-relaxed">{lifePath.accessoryTip}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#5E5448]">天賦代表色：</span>
                {lifePath.luckyColors.map((sw) => (
                  <SwatchPill key={sw.name} swatch={sw} />
                ))}
                <span className="text-xs font-semibold text-[#5E5448] ml-1">平衡調和色：</span>
                {lifePath.balanceColors.map((sw) => (
                  <SwatchPill key={sw.name} swatch={sw} />
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#FAF4E8] border border-[#DFD1B8] p-4 space-y-2 text-xs">
              <div className="font-bold text-[#8C5B16]">靈數幸運幾何輪廓</div>
              <div className="flex flex-wrap gap-1.5">
                {lifePath.luckyShapes.map((sh) => (
                  <span
                    key={sh}
                    className="rounded-lg bg-white border border-[#E5DAC7] px-2.5 py-1 font-semibold text-[#1F1B16]"
                  >
                    {sh}
                  </span>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E5DAC7]">
                <div className="font-bold text-[#8C5B16]">
                  當前場合對應脈輪：{result.occasionGuide.chakraName}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {result.occasionGuide.chakraColors.map((sw) => (
                    <SwatchPill key={sw.name} swatch={sw} compact />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 五大實效學派完整個人報告 */}
          <div className="space-y-4">
            {result.schoolReports.map((sc) => (
              <article key={sc.id} className="paper-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#B33A2B]">
                        {sc.originTag}
                      </span>
                      <span className="text-xs font-semibold text-[#B08439]">
                        {sc.effectivenessRating}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif-tc text-lg font-black text-[#1F1B16]">
                      {sc.schoolName}
                    </h3>
                  </div>
                  {sc.termId && (
                    <TermBadge termId={sc.termId} className="text-xs">
                      展開百科詳解
                    </TermBadge>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3.5 space-y-1">
                    <div className="font-bold text-[#5A4423]">核心方法與適用痛點</div>
                    <p className="text-[#4A3F32] leading-relaxed">
                      <strong>最擅長解決：</strong>
                      {sc.bestFor}
                    </p>
                    <p className="text-[#5E5448] leading-relaxed">{sc.corePrinciple}</p>
                  </div>

                  <div className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 p-3.5 space-y-1">
                    <div className="font-bold text-[#1B523D]">您的個人演算結論</div>
                    <p className="text-[#1F4A3A] leading-relaxed">{sc.personalConclusion}</p>
                  </div>
                </div>

                <div className="text-xs text-[#4A3F32] space-y-1 pt-1">
                  {sc.actionableTips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#2C6B54]" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* 多學派取捨不打架心法 */}
          <section className="paper-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
              五大門派實務整合：意見不同時如何取捨（不打架心法）
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {result.integrationRules.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl border border-[#E5DAC7] bg-[#FAF5EB] p-4 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-tc text-sm font-bold text-[#1F1B16]">
                      {rule.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#B08439]/15 px-2 py-0.5 text-[10px] font-bold text-[#8C5B16]">
                      {rule.priority}
                    </span>
                  </div>
                  <p className="text-[#4A3F32] leading-relaxed">{rule.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
