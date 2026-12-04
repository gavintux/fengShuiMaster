import React, { useState } from 'react';
import type { PlateAnalysisResult, PlateScoreResult } from '@fengshui/shared';
import {
  AlertTriangle,
  BookmarkCheck,
  Car,
  CheckCircle2,
  Hash,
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

export const PlatePage: React.FC = () => {
  const { person } = useProfile();

  const [mode, setMode] = useState<'range' | 'candidates'>('range');
  const [purpose, setPurpose] = useState<'car' | 'phone' | 'general'>('car');
  const [prefix, setPrefix] = useState('BKD');
  const [digitLength, setDigitLength] = useState<3 | 4 | 6>(4);
  const [rangeStart, setRangeStart] = useState(1300);
  const [rangeEnd, setRangeEnd] = useState(1500);
  const [candidatesText, setCandidatesText] = useState(
    'BKD-1419\nBKD-1319\nBKD-6789\nBKD-3913\nBKD-1812\nBKD-7924',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlateAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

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

      const data = await api.analyzePlates({
        person,
        mode,
        purpose,
        prefix: prefix.trim() || undefined,
        digitLength,
        rangeStart: Number(rangeStart),
        rangeEnd: Number(rangeEnd),
        candidates: mode === 'candidates' ? candidates : undefined,
        limit: 30,
      });
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    const top5 = result.results
      .slice(0, 5)
      .map((r) => `${r.plate}(${r.totalScore}分・${r.tier})`)
      .join('、');
    await api.createRecord({
      module: 'plate',
      title: `${result.personProfile.name}・游年星訣選號（${mode === 'range' ? `${prefix ? `${prefix}-` : ''}${rangeStart}~${rangeEnd}` : '自訂清單'}）`,
      summary: `優先推薦：${top5}`,
      payload: { mode, purpose, prefix, topResults: result.results.slice(0, 10) },
    });
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
          <Car className="h-6 w-6 text-[#2C6B54]" />
          游年星訣・車牌／數字選號系統
        </h1>
        <p className="mt-1 text-sm text-[#5E5448]">
          雙軌整合{' '}
          <TermBadge termId="younian-plate">八星數字磁場（游年星訣）</TermBadge> 與{' '}
          <TermBadge termId="bagua-basics">號碼起八卦對照個人三元命卦</TermBadge>，支援 3／4／6 位數、監理站號段掃描與自訂車牌清單排行。
        </p>
      </div>

      <PersonFormBar compact />

      <form onSubmit={handleAnalyze} className="paper-card rounded-2xl p-5 space-y-4">
        {/* 模式與用途切換 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">選號模式</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                  mode === 'range'
                    ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                    : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
                }`}
              >
                號段區間批次掃描
              </button>
              <button
                type="button"
                onClick={() => setMode('candidates')}
                className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                  mode === 'candidates'
                    ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                    : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
                }`}
              >
                輸入候選車牌比對
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">號碼用途（影響權重）</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'car', label: '汽機車車牌' },
                { id: 'phone', label: '手機號碼' },
                { id: 'general', label: '一般幸運數' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPurpose(item.id as 'car' | 'phone' | 'general')}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                    purpose === item.id
                      ? 'border-[#2C6B54] bg-[#2C6B54] text-white'
                      : 'border-[#DDD0BA] bg-white text-[#4A3F32]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {mode === 'range' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
                車牌英文前綴（選填，如 BKD / ABC）
              </label>
              <input
                type="text"
                maxLength={6}
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                placeholder="例如：BKD"
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm font-mono uppercase focus:border-[#B33A2B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">數字位數</label>
              <select
                value={digitLength}
                onChange={(e) => setDigitLength(Number(e.target.value) as 3 | 4 | 6)}
                className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
              >
                <option value={3}>3 位數（如 168）</option>
                <option value={4}>4 位數（台灣新式車牌，如 1419）</option>
                <option value={6}>6 位數（如 131419）</option>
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
              輸入候選車牌或數字（每行一組，或以逗號分隔；可含英文字母如 BKD-1419）
            </label>
            <textarea
              rows={4}
              value={candidatesText}
              onChange={(e) => setCandidatesText(e.target.value)}
              placeholder="例如：&#10;BKD-1419&#10;BKD-6891&#10;3913&#10;1812"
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
              : '綜合評估八星數字磁場（60%）＋ 號碼起卦對照本命卦游年（40%）。'}
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B33A2B] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#972E21] disabled:opacity-60 transition cursor-pointer"
          >
            <Hash className="h-4 w-4" />
            {loading ? '游年星訣演算中...' : '開始分析與優先排行'}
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
                  <div className="text-xs font-semibold text-[#5E5448]">游年八星數字磁場拆解：</div>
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
                          ({p.level}級{p.hasFiveAmplifier ? '・5強化' : ''}{p.hasZeroHidden ? '・0隱伏' : ''})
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
