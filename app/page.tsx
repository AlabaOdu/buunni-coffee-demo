"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { accounts, buyersForAccount } from "@/lib/data";
import { Card } from "@/components/ui/Card";

const typeLabel: Record<string, string> = {
  cafe: "Café",
  grocer: "Grocer",
  roaster: "Roaster",
};

export default function AccountPicker() {
  const router = useRouter();
  const { setAccount, enterAdmin } = useSession();

  function choose(id: string) {
    setAccount(id);
    router.push("/dashboard");
  }

  function staff() {
    enterAdmin();
    router.push("/admin");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-6 py-16">
      <div className="rise">
        <p className="eyebrow mb-3">Buunni Coffee · Wholesale</p>
        <h1 className="font-display text-4xl leading-tight text-espresso md:text-5xl">
          Your account, your pricing, ready to reorder.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-bark">
          Sign in to your wholesale account to see negotiated pricing, reorder
          in two clicks, manage standing orders, and pay on your net terms. Pick
          an account to start the walkthrough.
        </p>
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {accounts.map((account, i) => {
          const buyerCount = buyersForAccount(account.id).length;
          return (
            <Card
              key={account.id}
              as="button"
              tone={i % 2 === 1 ? "lilac" : "paper"}
              onClick={() => choose(account.id)}
              className="rise group flex items-center gap-4 p-5 text-left transition-colors hover:border-amber"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-espresso font-display text-base text-paper">
                {account.initials}
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-espresso">
                  {account.name}
                </span>
                <span className="block text-sm text-muted">
                  {typeLabel[account.type]} · {account.city}
                </span>
                <span className="eyebrow mt-1 block">
                  Net {account.netTerms} · {buyerCount} buyers
                </span>
              </span>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="text-sm text-muted">
          New to Buunni wholesale?{" "}
          <Link href="/apply" className="text-amber-dark hover:underline">
            Apply for an account
          </Link>
        </p>
        <button
          onClick={staff}
          className="text-sm text-bark underline-offset-2 hover:text-espresso hover:underline"
        >
          Sign in as Buunni staff →
        </button>
      </div>

      <p className="mt-6 text-xs text-muted">
        Demo data. No real login. Everything you change is saved in this browser
        and resets when you clear it.
      </p>
    </main>
  );
}
