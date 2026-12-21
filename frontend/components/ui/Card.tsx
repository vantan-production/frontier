import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = { title?: string; className?: string; children: ReactNode };

export function Card({ title, className, children }: Props) {
  return (
    <section
      className={cn("rounded-md border border-line bg-surface p-4 shadow-xs sm:p-5", className)}
    >
      {title && (
        <h2 className="mb-4 border-b border-line pb-2.5 text-sm font-bold">{title}</h2>
      )}
      {children}
    </section>
  );
}
