import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/features/auth/LoginForm";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "ログイン" };

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <LoginForm />
    </Suspense>
  );
}
