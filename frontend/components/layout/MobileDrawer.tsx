"use client";

import { LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { isActivePath, navItemsFor } from "./navItems";

const ITEM_CLASS =
  "flex min-h-11 w-full items-center gap-3 rounded-sm px-3 transition-colors duration-150";

type Props = { onClose: () => void; onLogout: () => void };

export function MobileDrawer({ onClose, onLogout }: Props) {
  const { me, isAdmin } = useMe();
  const pathname = usePathname();

  return (
    <Modal label="メニュー" placement="left" onClose={onClose}>
      <div className="on-dark flex min-h-full flex-col bg-nav text-nav-ink">
        <div className="flex h-nav items-center justify-between border-b border-nav-raised px-4">
          <Logo />
          <button
            type="button"
            aria-label="メニューを閉じる"
            onClick={onClose}
            className="flex size-11 items-center justify-center text-nav-muted hover:text-nav-ink"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        <nav aria-label="メニュー" className="flex flex-col gap-0.5 p-2.5">
          {navItemsFor(isAdmin).map(({ href, label, icon: Icon }) => {
            const isActive = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  ITEM_CLASS,
                  isActive ? "bg-nav-raised text-nav-ink" : "text-nav-muted hover:text-nav-ink",
                )}
              >
                <Icon size={18} aria-hidden />
                {label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className={cn(ITEM_CLASS, "text-nav-muted hover:text-nav-ink")}
          >
            <LogOut size={18} aria-hidden />
            ログアウト
          </button>
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-nav-raised p-4">
          <Avatar employee={me} size="sm" />
          <div>
            <p className="font-medium">{me.name}</p>
            <p className="text-xs text-nav-muted">
              {[me.department.department_name, me.position?.position_name].filter(Boolean).join(" ・ ")}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
