import { cn } from "@/lib/cn";
import type { SeatOccupancy } from "@/types/api";

type Props = {
  seats: SeatOccupancy[];
  selectedSeatId: number | null;
  onSelect: (seatId: number) => void;
};

/** 図と同じ座席を番号順に並べた表。図を見なくても席を選べる */
export function SeatList({ seats, selectedSeatId, onSelect }: Props) {
  return (
    <section aria-labelledby="seat-list-heading" className="rounded-md border border-line bg-surface">
      <h2 id="seat-list-heading" className="px-4 py-3 font-bold">
        座席一覧
      </h2>
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-canvas text-xs text-ink-sub">
            <tr>
              <th scope="col" className="py-2 pr-2 pl-4 font-medium">座席</th>
              <th scope="col" className="px-2 py-2 font-medium">氏名</th>
              <th scope="col" className="py-2 pr-4 pl-2 font-medium">部署</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {seats.map((seat) => {
              const isSelected = seat.seat_id === selectedSeatId;
              return (
                // 行のどこを押しても選べる。キーボードと読み上げでは座席番号のボタンを使う
                <tr
                  key={seat.seat_id}
                  onClick={() => onSelect(seat.seat_id)}
                  className={cn(
                    "cursor-pointer transition-colors duration-150",
                    isSelected ? "bg-accent-soft" : "hover:bg-surface-muted",
                  )}
                >
                  <td className="pr-2 pl-4">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      className="min-h-11 font-medium whitespace-nowrap text-accent underline sm:min-h-9"
                    >
                      {seat.seat_number}
                    </button>
                  </td>
                  <td className="px-2">
                    {seat.employee?.name ?? <span className="text-ink-muted">空席</span>}
                  </td>
                  <td className="pr-4 pl-2 text-ink-sub">
                    {seat.employee?.department.department_name}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
