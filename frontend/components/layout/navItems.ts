import {
  ClipboardList,
  HeartHandshake,
  Map,
  Settings,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  /** スマホ下部のナビなど、幅が狭い所で使う短い名前 */
  shortLabel: string;
  icon: LucideIcon;
};

const MEMBER_ITEMS: NavItem[] = [
  { href: "/employees", label: "社員検索", shortLabel: "検索", icon: UsersRound },
  { href: "/floor-map", label: "フロアマップ", shortLabel: "マップ", icon: Map },
  { href: "/thanks", label: "サンクス", shortLabel: "サンクス", icon: HeartHandshake },
  { href: "/profile", label: "マイページ", shortLabel: "マイページ", icon: UserRound },
  { href: "/requests", label: "申請", shortLabel: "申請", icon: ClipboardList },
];

const ADMIN_ITEM: NavItem = {
  href: "/admin",
  label: "管理",
  shortLabel: "管理",
  icon: Settings,
};

export function navItemsFor(isAdmin: boolean) {
  return isAdmin ? [...MEMBER_ITEMS, ADMIN_ITEM] : MEMBER_ITEMS;
}

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
