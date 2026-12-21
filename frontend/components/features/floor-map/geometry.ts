import type { SeatOccupancy } from "@/types/api";

export type Area = { x: number; y: number; width: number; height: number };
export type Zone = { name: string; area: Area };

/** 座席1つの枠の大きさ。座席の座標を中心に置く */
export const TILE = { width: 94, height: 62 };
const TILE_GAP = 6;
const MIN_SCALE = 0.4;
const ZONE_PADDING = { x: 12, top: 28, bottom: 12 };
const OUTLINE_MARGIN = 20;
const PLANTER = { width: 44, aisle: 12 };

/** 座席の間隔が狭いフロアでは、隣の枠と重ならない大きさまで縮める */
function scaleFor(seats: SeatOccupancy[]) {
  let scale = 1;
  seats.forEach((seat, index) => {
    for (const other of seats.slice(index + 1)) {
      const gapX = Math.abs(seat.position_x - other.position_x) / (TILE.width + TILE_GAP);
      const gapY = Math.abs(seat.position_y - other.position_y) / (TILE.height + TILE_GAP);
      scale = Math.min(scale, Math.max(gapX, gapY));
    }
  });
  return Math.max(scale, MIN_SCALE);
}

/** 座席番号(3F-A01 など)の英字を島の名前とみなす */
function zoneNameOf(seat: SeatOccupancy) {
  return /([A-Z]+)-?\d+$/.exec(seat.seat_number)?.[1] ?? "";
}

function areaAround(seats: SeatOccupancy[], scale: number): Area {
  const xs = seats.map((seat) => seat.position_x);
  const ys = seats.map((seat) => seat.position_y);
  const x = Math.min(...xs) - (TILE.width / 2) * scale - ZONE_PADDING.x;
  const y = Math.min(...ys) - (TILE.height / 2) * scale - ZONE_PADDING.top;
  return {
    x,
    y,
    width: Math.max(...xs) + (TILE.width / 2) * scale + ZONE_PADDING.x - x,
    height: Math.max(...ys) + (TILE.height / 2) * scale + ZONE_PADDING.bottom - y,
  };
}

/**
 * 島が横に3つ以上並ぶ列では、島の間に植栽を置く(実際のオフィスの配置に合わせている)。
 * 通路が狭くて植栽が入らないところには置かない。
 */
function plantersBetween(zones: Zone[]): Area[] {
  const rows: Area[][] = [];
  for (const { area } of zones) {
    const row = rows.find(([first]) => Math.abs(first.y - area.y) < TILE.height / 2);
    if (row) row.push(area);
    else rows.push([area]);
  }
  return rows
    .filter((row) => row.length >= 3)
    .flatMap((row) => {
      const areas = [...row].sort((a, b) => a.x - b.x);
      return areas.slice(1).flatMap((right, index) => {
        const left = areas[index];
        const leftEdge = left.x + left.width;
        if (right.x - leftEdge < PLANTER.width + PLANTER.aisle * 2) return [];
        const x = (leftEdge + right.x - PLANTER.width) / 2;
        return [{ x, y: left.y, width: PLANTER.width, height: left.height }];
      });
    });
}

/** 座席の座標から、枠の縮尺・島の範囲・植栽の位置・図全体の範囲を決める */
export function arrangeSeats(seats: SeatOccupancy[]) {
  const scale = scaleFor(seats);
  const groups = new Map<string, SeatOccupancy[]>();
  for (const seat of seats) {
    const name = zoneNameOf(seat);
    groups.set(name, [...(groups.get(name) ?? []), seat]);
  }
  const zones: Zone[] = [...groups]
    .filter(([name]) => name !== "")
    .map(([name, members]) => ({ name, area: areaAround(members, scale) }));

  const all = areaAround(seats, scale);
  const outline: Area = {
    x: all.x - OUTLINE_MARGIN,
    y: all.y - OUTLINE_MARGIN,
    width: all.width + OUTLINE_MARGIN * 2,
    height: all.height + OUTLINE_MARGIN * 2,
  };
  return { scale, zones, planters: plantersBetween(zones), outline };
}
