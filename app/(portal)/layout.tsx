"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { accountId, ready } = useSession();

  // Redirect to the account picker if no account is selected.
  useEffect(() => {
    if (ready && !accountId) router.replace("/");
  }, [ready, accountId, router]);

  if (!ready || !accountId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="eyebrow">Loading account…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-8 py-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
