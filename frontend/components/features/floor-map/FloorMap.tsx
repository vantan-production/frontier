"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { CONTROL_CLASS } from "@/components/ui/Field";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useApi, useQuery } from "@/hooks/useQuery";
import { toQueryString } from "@/lib/navigation";
import { loadSiteFloors, type SiteFloors } from "@/lib/seats";
import type { FloorSeats } from "@/types/api";
import { FloorPlan } from "./FloorPlan";
import { SeatPanel } from "./SeatPanel";

export function FloorMap() {
  const siteFloors = useQuery("site-floors", loadSiteFloors);
  return (
    <>
      <PageHeader title="フロアマップ" description="座席を選ぶと、座っている社員を確認できます" />
      {siteFloors.error ? (
        <ErrorState error={siteFloors.error} onRetry={siteFloors.reload} />
      ) : !siteFloors.data ? (
        <LoadingState label="フロアを読み込んでいます" />
      ) : siteFloors.data.length === 0 ? (
        <EmptyState>拠点がまだ登録されていません。</EmptyState>
      ) : (
        <FloorMapContent siteFloors={siteFloors.data} />
      )}
    </>
  );
}

/** 拠点・フロア・座席の選択は URL に持たせ、「この席」をそのまま共有できるようにする */
function FloorMapContent({ siteFloors }: { siteFloors: SiteFloors[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const current =
    siteFloors.find(({ site }) => String(site.site_id) === searchParams.get("site")) ??
    siteFloors[0];
  const floor =
    current.floors.find((item) => String(item.floor_id) === searchParams.get("floor")) ??
    // 指定がなければ上の階から。空のフロアより人のいるフロアが先に出やすい
    current.floors.at(-1);
  const seatId = Number(searchParams.get("seat")) || null;

  const { data, error, reload } = useApi<FloorSeats>(
    floor ? `/floors/${floor.floor_id}/seats` : null,
  );
  const selectedSeat = data?.data.seats.find((seat) => seat.seat_id === seatId) ?? null;

  function select(params: { site: number; floor?: number; seat?: number | null }) {
    router.replace(`/floor-map${toQueryString(params)}`, { scroll: false });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <select
          aria-label="拠点"
          value={current.site.site_id}
          onChange={(event) => select({ site: Number(event.target.value) })}
          className={`${CONTROL_CLASS} max-w-44`}
        >
          {siteFloors.map(({ site }) => (
            <option key={site.site_id} value={site.site_id}>
              {site.site_name}
            </option>
          ))}
        </select>
        <select
          aria-label="フロア"
          value={floor?.floor_id ?? ""}
          onChange={(event) =>
            select({ site: current.site.site_id, floor: Number(event.target.value) })
          }
          className={`${CONTROL_CLASS} max-w-32`}
        >
          {current.floors.map((item) => (
            <option key={item.floor_id} value={item.floor_id}>
              {item.floor_name}
            </option>
          ))}
        </select>
        {current.site.address && (
          <p className="text-xs text-ink-muted">{current.site.address}</p>
        )}
      </div>

      {!floor ? (
        <EmptyState>この拠点にはフロアがまだ登録されていません。</EmptyState>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState label="座席を読み込んでいます" />
      ) : data.data.seats.length === 0 ? (
        <EmptyState>このフロアには座席がまだ登録されていません。</EmptyState>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_18rem]">
          <FloorPlan
            key={floor.floor_id}
            title={`${current.site.site_name} ${floor.floor_name}`}
            floorSeats={data.data}
            selectedSeatId={selectedSeat?.seat_id ?? null}
            onSelect={(seat) =>
              select({ site: current.site.site_id, floor: floor.floor_id, seat })
            }
          />
          <SeatPanel
            seat={selectedSeat}
            floorLabel={`${current.site.site_name} ${floor.floor_name}`}
            onClear={() => select({ site: current.site.site_id, floor: floor.floor_id })}
          />
        </div>
      )}
    </>
  );
}
