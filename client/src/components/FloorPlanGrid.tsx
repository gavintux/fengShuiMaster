import React from 'react';
import type { Direction8 } from '@fengshui/shared';

export interface FloorCellData {
  direction: Direction8 | '中宮';
  title: string;
  subtitle?: string;
  badges?: { text: string; tone: 'gold' | 'jade' | 'vermilion' | 'blue' | 'neutral' }[];
  highlight?: 'best' | 'good' | 'warn' | 'door' | 'normal';
  footer?: string;
}

interface FloorPlanGridProps {
  cells: Record<Direction8 | '中宮', FloorCellData>;
  doorDirection?: Direction8;
  windowDirection?: Direction8;
  caption?: string;
}

const GRID_LAYOUT: (Direction8 | '中宮')[][] = [
  ['西北', '正北', '東北'],
  ['正西', '中宮', '正東'],
  ['西南', '正南', '東南'],
];

const TONE_CLASS = {
  gold: 'bg-[#B08439]/15 text-[#875D19] border-[#B08439]/30',
  jade: 'bg-[#2C6B54]/12 text-[#1F5642] border-[#2C6B54]/25',
  vermilion: 'bg-[#B33A2B]/12 text-[#9B2C1E] border-[#B33A2B]/25',
  blue: 'bg-[#2B4C6F]/12 text-[#234160] border-[#2B4C6F]/25',
  neutral: 'bg-[#EDE5D6] text-[#4E453B] border-[#D8CBB4]',
};

const HIGHLIGHT_CLASS = {
  best: 'bg-[#FFF7E6] border-[#C58E2F] ring-2 ring-[#C58E2F]/30',
  good: 'bg-[#F2FAF6] border-[#2C6B54]/45',
  warn: 'bg-[#FDF3F1] border-[#B33A2B]/40',
  door: 'bg-[#F5F1E9] border-[#8C7A64] border-dashed',
  normal: 'bg-[#FFFDF8] border-[#E5DAC7]',
};

export const FloorPlanGrid: React.FC<FloorPlanGridProps> = ({
  cells,
  doorDirection,
  windowDirection,
  caption,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-[#6B5F50] px-1">
        <span>方位平面九宮圖（上北・下南・左西・右東）</span>
        <div className="flex items-center gap-3">
          {doorDirection && (
            <span className="font-medium text-[#8C5B16]">大門：{doorDirection}</span>
          )}
          {windowDirection && (
            <span className="font-medium text-[#2B4C6F]">主窗：{windowDirection}</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {GRID_LAYOUT.flat().map((dir) => {
          const cell = cells[dir];
          const isDoor = doorDirection === dir;
          const isWin = windowDirection === dir;
          const styleKey = cell.highlight ?? 'normal';

          return (
            <div
              key={dir}
              className={`rounded-xl border p-2.5 sm:p-3.5 min-h-[118px] flex flex-col justify-between transition ${HIGHLIGHT_CLASS[styleKey]}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-serif-tc text-xs sm:text-sm font-bold text-[#1F1B16]">
                    {dir}
                  </span>
                  <div className="flex items-center gap-1">
                    {isDoor && (
                      <span className="rounded bg-[#8C5B16] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        大門
                      </span>
                    )}
                    {isWin && (
                      <span className="rounded bg-[#2B4C6F] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        窗
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#3C332A]">{cell.title}</div>
                {cell.subtitle && (
                  <div className="text-[11px] text-[#6B5F50] mt-0.5">{cell.subtitle}</div>
                )}
              </div>

              {cell.badges && cell.badges.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {cell.badges.map((b, idx) => (
                    <span
                      key={idx}
                      className={`inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${TONE_CLASS[b.tone]}`}
                    >
                      {b.text}
                    </span>
                  ))}
                </div>
              )}

              {cell.footer && (
                <div className="mt-2 pt-1.5 border-t border-[#E5DAC7]/70 text-[10px] font-medium text-[#5E5448]">
                  {cell.footer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {caption && <p className="text-xs text-[#726557] text-center">{caption}</p>}
    </div>
  );
};
