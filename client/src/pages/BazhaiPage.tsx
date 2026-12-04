import React, { useEffect, useState } from 'react';
import { DIRECTION_ORDER, MOUNTAINS_24 } from '@fengshui/shared';
import type { BazhaiAnalysisResult, Direction8 } from '@fengshui/shared';
import { AlertTriangle, BookmarkCheck, CheckCircle2, Compass, ShieldAlert } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { LuopanSVG } from '../components/LuopanSVG';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

export const BazhaiPage: React.FC = () => {
  const { person } = useProfile();

  const [inputMode, setInputMode] = useState<'sitting' | 'facing'>('sitting');
  const [degreeInput, setDegreeInput] = useState<string>('0');
  const [selectedMountain, setSelectedMountain] = useState<string>('子');
  const [doorDirection, setDoorDirection] = useState<Direction8 | ''>('正南');
  const [selectedSectorDir, setSelectedSectorDir] = useState<Direction8 | null>(null);
  const [result, setResult] = useState<BazhaiAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const runAnalysis = async (degVal: number, modeVal: 'sitting' | 'facing', doorVal: Direction8 | '') => {
    setSavedNotice(false);
    const data = await api.analyzeBazhai({
      degree: degVal,
      inputMode: modeVal,
      doorDirection: doorVal || undefined,
      person,
    });
    setResult(data);
  };

  useEffect(() => {
    const parsed = Number(degreeInput);
    if (!Number.isNaN(parsed)) {
      runAnalysis(parsed, inputMode, doorDirection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person, inputMode, doorDirection]);

  const handleDegreeChange = (val: string) => {
    setDegreeInput(val);
    const num = Number(val);
    if (!Number.isNaN(num) && val.trim() !== '') {
      const normalized = ((num % 360) + 360) % 360;
      const m = MOUNTAINS_24[Math.floor(((normalized + 7.5) % 360) / 15)];
      setSelectedMountain(m.name);
      runAnalysis(normalized, inputMode, doorDirection);
    }
  };

  const handleMountainChange = (mName: string) => {
    setSelectedMountain(mName);
    const found = MOUNTAINS_24.find((m) => m.name === mName);
    if (found) {
      setDegreeInput(String(found.centerDeg));
      runAnalysis(found.centerDeg, inputMode, doorDirection);
    }
  };

  const handleLuopanClick = (deg: number) => {
    // 點擊羅盤外圈一律視為設定該山為「坐山」
    setInputMode('sitting');
    setDegreeInput(String(deg));
    const m = MOUNTAINS_24[Math.floor(((deg + 7.5) % 360) / 15)];
    setSelectedMountain(m.name);
    runAnalysis(deg, 'sitting', doorDirection);
  };

  const handleSave = async () => {
    if (!result) return;
    await api.createRecord({
      module: 'bazhai',
      title: `${result.houseName}・${result.houseGroup}`,
      summary: result.compatibility
        ? `${result.compatibility.title}，首選方位：${result.compatibility.bestDirections.slice(0, 3).join('、')}`
        : result.houseDescription,
      payload: { sittingDegree: result.sittingDegree, houseName: result.houseName, doorDirection },
    });
    setSavedNotice(true);
  };

  const highlightedSector = result?.sectors.find((s) => s.direction === selectedSectorDir) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
            <Compass className="h-6 w-6 text-[#B08439]" />
            八宅明鏡・二十四山羅盤分析
          </h1>
          <p className="mt-1 text-sm text-[#5E5448]">
            輸入羅盤度數或直接選取{' '}
            <TermBadge termId="mountains-24">二十四山</TermBadge>，自動判定宅卦、
            <TermBadge termId="bazhai-overview">東西四命相配度</TermBadge>、各方位{' '}
            <TermBadge termId="bazhai-stars">大遊年八星</TermBadge> 吉凶與化解法。
          </p>
        </div>
        {result && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C3A7] bg-white px-3.5 py-2 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
          >
            <BookmarkCheck className="h-4 w-4" />
            {savedNotice ? '已存入羅盤紀錄' : '收藏此陽宅格局'}
          </button>
        )}
      </div>

      <PersonFormBar compact />

      {/* 羅盤控制面板 */}
      <div className="paper-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">量測基準模式</label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setInputMode('sitting')}
              className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                inputMode === 'sitting'
                  ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                  : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
              }`}
            >
              輸入「坐山」
            </button>
            <button
              type="button"
              onClick={() => setInputMode('facing')}
              className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                inputMode === 'facing'
                  ? 'border-[#2C6B54] bg-[#2C6B54] text-white'
                  : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
              }`}
            >
              輸入「朝向」
            </button>
          </div>
          <p className="mt-1 text-[11px] text-[#7A6E60]">
            若您站在大門內朝門外拿羅盤讀數，請選「朝向」。
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
            羅盤度數（0°–360°）
          </label>
          <input
            type="number"
            min={0}
            max={359.9}
            step={0.5}
            value={degreeInput}
            onChange={(e) => handleDegreeChange(e.target.value)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-mono font-semibold focus:border-[#B33A2B] focus:outline-none"
          />
          <input
            type="range"
            min={0}
            max={359}
            value={Number(degreeInput) || 0}
            onChange={(e) => handleDegreeChange(e.target.value)}
            className="w-full mt-2 accent-[#B33A2B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
            直接選取二十四山（{inputMode === 'sitting' ? '坐山' : '朝向'}）
          </label>
          <select
            value={selectedMountain}
            onChange={(e) => handleMountainChange(e.target.value)}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-medium focus:border-[#B33A2B] focus:outline-none"
          >
            {MOUNTAINS_24.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}山（{m.direction}・{m.trigram}卦・{m.centerDeg}°）
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
            大門所在方位（選填・看門吉凶）
          </label>
          <select
            value={doorDirection}
            onChange={(e) => setDoorDirection(e.target.value as Direction8 | '')}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            <option value="">暫不指定</option>
            {DIRECTION_ORDER.map((dir) => (
              <option key={dir} value={dir}>
                大門開於 {dir}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 主體：左互動羅盤 + 右宅命診斷 */}
      {result && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 paper-card rounded-2xl p-5">
              <LuopanSVG
                sittingDegree={result.sittingDegree}
                facingDegree={result.facingDegree}
                houseTrigram={result.houseTrigram}
                sittingMountainName={result.sittingMountain.name}
                facingMountainName={result.facingMountain.name}
                sectors={result.sectors}
                onSelectDegree={handleLuopanClick}
                selectedDirection={selectedSectorDir}
                onSelectDirection={(dir) =>
                  setSelectedSectorDir(selectedSectorDir === dir ? null : dir)
                }
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              {/* 宅卦摘要卡 */}
              <div className="paper-card hongshu-border rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#8C6429]">此宅格局判定</span>
                    <h2 className="font-serif-tc text-2xl font-black text-[#1F1B16]">
                      {result.houseName}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#B33A2B] px-3 py-1 text-xs font-bold text-white">
                      {result.houseGroup}
                    </span>
                    <span className="rounded-lg bg-[#FAF4E8] border border-[#DFD1B8] px-3 py-1 text-xs font-bold text-[#5A4423]">
                      宅屬{result.houseElement}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#3C332A] leading-relaxed">{result.houseDescription}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-3">
                    <div className="font-bold text-[#B33A2B]">
                      坐山：{result.sittingMountain.name}山（{result.sittingDegree.toFixed(1)}°）
                    </div>
                    <div className="text-[#5E5448] mt-1">
                      {result.sittingMountain.trigram}卦・{result.sittingMountain.direction}・五行屬
                      {result.sittingMountain.element}（{result.sittingMountain.yinYang}）
                    </div>
                    <p className="text-[#6B5F50] mt-1">{result.sittingMountain.description}</p>
                  </div>
                  <div className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 p-3">
                    <div className="font-bold text-[#2C6B54]">
                      朝向：{result.facingMountain.name}山（{result.facingDegree.toFixed(1)}°）
                    </div>
                    <div className="text-[#40594E] mt-1">
                      {result.facingMountain.trigram}卦・{result.facingMountain.direction}・五行屬
                      {result.facingMountain.element}（{result.facingMountain.yinYang}）
                    </div>
                    <p className="text-[#4F685D] mt-1">{result.facingMountain.description}</p>
                  </div>
                </div>

                {/* 大小空亡檢核 */}
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                    result.kongWangWarning.level === 'none'
                      ? 'bg-[#F2FAF6] border-[#2C6B54]/25 text-[#1F5642]'
                      : 'bg-[#FFF6E5] border-[#C58E2F] text-[#7D4F0C]'
                  }`}
                >
                  {result.kongWangWarning.level === 'none' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <TermBadge termId="kong-wang" className="font-bold mr-1">
                      羅盤分金檢核
                    </TermBadge>
                    {result.kongWangWarning.message}
                  </div>
                </div>
              </div>

              {/* 命宅相配分析卡 */}
              {result.compatibility && (
                <div
                  className={`paper-card rounded-2xl p-5 space-y-3 border-l-4 ${
                    result.compatibility.matched ? 'border-l-[#2C6B54]' : 'border-l-[#B33A2B]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {result.compatibility.matched ? (
                      <CheckCircle2 className="h-5 w-5 text-[#2C6B54]" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-[#B33A2B]" />
                    )}
                    <h3 className="font-serif-tc text-base font-bold text-[#1F1B16]">
                      {result.compatibility.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3C332A] leading-relaxed">
                    {result.compatibility.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#4A3F32]">
                    {result.compatibility.adjustmentTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#B08439] shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 大門吉凶評估 */}
              {result.doorSummary && (
                <div className="paper-card rounded-2xl p-4 text-xs leading-relaxed text-[#3C332A]">
                  <strong className="text-[#8C5B16]">大門納氣診斷（{result.doorSummary.doorDirection}・{result.doorSummary.starAtDoor}）：</strong>
                  {result.doorSummary.assessment}
                </div>
              )}
            </div>
          </div>

          {/* 選取方位特寫提示 */}
          {highlightedSector && (
            <div className="rounded-2xl bg-[#FFF8EA] border-2 border-[#C58E2F] p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-tc text-lg font-bold text-[#1F1B16]">
                  已選取方位特寫：{highlightedSector.direction}（{highlightedSector.trigram}宮・
                  {highlightedSector.mountains.join('／')}三山）
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedSectorDir(null)}
                  className="text-xs text-[#8C5B16] underline cursor-pointer"
                >
                  顯示全部方位
                </button>
              </div>
              <p className="text-sm text-[#3C332A]">
                宅卦星曜：<strong>{highlightedSector.houseStar}（{highlightedSector.starAlias}）</strong>
                {highlightedSector.personStar && (
                  <> ｜ 您個人命卦：<strong>{highlightedSector.personStar}</strong>（{highlightedSector.combinedVerdict}）</>
                )}
              </p>
              <p className="text-xs text-[#5E5448]">{highlightedSector.meaning}</p>
              <p className="text-xs text-[#2C6B54] font-medium">
                八宅化解／佈局建議：{highlightedSector.remedies.join(' ')}
              </p>
            </div>
          )}

          {/* 八個方位吉凶全覽表 */}
          <section className="space-y-3">
            <h2 className="font-serif-tc text-lg font-bold text-[#1F1B16]">
              八宮方位吉凶、二十四山歸屬與八宅化解全表
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.sectors.map((sec) => {
                const isGood = sec.houseStarNature === '吉';
                return (
                  <div
                    key={sec.direction}
                    onClick={() => setSelectedSectorDir(sec.direction)}
                    className={`paper-card rounded-2xl p-4 space-y-2.5 cursor-pointer transition hover:shadow-md ${
                      isGood ? 'border-l-4 border-l-[#2C6B54]' : 'border-l-4 border-l-[#B33A2B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-serif-tc text-base font-black text-[#1F1B16]">
                          {sec.direction}・{sec.trigram}宮
                        </span>
                        <span className="text-xs text-[#7A6E60]">
                          ({sec.mountains.join('、')}山・屬{sec.trigramElement})
                        </span>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                          isGood ? 'bg-[#2C6B54] text-white' : 'bg-[#B33A2B] text-white'
                        }`}
                      >
                        宅：{sec.houseStar}（{sec.houseStarNature}）
                      </span>
                    </div>

                    {sec.personStar && sec.combinedVerdict && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-md px-2 py-0.5 font-semibold ${
                            sec.personStarNature === '吉'
                              ? 'bg-[#EEF7F3] text-[#1F5642]'
                              : 'bg-[#FDF2F0] text-[#9C2B1E]'
                          }`}
                        >
                          命：{sec.personStar}
                        </span>
                        <span className="font-semibold text-[#8C5B16]">{sec.combinedVerdict}</span>
                      </div>
                    )}

                    <p className="text-xs text-[#4A3F32] leading-relaxed">
                      <span className="font-semibold text-[#6B5F50]">{sec.starAlias}：</span>
                      {sec.meaning}
                    </p>

                    <div className="text-xs">
                      <span className="font-semibold text-[#5E5448]">適合配置：</span>
                      <span className="text-[#3C332A]">{sec.suitableRooms.join('、')}</span>
                    </div>

                    <div className="rounded-lg bg-[#FAF5EB] px-3 py-2 text-xs text-[#5A4423]">
                      <strong>八宅明鏡解法：</strong>
                      {sec.remedies.join(' ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
