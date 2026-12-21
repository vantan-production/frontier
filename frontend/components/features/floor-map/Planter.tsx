import type { Area } from "./geometry";

const LEAF_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const FRAME = 4;
const PLANT_RADIUS = 16;
/** 株の間隔。葉が少し重なるよう、直径より狭くする */
const PLANT_PITCH = 24;

/** 床に置いた植栽。砂利を敷いた木枠に、株を縦一列に並べる */
export function Planter({ area }: { area: Area }) {
  const { x, y, width, height } = area;
  const centerX = x + width / 2;
  const span = height - (FRAME + PLANT_RADIUS) * 2;
  const intervals = Math.max(1, Math.round(span / PLANT_PITCH));
  const plantYs = Array.from(
    { length: intervals + 1 },
    (_, index) => y + FRAME + PLANT_RADIUS + (span / intervals) * index,
  );

  return (
    <g aria-hidden>
      <rect {...area} rx={4} className="fill-surface stroke-line-strong" />
      <rect
        x={x + FRAME}
        y={y + FRAME}
        width={width - FRAME * 2}
        height={height - FRAME * 2}
        rx={2}
        className="fill-gravel"
      />
      {plantYs.map((plantY, index) => (
        <Plant key={plantY} x={centerX} y={plantY} rotation={index * 17} />
      ))}
    </g>
  );
}

/** 上から見た株。並べたときに同じ形が続いて見えないよう、向きを変える */
function Plant({ x, y, rotation }: { x: number; y: number; rotation: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${PLANT_RADIUS / 10})`}>
      {LEAF_ANGLES.map((angle, index) => (
        <ellipse
          key={angle}
          cx={5}
          rx={5}
          ry={2.4}
          transform={`rotate(${angle})`}
          className={index % 2 === 0 ? "fill-leaf-dark" : "fill-leaf"}
        />
      ))}
      <circle r={2} className="fill-leaf" />
    </g>
  );
}
