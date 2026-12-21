import type { Floor, FloorSeats, SeatOccupancy, Site } from "@/types/api";
import { apiGet } from "./api";

export type SiteFloors = { site: Site; floors: Floor[] };
export type FloorSeatGroup = { label: string; seats: SeatOccupancy[] };

/** 全拠点のフロア。フロアを横断で返す API が無いため、拠点ごとに取得してまとめる */
export async function loadSiteFloors(signal?: AbortSignal): Promise<SiteFloors[]> {
  const { data: sites } = await apiGet<Site[]>("/sites", signal);
  return Promise.all(
    sites.map(async (site) => {
      const { data: floors } = await apiGet<Floor[]>(`/sites/${site.site_id}/floors`, signal);
      return { site, floors };
    }),
  );
}

/** 指定したフロアの座席。拠点を開いたときに、その拠点の分をまとめて読む */
export async function loadFloorSeats(floors: Floor[], signal?: AbortSignal): Promise<FloorSeats[]> {
  const results = await Promise.all(
    floors.map((floor) => apiGet<FloorSeats>(`/floors/${floor.floor_id}/seats`, signal)),
  );
  return results.map(({ data }) => data);
}

/** 全フロアの座席。座席を選ぶフォームで使う */
export async function loadSeatGroups(signal?: AbortSignal): Promise<FloorSeatGroup[]> {
  const siteFloors = await loadSiteFloors(signal);
  return Promise.all(
    siteFloors.flatMap(({ site, floors }) =>
      floors.map(async (floor) => {
        const { data } = await apiGet<FloorSeats>(`/floors/${floor.floor_id}/seats`, signal);
        return { label: `${site.site_name} ${floor.floor_name}`, seats: data.seats };
      }),
    ),
  );
}
