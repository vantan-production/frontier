import { HeartHandshake, MapPin, UserRound } from "lucide-react";
import Link from "next/link";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import { buttonClass } from "@/components/ui/Button";
import type { SeatOccupancy } from "@/types/api";

export function SeatPanel({ seat, floorLabel }: { seat: SeatOccupancy; floorLabel: string }) {
  const { me } = useMe();
  const { employee } = seat;

  return (
    <section className="rounded-md border-2 border-highlight bg-surface p-4 shadow-md">
      <h2 className="mb-3 flex items-center gap-1.5 text-xs font-bold text-warn">
        <MapPin size={14} aria-hidden />
        選択中の座席
      </h2>
      {employee ? (
        <div className="mb-4 flex items-center gap-3">
          <Avatar employee={employee} size="md" />
          <div className="min-w-0">
            <p className="text-base font-bold">{employee.name}</p>
            <p className="text-xs text-ink-muted">
              {employee.position?.position_name ?? "役職未設定"}
            </p>
          </div>
        </div>
      ) : (
        <p className="mb-4 text-base font-bold">空席</p>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {employee && (
          <>
            <dt className="text-ink-muted">所属</dt>
            <dd>{employee.department.department_name}</dd>
          </>
        )}
        <dt className="text-ink-muted">場所</dt>
        <dd>{floorLabel}</dd>
        <dt className="text-ink-muted">座席番号</dt>
        <dd>{seat.seat_number}</dd>
      </dl>
      {employee && (
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href={`/employees/${employee.employee_id}`}
            scroll={false}
            className={buttonClass("primary")}
          >
            <UserRound size={15} aria-hidden />
            プロフィールを見る
          </Link>
          {employee.employee_id !== me.employee_id && (
            <Link href={`/thanks?to=${employee.employee_id}`} className={buttonClass()}>
              <HeartHandshake size={15} aria-hidden />
              サンクスを送る
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
