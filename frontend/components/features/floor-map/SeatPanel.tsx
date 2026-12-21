import { HeartHandshake, UserRound } from "lucide-react";
import Link from "next/link";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import type { SeatOccupancy } from "@/types/api";

type Props = { seat: SeatOccupancy | null; floorLabel: string; onClear: () => void };

export function SeatPanel({ seat, floorLabel, onClear }: Props) {
  const { me } = useMe();
  if (!seat) return <EmptyState>座席を選ぶと、ここに詳細が表示されます。</EmptyState>;

  const { employee } = seat;
  return (
    <section
      aria-live="polite"
      className="rounded-md border-2 border-highlight bg-surface p-4 shadow-md"
    >
      <h2 className="mb-3 text-xs font-bold text-warn">選択中の座席</h2>
      {employee ? (
        <div className="mb-3 flex items-center gap-3">
          <Avatar employee={employee} size="md" />
          <div>
            <p className="font-bold">{employee.name}</p>
            <p className="text-xs text-ink-muted">
              {[employee.position?.position_name, employee.department.department_name]
                .filter(Boolean)
                .join(" ・ ")}
            </p>
          </div>
        </div>
      ) : (
        <p className="mb-3 font-bold">空席</p>
      )}
      <p className="text-ink-sub">
        {floorLabel} ・ {seat.seat_number}
      </p>
      <div className="mt-4 flex flex-col gap-2">
        {employee && (
          <Link href={`/employees/${employee.employee_id}`} scroll={false} className={buttonClass("primary")}>
            <UserRound size={15} aria-hidden />
            プロフィールを見る
          </Link>
        )}
        {employee && employee.employee_id !== me.employee_id && (
          <Link href={`/thanks?to=${employee.employee_id}`} className={buttonClass()}>
            <HeartHandshake size={15} aria-hidden />
            サンクスを送る
          </Link>
        )}
        <Button onClick={onClear}>選択を解除</Button>
      </div>
    </section>
  );
}
