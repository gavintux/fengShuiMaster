import React, { useEffect, useState } from 'react';
import {
  analyzePhoneAdvisor,
  analyzePlates,
  PHONE_GOAL_LABELS,
  WUXING_STYLE_MAP,
} from '@fengshui/shared';
import type {
  PhoneAdvisorResult,
  PhoneGoal,
  PlateAnalysisResult,
  PlateScoreResult,
  WuXing,
} from '@fengshui/shared';
import {
  AlertTriangle,
  BookmarkCheck,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

const TIER_CLASS: Record<PlateScoreResult['tier'], string> = {
  上上大吉: 'bg-[#B33A2B] text-white',
  上吉: 'bg-[#2C6B54] text-white',
  中吉: 'bg-[#B08439] text-white',
  平: 'bg-[#EDE5D6] text-[#4E453B]',
  慎選: 'bg-[#FBECE9] text-[#9C2B1E] border border-[#B33A2B]/30',
};

const ELEMENT_BADGE_CLASS: Record<WuXing, string> = {
  木: 'bg-[#2F6B4F]/12 text-[#1F563D] border-[#2F6B4F]/25',
  火: 'bg-[#B83B2A]/12 text-[#912618] border-[#B83B2A]/25',
  土: 'bg-[#A67C37]/15 text-[#75531B] border-[#A67C37]/30',
  金: 'bg-[#7A7D82]/15 text-[#494C52] border-[#7A7D82]/30',
  水: 'bg-[#254E70]/12 text-[#1A3A56] border-[#254E70]/25',
};

const CAR_DEFAULT_CANDIDATES = 'BKD-1419\nBKD-1319\nBKD-6789\nBKD-3913\nBKD-1812\nBKD-7924';
const PHONE_DEFAULT_CANDIDATES =
  '0912-141-319\n0988-678-913\n0932-391-419\n0921-791-812\n0966-131-419\n0919-687-813';

export const PlatePage: React.FC = () => {
  const { person, profile } = useProfile();

  const [mode, setMode] = useState<'range' | 'candidates'>('range');
  const [purpose, setPurpose] = useState<'car' | 'phone' | 'general'>('car');
  const [prefix, setPrefix] = useState('BKD');
  const [digitLength, setDigitLength] = useState<3 | 4 | 6>(4);
  const [rangeStart, setRangeStart] = useState(1300);
  const [rangeEnd, setRangeEnd] = useState(1500);
  const [candidatesText, setCandidatesText] = useState(CAR_DEFAULT_CANDIDATES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlateAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  // 手機購機顧問專屬狀態（通訊行實戰）
  const [phoneGoal, setPhoneGoal] = useState<PhoneGoal>('balanced');
  const [inStockBodyColor, setInStockBodyColor] = useState<WuXing>(
    profile.unfavorableElements[0] ?? '水',
  );
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [copiedSalesText, setCopiedSalesText] = useState(false);
  const [savedPhoneAdvisor, setSavedPhoneAdvisor] = useState(false);
  const [phoneAdvisor, setPhoneAdvisor] = useState<PhoneAdvisorResult>(() =>
    analyzePhoneAdvisor({
      person,
      goal: 'balanced',
      inStockBodyColorElement: profile.unfavorableElements[0] ?? '水',
    }),
  );

  useEffect(() => {
    if (purpose !== 'phone') return;
    setSavedPhoneAdvisor(false);
    const localRes = analyzePhoneAdvisor({
      person,
      goal: phoneGoal,
      inStockBodyColorElement: inStockBodyColor,
    });
    setPhoneAdvisor(localRes);
    api
      .analyzePhoneAdvisor({
        person,
        goal: phoneGoal,
        inStockBodyColorElement: inStockBodyColor,
      })
      .then(setPhoneAdvisor)
      .catch(() => {
        // fallback to local
      });
  }, [person, purpose, phoneGoal, inStockBodyColor]);

  const handlePurposeChange = (next: 'car' | 'phone' | 'general') => {
    setPurpose(next);
    setResult(null);
    setError(null);
    setSavedNotice(false);
    if (next === 'phone') {
      setMode('candidates');
      setPrefix('091234');
      if (candidatesText === CAR_DEFAULT_CANDIDATES) {
        setCandidatesText(PHONE_DEFAULT_CANDIDATES);
      }
    } else if (next === 'car') {
      setPrefix('BKD');
      if (candidatesText === PHONE_DEFAULT_CANDIDATES) {
        setCandidatesText(CAR_DEFAULT_CANDIDATES);
      }
    } else {
      setPrefix('');
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const candidates = candidatesText
        .split(/[\n,，、;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const req = {
        person,
        mode,
        purpose,
        prefix: prefix.trim() || undefined,
        digitLength,
        rangeStart: Number(rangeStart),
        rangeEnd: Number(rangeEnd),
        candidates: mode === 'candidates' ? candidates : undefined,
        limit: 30,
        phoneGoal: purpose === 'phone' ? phoneGoal : undefined,
      };

      try {
        const data = await api.analyzePlates(req);
        setResult(data);
      } catch {
        setResult(analyzePlates(req));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopySalesText = async () => {
    let text = phoneAdvisor.salesCopyText;
    if (result && result.purpose === 'phone' && result.results.length > 0) {
      const top3 = result.results
        .slice(0, 3)
        .map((r, i) => `${i + 1}. ${r.plate}（${r.totalScore}分・${r.tier}）`)
        .join('\n');
      text += `\n\n🏆 本次候選門號精選排行：\n${top3}`;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSalesText(true);
      setTimeout(() => setCopiedSalesText(false), 2500);
    } catch {
      // ignore clipboard error
    }
  };

  const handleSavePhoneAdvisor = async () => {
    const topBrand = phoneAdvisor.brandRecommendations[0];
    const topColor = phoneAdvisor.colorRecommendations[0];
    await api.createRecord({
      module: 'plate',
      title: `${phoneAdvisor.personProfile.name}・手機購機與門號選配（${phoneAdvisor.goalLabel.split('（')[0]}）`,
      summary: `首選品牌：${topBrand.brand.name}(${topBrand.score}分)｜開運機身色：${topColor.marketingNames.slice(0, 3).join('、')}｜黃金尾碼：${phoneAdvisor.luckyTailKeywords[0].pattern}`,
      payload: {
        type: 'phone-advisor',
        goal: phoneGoal,
        topBrands: phoneAdvisor.brandRecommendations.slice(0, 3),
        caseRescuePlan: phoneAdvisor.caseRescuePlan,
      },
    });
    setSavedPhoneAdvisor(true);
  };

  const handleSave = async () => {
    if (!result) return;
    const top5 = result.results
      .slice(0, 5)
      .map((r) => `${r.plate}(${r.totalScore}分・${r.tier})`)
      .join('、');
    const modeLabel =
      purpose === 'phone'
        ? mode === 'range'
          ? `門號 ${prefix ? `${prefix}-` : ''}${rangeStart}~${rangeEnd}`
          : '手機門號比對'
        : mode === 'range'
          ? `${prefix ? `${prefix}-` : ''}${rangeStart}~${rangeEnd}`
          : '自訂清單';

    await api.createRecord({
      module: 'plate',
      title: `${result.personProfile.name}・${purpose === 'phone' ? '手機門號選號' : '游年星訣選號'}（${modeLabel}）`,
      summary: `優先推薦：${top5}`,
      payload: { mode, purpose, prefix, phoneGoal, topResults: result.results.slice(0, 10) },
    });
    setSavedNotice(true);
  };

  const visibleBrands = showAllBrands
    ? phoneAdvisor.brandRecommendations
    : phoneAdvisor.brandRecommendations.slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
          {purpose === 'phone' ? (
            <Smartphone className="h-6 w-6 text-[#2C6B54]" />
          ) : (
            <Car className="h-6 w-6 text-[#2C6B54]" />
          )}
          游年星訣・車牌／手機購機與選號系統
        </h1>
        <p className="mt-1 text-sm text-[#5E5448]">
          雙軌整合{' '}
          <TermBadge termId="younian-plate">八星數字磁場（游年星訣）</TermBadge> 與{' '}
          <TermBadge termId="bagua-basics">號碼起八卦對照個人三元命卦</TermBadge>
          ；切換「手機購機與門號」更提供通訊行一站式{' '}
          <strong className="text-[#1F1B16]">命格品牌排行、開運機身色、缺貨保護殼通關與黃金門號選配</strong>！
        </p>
      </div>

      <PersonFormBar compact />

      {/* 頂部核心用途切換卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            id: 'car' as const,
            title: '汽機車車牌選號',
            desc: '監理站號段掃描、避五鬼絕命車關',
            icon: Car,
          },
          {
            id: 'phone' as const,
            title: '手機購機與門號選配',
            desc: '品牌＋機身色＋保護殼通關＋09門號',
            icon: Smartphone,
            badge: '通訊行實戰',
          },
          {
            id: 'general' as const,
            title: '一般幸運數／密碼',
            desc: '3／4／6 位數開運數字與分機選號',
            icon: Hash,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = purpose === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePurposeChange(item.id)}
              className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                active
                  ? 'border-[#2C6B54] bg-[#2C6B54] text-white shadow-sm'
                  : 'border-[#DFD1B8] bg-[#FFFDF8] text-[#1F1B16] hover:border-[#2C6B54]/60 hover:bg-[#FAF4E8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-[#2C6B54]'}`} />
                  <span className="font-serif-tc text-sm font-black">{item.title}</span>
                </div>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-[#B33A2B]/12 text-[#B33A2B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <div className={`mt-1 text-[11px] ${active ? 'text-white/85' : 'text-[#6B5F50]'}`}>
                {item.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* ================== 手機購機專屬顧問面板（通訊行實戰） ================== */}
      {purpose === 'phone' && (
        <div className="space-y-5">
          {/* 頂部目標選擇與 LINE 一鍵複製列 */}
          <section className="paper-card hongshu-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B33A2B]">
                  <Smartphone className="h-4 w-4" />
                  通訊行一站式命理購機顧問
                </div>
                <h2 className="mt-1 font-serif-tc text-lg font-black text-[#1F1B16]">
                  為「{phoneAdvisor.personProfile.name}」量身挑選：最適合的手機品牌、機身色與開運門號
                </h2>
                <p className="text-xs text-[#5E5448] mt-0.5">
                  本命 <strong>{phoneAdvisor.personProfile.kuaTrigram}命</strong>・屬
                  <strong>{phoneAdvisor.personProfile.zodiac}</strong>・喜用五行【
                  <strong className="text-[#2C6B54]">
                    {phoneAdvisor.personProfile.favorableElements.join('、')}
                  </strong>
                  】（忌：{phoneAdvisor.personProfile.unfavorableElements.join('、')}）
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopySalesText}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C6B54] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#235744] transition cursor-pointer"
                >
                  {copiedSalesText ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedSalesText ? '已複製！可直接貼到 LINE' : '複製 LINE 購機建議給客人'}
                </button>
                <button
                  type="button"
                  onClick={handleSavePhoneAdvisor}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C3A7] bg-white px-3 py-2 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  {savedPhoneAdvisor ? '已收藏購機方案' : '收藏購機方案'}
                </button>
              </div>
            </div>

            {/* 換機開運目標 */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5E5448]">
                客人本次換機／換門號的主要願望（同步調整品牌與門號權重）：
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PHONE_GOAL_LABELS) as PhoneGoal[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setPhoneGoal(g)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      phoneGoal === g
                        ? 'bg-[#B33A2B] text-white shadow-sm'
                        : 'bg-[#F4ECE0] text-[#4A3F32] hover:bg-[#E9DEC9]'
                    }`}
                  >
                    {PHONE_GOAL_LABELS[g].label.split('（')[0]}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#7A6E60]">{PHONE_GOAL_LABELS[phoneGoal].shortDesc}</p>
            </div>
          </section>

          {/* Step 1：最適合命格的手機品牌排行 */}
          <section className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#B08439]" />
                  一、手機品牌命格契合排行（五行 Logo × 機身設計 × 換機目標）
                </h3>
                <p className="text-xs text-[#6B5F50] mt-0.5">
                  收錄台灣通訊行 11 大主流手機品牌，協助猶豫不決的客人快速縮小品牌範圍。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllBrands(!showAllBrands)}
                className="rounded-lg border border-[#D4C3A7] bg-[#FAF4E8] px-3 py-1 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
              >
                {showAllBrands
                  ? '收合為前 6 名'
                  : `展開全部 ${phoneAdvisor.brandRecommendations.length} 個品牌`}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {visibleBrands.map((rec, idx) => {
                const isTop = rec.tier === '命格首選';
                const isWarn = rec.tier === '宜靠機色／殼調和';
                return (
                  <div
                    key={rec.brand.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between space-y-2.5 ${
                      isTop
                        ? 'border-[#2C6B54]/45 bg-[#EEF7F3]/55'
                        : isWarn
                          ? 'border-[#E6C5BE] bg-[#FDF7F6]'
                          : 'border-[#E5DAC7] bg-[#FFFDF8]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-bold text-[#8C6429]">
                            #{idx + 1} ・ {rec.brand.flagshipExamples}
                          </div>
                          <h4 className="font-serif-tc text-sm font-black text-[#1F1B16]">
                            {rec.brand.name}
                          </h4>
                        </div>
                        <span
                          className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                            isTop
                              ? 'bg-[#2C6B54] text-white'
                              : rec.tier === '相當合拍'
                                ? 'bg-[#B08439] text-white'
                                : isWarn
                                  ? 'bg-[#B33A2B]/15 text-[#9A281A]'
                                  : 'bg-[#ECE2D0] text-[#5A4423]'
                          }`}
                        >
                          {rec.score}分・{rec.tier}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {rec.brand.primaryElements.map((el) => (
                          <span
                            key={el}
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${ELEMENT_BADGE_CLASS[el]}`}
                          >
                            {el}行
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] text-[#5E5448] leading-relaxed">
                        {rec.brand.logoAndDesignDesc}。{rec.brand.originVibe}。
                      </p>

                      {rec.reasons.map((r, i) => (
                        <div key={i} className="text-[11px] text-[#1F5642] leading-snug">
                          ✓ {r}
                        </div>
                      ))}
                      {rec.cautions.map((c, i) => (
                        <div key={i} className="text-[11px] text-[#9A281A] leading-snug">
                          ⚠ {c}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-black/5 text-[11px] text-[#5A4423] font-medium">
                      💡 {rec.suggestedColorNote}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Step 2：機身顏色選擇 ＋ 門市現貨「保護殼五行通關救星」 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-6 paper-card rounded-2xl p-5 space-y-3.5">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#B33A2B]" />
                二、命格機身顏色首選與避諱對照
              </h3>
              <div className="space-y-2.5">
                {phoneAdvisor.colorRecommendations.map((c) => {
                  const isBest = c.status === '本命最旺首選';
                  const isAvoid = c.status.includes('忌神');
                  return (
                    <div
                      key={c.element}
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        isBest
                          ? 'border-[#2C6B54]/40 bg-[#EEF7F3]/70'
                          : isAvoid
                            ? 'border-[#E6C5BE] bg-[#FDF6F5]'
                            : 'border-[#E5DAC7] bg-[#FAF5EB]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-serif-tc font-black ${ELEMENT_BADGE_CLASS[c.element]}`}
                          >
                            {c.element}行色系
                          </span>
                          <span className="flex items-center gap-1">
                            {c.swatches.slice(0, 3).map((sw) => (
                              <span
                                key={sw.name}
                                title={sw.name}
                                className="h-3.5 w-3.5 rounded-full border border-black/15"
                                style={{ backgroundColor: sw.hex }}
                              />
                            ))}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isBest
                              ? 'bg-[#2C6B54] text-white'
                              : isAvoid
                                ? 'bg-[#B33A2B] text-white'
                                : 'bg-[#E8DEC9] text-[#5A4423]'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <div className="font-semibold text-[#1F1B16]">
                        常見實機色：{c.marketingNames.join('、')}
                      </div>
                      {c.caseBridgeTip && (
                        <div className="text-[11px] text-[#8C5B16] leading-relaxed">
                          💡 {c.caseBridgeTip}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 門市缺貨／實機色通關保護殼調配器 */}
            <section className="lg:col-span-6 paper-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#2C6B54]" />
                  門市現貨神助攻：保護殼・掛繩・桌布通關調配
                </h3>
                <TermBadge termId="wuxing-tongguan" className="text-xs">
                  五行通關
                </TermBadge>
              </div>
              <p className="text-xs text-[#5E5448]">
                客人想買的熱門色缺貨，或該機型只有黑／白／鈦金？點選「現場實機顏色」，立刻幫客人配出最旺運的保護殼與掛繩組合：
              </p>

              <div className="grid grid-cols-5 gap-1.5">
                {(['木', '火', '土', '金', '水'] as WuXing[]).map((el) => {
                  const active = inStockBodyColor === el;
                  const shortHint: Record<WuXing, string> = {
                    木: '綠／青',
                    火: '紅／紫／粉',
                    土: '沙漠金／棕',
                    金: '原色鈦／白',
                    水: '黑／深藍',
                  };
                  return (
                    <button
                      key={el}
                      type="button"
                      onClick={() => setInStockBodyColor(el)}
                      className={`rounded-xl border p-2 text-center transition cursor-pointer ${
                        active
                          ? 'border-[#B33A2B] bg-[#FAF4E8] ring-2 ring-[#B33A2B]/20'
                          : 'border-[#E2D4BC] bg-white hover:bg-[#FAF5EB]'
                      }`}
                    >
                      <div
                        className="mx-auto h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: WUXING_STYLE_MAP[el].swatches[0].hex }}
                      />
                      <div className="mt-1 font-serif-tc text-xs font-bold text-[#1F1B16]">{el}色機</div>
                      <div className="text-[10px] text-[#7A6E60] leading-tight">{shortHint[el]}</div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#DFD1B8] bg-[#FAF5EB] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1F1B16]">
                    現場實機：{phoneAdvisor.caseRescuePlan.bodyColorLabel}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      phoneAdvisor.caseRescuePlan.isFavorableBody
                        ? 'bg-[#2C6B54] text-white'
                        : phoneAdvisor.caseRescuePlan.isUnfavorableBody
                          ? 'bg-[#B08439] text-white'
                          : 'bg-[#6B5F50] text-white'
                    }`}
                  >
                    {phoneAdvisor.caseRescuePlan.isFavorableBody
                      ? '本命喜用色・直接加乘'
                      : phoneAdvisor.caseRescuePlan.isUnfavorableBody
                        ? '需靠保護殼通關化解'
                        : '中性機色・以殼補旺'}
                  </span>
                </div>

                <p className="text-[#4A3F32] leading-relaxed">
                  {phoneAdvisor.caseRescuePlan.explanation}
                </p>

                <div className="rounded-xl bg-white border border-[#E5DAC7] p-3 space-y-1.5">
                  <div>
                    <strong className="text-[#2C6B54]">推薦保護殼色系（{phoneAdvisor.caseRescuePlan.recommendedCaseElement}行）：</strong>
                    <span className="font-bold text-[#1F1B16]">
                      {phoneAdvisor.caseRescuePlan.recommendedCaseColors.join('、')}
                    </span>
                  </div>
                  <div className="text-[#5E5448]">
                    <strong>推薦材質：</strong>
                    {phoneAdvisor.caseRescuePlan.recommendedCaseMaterial}
                  </div>
                  <div className="text-[#5E5448]">
                    <strong>掛繩／吊飾：</strong>
                    {phoneAdvisor.caseRescuePlan.lanyardCharmTip}
                  </div>
                  <div className="text-[#5E5448]">
                    <strong>開運桌布：</strong>
                    {phoneAdvisor.caseRescuePlan.wallpaperTip}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Step 3：電信系統挑號「黃金尾數關鍵字」速查 */}
          <section className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                  三、電信選號系統「黃金尾數搜尋關鍵字」（{phoneAdvisor.goalLabel.split('（')[0]}）
                </h3>
                <p className="text-xs text-[#6B5F50] mt-0.5">
                  店員可直接將下列尾數輸入中華／台哥大／遠傳選號系統篩選，再把查到的門號貼到下方精準評分排行！
                </p>
              </div>
              <span className="rounded-full bg-[#FAF4E8] border border-[#DFD1B8] px-3 py-1 text-xs font-semibold text-[#5A4423]">
                個人喜用單碼尾數：{phoneAdvisor.luckySingleDigits.join('、')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {phoneAdvisor.luckyTailKeywords.map((kw) => (
                <div
                  key={kw.pattern}
                  className="rounded-xl border border-[#2C6B54]/25 bg-[#EEF7F3]/60 p-3.5 space-y-1 text-xs"
                >
                  <div className="font-mono text-base font-black text-[#1B523D] tracking-wide">
                    {kw.pattern}
                  </div>
                  <div className="font-bold text-[#2C6B54]">{kw.starsLabel}</div>
                  <p className="text-[#4A3F32] leading-relaxed">{kw.benefit}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
              <div className="rounded-xl bg-[#FDF2F0] border border-[#B33A2B]/20 p-3.5 space-y-1 text-[#7D261C]">
                <div className="font-bold text-[#9A281A]">⚠️ 手機門號尾數四大避雷</div>
                {phoneAdvisor.avoidTailPatterns.map((av, idx) => (
                  <div key={idx}>• {av}</div>
                ))}
              </div>
              <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3.5 space-y-1 text-[#4A3F32]">
                <div className="font-bold text-[#8C5B16]">✨ 通訊行交機開運小撇步</div>
                {phoneAdvisor.accessoryTips.map((tip, idx) => (
                  <div key={idx}>• {tip}</div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================== 號碼掃描與候選比對表單 ================== */}
      <form onSubmit={handleAnalyze} className="paper-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
            {purpose === 'phone'
              ? '四、手機門號即時評分與排行（支援 09XX-XXX-XXX 或後 4/6 碼）'
              : '游年星訣號碼掃描與比對設定'}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('candidates')}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                mode === 'candidates'
                  ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                  : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
              }`}
            >
              {purpose === 'phone' ? '貼上通訊行候選門號比對' : '輸入候選號碼比對'}
            </button>
            <button
              type="button"
              onClick={() => setMode('range')}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                mode === 'range'
                  ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                  : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
              }`}
            >
              {purpose === 'phone' ? '門號尾數區間批次掃描' : '號段區間批次掃描'}
            </button>
          </div>
        </div>

        {mode === 'range' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
                {purpose === 'phone'
                  ? '門號前綴數字（選填，如 091234）'
                  : '車牌英文前綴（選填，如 BKD / ABC）'}
              </label>
              <input
                type="text"
                maxLength={purpose === 'phone' ? 8 : 6}
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                placeholder={purpose === 'phone' ? '例如：091234' : '例如：BKD'}
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-mono uppercase focus:border-[#B33A2B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
                {purpose === 'phone' ? '掃描尾數位數' : '數字位數'}
              </label>
              <select
                value={digitLength}
                onChange={(e) => setDigitLength(Number(e.target.value) as 3 | 4 | 6)}
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
              >
                <option value={3}>3 位數（如 168）</option>
                <option value={4}>
                  {purpose === 'phone'
                    ? '4 位數（手機後 4 碼，如 1419）'
                    : '4 位數（台灣新式車牌，如 1419）'}
                </option>
                <option value={6}>
                  {purpose === 'phone' ? '6 位數（手機後 6 碼，如 131419）' : '6 位數（如 131419）'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">起始號碼</label>
              <input
                type="number"
                min={0}
                max={999999}
                value={rangeStart}
                onChange={(e) => setRangeStart(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-mono focus:border-[#B33A2B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
                結束號碼（單次最多掃 5000 組）
              </label>
              <input
                type="number"
                min={0}
                max={999999}
                value={rangeEnd}
                onChange={(e) => setRangeEnd(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-mono focus:border-[#B33A2B] focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
              {purpose === 'phone'
                ? '貼上候選手機門號（每行一組，支援完整 10 碼如 0912-141-319 或純輸入尾數 4/6 碼；10 碼台灣門號自動略過電信字頭 09 精算後 8 碼！）'
                : '輸入候選車牌或數字（每行一組，或以逗號分隔；可含英文字母如 BKD-1419）'}
            </label>
            <textarea
              rows={4}
              value={candidatesText}
              onChange={(e) => setCandidatesText(e.target.value)}
              placeholder={
                purpose === 'phone'
                  ? '例如：\n0912-141-319\n0988-678-913\n0932-391-419'
                  : '例如：\nBKD-1419\nBKD-6891\n3913\n1812'
              }
              className="w-full rounded-xl border border-[#DDD0BA] bg-white p-3 text-sm font-mono focus:border-[#B33A2B] focus:outline-none"
            />
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-[#FBECE9] border border-[#B33A2B]/30 px-4 py-2 text-xs text-[#9C2B1E]">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[#6B5F50]">
            {purpose === 'car'
              ? '車牌模式已自動加強行車安全權重：嚴格把關「五鬼／絕命」收尾車關煞氣。'
              : purpose === 'phone'
                ? `手機門號模式（${PHONE_GOAL_LABELS[phoneGoal].label.split('（')[0]}）：台灣 09 開頭 10 碼自動略過固定字頭 09，精算後 8 碼八星磁場（60%）＋ 命卦游年（40%）。`
                : '綜合評估八星數字磁場（60%）＋ 號碼起卦對照本命卦游年（40%）。'}
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B33A2B] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#972E21] disabled:opacity-60 transition cursor-pointer"
          >
            <Hash className="h-4 w-4" />
            {loading
              ? '游年星訣演算中...'
              : purpose === 'phone'
                ? '開始精算門號排行'
                : '開始分析與優先排行'}
          </button>
        </div>
      </form>

      {/* 選號排行榜 */}
      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF4E8] border border-[#E2D3BA] px-5 py-3.5">
            <div className="text-sm text-[#1F1B16]">
              已為 <strong>{result.personProfile.name}</strong>（{result.personProfile.kuaTrigram}命・喜用{' '}
              {result.personProfile.favorableElements.join('、')}）掃描{' '}
              <strong>{result.scannedCount}</strong> 組號碼，以下依綜合評分呈現前{' '}
              <strong>{result.results.length}</strong> 名：
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C3A7] bg-white px-3 py-1.5 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              {savedNotice ? '已收藏本次選號' : '收藏選號排行'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {result.results.map((item, idx) => (
              <article
                key={item.plate}
                className={`paper-card rounded-2xl p-5 space-y-3.5 ${
                  idx === 0 ? 'hongshu-border' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF4E8] border border-[#DFD1B8] font-serif-tc text-sm font-black text-[#8C6429]">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-2xl font-black tracking-wider text-[#1F1B16]">
                          {item.plate}
                        </span>
                        <span className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${TIER_CLASS[item.tier]}`}>
                          {item.tier}
                        </span>
                      </div>
                      <p className="text-xs text-[#5E5448] mt-0.5">{item.overallComment}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-center">
                    <div>
                      <div className="text-[10px] text-[#7A6E60]">八星磁場</div>
                      <div className="font-serif-tc text-base font-bold text-[#2C6B54]">
                        {item.magneticScore}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7A6E60]">命卦游年</div>
                      <div className="font-serif-tc text-base font-bold text-[#B08439]">
                        {item.guaScore}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF4E8] border border-[#DFD1B8] px-3.5 py-1.5">
                      <div className="text-[10px] text-[#7A6E60]">綜合評分</div>
                      <div className="font-serif-tc text-2xl font-black text-[#B33A2B] leading-none">
                        {item.totalScore}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 八星數字磁場逐步拆解 */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#5E5448]">
                    游年八星數字磁場拆解
                    {purpose === 'phone' && item.digits.length === 10 && item.digits.startsWith('09')
                      ? '（已自動略過固定電信字頭 09，精算個人後 8 碼）'
                      : ''}
                    ：
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.pairs.map((p, pIdx) => (
                      <div
                        key={pIdx}
                        className={`rounded-xl border px-3 py-1.5 text-xs ${
                          p.nature === '吉'
                            ? 'bg-[#EEF7F3] border-[#2C6B54]/30 text-[#1B523D]'
                            : 'bg-[#FDF2F0] border-[#B33A2B]/30 text-[#9C2B1E]'
                        }`}
                        title={p.meaning}
                      >
                        <span className="font-mono font-bold mr-1.5">{p.raw}</span>
                        <span className="font-serif-tc font-bold">{p.star}</span>
                        <span className="ml-1 text-[10px] opacity-80">
                          ({p.level}級{p.hasFiveAmplifier ? '・5強化' : ''}
                          {p.hasZeroHidden ? '・0隱伏' : ''})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 號碼起卦對照命卦 */}
                <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] px-4 py-2.5 text-xs text-[#3C332A] flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-[#B08439] shrink-0 mt-0.5" />
                  <span>{item.guaAnalysis.summary}</span>
                </div>

                {/* 制化加分與警訊 */}
                {(item.resolutions.length > 0 || item.warnings.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {item.resolutions.map((res, rIdx) => (
                      <div
                        key={rIdx}
                        className="rounded-lg bg-[#F2FAF6] border border-[#2C6B54]/20 px-3 py-2 text-[#1F5642] flex items-start gap-2"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{res}</span>
                      </div>
                    ))}
                    {item.warnings.map((w, wIdx) => (
                      <div
                        key={wIdx}
                        className="rounded-lg bg-[#FDF2F0] border border-[#B33A2B]/25 px-3 py-2 text-[#9C2B1E] flex items-start gap-2"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
