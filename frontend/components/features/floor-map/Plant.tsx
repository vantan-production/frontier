const LEAF_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

type Props = { x: number; y: number; radius: number; hasPot?: boolean };

/** 上から見た観葉植物 */
export function Plant({ x, y, radius, hasPot = false }: Props) {
  return (
    <g transform={`translate(${x} ${y}) scale(${radius / 10})`}>
      {hasPot && (
        <>
          <circle cx={1} cy={2} r={7.5} className="fill-ink/20" />
          <circle r={7} className="fill-pot" />
        </>
      )}
      {LEAF_ANGLES.map((angle, index) => (
        <ellipse
          key={angle}
          cx={5}
          rx={5.5}
          ry={2.4}
          transform={`rotate(${angle + 12})`}
          className={index % 2 === 0 ? "fill-leaf-dark" : "fill-leaf"}
        />
      ))}
      <circle r={2} className="fill-leaf" />
    </g>
  );
}
