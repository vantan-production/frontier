import { cn } from "@/lib/cn";
import { toInitials } from "@/lib/format";

const SIZE_CLASS = {
  xs: "size-8 text-xs",
  sm: "size-10 text-sm",
  md: "size-14 text-lg",
  lg: "size-20 text-2xl",
};

const COLORS = [
  { background: "bg-avatar-1", fill: "fill-avatar-1" },
  { background: "bg-avatar-2", fill: "fill-avatar-2" },
  { background: "bg-avatar-3", fill: "fill-avatar-3" },
  { background: "bg-avatar-4", fill: "fill-avatar-4" },
  { background: "bg-avatar-5", fill: "fill-avatar-5" },
  { background: "bg-avatar-6", fill: "fill-avatar-6" },
  { background: "bg-avatar-7", fill: "fill-avatar-7" },
  { background: "bg-avatar-8", fill: "fill-avatar-8" },
];

function colorOf(employeeId: number) {
  return COLORS[employeeId % COLORS.length];
}

/** 座席図(SVG)の中で同じ色のアバターを描くときに使う */
export function avatarFillClass(employeeId: number) {
  return colorOf(employeeId).fill;
}

type Props = {
  employee: { employee_id: number; name: string; image_url: string | null };
  size?: keyof typeof SIZE_CLASS;
};

/** 氏名は必ず隣に文字で出すため、読み上げの対象から外している */
export function Avatar({ employee, size = "sm" }: Props) {
  const className = cn("shrink-0 rounded-full", SIZE_CLASS[size]);

  if (employee.image_url) {
    return (
      // 顔写真の保存先が未定(DB設計書 決定事項7)で、next/image の許可ホストを決められない
      // eslint-disable-next-line @next/next/no-img-element
      <img src={employee.image_url} alt="" className={cn(className, "object-cover")} />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        className,
        "flex items-center justify-center font-bold text-white",
        colorOf(employee.employee_id).background,
      )}
    >
      {toInitials(employee.name)}
    </span>
  );
}
