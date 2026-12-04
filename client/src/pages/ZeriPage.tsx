import React, { useState } from 'react';
import { MOUNTAINS_24, ZERI_EVENT_CONFIGS } from '@fengshui/shared';
import type { ZeriAnalysisResult, ZeriDayResult, ZeriEventType } from '@fengshui/shared';
import {
  AlertTriangle,
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
  XCircle,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { TermBadge } from '../components/TermBadge';
import { api } from '../api';

function defaultRange() {
  const today = new Date();
  const end = new Date(today.getTime());
  end.setDate(today.getDate() + 30);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: fmt(today), end: fmt(end) };
}

const TIER_STYLES: Record<ZeriDayResult['tier'], string> = {
  上上大吉: 'bg-[#B33A2B] text-white border-[#B33A2B]',
  上吉: 'bg-[#2C6B54] text-white border-[#2C6B54]',
  中吉: 'bg-[#B08439] text-white border-[#B08439]',
  平: 'bg-[#EDE5D6] text-[#4E453B] border-[#D8CBB4]',
  不宜: 'bg-[#FBECE9] text-[#9C2B1E] border-[#B33A2B]/40',
};

export const ZeriPage: React.FC = () => {
  const { person } = useProfile();
  const range = React.useMemo(defaultRange, []);

  const [eventType, setEventType] = useState<ZeriEventType>('kaigong');
  const [startDate, setStartDate] = useState(range.start);
  const [endDate, setEndDate] = useState(range.end);
  const [siteMountain, setSiteMountain] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ZeriAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const data = await api.analyzeZeri({
        person,
        eventType,
        startDate,
        endDate,
        siteMountain: siteMountain || undefined,
      });
      setResult(data);
      if (data.rankedDays[0]) setExpandedDate(data.rankedDays[0].date);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = async () => {
    if (!result) return;
    const top3 = result.topPicks.slice(0, 3).map((d) => `${d.date}(${d.tier}・${d.score}分)`).join('、');
    await api.createRecord({
      module: 'zeri',
      title: `${result.personProfile.name}・${result.eventLabel}（${result.startDate} ~ ${result.endDate}）`,
      summary: top3 ? `優先推薦：${top3}` : '區間內無上吉日，已記錄全部評分。',
      payload: { eventType, startDate, endDate, siteMountain, topPicks: result.topPicks.slice(0, 5) },
    });
    setSavedNotice(true);
  };

  const displayDays = result
    ? showAll
      ? result.rankedDays
      : result.rankedDays.slice(0, 12)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-[#B33A2B]" />
            「紅書」擇日優選系統
          </h1>
          <p className="mt-1 text-sm text-[#5E5448]">
            結合台灣通書{' '}
            <TermBadge termId="hongshu-zeri">紅書擇日心法</TermBadge>、
            <TermBadge termId="jian-chu">建除十二神</TermBadge>、
            <TermBadge termId="huangdao-heidao">黑黃道值神</TermBadge> 與個人八字生肖合沖，自動由好到差排序推薦吉日與吉時。
          </p>
        </div>
      </div>

      <PersonFormBar compact />

      {/* 擇日查詢條件表單 */}
      <form onSubmit={handleAnalyze} className="paper-card rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">預計辦理事項</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as ZeriEventType)}
              className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2.5 text-sm font-medium focus:border-[#B33A2B] focus:outline-none"
            >
              {Object.entries(ZERI_EVENT_CONFIGS).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">預計起始日期</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2.5 text-sm focus:border-[#B33A2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">預計結束日期（最長 180 天）</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2.5 text-sm focus:border-[#B33A2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E5448] mb-1.5">
              場所坐山（選填・檢核<TermBadge termId="san-sha">三煞</TermBadge>扶山）
            </label>
            <select
              value={siteMountain}
              onChange={(e) => setSiteMountain(e.target.value)}
              className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2.5 text-sm focus:border-[#B33A2B] focus:outline-none"
            >
              <option value="">不指定（僅以人命與紅書為主）</option>
              {MOUNTAINS_24.map((m) => (
                <option key={m.name} value={m.name}>
                  坐{m.name}向{m.oppositeMountain}（{m.direction}・{m.trigram}宅）
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-[#FBECE9] border border-[#B33A2B]/30 px-4 py-2.5 text-xs text-[#9C2B1E]">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#6B5F50]">
            系統將自動避開正沖「屬{person.name ? '' : ''}本命生肖」、歲破、月破、四離四絕與紅書明忌日期。
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B33A2B] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#972E21] disabled:opacity-60 transition cursor-pointer"
          >
            <Search className="h-4 w-4" />
            {loading ? '紅書推演排課中...' : '一鍵篩選優先吉日'}
          </button>
        </div>
      </form>

      {/* 擇日結果列表 */}
      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF4E8] border border-[#E2D3BA] px-5 py-3.5">
            <div className="text-sm text-[#1F1B16]">
              共掃描 <strong>{result.totalDays}</strong> 天，篩出{' '}
              <strong className="text-[#2C6B54]">{result.recommendedCount}</strong> 個中吉以上推薦日（已依優先順序由高至低排列）
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveRecord}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C3A7] bg-white px-3 py-1.5 text-xs font-semibold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
                {savedNotice ? '已收藏本次日課' : '收藏此擇日結果'}
              </button>
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="rounded-lg border border-[#D4C3A7] bg-white px-3 py-1.5 text-xs font-medium text-[#5E5448] hover:bg-[#F3EBD9] cursor-pointer"
              >
                {showAll ? '只看前 12 名' : `展開全部 ${result.totalDays} 天`}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {displayDays.map((day, idx) => {
              const isExpanded = expandedDate === day.date;
              return (
                <article
                  key={day.date}
                  className={`paper-card rounded-2xl overflow-hidden transition ${
                    idx === 0 && !day.isVetoed ? 'hongshu-border' : ''
                  }`}
                >
                  {/* 卡片主列 */}
                  <div
                    onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer hover:bg-[#FCF9F2] transition"
                  >
                    <div className="flex items-start gap-3.5">
                      {/* 排名與分數圓章 */}
                      <div className="flex flex-col items-center justify-center rounded-xl bg-[#FAF4E8] border border-[#DFD1B8] w-16 py-2 shrink-0">
                        <span className="text-[10px] font-semibold text-[#8C6429]">
                          第 {idx + 1} 順位
                        </span>
                        <span className="font-serif-tc text-2xl font-black text-[#B33A2B] leading-tight">
                          {day.score}
                        </span>
                        <span className="text-[10px] text-[#7A6E60]">綜合分</span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif-tc text-lg font-black text-[#1F1B16]">
                            {day.date}（{day.weekday}）
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${TIER_STYLES[day.tier]}`}
                          >
                            {day.tier}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                              day.tianShenType === '黃道'
                                ? 'bg-[#2C6B54]/12 text-[#1F5642]'
                                : 'bg-[#EDE5D6] text-[#5E5448]'
                            }`}
                          >
                            {day.tianShen}・{day.tianShenType}
                          </span>
                          <span className="rounded-md bg-[#F4ECE0] px-2 py-0.5 text-xs font-medium text-[#5A4423]">
                            建除：{day.jianChu}日
                          </span>
                          {day.solarTerm && (
                            <span className="rounded-md bg-[#B08439]/15 px-2 py-0.5 text-xs font-semibold text-[#8C5B16]">
                              節氣：{day.solarTerm}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E5448]">
                          <span>農曆 {day.lunarDateText}</span>
                          <span>
                            {day.ganZhiYear}年 {day.ganZhiMonth}月{' '}
                            <strong className="text-[#1F1B16]">{day.ganZhiDay}日</strong>（{day.dayNaYin}）
                          </span>
                          <span>{day.chongDesc}・煞{day.shaDirection}</span>
                          <span>二十八宿：{day.xiu}宿({day.xiuLuck})</span>
                        </div>

                        <p className="text-xs text-[#3C332A] leading-relaxed">{day.summary}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:flex-col lg:items-end gap-2 shrink-0">
                      {day.bestHours[0] && !day.isVetoed && (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#2C6B54]/10 px-2.5 py-1 text-xs font-semibold text-[#1F5642]">
                          <Clock className="h-3.5 w-3.5" />
                          首選吉時：{day.bestHours[0].timeRange}
                        </div>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8C6429]">
                        {isExpanded ? '收合紅書詳解' : '展開紅書宜忌與十二時辰'}
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </span>
                    </div>
                  </div>

                  {/* 展開紅書詳情 */}
                  {isExpanded && (
                    <div className="border-t border-[#EAE0CE] bg-[#FCF9F3] p-5 space-y-5">
                      {/* 評分依據明細 */}
                      <div className="space-y-2">
                        <h4 className="font-serif-tc text-sm font-bold text-[#1F1B16]">
                          紅書與本命契合度逐條解析
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {day.reasons.map((r, rIdx) => (
                            <div
                              key={rIdx}
                              className={`rounded-xl border p-3 text-xs flex items-start gap-2.5 ${
                                r.type === 'pro'
                                  ? 'bg-[#F2FAF6] border-[#2C6B54]/25'
                                  : r.type === 'con'
                                    ? 'bg-[#FDF2F0] border-[#B33A2B]/30'
                                    : 'bg-[#FFF9EC] border-[#C99D52]/35'
                              }`}
                            >
                              {r.type === 'pro' ? (
                                <CheckCircle2 className="h-4 w-4 text-[#2C6B54] shrink-0 mt-0.5" />
                              ) : r.type === 'con' ? (
                                <XCircle className="h-4 w-4 text-[#B33A2B] shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="h-4 w-4 text-[#B08439] shrink-0 mt-0.5" />
                              )}
                              <div>
                                <div className="font-bold text-[#1F1B16]">
                                  {r.termId ? (
                                    <TermBadge termId={r.termId}>{r.label}</TermBadge>
                                  ) : (
                                    r.label
                                  )}
                                </div>
                                <p className="mt-0.5 text-[#52483E] leading-relaxed">{r.detail}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 傳統紅書宜忌與神煞 */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-white border border-[#E5DAC7] p-3.5 space-y-2">
                          <div className="font-bold text-[#2C6B54]">紅書【宜】</div>
                          <div className="flex flex-wrap gap-1.5">
                            {day.yi.map((item) => (
                              <span key={item} className="rounded bg-[#EEF7F3] px-2 py-0.5 text-[#1F5642]">
                                {item}
                              </span>
                            ))}
                          </div>
                          <div className="pt-2 border-t border-[#F0E7D8] text-[11px] text-[#6B5F50]">
                            <strong>吉神宜趨：</strong>{day.jiShen.join('、') || '無特別註記'}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white border border-[#E5DAC7] p-3.5 space-y-2">
                          <div className="font-bold text-[#B33A2B]">紅書【忌】</div>
                          <div className="flex flex-wrap gap-1.5">
                            {day.ji.map((item) => (
                              <span key={item} className="rounded bg-[#FDF2F0] px-2 py-0.5 text-[#9C2B1E]">
                                {item}
                              </span>
                            ))}
                          </div>
                          <div className="pt-2 border-t border-[#F0E7D8] text-[11px] text-[#6B5F50]">
                            <strong>凶煞宜忌：</strong>{day.xiongSha.join('、') || '無特別註記'}
                          </div>
                        </div>
                      </div>

                      {/* 當日十二時辰表 */}
                      <div className="space-y-2">
                        <h4 className="font-serif-tc text-sm font-bold text-[#1F1B16]">
                          當日十二時辰吉凶表（綠框為黃道白日首選吉時）
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                          {day.allHours.map((h) => (
                            <div
                              key={h.zhi}
                              className={`rounded-xl border p-2.5 text-xs ${
                                h.chongPerson
                                  ? 'bg-[#FDF2F0] border-[#B33A2B]/30 opacity-75'
                                  : h.recommended
                                    ? 'bg-[#EEF7F3] border-[#2C6B54] ring-1 ring-[#2C6B54]/25'
                                    : 'bg-white border-[#E5DAC7]'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="text-[#1F1B16]">{h.ganZhi}</span>
                                <span
                                  className={
                                    h.tianShenType === '黃道' ? 'text-[#2C6B54]' : 'text-[#8A7D6D]'
                                  }
                                >
                                  {h.tianShenType}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#5E5448] mt-0.5">{h.timeRange}</div>
                              <div className="text-[10px] text-[#7A6E60] mt-1">{h.note}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
