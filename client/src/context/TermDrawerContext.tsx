import React, { createContext, useContext, useState } from 'react';
import { getGlossaryById, GLOSSARY_ENTRIES } from '@fengshui/shared';
import type { GlossaryEntry } from '@fengshui/shared';
import { BookOpen, Sparkles, X } from 'lucide-react';

interface TermDrawerContextValue {
  openTerm: (termId: string) => void;
  closeTerm: () => void;
}

const TermDrawerContext = createContext<TermDrawerContextValue | null>(null);

export const TermDrawerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);

  const openTerm = (termId: string) => {
    const found =
      getGlossaryById(termId) ??
      GLOSSARY_ENTRIES.find(
        (e) => e.term.includes(termId) || e.aliases?.some((a) => a.includes(termId)),
      );
    if (found) setActiveEntry(found);
  };

  const closeTerm = () => setActiveEntry(null);

  return (
    <TermDrawerContext.Provider value={{ openTerm, closeTerm }}>
      {children}

      {activeEntry && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={closeTerm}
            aria-label="關閉術語解析抽屜"
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-[#FFFDF8] border-l border-[#DECFAF] shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between border-b border-[#E5DAC7] bg-[#F6EFE2] px-6 py-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-xs font-medium text-[#B33A2B]">
                  <BookOpen className="h-3.5 w-3.5" />
                  {activeEntry.category}
                </span>
                <h3 className="mt-2 text-xl font-bold text-[#1F1B16] font-serif-tc">
                  {activeEntry.term}
                </h3>
                {activeEntry.aliases && activeEntry.aliases.length > 0 && (
                  <p className="mt-1 text-xs text-[#6B5F50]">
                    別稱／關鍵字：{activeEntry.aliases.join('・')}
                  </p>
                )}
              </div>
              <button
                onClick={closeTerm}
                className="rounded-lg p-1.5 text-[#62584B] hover:bg-[#EAE0CE] hover:text-[#1F1B16]"
                aria-label="關閉"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-sm leading-relaxed">
              <div className="rounded-xl bg-[#FAF5EB] border border-[#E6D9C2] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#B08439]">
                  白話一句懂
                </div>
                <p className="mt-1.5 text-[#1F1B16] font-medium">{activeEntry.shortDef}</p>
              </div>

              <div>
                <h4 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-1.5">
                  <span className="inline-block h-3.5 w-1 rounded-full bg-[#B33A2B]" />
                  核心原理與結構
                </h4>
                <p className="mt-2 whitespace-pre-line text-[#3A332B]">
                  {activeEntry.detailedExplanation}
                </p>
              </div>

              <div className="rounded-xl border border-[#2C6B54]/25 bg-[#2C6B54]/5 p-4">
                <h4 className="font-serif-tc text-sm font-bold text-[#2C6B54] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  實務判斷與日常運用
                </h4>
                <p className="mt-2 whitespace-pre-line text-[#2D3B34]">
                  {activeEntry.practicalUsage}
                </p>
              </div>

              {activeEntry.relatedIds && activeEntry.relatedIds.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#6B5F50] mb-2">延伸閱讀相關概念</div>
                  <div className="flex flex-wrap gap-2">
                    {activeEntry.relatedIds.map((rid) => {
                      const rel = getGlossaryById(rid);
                      if (!rel) return null;
                      return (
                        <button
                          key={rid}
                          onClick={() => setActiveEntry(rel)}
                          className="rounded-lg border border-[#D9CBB3] bg-white px-3 py-1.5 text-xs font-medium text-[#4A3F32] hover:border-[#B33A2B] hover:text-[#B33A2B] transition"
                        >
                          {rel.term} →
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </TermDrawerContext.Provider>
  );
};

export function useTermDrawer() {
  const ctx = useContext(TermDrawerContext);
  if (!ctx) throw new Error('useTermDrawer must be used inside TermDrawerProvider');
  return ctx;
}
