import type { Metadata } from "next";
import { ProfileEditor } from "@/components/features/profile/ProfileEditor";

export const metadata: Metadata = { title: "マイページ" };

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <ProfileEditor />
    </main>
  );
}
