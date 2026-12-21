"use client";

import { MapPin } from "lucide-react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { EmployeePicker } from "@/components/features/employees/EmployeePicker";
import { Button } from "@/components/ui/Button";
import { useAction } from "@/hooks/useAction";
import { apiGet } from "@/lib/api";
import type { EmployeeSummary, Seat } from "@/types/api";

/** 社員名から座席を探す。別の拠点やフロアの人でも、その席まで移動する */
export function SeatFinder({ onFound }: { onFound: (seat: Seat) => void }) {
  const { me } = useMe();
  const { run: findSeat, isPending } = useAction(async (employee: EmployeeSummary) => {
    const { data } = await apiGet<Seat>(`/employees/${employee.employee_id}/seat`);
    onFound(data);
  });

  return (
    <div className="flex w-full items-end gap-2 sm:w-auto">
      <div className="min-w-0 flex-1 sm:w-64">
        <EmployeePicker
          label="社員の席を探す"
          name="employee"
          selected={null}
          onSelect={(employee) => employee && findSeat(employee)}
        />
      </div>
      {me.seat && (
        <Button disabled={isPending} onClick={() => me.seat && onFound(me.seat)}>
          <MapPin size={15} aria-hidden />
          自分の席
        </Button>
      )}
    </div>
  );
}
