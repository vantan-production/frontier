import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { EmployeeListItem, EmployeeSkill } from "@/types/api";
import { Avatar } from "./Avatar";
import { departmentBarClass, DepartmentBadge } from "./DepartmentBadge";

const LINK_CLASS =
  "border border-line bg-surface shadow-xs transition-shadow duration-150 hover:shadow-md active:bg-surface-muted";

export function EmployeeCard({ employee }: { employee: EmployeeListItem }) {
  return (
    <Link
      href={`/employees/${employee.employee_id}`}
      // パネルを開閉しても一覧の位置を保つ
      scroll={false}
      className={cn(
        LINK_CLASS,
        "flex h-full flex-col items-center gap-2 rounded-md border-t-3 px-3 py-4 text-center",
        departmentBarClass(employee.department),
      )}
    >
      <Avatar employee={employee} size="md" />
      <span>
        <span className="block font-bold">{employee.name}</span>
        <span className="block text-xs text-ink-muted">
          {employee.position?.position_name ?? "役職未設定"}
        </span>
      </span>
      <DepartmentBadge department={employee.department} />
      <SkillChips skills={employee.skills} limit={3} />
    </Link>
  );
}

export function EmployeeRow({ employee }: { employee: EmployeeListItem }) {
  return (
    <Link
      href={`/employees/${employee.employee_id}`}
      scroll={false}
      className={cn(LINK_CLASS, "flex items-center gap-3 rounded-md px-3.5 py-2.5")}
    >
      <Avatar employee={employee} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{employee.name}</span>
        <span className="block text-xs text-ink-muted">
          {[employee.position?.position_name, employee.department.department_name]
            .filter(Boolean)
            .join(" ・ ")}
        </span>
      </span>
      <span className="hidden sm:block">
        <SkillChips skills={employee.skills} limit={3} />
      </span>
      <ChevronRight size={16} aria-hidden className="shrink-0 text-ink-muted" />
    </Link>
  );
}

function SkillChips({ skills, limit }: { skills: EmployeeSkill[]; limit: number }) {
  if (skills.length === 0) return null;
  const restCount = skills.length - limit;
  return (
    <span className="flex flex-wrap justify-center gap-1">
      {skills.slice(0, limit).map((skill) => (
        <span
          key={skill.skill_id}
          className="rounded-sm border border-line bg-canvas px-1.5 text-xs text-ink-sub"
        >
          {skill.skill_name}
        </span>
      ))}
      {restCount > 0 && <span className="text-xs text-ink-muted">ほか{restCount}件</span>}
    </span>
  );
}
