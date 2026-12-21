"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/components/features/auth/AuthProvider";
import { cn } from "@/lib/cn";
import { isActivePath, navItemsFor } from "./navItems";

export function BottomNav() {
  const { isAdmin } = useMe();
  const pathname = usePathname();

  return (
    <nav
      aria-label="下部メニュー"
      className="on-dark fixed inset-x-0 bottom-0 z-30 flex h-bottom-nav bg-nav sm:hidden"
    >
      {navItemsFor(isAdmin).map(({ href, shortLabel, icon: Icon }) => {
        const isActive = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-xs",
              isActive ? "text-nav-accent" : "text-nav-muted",
            )}
          >
            <Icon size={19} aria-hidden />
            {/* 6項目を横に並べても折り返さないよう、詰めて表示する */}
            <span className="tracking-tighter whitespace-nowrap">{shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
