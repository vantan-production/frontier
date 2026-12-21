import { Plant } from "./Plant";
import { PLACE, type Island, type Place } from "./geometry";

type Props = { islands: Island[]; places: Place[]; scale: number };

/** 椅子と机。人や空席の表示は、この上に Desk が重ねる */
export function Furniture({ islands, places, scale }: Props) {
  return (
    <g aria-hidden>
      {places.map(({ seat, facing }) => (
        <g
          key={seat.seat_id}
          transform={`translate(${seat.position_x} ${seat.position_y}) scale(${scale} ${facing === "up" ? -scale : scale})`}
        >
          <Chair />
        </g>
      ))}
      {islands.map((island) => (
        <Table key={`${island.table.x}-${island.table.y}`} island={island} scale={scale} />
      ))}
      {places.map(({ seat, facing }) => (
        <g
          key={seat.seat_id}
          transform={`translate(${seat.position_x} ${seat.position_y}) scale(${scale} ${facing === "up" ? -scale : scale})`}
        >
          <Laptop />
        </g>
      ))}
    </g>
  );
}

function Chair() {
  return (
    <>
      <rect x={-22} y={-8} width={6} height={20} rx={3} className="fill-chair" />
      <rect x={16} y={-8} width={6} height={20} rx={3} className="fill-chair" />
      <rect x={-16} y={-12} width={32} height={30} rx={7} className="fill-chair-seat" />
      <rect x={-18} y={-20} width={36} height={10} rx={5} className="fill-chair" />
    </>
  );
}

function Laptop() {
  return (
    <g transform="translate(34 34)">
      <rect x={-10} y={-10} width={20} height={11} rx={1.5} className="fill-line-strong" />
      <rect x={-7.5} y={-8} width={15} height={5} className="fill-frame" />
      <rect x={-10} y={2} width={20} height={4} rx={1} className="fill-chair" />
    </g>
  );
}

function Table({ island, scale }: { island: Island; scale: number }) {
  const { table, rows, columnWidth } = island;
  const right = table.x + table.width;
  const centerY = table.y + table.height / 2;
  const seams = Array.from(
    { length: Math.round(table.width / columnWidth) - 1 },
    (_, index) => table.x + columnWidth * (index + 1),
  );
  const plantCount = Math.floor((table.width - columnWidth) / (13 * scale));

  return (
    <g>
      <rect
        x={table.x + 3}
        y={table.y + 5}
        width={table.width}
        height={table.height}
        rx={3}
        className="fill-ink/20"
      />
      <rect {...table} rx={3} className="fill-desk stroke-desk-line" />
      {seams.map((x) => (
        <line key={x} x1={x} x2={x} y1={table.y} y2={table.y + table.height} className="stroke-desk-line" />
      ))}
      {rows === 2 && (
        <>
          <line x1={table.x} x2={right} y1={centerY} y2={centerY} className="stroke-desk-line" />
          {Array.from({ length: plantCount }, (_, index) => (
            <Plant
              key={index}
              x={table.x + columnWidth / 2 + (index + 0.5) * 13 * scale}
              y={centerY}
              radius={8 * scale}
            />
          ))}
        </>
      )}
      {island.name && (
        <text
          x={table.x}
          y={table.y - (PLACE.deskStart + 32) * scale}
          fontSize={13}
          className="fill-ink font-bold"
        >
          {island.name}エリア
        </text>
      )}
    </g>
  );
}
