"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { accounts } from "@/lib/data";
import { money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Stat } from "@/components/ui/Stat";
import { StatusPill } from "@/components/ui/StatusPill";

export default function AdminOverview() {
  const {
    allOrders,
    allInvoices,
    applications,
    allServiceRequests,
    allBlendRequests,
    invoiceAmount,
  } = useStore();

  const outstanding = allInvoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);
  const overdue = allInvoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + invoiceAmount(i), 0);

  const pendingApps = applications.filter((a) => a.status === "pending");
  const toFulfill = allOrders.filter((o) => o.status === "processing");
  const openServices = allServiceRequests.filter((s) => s.status !== "completed");
  const openBlends = allBlendRequests.filter((b) => b.status !== "approved");

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-2">Operator console</p>
        <h1 className="font-display text-3xl text-espresso md:text-4xl">
          The whole wholesale book, at a glance.
        </h1>
        <p className="mt-2 max-w-2xl text-bark">
          Every account, order, invoice, and request across Buunni wholesale.
          What used to be a week of email and phone calls is now a queue you
          clear.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Receivables outstanding"
          value={money(outstanding)}
          sub={`${money(overdue)} overdue`}
        />
        <Stat
          label="Active accounts"
          value={accounts.length}
          sub="Wholesale partners"
        />
        <Stat
          label="Orders to fulfill"
          value={toFulfill.length}
          sub="In processing"
        />
        <Stat
          label="Pending applications"
          value={pendingApps.length}
          sub="Awaiting review"
          tone="lilac"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Applications queue */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">New applications</p>
            <Link
              href="/admin/applications"
              className="text-sm text-amber-dark hover:underline"
            >
              Review all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {pendingApps.length === 0 ? (
              <p className="text-sm text-muted">Inbox clear.</p>
            ) : (
              pendingApps.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-espresso">
                      {a.businessName}
                    </p>
                    <p className="text-xs text-muted">
                      {a.city} · {a.monthlyLbs} lbs/mo
                    </p>
                  </div>
                  <StatusPill tone="due">Pending</StatusPill>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Fulfillment + requests */}
        <Card tone="lilac" className="p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Needs action</p>
            <Link
              href="/admin/orders"
              className="text-sm text-amber-dark hover:underline"
            >
              Fulfillment
            </Link>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <Row
              label="Orders in processing"
              value={toFulfill.length}
              href="/admin/orders"
            />
            <Row
              label="Open service requests"
              value={openServices.length}
              href="/admin/requests"
            />
            <Row
              label="Custom blends in progress"
              value={openBlends.length}
              href="/admin/requests"
            />
            <Row
              label="Overdue invoices"
              value={allInvoices.filter((i) => i.status === "overdue").length}
              href="/admin/invoices"
            />
          </div>
        </Card>
      </div>

      {/* Accounts snapshot */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Accounts</p>
          <Link
            href="/admin/accounts"
            className="text-sm text-amber-dark hover:underline"
          >
            Manage accounts
          </Link>
        </div>
        <div className="mt-4 divide-y divide-line">
          {accounts.map((a) => {
            const bal = allInvoices
              .filter((i) => i.accountId === a.id && i.status !== "paid")
              .reduce((sum, i) => sum + invoiceAmount(i), 0);
            return (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso font-display text-xs text-paper">
                    {a.initials}
                  </span>
                  <div>
                    <Link
                      href={`/admin/accounts/${a.id}`}
                      className="font-medium text-espresso hover:text-amber-dark"
                    >
                      {a.name}
                    </Link>
                    <p className="text-xs text-muted">
                      Net {a.netTerms} · {a.city}
                    </p>
                  </div>
                </div>
                <span className="tabular text-sm text-espresso">
                  {money(bal)} due
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-lg px-1 py-1 hover:bg-line/40"
    >
      <span className="text-bark">{label}</span>
      <span className="tabular text-espresso">{value}</span>
    </Link>
  );
}
