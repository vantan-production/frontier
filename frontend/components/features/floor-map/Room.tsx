import { useId } from "react";
import { cn } from "@/lib/cn";
import { LOUNGE_WIDTH, type Area } from "./geometry";
import { Plant } from "./Plant";

const WALL = 16;
const WINDOW_HEIGHT = 56;
const PLANTER = { width: 64, height: 150 };

/** 床・窓・植栽・ソファ。座席以外は雰囲気を伝えるための図で、実際の配置ではない */
export function Room({ room }: { room: Area }) {
  const patternId = useId();
  const right = room.x + room.width;
  const bottom = room.y + room.height;
  const centerY = room.y + room.height / 2;
  const loungeX = right - LOUNGE_WIDTH;

  return (
    <g aria-hidden>
      <defs>
        {/* 板の継ぎ目をずらした木の床 */}
        <pattern id={patternId} width={120} height={24} patternUnits="userSpaceOnUse">
          <rect width={120} height={24} className="fill-floor" />
          <path
            d="M0 .5H120M0 12.5H120M30.5 0V12M90.5 12V24"
            strokeWidth={0.7}
            className="fill-none stroke-floor-line"
          />
        </pattern>
      </defs>
      <rect {...room} fill={`url(#${patternId})`} />
      <TopWall room={room} />
      <GlassWall x={room.x} y={room.y} height={room.height} />
      <GlassWall x={right - WALL} y={room.y} height={room.height} />

      <Plant x={room.x + 38} y={room.y + 42} radius={19} hasPot />
      <Plant x={room.x + 38} y={bottom - 34} radius={19} hasPot />
      <Plant x={right - 40} y={room.y + 42} radius={19} hasPot />
      <Planter x={loungeX + 50} y={centerY - PLANTER.height / 2} />
      <Lounge x={right - 178} y={centerY - 84} />
    </g>
  );
}

function TopWall({ room }: { room: Area }) {
  return (
    <>
      <rect x={room.x} y={room.y} width={room.width} height={WALL} className="fill-glass" />
      {[0, 0.3, 0.62, 0.9].map((ratio) => (
        <rect
          key={ratio}
          x={room.x + room.width * ratio}
          y={room.y}
          width={room.width * 0.1}
          height={WALL}
          className="fill-cabinet"
        />
      ))}
      <rect x={room.x} y={room.y + WALL - 2} width={room.width} height={2} className="fill-frame" />
    </>
  );
}

function GlassWall({ x, y, height }: { x: number; y: number; height: number }) {
  const frames = Array.from(
    { length: Math.ceil(height / WINDOW_HEIGHT) },
    (_, index) => y + index * WINDOW_HEIGHT,
  );
  return (
    <>
      <rect x={x} y={y} width={WALL} height={height} className="fill-glass" />
      <path
        d={`M${x + 1} ${y}V${y + height}M${x + WALL - 1} ${y}V${y + height}${frames
          .map((frameY) => `M${x} ${frameY}h${WALL}`)
          .join("")}`}
        strokeWidth={2}
        className="fill-none stroke-frame"
      />
    </>
  );
}

function Planter({ x, y }: { x: number; y: number }) {
  const { width, height } = PLANTER;
  const plants = [22, 50, 78, 106, 130];
  return (
    <>
      <rect x={x + 3} y={y + 5} width={width} height={height} rx={2} className="fill-ink/20" />
      <rect x={x} y={y} width={width} height={height} rx={2} className="fill-pot stroke-desk-line" />
      <rect x={x + 5} y={y + 5} width={width - 10} height={height - 10} className="fill-gravel" />
      {plants.map((offset, index) => (
        <Plant key={offset} x={x + width / 2 + (index % 2 === 0 ? -6 : 7)} y={y + offset} radius={21} />
      ))}
    </>
  );
}

function Lounge({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x + 8} y={y + 24} width={130} height={120} rx={2} className="fill-rug" />
      <Sofa x={x + 14} y={y} width={112} className="fill-sofa-beige" />
      <Sofa x={x + 14} y={y + 168} width={112} isFlipped className="fill-sofa-gray" />
      <rect x={x + 44} y={y + 63} width={52} height={42} rx={2} className="fill-pot stroke-desk-line" />
      <Plant x={x + 70} y={y + 84} radius={9} />
    </>
  );
}

type SofaProps = { x: number; y: number; width: number; isFlipped?: boolean; className: string };

function Sofa({ x, y, width, isFlipped = false, className }: SofaProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${isFlipped ? -1 : 1})`}>
      <rect width={width} height={46} rx={6} className={cn("stroke-ink/30", className)} />
      <path
        d={`M10 46V14H${width - 10}V46M${width / 2} 14V46`}
        className="fill-white/15 stroke-ink/30"
      />
    </g>
  );
}
