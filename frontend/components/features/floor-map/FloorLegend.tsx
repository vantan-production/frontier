import { departmentFillClass } from "@/components/features/employees/DepartmentBadge";
import { departmentsOf } from "./floorDepartments";
import type { SeatOccupancy } from "@/types/api";

export function FloorLegend({ seats }: { seats: SeatOccupancy[] }) {
  return (
    <ul aria-label="凡例" className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-sub">
      {departmentsOf(seats).map(({ department, count }) => (
        <li key={department.department_id} className="flex items-center gap-1.5">
          <svg aria-hidden width={10} height={10}>
            <rect width={10} height={10} rx={2} className={departmentFillClass(department)} />
          </svg>
          {department.department_name} {count}名
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="h-3 w-4 rounded-sm border border-dashed border-ink-muted bg-canvas" />
        空席
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="h-3 w-4 rounded-sm border-2 border-accent bg-accent-soft" />
        選択中
      </li>
    </ul>
  );
}
