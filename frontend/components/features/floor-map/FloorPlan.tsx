"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import type { FloorSeats, SeatOccupancy } from "@/types/api";

const DESK = { width: 88, height: 48 };
const MARGIN = 70;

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

function boundsOf(seats: SeatOccupancy[]) {
  const xs = seats.map((seat) => seat.position_x);
  const ys = seats.map((seat) => seat.position_y);
  const left = Math.min(...xs) - MARGIN;
  const top = Math.min(...ys) - MARGIN;
  return {
    left,
    top,
    width: Math.max(...xs) + MARGIN - left,
    height: Math.max(...ys) + MARGIN - top,
  };
}

type Props = {
  title: string;
  floorSeats: FloorSeats;
  selectedSeatId: number | null;
  onSelect: (seatId: number) => void;
};

export function FloorPlan({ title, floorSeats, selectedSeatId, onSelect }: Props) {
  const { floor, seats } = floorSeats;
  const imageSize = useImageSize(floor.map_image_url);
  const bounds = imageSize ? { left: 0, top: 0, ...imageSize } : boundsOf(seats);
  const vacantCount = seats.filter((seat) => !seat.employee).length;

  return (
    <section className="rounded-md border border-line bg-surface shadow-xs">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <h2 className="font-bold">{title}</h2>
        <p className="text-xs text-ink-muted">
          全{seats.length}席 ・ 空席{vacantCount}席
        </p>
      </header>
      <div className="overflow-x-auto bg-surface-muted p-3">
        <svg
          viewBox={`${bounds.left} ${bounds.top} ${bounds.width} ${bounds.height}`}
          role="group"
          aria-label={`${title}の座席図`}
          className="mx-auto max-h-[60dvh] w-full min-w-80"
        >
          {imageSize && floor.map_image_url && (
            <image href={floor.map_image_url} width={imageSize.width} height={imageSize.height} />
          )}
          {seats.map((seat) => (
            <Desk
              key={seat.seat_id}
              seat={seat}
              isSelected={seat.seat_id === selectedSeatId}
              isDimmed={selectedSeatId !== null && seat.seat_id !== selectedSeatId}
              onSelect={() => onSelect(seat.seat_id)}
            />
          ))}
        </svg>
      </div>
    </section>
  );
}

type DeskProps = {
  seat: SeatOccupancy;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: () => void;
};

function Desk({ seat, isSelected, isDimmed, onSelect }: DeskProps) {
  const x = seat.position_x - DESK.width / 2;
  const y = seat.position_y - DESK.height / 2;
  const occupantName = seat.employee?.name ?? "空席";

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect();
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`${seat.seat_number} ${occupantName}`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className={cn("transition-opacity duration-150", isDimmed && "opacity-45 hover:opacity-100")}
    >
      {isSelected && (
        <rect
          x={x - 5}
          y={y - 5}
          width={DESK.width + 10}
          height={DESK.height + 10}
          rx={10}
          className="animate-seat-pulse fill-highlight"
        />
      )}
      <rect
        x={x}
        y={y}
        width={DESK.width}
        height={DESK.height}
        rx={6}
        strokeDasharray={seat.employee ? undefined : "4 3"}
        className={cn(
          seat.employee ? "fill-surface" : "fill-canvas",
          isSelected ? "stroke-ink" : "stroke-line-strong",
        )}
      />
      <text
        x={seat.position_x}
        y={seat.position_y - 2}
        textAnchor="middle"
        fontSize={13}
        className={seat.employee ? "fill-ink font-bold" : "fill-ink-muted"}
      >
        {occupantName}
      </text>
      <text
        x={seat.position_x}
        y={seat.position_y + 15}
        textAnchor="middle"
        fontSize={11}
        className="fill-ink-muted"
      >
        {seat.seat_number}
      </text>
    </g>
  );
}
