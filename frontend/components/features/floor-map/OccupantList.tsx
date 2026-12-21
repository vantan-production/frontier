import { Avatar } from "@/components/features/employees/Avatar";
import type { SeatOccupancy } from "@/types/api";

type Props = { seats: SeatOccupancy[]; onSelect: (seatId: number) => void };

/** 座席を選ぶ前の右側。図を見なくても、名前から席を選べるようにする */
export function OccupantList({ seats, onSelect }: Props) {
  const occupied = seats.flatMap(({ employee, ...seat }) =>
    employee ? [{ ...seat, employee }] : [],
  );
  return (
    <section className="rounded-md border border-line bg-surface shadow-xs">
      <header className="border-b border-line px-4 py-3">
        <h2 className="font-bold">このフロアの社員</h2>
        <p className="text-xs text-ink-muted">図の座席か名前を選ぶと、詳細を確認できます</p>
      </header>
      {occupied.length === 0 ? (
        <p className="px-4 py-6 text-center text-ink-muted">席の登録がある社員はいません。</p>
      ) : (
        <ul className="max-h-96 overflow-y-auto py-1">
          {occupied.map((seat) => (
            <li key={seat.seat_id}>
              <button
                type="button"
                onClick={() => onSelect(seat.seat_id)}
                className="flex min-h-11 w-full items-center gap-2.5 px-4 py-1.5 text-left transition-colors duration-150 hover:bg-canvas"
              >
                <Avatar employee={seat.employee} size="xs" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{seat.employee.name}</span>
                  <span className="block text-xs text-ink-muted">
                    {seat.employee.department.department_name}
                  </span>
                </span>
                <span className="text-xs text-ink-muted">{seat.seat_number}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
