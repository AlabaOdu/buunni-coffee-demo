"use client";

import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import {
  accountById,
  buyerById,
  productById,
  standingTotal,
  totalBags,
} from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const cadenceLabel: Record<string, string> = {
  weekly: "Every week",
  biweekly: "Every two weeks",
};

export default function StandingOrdersPage() {
  const { accountId } = useSession();
  const { standingOrders, toggleStandingOrder } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const sorted = [...standingOrders].sort((a, b) => {
    if (a.status !== b.status) return a.status === "active" ? -1 : 1;
    return a.nextRun.localeCompare(b.nextRun);
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Standing orders"
        title="Orders that repeat on their own"
        description="Set a cadence and the order places itself, bills to your net terms, and ships. Pause any time, no email needed."
      />

      <div className="grid gap-3">
        {sorted.map((so) => {
          const owner = buyerById(so.buyerId);
          const active = so.status === "active";
          return (
            <Card key={so.id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-xl text-espresso">
                      {cadenceLabel[so.cadence]}
                    </h3>
                    <StatusPill tone={so.status} />
                  </div>
                  <p className="mt-1 text-sm text-bark">
                    {active ? "Next delivery" : "Paused, was set for"}{" "}
                    {date(so.nextRun)} · {totalBags(so.lines)} bags ·{" "}
                    {money(standingTotal(so))}
                  </p>
                  <p className="mt-1 text-sm text-bark">
                    <span className="text-muted">Managed by</span>{" "}
                    {owner?.name ?? "—"}
                  </p>
                </div>
                <Button
                  variant={active ? "ghost" : "primary"}
                  size="sm"
                  onClick={() => toggleStandingOrder(so.id)}
                >
                  {active ? "Pause" : "Resume"}
                </Button>
              </div>

              <ul className="mt-4 grid gap-1 border-t border-line pt-4 text-sm text-bark sm:grid-cols-2">
                {so.lines.map((l) => {
                  const p = productById(l.productId);
                  return (
                    <li key={l.productId} className="flex justify-between gap-3">
                      <span>
                        {l.qty} × {p?.name}{" "}
                        <span className="text-muted">({p?.format})</span>
                      </span>
                      <span className="tabular text-muted">
                        {money(l.qty * l.unitPrice)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted">
          No standing orders yet. Your rep can set one up from any past order.
        </p>
      ) : null}
    </div>
  );
}
