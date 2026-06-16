"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { accounts, buyersForAccount, segmentLabel } from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

export default function AdminAccounts() {
  const { allOrders, accountBalance } = useStore();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Accounts"
        title="Wholesale partners"
        description="Every account, its balance, and its negotiated pricing. Open one to edit prices or see its history."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.map((a, i) => {
          const orderCount = allOrders.filter(
            (o) => o.accountId === a.id,
          ).length;
          const lastOrder = [...allOrders]
            .filter((o) => o.accountId === a.id)
            .sort((x, y) => y.date.localeCompare(x.date))[0];
          const bal = accountBalance(a.id);
          return (
            <Card
              key={a.id}
              tone={i % 2 === 1 ? "lilac" : "paper"}
              className="flex flex-col p-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-espresso font-display text-base text-paper">
                  {a.initials}
                </span>
                <div>
                  <Link
                    href={`/admin/accounts/${a.id}`}
                    className="font-display text-xl text-espresso hover:text-amber-dark"
                  >
                    {a.name}
                  </Link>
                  <p className="text-sm text-bark">
                    {segmentLabel[a.type]} · {a.city}
                  </p>
                  <p className="text-sm text-muted">
                    Net {a.netTerms} · {buyersForAccount(a.id).length} buyers
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
                <div>
                  <p className="eyebrow">Orders</p>
                  <p className="tabular text-lg text-espresso">{orderCount}</p>
                </div>
                <div>
                  <p className="eyebrow">Last order</p>
                  <p className="text-sm text-bark">
                    {lastOrder ? date(lastOrder.date) : "—"}
                  </p>
                </div>
                <div>
                  <p className="eyebrow">Balance</p>
                  <p className="tabular text-lg text-espresso">{money(bal)}</p>
                </div>
              </div>

              <Link
                href={`/admin/accounts/${a.id}`}
                className="mt-4 text-sm text-amber-dark hover:underline"
              >
                Open account →
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
