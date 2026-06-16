"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import {
  accountById,
  buyerById,
  orderTotal,
  productById,
  totalBags,
} from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { ReorderButton } from "@/components/ReorderButton";

export default function OrdersPage() {
  const { accountId } = useSession();
  const { orders } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const sorted = [...orders].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Orders"
        title="Order history"
        description={`Every order ${account.name} has placed. Reorder any of them in two clicks. A matching net ${account.netTerms} invoice is generated automatically.`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {sorted.map((o, i) => {
          const placedBy = buyerById(o.buyerId);
          const summary = o.lines
            .map((l) => `${l.qty} × ${productById(l.productId)?.name}`)
            .join(", ");
          return (
            <Card
              key={o.id}
              tone={i % 3 === 1 ? "lilac" : "paper"}
              className="rise flex flex-col p-5"
              style={{ animationDelay: `${i * 35}ms` }}
            >
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={`/orders/${o.id}`}
                  className="font-display text-2xl text-espresso hover:text-amber-dark"
                >
                  {date(o.date)}
                </Link>
                <StatusPill tone={o.status}>{o.status}</StatusPill>
              </div>

              <p className="mt-2 text-sm text-bark">{summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line pt-3 text-sm">
                <span className="text-bark">
                  <span className="text-muted">Placed by </span>
                  {placedBy?.name ?? "—"}
                </span>
                <span className="text-bark">
                  <span className="text-muted">Bags </span>
                  {totalBags(o.lines)}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="tabular text-xl text-espresso">
                  {money(orderTotal(o))}
                </span>
                <ReorderButton orderId={o.id} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
