import { AuthGate } from "@/components/features/auth/AuthGate";
import { AppHeader } from "@/components/layout/AppHeader";
import { BottomNav } from "@/components/layout/BottomNav";

export default function AppLayout({ children, panel }: LayoutProps<"/">) {
  return (
    <AuthGate>
      <AppHeader />
      <div className="pb-bottom-nav sm:pb-0">{children}</div>
      <BottomNav />
      {panel}
    </AuthGate>
  );
}
