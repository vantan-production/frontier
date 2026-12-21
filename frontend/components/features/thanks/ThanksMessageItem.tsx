import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/features/employees/Avatar";
import { formatDateTime } from "@/lib/format";
import type { EmployeeSummary, ThanksMessage } from "@/types/api";

export function ThanksMessageItem({ message }: { message: ThanksMessage }) {
  return (
    <article className="flex gap-3 p-4">
      <Avatar employee={message.from_employee} size="sm" />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-x-1.5">
          <PersonLink employee={message.from_employee} />
          <ArrowRight size={14} aria-label="から" className="text-ink-muted" />
          <PersonLink employee={message.to_employee} />
          <time dateTime={message.sent_at} className="ml-auto text-xs text-ink-muted">
            {formatDateTime(message.sent_at)}
          </time>
        </header>
        <p className="mt-1 break-words whitespace-pre-wrap text-ink-sub">{message.body}</p>
      </div>
    </article>
  );
}

function PersonLink({ employee }: { employee: EmployeeSummary }) {
  return (
    <Link
      href={`/employees/${employee.employee_id}`}
      scroll={false}
      className="font-bold hover:text-accent hover:underline"
    >
      {employee.name}
    </Link>
  );
}
