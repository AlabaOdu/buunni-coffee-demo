"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { accountById, buyerById } from "@/lib/data";
import { Button } from "./ui/Button";

export function Topbar() {
  const router = useRouter();
  const { accountId, signOut } = useSession();
  const account = accountById(accountId);
  if (!account) return null;

  const buyer = buyerById(account.primaryBuyerId);

  function switchAccount() {
    signOut();
    router.push("/");
  }

  return (
    <header className="flex items-center justify-between border-b border-line bg-cream/70 px-8 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso font-display text-sm text-paper">
          {account.initials}
        </span>
        <div className="leading-tight">
          <p className="font-medium text-espresso">{account.name}</p>
          <p className="text-xs text-muted">
            {buyer ? `${buyer.name} · ${buyer.role}` : account.city}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden text-xs text-muted sm:inline">
          Net {account.netTerms} terms
        </span>
        <Button variant="ghost" size="sm" onClick={switchAccount}>
          Switch account
        </Button>
      </div>
    </header>
  );
}
