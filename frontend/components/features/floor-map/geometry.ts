import type { SeatOccupancy } from "@/types/api";

export type Area = { x: number; y: number; width: number; height: number };

/** 座っている人から見た机の向き。down は机が下側にある */
export type Facing = "down" | "up";
export type Place = { seat: SeatOccupancy; facing: Facing };

/** ひとつながりの机。rows が2なら、2列が向かい合っている */
export type Island = { name: string; table: Area; rows: 1 | 2; columnWidth: number };

/** 1人分の大きさ。座席の座標を椅子の中心とし、そこから机までの距離と机の奥行きを持つ */
export const PLACE = { width: 100, height: 62, deskStart: 16, deskDepth: 44 };
const MIN_SCALE = 0.4;
/** 向かい合わせとみなす、2列の椅子の間隔(縮尺1のとき) */
const FACING_GAP = { min: 100, max: 170 };

const ROOM_MARGIN = { x: 90, y: 100 };
const ROOM_MIN_HEIGHT = 340;
/** 座席の右に取る、植栽とソファのための幅 */
export const LOUNGE_WIDTH = 330;

/** 座席の間隔が狭いフロアでは、隣と重ならない大きさまで縮める */
function scaleFor(seats: SeatOccupancy[]) {
  let scale = 1;
  seats.forEach((seat, index) => {
    for (const other of seats.slice(index + 1)) {
      const gapX = Math.abs(seat.position_x - other.position_x) / PLACE.width;
      const gapY = Math.abs(seat.position_y - other.position_y) / PLACE.height;
      scale = Math.min(scale, Math.max(gapX, gapY));
    }
  });
  return Math.max(scale, MIN_SCALE);
}

/** 座席番号(3F-A01 など)の英字を島の名前とみなす */
function zoneNameOf(seat: SeatOccupancy) {
  return /([A-Z]+)-?\d+$/.exec(seat.seat_number)?.[1] ?? "";
}

function groupBy<K>(seats: SeatOccupancy[], keyOf: (seat: SeatOccupancy) => K) {
  const groups = new Map<K, SeatOccupancy[]>();
  for (const seat of seats) {
    const key = keyOf(seat);
    groups.set(key, [...(groups.get(key) ?? []), seat]);
  }
  return groups;
}

/** 同じ島の座席を、向かい合う2列か、1列ずつの机に分ける */
function arrangeZone(name: string, seats: SeatOccupancy[], scale: number) {
  const rows = [...groupBy(seats, (seat) => seat.position_y)]
    .sort(([a], [b]) => a - b)
    .map(([y, members]) => ({ y, members }));
  const places: Place[] = [];
  const islands: Island[] = [];

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const next = rows.at(index + 1);
    const gap = next ? next.y - row.y : 0;
    const isFacing = gap >= FACING_GAP.min * scale && gap <= FACING_GAP.max * scale;
    const members = isFacing && next ? [...row.members, ...next.members] : row.members;

    const xs = members.map((seat) => seat.position_x);
    const columnWidth = PLACE.width * scale;
    const x = Math.min(...xs) - columnWidth / 2;
    const deskStart = PLACE.deskStart * scale;
    islands.push({
      name,
      rows: isFacing ? 2 : 1,
      columnWidth,
      table: {
        x,
        y: row.y + deskStart,
        width: Math.max(...xs) + columnWidth / 2 - x,
        height: isFacing ? gap - deskStart * 2 : PLACE.deskDepth * scale,
      },
    });
    places.push(...row.members.map((seat) => ({ seat, facing: "down" as const })));
    if (isFacing && next) {
      places.push(...next.members.map((seat) => ({ seat, facing: "up" as const })));
      index++;
    }
  }
  return { places, islands };
}

/** 座席がすべて入る部屋の大きさ。縦が短いときは、座席を中央に置いて広げる */
function roomAround(seats: SeatOccupancy[]): Area {
  const xs = seats.map((seat) => seat.position_x);
  const ys = seats.map((seat) => seat.position_y);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const x = Math.min(...xs) - PLACE.width / 2 - ROOM_MARGIN.x;
  const height = Math.max(bottom - top + ROOM_MARGIN.y * 2, ROOM_MIN_HEIGHT);
  return {
    x,
    y: (top + bottom - height) / 2,
    width: Math.max(...xs) + PLACE.width / 2 + LOUNGE_WIDTH - x,
    height,
  };
}

/**
 * 座席の座標だけから、机・向き・部屋を決める。
 * 間取りや机の形を返す API は無いため、並び方から推測している。
 */
export function arrangeSeats(seats: SeatOccupancy[]) {
  const scale = scaleFor(seats);
  const zones = [...groupBy(seats, zoneNameOf)].map(([name, members]) =>
    arrangeZone(name, members, scale),
  );
  return {
    scale,
    places: zones.flatMap((zone) => zone.places),
    islands: zones.flatMap((zone) => zone.islands),
    room: roomAround(seats),
  };
}
