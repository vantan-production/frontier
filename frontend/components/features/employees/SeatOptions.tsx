import type { FloorSeatGroup } from "@/lib/seats";

type Props = {
  groups: FloorSeatGroup[];
  /** いまその席に座っている本人。自分の席は選び直せるようにする */
  occupantId?: number;
};

export function SeatOptions({ groups, occupantId }: Props) {
  return groups
    .filter((group) => group.seats.length > 0)
    .map((group) => (
      <optgroup key={group.label} label={group.label}>
        {group.seats.map((seat) => {
          const isTaken = seat.employee !== null && seat.employee.employee_id !== occupantId;
          return (
            <option key={seat.seat_id} value={seat.seat_id} disabled={isTaken}>
              {group.label} {seat.seat_number}
              {isTaken && `(${seat.employee?.name}が使用中)`}
            </option>
          );
        })}
      </optgroup>
    ));
}
