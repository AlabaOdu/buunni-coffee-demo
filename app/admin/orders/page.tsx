"use client";

import Link from "next/link";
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
import { Button } from "@/components/ui/Button";

export default function AdminFulfillment() {
  const { allOrders, advanceOrder } = useStore();

  const sorted = [...allOrders].sort((a, b) => {
    // Processing first, then by date desc.
    if (a.status !== b.status) {
      if (a.status === "processing") return -1;
      if (b.status === "processing") return 1;
    }
    return b.date.localeCompare(a.date);
  });

  const toFulfill = allOrders.filter((o) => o.status === "processing").length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Fulfillment"
        title="Order queue"
        description={`${toFulfill} order${toFulfill === 1 ? "" : "s"} in processing across all accounts. Mark them delivered as they ship.`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {sorted.map((o, i) => {
          const account = accountById(o.accountId);
          const buyer = buyerById(o.buyerId);
          const summary = o.lines
            .map((l) => `${l.qty} × ${productById(l.productId)?.name}`)
            .join(", ");
          const isOpen = o.status === "processing";
          return (
            <Card
              key={o.id}
              tone={isOpen && i % 3 === 0 ? "lilac" : "paper"}
              className="flex flex-col p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-xl text-espresso">
                  {account?.name}
                </span>
                <StatusPill tone={o.status}>{o.status}</StatusPill>
              </div>

              <p className="mt-2 text-sm text-bark">{summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line pt-3 text-sm">
                <span className="text-bark">
                  <span className="text-muted">Placed </span>
                  {date(o.date)}
                </span>
                <span className="text-bark">
                  <span className="text-muted">By </span>
                  {buyer?.name ?? "—"}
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
                {isOpen ? (
                  <Button size="sm" onClick={() => advanceOrder(o.id)}>
                    Mark delivered
                  </Button>
                ) : (
                  <Link
                    href={`/admin/accounts/${o.accountId}`}
                    className="text-sm text-amber-dark hover:underline"
                  >
                    Account →
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
