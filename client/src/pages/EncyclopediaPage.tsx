import React, { useMemo, useState } from 'react';
import { GLOSSARY_ENTRIES, MOUNTAINS_24, searchGlossary } from '@fengshui/shared';
import { BookOpen, Compass, Search, Sparkles } from 'lucide-react';
import { FiveElementsSVG } from '../components/FiveElementsSVG';

const CATEGORIES = [
  '全部',
  '五行與人體',
  '二十四山與羅盤',
  '八卦基礎',
  '八宅明鏡',
  '紅書擇日',
  '游年星訣選號',
  '財位文昌與辦公',
  '穿搭與開運飾品',
] as const;

export const EncyclopediaPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('全部');
  const [showMountainsTable, setShowMountainsTable] = useState(false);

  const entries = useMemo(() => searchGlossary(query, category), [query, category]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-tc text-2xl font-black text-[#1F1B16] flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-[#6D3B5E]" />
          命理與風水百科教室
        </h1>
        <p className="mt-1 text-sm text-[#5E5448]">
          從五行相生相剋、人體五臟六腑對應、二十四山羅盤分金、八卦運用到紅書擇日與游年星訣，隨時查詢、邊用邊學。
        </p>
      </div>

      {/* 互動五行相生相剋與人體五臟六腑圖解 */}
      <section className="paper-card hongshu-border rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-tc text-lg font-black text-[#1F1B16] flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#B08439]" />
              互動圖解：五行相生相剋 × 人體五臟六腑對應
            </h2>
            <p className="text-xs text-[#6B5F50] mt-0.5">
              點擊圖中「木、火、土、金、水」任一圓圈，立即查看其生剋關係、對應人體器官、養生警訊與風水化煞器物！
            </p>
          </div>
        </div>
        <FiveElementsSVG />
      </section>

      {/* 二十四山完整度數與屬性速查表（可展開） */}
      <section className="paper-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#B08439]" />
              二十四山羅盤度數與陰陽五行完整速查表（每山 15°）
            </h2>
            <p className="text-xs text-[#6B5F50]">
              涵蓋十二地支、八天干與四維卦（乾坤艮巽），對應後天八卦與相對朝向。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMountainsTable(!showMountainsTable)}
            className="rounded-xl border border-[#D4C3A7] bg-[#FAF4E8] px-3.5 py-1.5 text-xs font-bold text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] cursor-pointer"
          >
            {showMountainsTable ? '收合二十四山全表' : '展開二十四山全表'}
          </button>
        </div>

        {showMountainsTable && (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5DAC7] bg-[#FAF4E8] text-[#5A4423]">
                  <th className="py-2 px-3">山名</th>
                  <th className="py-2 px-3">羅盤度數區間</th>
                  <th className="py-2 px-3">正中度數</th>
                  <th className="py-2 px-3">八卦／方位</th>
                  <th className="py-2 px-3">五行・陰陽</th>
                  <th className="py-2 px-3">類別</th>
                  <th className="py-2 px-3">相對朝向</th>
                  <th className="py-2 px-3">特質說明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7D8]">
                {MOUNTAINS_24.map((m) => (
                  <tr key={m.name} className="hover:bg-[#FCF9F2]">
                    <td className="py-2 px-3 font-serif-tc text-sm font-black text-[#B33A2B]">
                      {m.name}
                    </td>
                    <td className="py-2 px-3 font-mono text-[#5E5448]">
                      {m.startDeg.toFixed(1)}° – {m.endDeg.toFixed(1)}°
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold">{m.centerDeg}°</td>
                    <td className="py-2 px-3">
                      {m.trigram}卦（{m.direction}）
                    </td>
                    <td className="py-2 px-3">
                      {m.element}（{m.yinYang}）
                    </td>
                    <td className="py-2 px-3 text-[#6B5F50]">{m.category}</td>
                    <td className="py-2 px-3 font-semibold text-[#2C6B54]">
                      向{m.oppositeMountain}（{m.oppositeDirection}）
                    </td>
                    <td className="py-2 px-3 text-[#52483E]">{m.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 專有名詞全文檢索與分類知識庫 */}
      <section className="space-y-4">
        <div className="paper-card rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7D6D]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`搜尋專有名詞或疑問（共收錄 ${GLOSSARY_ENTRIES.length} 篇核心詳解，如：二十四山、五鬼、歲破、明財位、天乙貴人...）`}
              className="w-full rounded-xl border border-[#DDD0BA] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#B33A2B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  category === cat
                    ? 'bg-[#B33A2B] text-white'
                    : 'bg-[#F3ECE0] text-[#5E5448] hover:bg-[#E8DEC9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map((entry) => (
            <article key={entry.id} className="paper-card rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#B33A2B]">
                    {entry.category}
                  </span>
                  <h3 className="mt-1.5 font-serif-tc text-lg font-bold text-[#1F1B16]">
                    {entry.term}
                  </h3>
                </div>
              </div>

              <p className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] px-3.5 py-2.5 text-xs font-medium text-[#1F1B16] leading-relaxed">
                {entry.shortDef}
              </p>

              <p className="whitespace-pre-line text-xs text-[#4A3F32] leading-relaxed">
                {entry.detailedExplanation}
              </p>

              <div className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 px-3.5 py-2.5 text-xs text-[#1F5642] leading-relaxed">
                <strong>實務運用：</strong>
                {entry.practicalUsage}
              </div>
            </article>
          ))}
        </div>

        {entries.length === 0 && (
          <div className="paper-card rounded-2xl p-8 text-center text-sm text-[#6B5F50]">
            找不到符合「{query}」的詞條，建議改用更簡短的關鍵字（如「五行」、「空亡」、「文昌」、「生氣」）。
          </div>
        )}
      </section>
    </div>
  );
};
