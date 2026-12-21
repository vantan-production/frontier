import { AdminOnly } from "@/components/features/auth/AuthGate";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminOnly>{children}</AdminOnly>;
}
