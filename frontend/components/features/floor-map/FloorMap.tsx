"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { CONTROL_CLASS } from "@/components/ui/Field";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { usePageSearchParams } from "@/hooks/usePageSearchParams";
import { useQuery } from "@/hooks/useQuery";
import { toQueryString } from "@/lib/navigation";
import { loadFloorSeats, loadSiteFloors, type SiteFloors } from "@/lib/seats";
import type { FloorSeats } from "@/types/api";
import { departmentsOf } from "./floorDepartments";
import { FloorPlan } from "./FloorPlan";
import { SeatFinder } from "./SeatFinder";
import { SeatList } from "./SeatList";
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

function floorLabel({ floor, seats }: FloorSeats) {
  if (seats.length === 0) return `${floor.floor_name}(座席なし)`;
  const mainDepartment = departmentsOf(seats)[0]?.department.department_name;
  return mainDepartment ? `${floor.floor_name} — ${mainDepartment}` : floor.floor_name;
}

type Selection = { site: number; floor?: number; seat?: number };

/** 拠点・フロア・座席の選択は URL に持たせ、「この席」をそのまま共有できるようにする */
function FloorMapContent({ siteFloors }: { siteFloors: SiteFloors[] }) {
  const router = useRouter();
  const searchParams = usePageSearchParams("/floor-map");

  const { site, floors } =
    siteFloors.find((item) => String(item.site.site_id) === searchParams.get("site")) ??
    siteFloors[0];
  const floorSeats = useQuery(`floor-seats-${site.site_id}`, (signal) =>
    loadFloorSeats(floors, signal),
  );
  const current =
    floorSeats.data?.find(({ floor }) => String(floor.floor_id) === searchParams.get("floor")) ??
    // 指定がなければ、座席のある一番上の階を開く
    floorSeats.data?.findLast(({ seats }) => seats.length > 0) ??
    floorSeats.data?.at(-1);
  const selectedSeat =
    current?.seats.find((seat) => String(seat.seat_id) === searchParams.get("seat")) ?? null;

  function select(selection: Selection) {
    router.replace(`/floor-map${toQueryString(selection)}`, { scroll: false });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end gap-2.5">
        <label className="min-w-0 flex-1 text-xs font-medium text-ink-sub sm:flex-none">
          <span className="mb-1 block">拠点</span>
          <select
            value={site.site_id}
            onChange={(event) => select({ site: Number(event.target.value) })}
            className={CONTROL_CLASS}
          >
            {siteFloors.map((item) => (
              <option key={item.site.site_id} value={item.site.site_id}>
                {item.site.site_name}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 flex-1 text-xs font-medium text-ink-sub sm:flex-none">
          <span className="mb-1 block">フロア</span>
          <select
            value={current?.floor.floor_id ?? ""}
            disabled={!current}
            onChange={(event) =>
              select({ site: site.site_id, floor: Number(event.target.value) })
            }
            className={CONTROL_CLASS}
          >
            {floorSeats.data?.map((item) => (
              <option key={item.floor.floor_id} value={item.floor.floor_id}>
                {floorLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <SeatFinder
          onFound={(seat) =>
            select({
              site: seat.site.site_id,
              floor: seat.floor.floor_id,
              seat: seat.seat_id,
            })
          }
        />
      </div>

      {floors.length === 0 ? (
        <EmptyState>この拠点にはフロアがまだ登録されていません。</EmptyState>
      ) : floorSeats.error ? (
        <ErrorState error={floorSeats.error} onRetry={floorSeats.reload} />
      ) : !current ? (
        <LoadingState label="座席を読み込んでいます" />
      ) : current.seats.length === 0 ? (
        <EmptyState>このフロアには座席がまだ登録されていません。</EmptyState>
      ) : (
        <FloorView
          key={current.floor.floor_id}
          title={`${site.site_name} ${current.floor.floor_name}`}
          floorSeats={current}
          selectedSeat={selectedSeat}
          onSelect={(seat) => select({ site: site.site_id, floor: current.floor.floor_id, seat })}
          onClear={() => select({ site: site.site_id, floor: current.floor.floor_id })}
        />
      )}
    </>
  );
}

type FloorViewProps = {
  title: string;
  floorSeats: FloorSeats;
  selectedSeat: FloorSeats["seats"][number] | null;
  onSelect: (seatId: number) => void;
  onClear: () => void;
};

function FloorView(props: FloorViewProps) {
  const { title, floorSeats, selectedSeat, onSelect } = props;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <FloorPlan {...props} />
      <div className="flex min-w-0 flex-col gap-4">
        {/* PCでは一覧の下に出し、一覧から選んだときに行の位置が動かないようにする */}
        {selectedSeat && (
          <div className="lg:order-last">
            <SeatPanel seat={selectedSeat} floorLabel={title} />
          </div>
        )}
        <SeatList
          seats={floorSeats.seats}
          selectedSeatId={selectedSeat?.seat_id ?? null}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}
