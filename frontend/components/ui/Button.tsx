import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "danger";
type Size = "sm" | "md";

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "border-accent bg-accent text-white hover:bg-accent-hover",
  secondary:
    "border-line-strong bg-surface text-ink-sub hover:border-ink-muted hover:text-ink",
  danger: "border-danger bg-surface text-danger hover:bg-danger-soft",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "min-h-11 px-3 text-xs sm:min-h-8",
  md: "min-h-11 px-4 text-sm sm:min-h-10",
};

/** 見た目をリンク(Link)にも使えるよう、クラスだけを取り出せるようにしている */
export function buttonClass(variant: Variant = "secondary", size: Size = "md") {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border font-medium transition-colors duration-150 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-50",
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
  );
}

type Props = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...rest }: Props) {
  return (
    <button type={type} className={cn(buttonClass(variant, size), className)} {...rest} />
  );
}
