import React from 'react';
import { MOUNTAINS_24 } from '@fengshui/shared';
import type { BazhaiSectorDetail, Direction8 } from '@fengshui/shared';

interface LuopanSVGProps {
  sittingDegree: number;
  facingDegree: number;
  houseTrigram: string;
  sittingMountainName: string;
  facingMountainName: string;
  sectors: BazhaiSectorDetail[];
  onSelectDegree?: (deg: number) => void;
  selectedDirection?: Direction8 | null;
  onSelectDirection?: (dir: Direction8) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  // 0° = 正北 (top, -90° in SVG coords), clockwise
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function annularSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  const largeArc = (endDeg - startDeg + 360) % 360 > 180 ? 1 : 0;

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

const SECTOR_START_DEG: Record<Direction8, number> = {
  正北: 337.5,
  東北: 22.5,
  正東: 67.5,
  東南: 112.5,
  正南: 157.5,
  西南: 202.5,
  正西: 247.5,
  西北: 292.5,
};

export const LuopanSVG: React.FC<LuopanSVGProps> = ({
  sittingDegree,
  facingDegree,
  houseTrigram,
  sittingMountainName,
  facingMountainName,
  sectors,
  onSelectDegree,
  selectedDirection,
  onSelectDirection,
}) => {
  const cx = 240;
  const cy = 240;

  const sittingTip = polarToCartesian(cx, cy, 198, sittingDegree);
  const facingTip = polarToCartesian(cx, cy, 198, facingDegree);

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 480 480"
        className="w-full max-w-[440px] drop-shadow-md select-none"
        role="img"
        aria-label="互動式二十四山八宅羅盤"
      >
        {/* 外盤木框 */}
        <circle cx={cx} cy={cy} r={232} fill="#2A1E17" stroke="#B08439" strokeWidth="3" />
        <circle cx={cx} cy={cy} r={222} fill="#F8F1E3" stroke="#C9A255" strokeWidth="1.5" />

        {/* 度數外圈刻度 */}
        {Array.from({ length: 72 }).map((_, i) => {
          const deg = i * 5;
          const isMajor = deg % 45 === 0;
          const pOut = polarToCartesian(cx, cy, 222, deg);
          const pIn = polarToCartesian(cx, cy, isMajor ? 210 : 215, deg);
          return (
            <line
              key={deg}
              x1={pOut.x}
              y1={pOut.y}
              x2={pIn.x}
              y2={pIn.y}
              stroke={isMajor ? '#B33A2B' : '#8C7A64'}
              strokeWidth={isMajor ? 1.6 : 0.8}
            />
          );
        })}

        {/* 主方位外圈字 (北/東/南/西) */}
        {[
          { label: '北 0°', deg: 0 },
          { label: '東 90°', deg: 90 },
          { label: '南 180°', deg: 180 },
          { label: '西 270°', deg: 270 },
        ].map((item) => {
          const pt = polarToCartesian(cx, cy, 203, item.deg);
          return (
            <text
              key={item.label}
              x={pt.x}
              y={pt.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-[#7A5928] text-[9px] font-bold"
            >
              {item.label}
            </text>
          );
        })}

        {/* 二十四山互動環 (r: 154..194) */}
        {MOUNTAINS_24.map((m) => {
          const start = m.centerDeg - 7.5;
          const end = m.centerDeg + 7.5;
          const isSitting = m.name === sittingMountainName;
          const isFacing = m.name === facingMountainName;
          const fill = isSitting
            ? '#B33A2B'
            : isFacing
              ? '#2C6B54'
              : m.yinYang === '陽'
                ? '#FFFDF8'
                : '#F3E9D6';
          const textFill = isSitting || isFacing ? '#FFFDF8' : '#2C221A';
          const labelPt = polarToCartesian(cx, cy, 174, m.centerDeg);

          return (
            <g
              key={m.name}
              onClick={() => onSelectDegree?.(m.centerDeg)}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <path
                d={annularSectorPath(cx, cy, 154, 194, start, end)}
                fill={fill}
                stroke="#B08439"
                strokeWidth="0.9"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textFill}
                transform={`rotate(${m.centerDeg}, ${labelPt.x}, ${labelPt.y})`}
                className="font-serif-tc text-[13px] font-bold"
              >
                {m.name}
              </text>
            </g>
          );
        })}

        {/* 八宅八卦＋游年八星環 (r: 72..154) */}
        {sectors.map((sec) => {
          const start = SECTOR_START_DEG[sec.direction];
          const end = start + 45;
          const mid = (start + 22.5) % 360;
          const isAuspicious = sec.houseStarNature === '吉';
          const isSelected = selectedDirection === sec.direction;

          const bgFill = isAuspicious
            ? isSelected
              ? '#1E5A44'
              : '#E5F2EC'
            : isSelected
              ? '#9E2E20'
              : '#FBECE9';
          const mainTextFill = isSelected
            ? '#FFFDF8'
            : isAuspicious
              ? '#1B523D'
              : '#9C2B1E';

          const pStar = polarToCartesian(cx, cy, 128, mid);
          const pTrigram = polarToCartesian(cx, cy, 98, mid);

          return (
            <g
              key={sec.direction}
              onClick={() => onSelectDirection?.(sec.direction)}
              className="cursor-pointer transition-opacity hover:opacity-90"
            >
              <path
                d={annularSectorPath(cx, cy, 72, 154, start, end)}
                fill={bgFill}
                stroke={isSelected ? '#B08439' : '#C9B38D'}
                strokeWidth={isSelected ? 2.5 : 1.1}
              />
              <text
                x={pStar.x}
                y={pStar.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={mainTextFill}
                className="font-serif-tc text-[14px] font-bold"
              >
                {sec.houseStar}
              </text>
              <text
                x={pTrigram.x}
                y={pTrigram.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isSelected ? '#FDECD2' : '#5E5346'}
                className="text-[11px] font-semibold"
              >
                {sec.trigram}・{sec.direction}
              </text>
            </g>
          );
        })}

        {/* 坐向軸線 */}
        <line
          x1={sittingTip.x}
          y1={sittingTip.y}
          x2={facingTip.x}
          y2={facingTip.y}
          stroke="#B33A2B"
          strokeWidth="1.8"
          strokeDasharray="5 4"
          opacity="0.7"
          pointerEvents="none"
        />

        {/* 天池中宮 */}
        <circle cx={cx} cy={cy} r={70} fill="#251C15" stroke="#C99D52" strokeWidth="3" />
        <circle cx={cx} cy={cy} r={62} fill="#FAF4E8" stroke="#B08439" strokeWidth="1" />

        <text
          x={cx}
          y={cy - 22}
          textAnchor="middle"
          className="fill-[#8C6429] text-[10px] font-semibold tracking-widest"
        >
          八宅明鏡天池
        </text>
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="font-serif-tc fill-[#B33A2B] text-[26px] font-black"
        >
          {houseTrigram}宅
        </text>
        <text
          x={cx}
          y={cy + 27}
          textAnchor="middle"
          className="fill-[#3C332A] text-[11px] font-bold"
        >
          坐{sittingMountainName}向{facingMountainName}
        </text>
        <text
          x={cx}
          y={cy + 42}
          textAnchor="middle"
          className="fill-[#7A6E60] text-[10px]"
        >
          坐 {sittingDegree.toFixed(1)}°
        </text>
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-[#5E5448]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#B33A2B]" /> 坐山（{sittingMountainName}）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#2C6B54]" /> 朝向（{facingMountainName}）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#E5F2EC] border border-[#2C6B54]/40" /> 四吉方
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#FBECE9] border border-[#B33A2B]/40" /> 四凶方
        </span>
      </div>
      <p className="mt-1 text-[11px] text-[#7D7060]">
        提示：可直接點擊外圈「二十四山」快速切換坐山，或點擊內圈「八方位」查看詳細解法
      </p>
    </div>
  );
};
