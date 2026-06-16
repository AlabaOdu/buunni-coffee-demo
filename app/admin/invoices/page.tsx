"use client";

import { useStore } from "@/lib/store";
import { accountById } from "@/lib/data";
import { date, dueLabel, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const statusOrder: Record<string, number> = { overdue: 0, due: 1, paid: 2 };

export default function AdminReceivables() {
  const { allInvoices, invoiceAmount, payInvoice } = useStore();

  const sorted = [...allInvoices].sort((a, b) => {
    if (statusOrder[a.status] !== statusOrder[b.status])
      return statusOrder[a.status] - statusOrder[b.status];
    return a.dueDate.localeCompare(b.dueDate);
  });

  const outstanding = allInvoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);
  const overdue = allInvoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Receivables"
        title="Accounts receivable"
        description="Every net-terms invoice across the book, oldest and overdue first. Record a payment when it clears."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Outstanding" value={money(outstanding)} />
        <Stat label="Overdue" value={money(overdue)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sorted.map((inv, i) => {
          const account = accountById(inv.accountId);
          return (
            <Card
              key={inv.id}
              tone={inv.status !== "paid" && i % 3 === 1 ? "lilac" : "paper"}
              className="flex flex-col p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-xl text-espresso">
                  {account?.name}
                </span>
                <StatusPill tone={inv.status} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {inv.id} · Net {inv.terms}
              </p>

              <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
                <div>
                  <p className="eyebrow">Amount</p>
                  <p className="tabular text-2xl text-espresso">
                    {money(invoiceAmount(inv))}
                  </p>
                </div>
                <div className="text-right">
                  <p className="eyebrow">{inv.status === "paid" ? "Status" : "Due"}</p>
                  <p
                    className={`text-sm ${
                      inv.status === "overdue" ? "text-clay-dark" : "text-bark"
                    }`}
                  >
                    {inv.status === "paid" ? "Paid" : dueLabel(inv.dueDate)}
                  </p>
                </div>
              </div>

              {inv.status !== "paid" ? (
                <div className="mt-4 flex justify-end">
                  <Button size="sm" onClick={() => payInvoice(inv.id)}>
                    Record payment
                  </Button>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
