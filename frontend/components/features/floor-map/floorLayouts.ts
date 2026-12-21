export type Area = { x: number; y: number; width: number; height: number };
export type Room = Area & {
  name: string;
  capacity?: number;
  /** ドアを付ける壁と、壁の端からの距離 */
  door: { side: "left" | "bottom"; offset: number };
};
export type FloorLayout = {
  width: number;
  height: number;
  rooms: Room[];
  corridors: Area[];
  /** 建物の外壁に開ける出入口。下の壁の左端からの位置 */
  entranceX: number;
};

/**
 * 間取りの図。キーは floors.map_image_url で、座標は座席の position_x / position_y と同じ px。
 *
 * 間取りを返す API は無く、map_image_url が指す画像もまだ用意されていないため、
 * frontier-design.html を元にした仮の間取りをここで描いている。
 * 本物のマップ画像を public/maps/ に置いたら、そのフロアの行を消すと画像に切り替わる。
 */
const LAYOUTS: Record<string, FloorLayout> = {
  "/maps/hq_3f.png": {
    width: 800,
    height: 360,
    rooms: [
      { name: "会議室 A", capacity: 8, x: 440, y: 20, width: 160, height: 112, door: { side: "left", offset: 70 } },
      { name: "会議室 B", capacity: 4, x: 600, y: 20, width: 180, height: 112, door: { side: "bottom", offset: 20 } },
      { name: "大会議室", capacity: 20, x: 500, y: 172, width: 280, height: 112, door: { side: "left", offset: 40 } },
    ],
    corridors: [{ x: 20, y: 292, width: 760, height: 48 }],
    entranceX: 420,
  },
  "/maps/hq_2f.png": {
    width: 800,
    height: 360,
    rooms: [
      { name: "大会議室", capacity: 20, x: 440, y: 20, width: 340, height: 128, door: { side: "bottom", offset: 30 } },
      { name: "会議室 C", capacity: 6, x: 600, y: 188, width: 180, height: 96, door: { side: "left", offset: 30 } },
    ],
    corridors: [{ x: 20, y: 292, width: 760, height: 48 }],
    entranceX: 420,
  },
  "/maps/tc_1f.png": {
    width: 800,
    height: 340,
    rooms: [
      { name: "会議室 A", capacity: 8, x: 500, y: 20, width: 280, height: 112, door: { side: "bottom", offset: 24 } },
      { name: "会議室 B", capacity: 4, x: 620, y: 168, width: 160, height: 96, door: { side: "left", offset: 30 } },
    ],
    corridors: [{ x: 20, y: 272, width: 760, height: 48 }],
    entranceX: 420,
  },
};

export function findFloorLayout(mapImageUrl: string | null): FloorLayout | null {
  return (mapImageUrl && LAYOUTS[mapImageUrl]) || null;
}
