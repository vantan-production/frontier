import { Logo } from "@/components/layout/Logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="flex h-nav items-center bg-nav px-5">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
        <div className="w-full max-w-sm rounded-md border border-line bg-surface p-6 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}
