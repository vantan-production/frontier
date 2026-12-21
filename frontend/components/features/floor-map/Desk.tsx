import type { KeyboardEvent } from "react";
import { avatarFillClass } from "@/components/features/employees/Avatar";
import { departmentFillClass } from "@/components/features/employees/DepartmentBadge";
import { cn } from "@/lib/cn";
import { toInitials } from "@/lib/format";
import type { SeatOccupancy } from "@/types/api";
import type { Facing } from "./geometry";

/** 机の上に置く名札。座席の座標(椅子の中心)からの位置 */
const PLATE = { x: -46, width: 66, height: 30, offset: 21 };
const RING = { x: -49, width: 98, start: -23, height: 80 };

type Props = {
  seat: SeatOccupancy;
  facing: Facing;
  scale: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: () => void;
};

export function Desk({ seat, facing, scale, isSelected, isDimmed, onSelect }: Props) {
  const { employee } = seat;
  const plateY = facing === "down" ? PLATE.offset : -PLATE.offset - PLATE.height;
  const ring = {
    x: RING.x,
    y: facing === "down" ? RING.start : -RING.start - RING.height,
    width: RING.width,
    height: RING.height,
  };

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect();
  }

  return (
    <g
      id={`seat-${seat.seat_id}`}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`${seat.seat_number} ${employee ? `${employee.name} ${employee.department.department_name}` : "空席"}`}
      transform={`translate(${seat.position_x} ${seat.position_y}) scale(${scale})`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className={cn(
        "group transition-opacity duration-150",
        isDimmed && "opacity-40 hover:opacity-100 focus-visible:opacity-100",
      )}
    >
      {employee && <title>{employee.name}</title>}
      {/* 椅子から机までの全体を押せるようにする透明な面。選択中は枠として見せる */}
      <rect
        {...ring}
        rx={8}
        strokeWidth={isSelected ? 5 : 2}
        className={cn(
          "fill-transparent transition-colors duration-150",
          isSelected
            ? "animate-seat-pulse stroke-highlight"
            : "stroke-transparent group-hover:stroke-accent",
        )}
      />
      {employee && (
        <>
          <circle r={15} strokeWidth={2} className={cn("stroke-white", avatarFillClass(employee.employee_id))} />
          <text y={4} textAnchor="middle" fontSize={11} className="fill-white font-bold">
            {toInitials(employee.name)}
          </text>
        </>
      )}
      <g transform={`translate(${PLATE.x} ${plateY})`}>
        <rect
          width={PLATE.width}
          height={PLATE.height}
          rx={3}
          strokeWidth={isSelected ? 1.5 : 1}
          strokeDasharray={employee ? undefined : "4 3"}
          className={cn(
            employee ? "fill-surface" : "fill-surface/70",
            isSelected ? "stroke-ink" : employee ? "stroke-desk-line" : "stroke-ink-muted",
          )}
        />
        {employee && (
          // 部署の色。色だけに頼らないよう、部署名は選択時のカードと読み上げにも出す
          <rect width={4} height={PLATE.height} rx={2} className={departmentFillClass(employee.department)} />
        )}
        <text x={8} y={13} fontSize={10.5} className={employee ? "fill-ink font-bold" : "fill-ink-sub"}>
          {employee ? fitText(employee.name, 5) : "空席"}
        </text>
        <text x={8} y={25} fontSize={9} className="fill-ink-sub">
          {fitText(seat.seat_number, 6)}
        </text>
      </g>
    </g>
  );
}

/** SVG の文字は自動で省略されないため、幅に収まる所で切る。半角は全角の半分と数える */
function fitText(text: string, maxWidth: number) {
  let width = 0;
  const characters = Array.from(text);
  for (const [index, character] of characters.entries()) {
    width += /[\u0020-\u007e]/.test(character) ? 0.5 : 1;
    if (width > maxWidth) return `${characters.slice(0, index - 1).join("").trimEnd()}…`;
  }
  return text;
}
