import type { FloorLayout, Room } from "./floorLayouts";
import type { Zone } from "./geometry";

const WALL_INSET = 20;
const ENTRANCE_WIDTH = 56;
const DOOR_WIDTH = 26;

/** 外壁・通路・部屋。座席の下に敷く、操作できない図 */
export function FloorStructure({ layout }: { layout: FloorLayout }) {
  const { width, height, rooms, corridors, entranceX } = layout;
  const wallBottom = height - WALL_INSET;

  return (
    <g aria-hidden>
      <rect
        x={WALL_INSET}
        y={WALL_INSET}
        width={width - WALL_INSET * 2}
        height={height - WALL_INSET * 2}
        className="fill-surface-muted"
      />
      {corridors.map((corridor) => (
        <g key={`${corridor.x}-${corridor.y}`}>
          <rect {...corridor} className="fill-line" />
          <text
            x={corridor.x + 24}
            y={corridor.y + corridor.height / 2 + 4}
            fontSize={11}
            letterSpacing={4}
            className="fill-ink-sub"
          >
            通路
          </text>
        </g>
      ))}
      {rooms.map((room) => (
        <RoomShape key={room.name} room={room} />
      ))}
      <rect
        x={WALL_INSET}
        y={WALL_INSET}
        width={width - WALL_INSET * 2}
        height={height - WALL_INSET * 2}
        strokeWidth={5}
        className="fill-none stroke-ink-muted"
      />
      {/* 出入口。外壁を床の色で切り、開いているように見せる */}
      <line
        x1={entranceX}
        x2={entranceX + ENTRANCE_WIDTH}
        y1={wallBottom}
        y2={wallBottom}
        strokeWidth={7}
        className="stroke-line"
      />
      <text
        x={entranceX + ENTRANCE_WIDTH / 2}
        y={wallBottom - 10}
        textAnchor="middle"
        fontSize={11}
        className="fill-ink-sub"
      >
        出入口
      </text>
    </g>
  );
}

function RoomShape({ room }: { room: Room }) {
  const centerX = room.x + room.width / 2;
  const centerY = room.y + room.height / 2;
  return (
    <g>
      <rect
        x={room.x}
        y={room.y}
        width={room.width}
        height={room.height}
        strokeWidth={3}
        className="fill-surface stroke-ink-muted"
      />
      <Door room={room} />
      <text x={centerX} y={centerY} textAnchor="middle" fontSize={13} className="fill-ink-sub font-medium">
        {room.name}
      </text>
      {room.capacity && (
        <text x={centerX} y={centerY + 17} textAnchor="middle" fontSize={11} className="fill-ink-muted">
          {room.capacity}名
        </text>
      )}
    </g>
  );
}

/** 壁の切れ目と、部屋の内側へ開いた扉 */
function Door({ room }: { room: Room }) {
  const { side, offset } = room.door;
  const isLeft = side === "left";
  const x = isLeft ? room.x : room.x + offset;
  const y = isLeft ? room.y + offset : room.y + room.height;
  const gapEnd = isLeft ? { x, y: y + DOOR_WIDTH } : { x: x + DOOR_WIDTH, y };
  const leafEnd = isLeft ? { x: x + DOOR_WIDTH, y } : { x, y: y - DOOR_WIDTH };

  return (
    <>
      <line x1={x} y1={y} x2={gapEnd.x} y2={gapEnd.y} strokeWidth={5} className="stroke-surface-muted" />
      <path
        d={`M ${x} ${y} L ${leafEnd.x} ${leafEnd.y} A ${DOOR_WIDTH} ${DOOR_WIDTH} 0 0 1 ${gapEnd.x} ${gapEnd.y}`}
        strokeWidth={1.2}
        className="fill-none stroke-line-strong"
      />
    </>
  );
}

export function ZoneShape({ zone }: { zone: Zone }) {
  return (
    <g aria-hidden>
      <rect {...zone.area} rx={8} className="fill-accent-soft/60" />
      <text
        x={zone.area.x + 12}
        y={zone.area.y + 20}
        fontSize={12}
        className="fill-ink-sub font-medium"
      >
        {zone.name}エリア
      </text>
    </g>
  );
}
