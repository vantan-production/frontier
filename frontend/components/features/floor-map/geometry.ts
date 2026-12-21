import type { SeatOccupancy } from "@/types/api";
import type { Area } from "./floorLayouts";

/** 机1台の大きさ。縦の CHAIR は、机の手前に描く椅子の分 */
export const DESK = { width: 94, height: 56, chair: 16 };
const MIN_DESK_SCALE = 0.4;
const ZONE_PADDING = { x: 12, top: 30, bottom: 12 };
const OUTLINE_MARGIN = 40;

/** 座席の間隔が狭いフロアでは、机どうしが重ならない大きさまで縮める */
export function deskScaleFor(seats: SeatOccupancy[]) {
  let scale = 1;
  seats.forEach((seat, index) => {
    for (const other of seats.slice(index + 1)) {
      const gapX = Math.abs(seat.position_x - other.position_x) / DESK.width;
      const gapY = Math.abs(seat.position_y - other.position_y) / (DESK.height + DESK.chair);
      scale = Math.min(scale, Math.max(gapX, gapY));
    }
  });
  return Math.max(scale, MIN_DESK_SCALE);
}

function areaAround(seats: SeatOccupancy[], scale: number): Area {
  const xs = seats.map((seat) => seat.position_x);
  const ys = seats.map((seat) => seat.position_y);
  const halfWidth = (DESK.width / 2) * scale;
  const halfHeight = (DESK.height / 2) * scale;
  const x = Math.min(...xs) - halfWidth;
  const y = Math.min(...ys) - halfHeight;
  return {
    x,
    y,
    width: Math.max(...xs) + halfWidth - x,
    height: Math.max(...ys) + halfHeight + DESK.chair * scale - y,
  };
}

export type Zone = { name: string; area: Area };

/** 座席番号(3F-A01 など)の英字を島の名前とみなし、島ごとの範囲を求める */
export function zonesOf(seats: SeatOccupancy[], scale: number): Zone[] {
  const groups = Map.groupBy(seats, (seat) => /([A-Z]+)-?\d+$/.exec(seat.seat_number)?.[1] ?? "");
  return [...groups]
    .filter(([name]) => name !== "")
    .map(([name, members]) => {
      const area = areaAround(members, scale);
      return {
        name,
        area: {
          x: area.x - ZONE_PADDING.x,
          y: area.y - ZONE_PADDING.top,
          width: area.width + ZONE_PADDING.x * 2,
          height: area.height + ZONE_PADDING.top + ZONE_PADDING.bottom,
        },
      };
    });
}

/** 間取りも画像も無いフロアで、座席がすべて入る範囲 */
export function outlineOf(seats: SeatOccupancy[], scale: number): Area {
  const area = areaAround(seats, scale);
  return {
    x: area.x - OUTLINE_MARGIN,
    y: area.y - OUTLINE_MARGIN,
    width: area.width + OUTLINE_MARGIN * 2,
    height: area.height + OUTLINE_MARGIN * 2,
  };
}
