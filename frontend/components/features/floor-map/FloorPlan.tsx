"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/features/employees/Avatar";
import { cn } from "@/lib/cn";
import type { FloorSeats, SeatOccupancy } from "@/types/api";
import { Desk } from "./Desk";
import { findFloorLayout } from "./floorLayouts";
import { FloorStructure, ZoneShape } from "./FloorStructure";
import { deskScaleFor, outlineOf, zonesOf } from "./geometry";

const ZOOM_LEVELS = [0.5, 1, 1.5, 2];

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
  const layout = findFloorLayout(floor.map_image_url);
  const imageSize = useImageSize(layout ? null : floor.map_image_url);
  const scale = deskScaleFor(seats);
  const bounds =
    layout || imageSize
      ? { x: 0, y: 0, width: 0, height: 0, ...(layout ?? imageSize) }
      : outlineOf(seats, scale);

  const [zoomIndex, setZoomIndex] = useState(1);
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
      <div className="relative">
        <div ref={scrollerRef} className="max-h-[70dvh] overflow-auto bg-canvas">
          <svg
            viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
            role="group"
            aria-label="座席"
            // 幅の狭い画面でも文字が読める大きさを保ち、はみ出す分はスクロールさせる
            style={{ width: `calc(max(100%, ${bounds.width * 0.95}px) * ${zoom})` }}
            className="mx-auto block"
          >
            {layout && <FloorStructure layout={layout} />}
            {imageSize && floor.map_image_url && (
              <image href={floor.map_image_url} width={imageSize.width} height={imageSize.height} />
            )}
            {!imageSize &&
              zonesOf(seats, scale).map((zone) => <ZoneShape key={zone.name} zone={zone} />)}
            {seats.map((seat) => (
              <Desk
                key={seat.seat_id}
                seat={seat}
                scale={scale}
                isSelected={seat.seat_id === selectedSeatId}
                isDimmed={selectedSeatId !== null && seat.seat_id !== selectedSeatId}
                onSelect={() => onSelect(seat.seat_id)}
              />
            ))}
          </svg>
        </div>
        <ZoomControl index={zoomIndex} onChange={setZoomIndex} />
      </div>
    </section>
  );
}

type PlanHeaderProps = Pick<Props, "title" | "selectedSeat" | "onClear"> & {
  seats: SeatOccupancy[];
};

/** 誰を表示しているかを図の上に常に出す。選んでも図の位置がずれないよう、高さは変えない */
function PlanHeader({ title, seats, selectedSeat, onClear }: PlanHeaderProps) {
  const employee = selectedSeat?.employee;
  const vacantCount = seats.filter((seat) => !seat.employee).length;

  return (
    <header
      className={cn(
        "flex min-h-13 items-center gap-2.5 px-4 py-1 transition-colors duration-150",
        selectedSeat ? "bg-accent text-white" : "border-b border-line",
      )}
    >
      {selectedSeat ? (
        <>
          {employee && <Avatar employee={employee} size="xs" />}
          <p role="status" className="min-w-0 flex-1 font-medium">
            {employee ? `${employee.name}さん` : "空席"}
            <span className="ml-1 text-xs font-normal">
              ({title} ・ {selectedSeat.seat_number})を表示中
            </span>
          </p>
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 shrink-0 px-2 text-xs underline focus-visible:outline-white"
          >
            クリア
          </button>
        </>
      ) : (
        <>
          <h2 className="flex-1 font-display text-lg">{title}</h2>
          <p className="text-xs text-ink-muted">
            全{seats.length}席 ・ 空席{vacantCount}席
          </p>
        </>
      )}
    </header>
  );
}

function ZoomControl({ index, onChange }: { index: number; onChange: (index: number) => void }) {
  const buttonClass =
    "flex size-11 items-center justify-center text-ink-sub hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 sm:size-9";
  return (
    <div
      role="group"
      aria-label="図の大きさ"
      className="absolute right-3 bottom-3 flex items-center rounded-sm border border-line-strong bg-surface shadow-sm"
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
