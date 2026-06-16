"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import { accountById } from "@/lib/data";
import { date, dueLabel, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const statusOrder: Record<string, number> = { overdue: 0, due: 1, paid: 2 };

export default function InvoicesPage() {
  const { accountId } = useSession();
  const { invoices, invoiceAmount, payInvoice } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const sorted = [...invoices].sort((a, b) => {
    if (statusOrder[a.status] !== statusOrder[b.status])
      return statusOrder[a.status] - statusOrder[b.status];
    return b.issueDate.localeCompare(a.issueDate);
  });

  const outstanding = invoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);
  const overdue = invoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Invoices"
        title="Net-terms billing"
        description={`Invoices generate automatically the moment an order is placed, dated to your net ${account.netTerms} terms. No manual quoting, no waiting on email.`}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Outstanding" value={money(outstanding)} />
        <Stat
          label="Overdue"
          value={money(overdue)}
          sub={overdue > 0 ? "Pay to clear your account" : "Nothing overdue"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sorted.map((inv, i) => (
          <Card
            key={inv.id}
            tone={inv.status !== "paid" && i % 3 === 2 ? "lilac" : "paper"}
            className="flex flex-col p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-espresso">{inv.id}</span>
              <StatusPill tone={inv.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              Net {inv.terms} · issued {date(inv.issueDate)}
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
                  {inv.status === "paid" ? "Paid in full" : dueLabel(inv.dueDate)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <Link
                href={`/orders/${inv.orderId}`}
                className="text-sm text-amber-dark hover:underline"
              >
                From order →
              </Link>
              {inv.status !== "paid" ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => payInvoice(inv.id)}
                >
                  Pay invoice
                </Button>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
