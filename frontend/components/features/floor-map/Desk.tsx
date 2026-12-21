import type { KeyboardEvent } from "react";
import { avatarFillClass } from "@/components/features/employees/Avatar";
import { departmentFillClass } from "@/components/features/employees/DepartmentBadge";
import { cn } from "@/lib/cn";
import { toInitials } from "@/lib/format";
import type { SeatOccupancy } from "@/types/api";
import { DESK } from "./geometry";

type Props = {
  seat: SeatOccupancy;
  scale: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: () => void;
};

export function Desk({ seat, scale, isSelected, isDimmed, onSelect }: Props) {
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
      transform={`translate(${seat.position_x} ${seat.position_y}) scale(${scale}) translate(${-DESK.width / 2} ${-DESK.height / 2})`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className={cn(
        "group transition-opacity duration-150",
        isDimmed && "opacity-35 hover:opacity-100 focus-visible:opacity-100",
      )}
    >
      {employee && <title>{employee.name}</title>}
      {isSelected && (
        <rect
          x={-5}
          y={-5}
          width={DESK.width + 10}
          height={DESK.height + 10}
          rx={10}
          className="animate-seat-pulse fill-highlight"
        />
      )}
      <Chair isTaken={employee !== null} />
      <rect
        width={DESK.width}
        height={DESK.height}
        rx={6}
        strokeWidth={isSelected ? 2 : 1.2}
        strokeDasharray={employee ? undefined : "4 3"}
        className={cn(
          "transition-colors duration-150",
          employee ? "fill-surface" : "fill-surface-muted",
          isSelected ? "stroke-ink" : "stroke-line-strong group-hover:stroke-accent",
        )}
      />
      {employee ? <Occupant seat={seat} employee={employee} /> : <Vacancy seat={seat} />}
    </g>
  );
}

function Chair({ isTaken }: { isTaken: boolean }) {
  return (
    <rect
      x={DESK.width / 2 - 14}
      y={DESK.height - 6}
      width={28}
      height={18}
      rx={7}
      className={isTaken ? "fill-line-strong" : "fill-line"}
    />
  );
}

type OccupantProps = { seat: SeatOccupancy; employee: NonNullable<SeatOccupancy["employee"]> };

function Occupant({ seat, employee }: OccupantProps) {
  return (
    <>
      {/* 部署の色。色だけに頼らないよう、部署名は選択時のカードと読み上げにも出す */}
      <rect x={6} y={8} width={3} height={DESK.height - 16} rx={1.5} className={departmentFillClass(employee.department)} />
      <circle cx={24} cy={21} r={11} className={avatarFillClass(employee.employee_id)} />
      <text x={24} y={24.5} textAnchor="middle" fontSize={9.5} className="fill-white font-bold">
        {toInitials(employee.name)}
      </text>
      <text x={39} y={19} fontSize={10.5} className="fill-ink font-bold">
        {fitText(employee.name, 5)}
      </text>
      <text x={39} y={31} fontSize={9} className="fill-ink-sub">
        {fitText(employee.position?.position_name ?? "", 5.5)}
      </text>
      <text x={14} y={48} fontSize={9} className="fill-ink-muted">
        {seat.seat_number}
      </text>
    </>
  );
}

function Vacancy({ seat }: { seat: SeatOccupancy }) {
  return (
    <>
      <text x={DESK.width / 2} y={27} textAnchor="middle" fontSize={11} className="fill-ink-muted">
        空席
      </text>
      <text x={DESK.width / 2} y={42} textAnchor="middle" fontSize={9} className="fill-ink-muted">
        {seat.seat_number}
      </text>
    </>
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
