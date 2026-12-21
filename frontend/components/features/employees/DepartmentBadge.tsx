import { cn } from "@/lib/cn";
import type { Department } from "@/types/api";

/** 部署は管理者が増やせるため、名前ではなく ID から色を決める */
const COLORS = [
  { badge: "bg-accent-soft text-accent", bar: "border-t-accent", fill: "fill-accent" },
  { badge: "bg-dept-orange-soft text-dept-orange", bar: "border-t-dept-orange", fill: "fill-dept-orange" },
  { badge: "bg-success-soft text-success", bar: "border-t-success", fill: "fill-success" },
  { badge: "bg-warn-soft text-warn", bar: "border-t-warn", fill: "fill-warn" },
  { badge: "bg-dept-purple-soft text-dept-purple", bar: "border-t-dept-purple", fill: "fill-dept-purple" },
  { badge: "bg-canvas text-ink-sub", bar: "border-t-ink-sub", fill: "fill-ink-sub" },
];

export function departmentBarClass(department: Department) {
  return COLORS[department.department_id % COLORS.length].bar;
}

/** 座席図(SVG)で使う、部署の塗りの色 */
export function departmentFillClass(department: Department) {
  return COLORS[department.department_id % COLORS.length].fill;
}

export function DepartmentBadge({ department }: { department: Department }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
        COLORS[department.department_id % COLORS.length].badge,
      )}
    >
      {department.department_name}
    </span>
  );
}
