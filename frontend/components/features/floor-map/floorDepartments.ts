import type { Department, SeatOccupancy } from "@/types/api";

/** そのフロアに席がある部署を、人数の多い順に並べる */
export function departmentsOf(seats: SeatOccupancy[]) {
  const counts = new Map<number, { department: Department; count: number }>();
  for (const { employee } of seats) {
    if (!employee) continue;
    const { department } = employee;
    const current = counts.get(department.department_id);
    counts.set(department.department_id, { department, count: (current?.count ?? 0) + 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}
