import React, { useEffect, useState } from 'react';
import { DIRECTION_ORDER, MOUNTAINS_24 } from '@fengshui/shared';
import type { Direction8, OfficeAnalysisResult, OfficeRequest } from '@fengshui/shared';
import {
  AlertTriangle,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Compass,
  Sparkles,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { FloorPlanGrid, type FloorCellData } from '../components/FloorPlanGrid';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

export const OfficePage: React.FC = () => {
  const { person } = useProfile();

  const [roomSittingMountain, setRoomSittingMountain] = useState('乾');
  const [doorDirection, setDoorDirection] = useState<Direction8>('東南');
  const [windowDirection, setWindowDirection] = useState<Direction8 | ''>('正南');
  const [roleType, setRoleType] = useState<NonNullable<OfficeRequest['roleType']>>('executive');
  const [result, setResult] = useState<OfficeAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSavedNotice(false);
    api
      .analyzeOffice({
        roomSittingMountain,
        doorDirection,
        windowDirection: windowDirection || undefined,
        person,
        roleType,
      })
      .then(setResult)
      .catch(console.error);
  }, [roomSittingMountain, doorDirection, windowDirection, person, roleType]);

  const handleSave = async () => {
    if (!result) return;
    await api.createRecord({
      module: 'office',
      title: `${result.personProfile.name}・辦公桌擺放分析（${result.houseName}）`,
      summary: `首選桌位：靠「${result.bestSpot.sector}」實牆，人面朝「${result.bestSpot.facingDirection}」（本命${result.bestSpot.facingPersonStar}・${result.bestSpot.score}分）`,
      payload: { roomSittingMountain, doorDirection, windowDirection, bestSpot: result.bestSpot },
    });
    setSavedNotice(true);
  };

  const buildOfficeCells = (res: OfficeAnalysisResult): Record<Direction8 | '中宮', FloorCellData> => {
    const cells = {} as Record<Direction8 | '中宮', FloorCellData>;
    cells['中宮'] = {
      direction: '中宮',
      title: '辦公明堂走道區',
      subtitle: res.houseName,
      badges: [{ text: '保持開闊明亮', tone: 'neutral' }],
      highlight: 'normal',
      footer: `最佳座位面向：${res.bestSpot.facingDirection}`,
    };

    for (const rec of res.recommendations) {
      let highlight: FloorCellData['highlight'] = 'normal';
      if (rec.sector === res.bestSpot.sector) highlight = 'best';
      else if (rec.sector === res.doorDirection) highlight = 'door';
      else if (rec.rankLabel === '次選吉位') highlight = 'good';
      else if (rec.rankLabel === '應避開區') highlight = 'warn';

      const badges: FloorCellData['badges'] = [
        {
          text: rec.rankLabel,
          tone:
            rec.sector === res.bestSpot.sector
              ? 'gold'
              : rec.rankLabel === '次選吉位'
                ? 'jade'
                : rec.rankLabel === '應避開區'
                  ? 'vermilion'
                  : 'neutral',
        },
        { text: `面朝${rec.facingDirection}`, tone: 'blue' },
      ];

      cells[rec.sector] = {
        direction: rec.sector,
        title: `靠${rec.backingWall}牆・面向${rec.facingDirection}`,
        subtitle: `命${rec.personStar}／向${rec.facingPersonStar}`,
        badges,
        highlight,
        footer: `辦公適配分：${rec.score} 分`,
      };
    }

    return cells;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-[#2B4C6F]" />
            辦公空間與辦公桌擺放指南
          </h1>
          <p className="mt-1 text-sm text-[#5E5448]">
            依據{' '}
            <TermBadge termId="office-fengshui">坐實朝空、避門沖、左青龍右白虎</TermBadge> 原則並結合您的三元命卦，找出最恰當的辦公桌位置與面朝方向。
          </p>
        </div>
        {result && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C3A7] bg-white px-3.5 py-2 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
          >
            <BookmarkCheck className="h-4 w-4" />
            {savedNotice ? '已收藏本次配置' : '收藏辦公桌方案'}
          </button>
        )}
      </div>

      <PersonFormBar compact />

      {/* 辦公空間輸入表單 */}
      <div className="paper-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">辦公室坐山（二十四山）</label>
          <select
            value={roomSittingMountain}
            onChange={(e) => setRoomSittingMountain(e.target.value)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {MOUNTAINS_24.map((m) => (
              <option key={m.name} value={m.name}>
                坐{m.name}向{m.oppositeMountain}（{m.trigram}宅）
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">辦公室入口大門方位</label>
          <select
            value={doorDirection}
            onChange={(e) => setDoorDirection(e.target.value as Direction8)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {DIRECTION_ORDER.map((d) => (
              <option key={d} value={d}>
                入口在 {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">主要大窗戶方位（避背窗）</label>
          <select
            value={windowDirection}
            onChange={(e) => setWindowDirection(e.target.value as Direction8 | '')}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            <option value="">無明顯大窗／不指定</option>
            {DIRECTION_ORDER.map((d) => (
              <option key={d} value={d}>
                主採光窗在 {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">您的職務特性</label>
          <select
            value={roleType}
            onChange={(e) => setRoleType(e.target.value as NonNullable<OfficeRequest['roleType']>)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            <option value="executive">主管／企業主／決策者（重延年權威）</option>
            <option value="sales">業務／創業／拓展（重生氣貴人）</option>
            <option value="tech">工程／研發／財務（重沉穩專注）</option>
            <option value="creative">設計／企劃／寫作（重文昌靈感）</option>
            <option value="general">綜合行政／一般辦公</option>
          </select>
        </div>
      </div>

      {result && (
        <>
          {/* 首選辦公桌方案大卡 */}
          <div className="paper-card hongshu-border rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="seal-badge rounded px-2 py-0.5 text-xs font-bold">首選黃金桌位</span>
                <h2 className="mt-2 font-serif-tc text-2xl font-black text-[#1F1B16]">
                  桌位設於「{result.bestSpot.sector}」靠實牆，人面朝「{result.bestSpot.facingDirection}」辦公
                </h2>
              </div>
              <div className="rounded-xl bg-[#FAF4E8] border border-[#DFD1B8] px-4 py-2 text-center">
                <div className="text-[11px] text-[#7A6E60]">綜合適配評分</div>
                <div className="font-serif-tc text-3xl font-black text-[#B33A2B]">
                  {result.bestSpot.score}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F2FAF6] border border-[#2C6B54]/25 p-4 space-y-1.5">
                <div className="font-bold text-[#1F5642] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> 為什麼此位最恰當？
                </div>
                {result.bestSpot.pros.map((p, i) => (
                  <p key={i} className="text-[#2D3B34]">• {p}</p>
                ))}
              </div>
              <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-4 space-y-1.5">
                <div className="font-bold text-[#8C5B16] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" /> 實務注意事項與微調建議
                </div>
                {result.bestSpot.cons.length > 0 ? (
                  result.bestSpot.cons.map((c, i) => (
                    <p key={i} className="text-[#5A4423]">• {c}</p>
                  ))
                ) : (
                  <p className="text-[#2C6B54]">• 此位置兼顧巒頭靠山、視野與個人命卦納氣，無明顯煞氣干擾，極為理想！</p>
                )}
              </div>
            </div>
          </div>

          {/* 互動辦公室九宮格圖 + 青龍白虎與五行桌面 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 paper-card rounded-2xl p-5">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2 mb-3">
                <Compass className="h-4 w-4 text-[#B08439]" />
                辦公室九宮桌位評估平面圖
              </h3>
              <FloorPlanGrid
                cells={buildOfficeCells(result)}
                doorDirection={result.doorDirection}
                windowDirection={result.windowDirection}
                caption="金框為首選辦公桌擺放區域；擺放時椅背貼靠該區外牆，面向標示方向即可。"
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="paper-card rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                  桌面「左青龍、右白虎」與個人五行開運
                </h3>
                <div className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 p-3 text-[#1F5642] leading-relaxed">
                  {result.elementEnhancement.dragonSideTip}
                </div>
                <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3 text-[#5A4423] leading-relaxed">
                  {result.elementEnhancement.tigerSideTip}
                </div>
                <div className="pt-1 space-y-1.5">
                  <div className="font-bold text-[#1F1B16]">
                    專屬喜用五行（{result.elementEnhancement.elements.join('、')}）桌面開運小物：
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.elementEnhancement.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#F4ECE0] border border-[#DFD2BC] px-2.5 py-1 text-[11px] text-[#3C332A]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="paper-card rounded-2xl p-5 space-y-2.5">
                <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                  辦公桌避煞檢核清單
                </h3>
                {result.deskSetupChecklist.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5DAC7] bg-[#FCF9F3] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1F1B16]">
                        {item.termId ? <TermBadge termId={item.termId}>{item.title}</TermBadge> : item.title}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          item.status === '必守原則'
                            ? 'bg-[#B33A2B]/12 text-[#B33A2B]'
                            : item.status === '避煞提醒'
                              ? 'bg-[#FFF3DA] text-[#8C5B16]'
                              : 'bg-[#2C6B54]/12 text-[#2C6B54]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[#52483E] leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 全部 8 區詳細評比 */}
          <section className="space-y-3">
            <h3 className="font-serif-tc text-lg font-bold text-[#1F1B16]">
              空間各區域擺放優劣排行（共 8 區）
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.recommendations.map((rec, i) => (
                <div key={rec.sector} className="paper-card rounded-2xl p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-serif-tc text-sm font-bold text-[#1F1B16]">
                      #{i + 1} 靠「{rec.sector}」牆・面朝「{rec.facingDirection}」
                    </div>
                    <span className="font-bold text-[#B33A2B]">{rec.score} 分（{rec.rankLabel}）</span>
                  </div>
                  <div className="text-[#6B5F50]">
                    宅卦：{rec.houseStar} ｜ 座位本命：{rec.personStar} ｜ 朝向本命：{rec.facingPersonStar}
                  </div>
                  {rec.pros.map((p, idx) => (
                    <div key={idx} className="text-[#1F5642] flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </div>
                  ))}
                  {rec.cons.map((c, idx) => (
                    <div key={idx} className="text-[#9C2B1E] flex items-start gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
