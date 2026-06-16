"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/Button";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAdmin, ready, signOut } = useSession();

  useEffect(() => {
    if (ready && !isAdmin) router.replace("/");
  }, [ready, isAdmin, router]);

  if (!ready || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="eyebrow">Loading operator console…</p>
      </div>
    );
  }

  function leave() {
    signOut();
    router.push("/");
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-cream/70 px-8 py-4 backdrop-blur">
          <div className="leading-tight">
            <p className="font-medium text-espresso">Buunni Wholesale Operations</p>
            <p className="text-xs text-muted">Signed in as Buunni staff</p>
          </div>
          <Button variant="ghost" size="sm" onClick={leave}>
            Sign out
          </Button>
        </header>
        <main className="flex-1 px-8 py-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
