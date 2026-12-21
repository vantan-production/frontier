"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { FloorSeats, SeatOccupancy } from "@/types/api";
import { Desk } from "./Desk";
import { FloorLegend } from "./FloorLegend";
import { arrangeSeats, type Zone } from "./geometry";
import { Planter } from "./Planter";

/** 1 のとき、図の全体がスクロールなしで収まる */
const ZOOM_LEVELS = [1, 1.5, 2, 3];
/** 図の1単位を描く大きさの上限(px)。席の少ないフロアが間延びしないようにする */
const MAX_UNIT_PX = 1.6;

type Size = { width: number; height: number };

/**
 * マップ画像の実寸を調べる。座席の座標は画像上の px なので、実寸が分かれば重ねられる。
 * 画像が無い・読めないときは null のままにし、座席だけの図を出す。
 */
function useImageSize(url: string | null) {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    if (!url) return;
    const image = new Image();
    image.onload = () => setSize({ width: image.naturalWidth, height: image.naturalHeight });
    image.src = url;
    return () => {
      image.onload = null;
    };
  }, [url]);
  return size;
}

type Props = {
  title: string;
  floorSeats: FloorSeats;
  selectedSeat: SeatOccupancy | null;
  onSelect: (seatId: number) => void;
  onClear: () => void;
};

export function FloorPlan({ title, floorSeats, selectedSeat, onSelect, onClear }: Props) {
  const { floor, seats } = floorSeats;
  const imageSize = useImageSize(floor.map_image_url);
  const { scale, zones, planters, outline } = arrangeSeats(seats);
  const bounds = imageSize ? { x: 0, y: 0, ...imageSize } : outline;

  const [zoomIndex, setZoomIndex] = useState(0);
  const zoom = ZOOM_LEVELS[zoomIndex];
  const scrollerRef = useRef<HTMLDivElement>(null);
  const selectedSeatId = selectedSeat?.seat_id ?? null;

  // 図がはみ出しているときは、選んだ席が見える位置まで図の中だけを動かす
  useEffect(() => {
    const scroller = scrollerRef.current;
    const desk = scroller?.querySelector(`#seat-${selectedSeatId}`);
    if (!scroller || !desk) return;
    const deskBox = desk.getBoundingClientRect();
    const viewBox = scroller.getBoundingClientRect();
    scroller.scrollBy({
      left: deskBox.left + deskBox.width / 2 - (viewBox.left + viewBox.width / 2),
      top: deskBox.top + deskBox.height / 2 - (viewBox.top + viewBox.height / 2),
    });
  }, [selectedSeatId, zoom]);

  return (
    <section
      aria-label={`${title}の座席図`}
      className="min-w-0 overflow-hidden rounded-md border border-line bg-surface shadow-xs"
    >
      <PlanHeader title={title} seats={seats} selectedSeat={selectedSeat} onClear={onClear} />
      <div ref={scrollerRef} className="max-h-floor-plan overflow-auto bg-surface-muted">
        <svg
          viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
          role="group"
          aria-label="座席"
          style={{
            width: `calc(min(100%, var(--spacing-floor-plan) * ${bounds.width / bounds.height}, ${bounds.width * MAX_UNIT_PX}px) * ${zoom})`,
          }}
          className="mx-auto block"
        >
          {imageSize && floor.map_image_url ? (
            <image href={floor.map_image_url} width={imageSize.width} height={imageSize.height} />
          ) : (
            <>
              {zones.map((zone) => (
                <ZoneShape key={zone.name} zone={zone} />
              ))}
              {planters.map((area) => (
                <Planter key={`${area.x}-${area.y}`} area={area} />
              ))}
            </>
          )}
          {seats.map((seat) => (
            <Desk
              key={seat.seat_id}
              seat={seat}
              scale={scale}
              isSelected={seat.seat_id === selectedSeatId}
              onSelect={() => onSelect(seat.seat_id)}
            />
          ))}
        </svg>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-2">
        <FloorLegend seats={seats} />
        <ZoomControl index={zoomIndex} onChange={setZoomIndex} />
      </footer>
    </section>
  );
}

type PlanHeaderProps = Pick<Props, "title" | "selectedSeat" | "onClear"> & {
  seats: SeatOccupancy[];
};

/** 選んでも図の位置がずれないよう、選択の有無で高さは変えない */
function PlanHeader({ title, seats, selectedSeat, onClear }: PlanHeaderProps) {
  const vacantCount = seats.filter((seat) => !seat.employee).length;

  return (
    <header className="flex flex-col justify-center border-b border-line px-4 py-1.5 sm:min-h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex items-center gap-4">
        <h2 className="text-base font-bold">{title}</h2>
        <p className="text-ink-sub">
          使用中 {seats.length - vacantCount}席 / 空席 {vacantCount}席
        </p>
      </div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p role="status" className={selectedSeat ? "font-medium text-accent" : "text-ink-muted"}>
          {selectedSeat
            ? `選択中：${selectedSeat.seat_number} ${selectedSeat.employee?.name ?? "空席"}`
            : "座席は選択されていません"}
        </p>
        {selectedSeat && (
          <Button size="sm" onClick={onClear}>
            選択を解除
          </Button>
        )}
      </div>
    </header>
  );
}

function ZoneShape({ zone }: { zone: Zone }) {
  const { x, y } = zone.area;
  return (
    <g aria-hidden>
      <rect {...zone.area} rx={4} className="fill-surface stroke-line-strong" />
      <text x={x + 12} y={y + 19} fontSize={11} className="fill-ink-sub font-bold">
        {zone.name}エリア
      </text>
    </g>
  );
}

function ZoomControl({ index, onChange }: { index: number; onChange: (index: number) => void }) {
  const buttonClass =
    "flex size-11 items-center justify-center text-ink-sub hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 sm:size-9";
  return (
    <div
      role="group"
      aria-label="図の大きさ"
      className="ml-auto flex items-center rounded-sm border border-line-strong"
    >
      <button
        type="button"
        aria-label="縮小"
        disabled={index === 0}
        onClick={() => onChange(index - 1)}
        className={buttonClass}
      >
        <Minus size={16} aria-hidden />
      </button>
      <span aria-live="polite" className="w-10 text-center text-xs">
        {ZOOM_LEVELS[index] * 100}%
      </span>
      <button
        type="button"
        aria-label="拡大"
        disabled={index === ZOOM_LEVELS.length - 1}
        onClick={() => onChange(index + 1)}
        className={buttonClass}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
