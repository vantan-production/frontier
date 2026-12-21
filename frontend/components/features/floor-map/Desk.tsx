import type { KeyboardEvent } from "react";
import { departmentFillClass } from "@/components/features/employees/DepartmentBadge";
import { cn } from "@/lib/cn";
import type { SeatOccupancy } from "@/types/api";
import { TILE } from "./geometry";

type Props = {
  seat: SeatOccupancy;
  scale: number;
  isSelected: boolean;
  onSelect: () => void;
};

export function Desk({ seat, scale, isSelected, onSelect }: Props) {
  const { employee } = seat;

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
      transform={`translate(${seat.position_x} ${seat.position_y}) scale(${scale}) translate(${-TILE.width / 2} ${-TILE.height / 2})`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className="group"
    >
      {employee && <title>{`${employee.name} ${employee.department.department_name}`}</title>}
      <rect
        width={TILE.width}
        height={TILE.height}
        rx={3}
        strokeWidth={isSelected ? 3 : 1}
        strokeDasharray={employee || isSelected ? undefined : "4 3"}
        className={cn(
          "transition-colors duration-150",
          isSelected
            ? "fill-accent-soft stroke-accent"
            : cn(
                employee ? "fill-surface stroke-ink-muted" : "fill-canvas stroke-ink-muted",
                "group-hover:fill-accent-soft group-hover:stroke-accent",
              ),
        )}
      />
      {employee && (
        // 部署の色。色だけに頼らないよう、部署名も文字で出す
        <rect
          x={3}
          y={3}
          width={4}
          height={TILE.height - 6}
          className={departmentFillClass(employee.department)}
        />
      )}
      <text x={13} y={17} fontSize={9.5} className="fill-ink-sub">
        {fitText(seat.seat_number, 8)}
      </text>
      <text x={13} y={35} fontSize={13} className={employee ? "fill-ink font-bold" : "fill-ink-sub"}>
        {employee ? fitText(employee.name, 6) : "空席"}
      </text>
      {employee && (
        <text x={13} y={52} fontSize={9.5} className="fill-ink-sub">
          {fitText(employee.department.department_name, 8)}
        </text>
      )}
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
