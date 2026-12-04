import React, { useEffect, useState } from 'react';
import { DIRECTION_ORDER, MOUNTAINS_24 } from '@fengshui/shared';
import type { Direction8, WealthWenchangResult } from '@fengshui/shared';
import { BookOpenCheck, BookmarkCheck, Coins, Compass, GraduationCap, Landmark } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { FloorPlanGrid, type FloorCellData } from '../components/FloorPlanGrid';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

export const WealthWenchangPage: React.FC = () => {
  const { person } = useProfile();

  const [sittingMountain, setSittingMountain] = useState('子');
  const [doorDirection, setDoorDirection] = useState<Direction8>('正南');
  const [doorPosition, setDoorPosition] = useState<'left' | 'center' | 'right'>('left');
  const [year, setYear] = useState(2026);
  const [gridView, setGridView] = useState<'wealth' | 'wenchang'>('wealth');
  const [result, setResult] = useState<WealthWenchangResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSavedNotice(false);
    api
      .analyzeWealthWenchang({
        sittingMountain,
        doorDirection,
        doorPosition,
        year,
        person,
      })
      .then(setResult)
      .catch(console.error);
  }, [sittingMountain, doorDirection, doorPosition, year, person]);

  const handleSave = async () => {
    if (!result) return;
    await api.createRecord({
      module: 'wealth',
      title: `${result.houseName}（${result.year}年）財位與文昌位速查`,
      summary: `首選財位：${result.topWealthRecommendation.direction} ｜ 首選文昌位：${result.topWenchangRecommendation.direction}`,
      payload: { sittingMountain, doorDirection, doorPosition, year },
    });
    setSavedNotice(true);
  };

  const buildGridCells = (res: WealthWenchangResult): Record<Direction8 | '中宮', FloorCellData> => {
    const cells = {} as Record<Direction8 | '中宮', FloorCellData>;

    cells['中宮'] = {
      direction: '中宮',
      title: res.houseName,
      subtitle: `${res.year} ${res.yearGanZhi}年`,
      badges: [
        {
          text: gridView === 'wealth' ? '目前顯示：財位熱點' : '目前顯示：文昌熱點',
          tone: 'gold',
        },
      ],
      highlight: 'normal',
      footer: '中宮宜開闊潔淨、忌設廁所',
    };

    const bestDir =
      gridView === 'wealth'
        ? res.topWealthRecommendation.direction
        : res.topWenchangRecommendation.direction;

    for (const s of res.sectorMatrix) {
      const score = gridView === 'wealth' ? s.wealthScore : s.wenchangScore;
      const tags = gridView === 'wealth' ? s.wealthTags : s.wenchangTags;

      const badges: FloorCellData['badges'] = tags.map((t) => ({
        text: t,
        tone: gridView === 'wealth' ? 'gold' : 'blue',
      }));
      for (const r of s.riskTags) {
        badges.push({ text: r, tone: 'vermilion' });
      }

      let highlight: FloorCellData['highlight'] = 'normal';
      if (s.direction === bestDir) highlight = 'best';
      else if (score >= 70) highlight = 'good';
      else if (s.riskTags.some((r) => r.includes('五黃') || r.includes('二黑'))) highlight = 'warn';

      cells[s.direction] = {
        direction: s.direction,
        title: `${s.trigram}宮・宅${s.bazhaiStar}`,
        subtitle: `飛星：${s.flyingStarName.slice(0, 4)}`,
        badges,
        highlight,
        footer: `${gridView === 'wealth' ? '催財' : '文昌'}綜合指數：${score} 分`,
      };
    }

    return cells;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
            <Landmark className="h-6 w-6 text-[#B08439]" />
            台灣各門派財位與文昌位速查
          </h1>
          <p className="mt-1 text-sm text-[#5E5448]">
            一次整合{' '}
            <TermBadge termId="ming-cai-wei">明財位</TermBadge>、
            <TermBadge termId="bazhai-overview">八宅暗財位與宅文昌</TermBadge>、
            <TermBadge termId="zibai-feixing">玄空紫白飛星流年</TermBadge> 與{' '}
            <TermBadge termId="wenchang-wei">本命文昌</TermBadge>，並附「多派重疊取捨與斷吉凶心法」。
          </p>
        </div>
        {result && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C3A7] bg-white px-3.5 py-2 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
          >
            <BookmarkCheck className="h-4 w-4" />
            {savedNotice ? '已收藏本次查詢' : '收藏財位文昌結果'}
          </button>
        )}
      </div>

      <PersonFormBar compact />

      {/* 空間參數輸入 */}
      <div className="paper-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">房屋坐山（二十四山）</label>
          <select
            value={sittingMountain}
            onChange={(e) => setSittingMountain(e.target.value)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {MOUNTAINS_24.map((m) => (
              <option key={m.name} value={m.name}>
                坐{m.name}向{m.oppositeMountain}（{m.trigram}宅・{m.direction}）
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">室內大門所在方位</label>
          <select
            value={doorDirection}
            onChange={(e) => setDoorDirection(e.target.value as Direction8)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {DIRECTION_ORDER.map((dir) => (
              <option key={dir} value={dir}>
                大門在 {dir}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">大門開門位置（定明財位）</label>
          <select
            value={doorPosition}
            onChange={(e) => setDoorPosition(e.target.value as 'left' | 'center' | 'right')}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            <option value="left">門偏左開（明財位在右內角）</option>
            <option value="center">門開正中（左右兩內角皆明財位）</option>
            <option value="right">門偏右開（明財位在左內角）</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">查詢流年（紫白飛星）</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
              <option key={y} value={y}>
                {y} 年
              </option>
            ))}
          </select>
        </div>
      </div>

      {result && (
        <>
          {/* 綜合首選推薦雙卡片 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="paper-card hongshu-border rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#8C5B16]">
                  <Coins className="h-5 w-5" />
                  <h2 className="font-serif-tc text-lg font-black text-[#1F1B16]">
                    綜合首選催財位：{result.topWealthRecommendation.direction}
                  </h2>
                </div>
                <span className="rounded-md bg-[#B08439] px-2.5 py-0.5 text-xs font-bold text-white">
                  多派重疊推薦
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#3C332A] leading-relaxed">
                {result.topWealthRecommendation.reason}
              </p>
              <ul className="space-y-1.5 text-xs text-[#4A3F32]">
                {result.topWealthRecommendation.actionSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#B08439] shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="paper-card rounded-2xl border-2 border-[#2B4C6F]/35 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#2B4C6F]">
                  <GraduationCap className="h-5 w-5" />
                  <h2 className="font-serif-tc text-lg font-black text-[#1F1B16]">
                    綜合首選文昌位：{result.topWenchangRecommendation.direction}
                  </h2>
                </div>
                <span className="rounded-md bg-[#2B4C6F] px-2.5 py-0.5 text-xs font-bold text-white">
                  考運決策首選
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#3C332A] leading-relaxed">
                {result.topWenchangRecommendation.reason}
              </p>
              <ul className="space-y-1.5 text-xs text-[#4A3F32]">
                {result.topWenchangRecommendation.actionSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#2B4C6F] shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 互動九宮平面熱點圖 */}
          <div className="paper-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#B08439]" />
                室內九宮格多門派重疊分布圖
              </h3>
              <div className="inline-flex rounded-xl bg-[#F3ECE0] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setGridView('wealth')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    gridView === 'wealth' ? 'bg-[#B08439] text-white shadow-sm' : 'text-[#5E5448]'
                  }`}
                >
                  檢視財位熱點
                </button>
                <button
                  type="button"
                  onClick={() => setGridView('wenchang')}
                  className={`rounded-lg px-3.5 py-1.5 transition cursor-pointer ${
                    gridView === 'wenchang' ? 'bg-[#2B4C6F] text-white shadow-sm' : 'text-[#5E5448]'
                  }`}
                >
                  檢視文昌熱點
                </button>
              </div>
            </div>

            <FloorPlanGrid
              cells={buildGridCells(result)}
              doorDirection={doorDirection}
              caption="金框代表多派加權最高之首選方位；紅底提示該年逢五黃大煞或二黑病符，宜靜勿動土。"
            />
          </div>

          {/* 台灣各門派財位與文昌位分派對照 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="space-y-3">
              <h3 className="font-serif-tc text-lg font-bold text-[#1F1B16] flex items-center gap-2">
                <Coins className="h-5 w-5 text-[#B08439]" />
                台灣四大門派「財位」對照
              </h3>
              {result.wealthPositions.map((pos, idx) => (
                <div key={idx} className="paper-card rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif-tc text-sm font-bold text-[#8C5B16]">
                      {pos.termId ? <TermBadge termId={pos.termId}>{pos.school}</TermBadge> : pos.school}
                    </span>
                    <span className="rounded bg-[#FFF7E6] border border-[#DFC186] px-2 py-0.5 font-bold text-[#7D5718]">
                      {pos.direction}
                    </span>
                  </div>
                  <div className="font-semibold text-[#1F1B16]">{pos.starOrTitle}</div>
                  <p className="text-[#52483E] leading-relaxed">{pos.description}</p>
                  <div className="rounded-lg bg-[#F2FAF6] px-3 py-2 text-[#1F5642] space-y-1">
                    <strong>催旺做法：</strong>
                    {pos.setupTips.map((t, i) => (
                      <div key={i}>• {t}</div>
                    ))}
                  </div>
                  <div className="text-[#9C2B1E]">
                    <strong>忌諱：</strong>{pos.taboos.join('；')}
                  </div>
                </div>
              ))}
            </section>

            <section className="space-y-3">
              <h3 className="font-serif-tc text-lg font-bold text-[#1F1B16] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#2B4C6F]" />
                台灣三大門派「文昌位」對照
              </h3>
              {result.wenchangPositions.map((pos, idx) => (
                <div key={idx} className="paper-card rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif-tc text-sm font-bold text-[#2B4C6F]">
                      {pos.termId ? <TermBadge termId={pos.termId}>{pos.school}</TermBadge> : pos.school}
                    </span>
                    <span className="rounded bg-[#2B4C6F]/10 border border-[#2B4C6F]/25 px-2 py-0.5 font-bold text-[#234160]">
                      {pos.direction}
                    </span>
                  </div>
                  <div className="font-semibold text-[#1F1B16]">{pos.starOrTitle}</div>
                  <p className="text-[#52483E] leading-relaxed">{pos.description}</p>
                  <div className="rounded-lg bg-[#F2F6FA] px-3 py-2 text-[#234160] space-y-1">
                    <strong>開運佈局：</strong>
                    {pos.setupTips.map((t, i) => (
                      <div key={i}>• {t}</div>
                    ))}
                  </div>
                  <div className="text-[#9C2B1E]">
                    <strong>忌諱：</strong>{pos.taboos.join('；')}
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* 如何取捨與斷吉凶教學心法 */}
          <section className="paper-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-serif-tc text-lg font-bold text-[#1F1B16] flex items-center gap-2">
              <BookOpenCheck className="h-5 w-5 text-[#B33A2B]" />
              門派這麼多怎麼選？台灣實務「取捨與斷吉凶」四大心法
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.decisionGuide.map((g, i) => (
                <div key={i} className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-4 space-y-1.5 text-xs">
                  <h4 className="font-serif-tc text-sm font-bold text-[#B33A2B]">{g.title}</h4>
                  <p className="font-semibold text-[#1F1B16]">{g.principle}</p>
                  <p className="text-[#52483E] leading-relaxed">{g.howToJudge}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
