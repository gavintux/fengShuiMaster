import React, { useState } from 'react';
import { FIVE_ELEMENTS_DETAIL } from '@fengshui/shared';
import type { WuXing } from '@fengshui/shared';

const POSITIONS: Record<WuXing, { x: number; y: number }> = {
  火: { x: 200, y: 52 },
  土: { x: 332, y: 148 },
  金: { x: 282, y: 298 },
  水: { x: 118, y: 298 },
  木: { x: 68, y: 148 },
};

const SHENG_EDGES: [WuXing, WuXing][] = [
  ['木', '火'],
  ['火', '土'],
  ['土', '金'],
  ['金', '水'],
  ['水', '木'],
];

const KE_EDGES: [WuXing, WuXing][] = [
  ['木', '土'],
  ['土', '水'],
  ['水', '火'],
  ['火', '金'],
  ['金', '木'],
];

export const FiveElementsSVG: React.FC = () => {
  const [selected, setSelected] = useState<WuXing>('木');
  const detail = FIVE_ELEMENTS_DETAIL.find((e) => e.element === selected)!;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-5 flex flex-col items-center">
        <svg viewBox="0 0 400 355" className="w-full max-w-[360px] select-none">
          <defs>
            <marker
              id="arrow-sheng"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2C6B54" />
            </marker>
            <marker
              id="arrow-ke"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B33A2B" />
            </marker>
          </defs>

          {/* 內圈相剋五角星（虛線紅） */}
          {KE_EDGES.map(([from, to]) => {
            const p1 = POSITIONS[from];
            const p2 = POSITIONS[to];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            const sx = p1.x + (dx / len) * 34;
            const sy = p1.y + (dy / len) * 34;
            const ex = p2.x - (dx / len) * 36;
            const ey = p2.y - (dy / len) * 36;
            const active = from === selected || to === selected;
            return (
              <line
                key={`ke-${from}-${to}`}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke="#B33A2B"
                strokeWidth={active ? 2.2 : 1.1}
                strokeDasharray="5 4"
                opacity={active ? 0.9 : 0.25}
                markerEnd="url(#arrow-ke)"
              />
            );
          })}

          {/* 外圈相生五邊形（實線綠） */}
          {SHENG_EDGES.map(([from, to]) => {
            const p1 = POSITIONS[from];
            const p2 = POSITIONS[to];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            const sx = p1.x + (dx / len) * 36;
            const sy = p1.y + (dy / len) * 36;
            const ex = p2.x - (dx / len) * 38;
            const ey = p2.y - (dy / len) * 38;
            const active = from === selected || to === selected;
            return (
              <line
                key={`sheng-${from}-${to}`}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke="#2C6B54"
                strokeWidth={active ? 2.8 : 1.5}
                opacity={active ? 0.95 : 0.35}
                markerEnd="url(#arrow-sheng)"
              />
            );
          })}

          {/* 五行節點 */}
          {FIVE_ELEMENTS_DETAIL.map((el) => {
            const pt = POSITIONS[el.element];
            const isSel = el.element === selected;
            return (
              <g
                key={el.element}
                onClick={() => setSelected(el.element)}
                className="cursor-pointer transition-transform"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSel ? 34 : 30}
                  fill={isSel ? el.colorHex : '#FFFDF8'}
                  stroke={el.colorHex}
                  strokeWidth={isSel ? 3 : 2.2}
                />
                <text
                  x={pt.x}
                  y={pt.y - 4}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSel ? '#FFFDF8' : el.colorHex}
                  className="font-serif-tc text-[20px] font-black"
                >
                  {el.element}
                </text>
                <text
                  x={pt.x}
                  y={pt.y + 15}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSel ? '#F6EFE2' : '#6B5F50'}
                  className="text-[10px] font-semibold"
                >
                  {el.zangOrgan}・{el.fuOrgan}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex items-center gap-4 text-xs text-[#5E5448] mt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-[#2C6B54]" /> 外圈實線：相生（滋養通關）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-[#B33A2B]" /> 內星虛線：相剋（制約平衡）
          </span>
        </div>
      </div>

      {/* 右側詳解卡 */}
      <div className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DAC7] pb-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl font-serif-tc text-2xl font-black text-white shadow-sm"
              style={{ backgroundColor: detail.colorHex }}
            >
              {detail.element}
            </span>
            <div>
              <h3 className="text-lg font-bold text-[#1F1B16]">
                五行屬「{detail.element}」— {detail.direction}・{detail.season}
              </h3>
              <p className="text-xs text-[#6B5F50]">
                代表八卦：{detail.trigrams.join('、')} ｜ 開運色：{detail.colors.join('、')}
              </p>
            </div>
          </div>
        </div>

        {/* 生剋關係四格 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
          <div className="rounded-xl bg-[#2C6B54]/8 border border-[#2C6B54]/20 p-2.5">
            <div className="text-[#5E5448]">生我（印星滋養）</div>
            <div className="mt-1 font-serif-tc text-base font-bold text-[#2C6B54]">
              {detail.generatedBy} 生 {detail.element}
            </div>
          </div>
          <div className="rounded-xl bg-[#2C6B54]/8 border border-[#2C6B54]/20 p-2.5">
            <div className="text-[#5E5448]">我生（食傷洩秀）</div>
            <div className="mt-1 font-serif-tc text-base font-bold text-[#2C6B54]">
              {detail.element} 生 {detail.generates}
            </div>
          </div>
          <div className="rounded-xl bg-[#B33A2B]/8 border border-[#B33A2B]/20 p-2.5">
            <div className="text-[#5E5448]">我剋（財星掌控）</div>
            <div className="mt-1 font-serif-tc text-base font-bold text-[#B33A2B]">
              {detail.element} 剋 {detail.controls}
            </div>
          </div>
          <div className="rounded-xl bg-[#B33A2B]/8 border border-[#B33A2B]/20 p-2.5">
            <div className="text-[#5E5448]">剋我（官殺壓力）</div>
            <div className="mt-1 font-serif-tc text-base font-bold text-[#B33A2B]">
              {detail.controlledBy} 剋 {detail.element}
            </div>
          </div>
        </div>

        {/* 人體器官與中醫對應 */}
        <div className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] p-4 space-y-2.5">
          <div className="text-xs font-bold text-[#8C5B16] tracking-wide">
            人體五臟六腑與身心對應（中醫＋命理共通）
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <div><span className="text-[#6B5F50]">五臟：</span><strong className="text-[#1F1B16]">{detail.zangOrgan}</strong></div>
            <div><span className="text-[#6B5F50]">六腑：</span><strong className="text-[#1F1B16]">{detail.fuOrgan}</strong></div>
            <div><span className="text-[#6B5F50]">開竅五官：</span><strong className="text-[#1F1B16]">{detail.senseOrgan}</strong></div>
            <div><span className="text-[#6B5F50]">五體：</span><strong className="text-[#1F1B16]">{detail.tissue}</strong></div>
            <div><span className="text-[#6B5F50]">五志情緒：</span><strong className="text-[#1F1B16]">{detail.emotion}</strong></div>
            <div><span className="text-[#6B5F50]">五味：</span><strong className="text-[#1F1B16]">{detail.taste}</strong></div>
          </div>
          <p className="text-xs text-[#5A3D2E] pt-1 border-t border-[#E5DAC7]/70 leading-relaxed">
            <strong>養生警訊：</strong>{detail.healthWarning}
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#6B5F50] mb-1.5">常用風水開運／化煞器物</div>
          <div className="flex flex-wrap gap-1.5">
            {detail.fengshuiItems.map((item) => (
              <span
                key={item}
                className="rounded-full bg-[#F3ECE0] border border-[#DFD2BC] px-3 py-1 text-xs text-[#3C332A]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
