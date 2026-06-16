"use client";

import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import { accountById, buyersForAccount } from "@/lib/data";
import { date } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";

export default function TeamPage() {
  const { accountId } = useSession();
  const { orders } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const team = buyersForAccount(account.id);
  const ordersByBuyer = (buyerId: string) =>
    orders.filter((o) => o.buyerId === buyerId).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Team"
        title="Buyers on this account"
        description={`Everyone at ${account.name} orders under one account with shared pricing, history, and invoices. Add or remove buyers without losing the record.`}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {team.map((b, i) => {
          const isPrimary = b.id === account.primaryBuyerId;
          return (
            <Card
              key={b.id}
              tone={i % 2 === 1 ? "lilac" : "paper"}
              className="p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-espresso font-display text-sm text-paper">
                    {b.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <div>
                    <p className="font-medium text-espresso">{b.name}</p>
                    <p className="text-sm text-muted">{b.role}</p>
                  </div>
                </div>
                {isPrimary ? <StatusPill tone="neutral">Primary</StatusPill> : null}
              </div>
              <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Email</dt>
                  <dd className="text-bark">{b.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Orders placed</dt>
                  <dd className="tabular text-bark">{ordersByBuyer(b.id)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Last active</dt>
                  <dd className="text-bark">{date(b.lastActive)}</dd>
                </div>
              </dl>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
