"use client";

import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import { useAction } from "@/hooks/useAction";
import { logout } from "@/lib/api";
import { cn } from "@/lib/cn";
import { GlobalSearch } from "./GlobalSearch";
import { Logo } from "./Logo";
import { MobileDrawer } from "./MobileDrawer";
import { isActivePath, navItemsFor } from "./navItems";

export function AppHeader() {
  const { me, isAdmin } = useMe();
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { run: handleLogout, isPending } = useAction(logout);

  return (
    <header className="on-dark sticky top-0 z-30 flex h-nav items-center gap-3 bg-nav px-3 sm:px-5 lg:gap-4">
      <button
        type="button"
        aria-label="メニューを開く"
        onClick={() => setIsDrawerOpen(true)}
        className="flex size-11 shrink-0 items-center justify-center text-nav-muted hover:text-nav-ink lg:hidden"
      >
        <Menu size={22} aria-hidden />
      </button>
      <Link href="/employees" className="shrink-0">
        <Logo />
      </Link>
      <GlobalSearch />
      <nav aria-label="メイン" className="hidden gap-0.5 lg:flex">
        {navItemsFor(isAdmin).map(({ href, label, icon: Icon }) => {
          const isActive = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-sm px-3 py-2 text-xs whitespace-nowrap transition-colors duration-150",
                isActive
                  ? "bg-nav-raised text-nav-ink"
                  : "text-nav-muted hover:bg-nav-raised hover:text-nav-ink",
              )}
            >
              <Icon size={15} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
        <Link href="/profile" aria-label={`${me.name}さんのマイページ`} className="rounded-full">
          <Avatar employee={me} size="xs" />
        </Link>
        <button
          type="button"
          onClick={() => handleLogout()}
          disabled={isPending}
          aria-label="ログアウト"
          title="ログアウト"
          className="flex size-9 items-center justify-center rounded-sm text-nav-muted transition-colors duration-150 hover:bg-nav-raised hover:text-nav-ink"
        >
          <LogOut size={17} aria-hidden />
        </button>
      </div>
      {isDrawerOpen && (
        <MobileDrawer onClose={() => setIsDrawerOpen(false)} onLogout={() => handleLogout()} />
      )}
    </header>
  );
}
