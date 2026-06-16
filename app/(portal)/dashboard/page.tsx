"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import {
  accountById,
  buyerById,
  orderTotal,
  productById,
  standingTotal,
  totalBags,
} from "@/lib/data";
import { date, money, shortDate } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Stat } from "@/components/ui/Stat";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { ReorderButton } from "@/components/ReorderButton";

export default function DashboardPage() {
  const { accountId } = useSession();
  const { orders, standingOrders, invoices } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const buyer = buyerById(account.primaryBuyerId);
  const firstName = buyer?.name.split(" ")[0] ?? "there";

  const recentOrders = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const nextStanding = standingOrders
    .filter((so) => so.status === "active")
    .sort((a, b) => a.nextRun.localeCompare(b.nextRun))[0];

  const outstanding = invoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => {
      const order = orders.find((o) => o.id === i.orderId);
      return sum + (order ? orderTotal(order) : 0);
    }, 0);

  const overdueCount = invoices.filter((i) => i.status === "overdue").length;
  const lastOrder = recentOrders[0];

  return (
    <div className="space-y-8">
      <div className="rise">
        <p className="eyebrow mb-2">Welcome back</p>
        <h1 className="font-display text-3xl text-espresso md:text-4xl">
          Good to see you, {firstName}.
        </h1>
        <p className="mt-2 text-bark">
          Here is where {account.name} stands today. Reorder, check your
          standing schedule, and see what is due.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Outstanding balance"
          value={money(outstanding)}
          sub={
            overdueCount > 0
              ? `${overdueCount} overdue invoice${overdueCount === 1 ? "" : "s"}`
              : "All invoices current"
          }
        />
        <Stat
          label="Orders on record"
          value={orders.length}
          sub={lastOrder ? `Last on ${shortDate(lastOrder.date)}` : "No orders yet"}
        />
        <Stat
          label="Standing orders"
          value={standingOrders.filter((s) => s.status === "active").length}
          sub={`${standingOrders.length} total on file`}
          tone="lilac"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Next standing order */}
        <Card tone="lilac" className="p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Next standing order</p>
            <Link
              href="/standing-orders"
              className="text-sm text-amber-dark hover:underline"
            >
              Manage
            </Link>
          </div>
          {nextStanding ? (
            <div className="mt-3">
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl text-espresso">
                  {date(nextStanding.nextRun)}
                </span>
                <StatusPill tone="active">
                  {nextStanding.cadence === "weekly" ? "Weekly" : "Biweekly"}
                </StatusPill>
              </div>
              <p className="mt-2 text-sm text-bark">
                {totalBags(nextStanding.lines)} bags ·{" "}
                {money(standingTotal(nextStanding))}, billed automatically on
                delivery.
              </p>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {nextStanding.lines.map((l) => {
                  const p = productById(l.productId);
                  return (
                    <li key={l.productId}>
                      {l.qty} × {p?.name}{" "}
                      <span className="text-muted/70">({p?.format})</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">
              No active standing orders. Set one up to skip the weekly reorder.
            </p>
          )}
        </Card>

        {/* Quick reorder */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Quick reorder</p>
            <Link
              href="/orders"
              className="text-sm text-amber-dark hover:underline"
            >
              All orders
            </Link>
          </div>
          {lastOrder ? (
            <div className="mt-3">
              <p className="text-sm text-bark">
                Your last order from {shortDate(lastOrder.date)},{" "}
                {totalBags(lastOrder.lines)} bags for{" "}
                {money(orderTotal(lastOrder))}.
              </p>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {lastOrder.lines.map((l) => {
                  const p = productById(l.productId);
                  return (
                    <li key={l.productId}>
                      {l.qty} × {p?.name}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4">
                <ReorderButton orderId={lastOrder.id} size="md" />
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">No orders to reorder yet.</p>
          )}
        </Card>
      </div>

      {/* Recent orders */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Recent orders</p>
          <Link
            href="/catalog"
            className="text-sm text-amber-dark hover:underline"
          >
            Browse catalog
          </Link>
        </div>
        <div className="mt-4 divide-y divide-line">
          {recentOrders.map((o) => {
            const placedBy = buyerById(o.buyerId);
            return (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/orders/${o.id}`}
                    className="font-medium text-espresso hover:text-amber-dark"
                  >
                    {date(o.date)}
                  </Link>
                  <p className="text-sm text-bark">
                    {totalBags(o.lines)} bags ·{" "}
                    <span className="text-muted">placed by</span>{" "}
                    {placedBy?.name ?? "—"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusPill tone={o.status}>{o.status}</StatusPill>
                  <span className="tabular text-sm text-espresso">
                    {money(orderTotal(o))}
                  </span>
                  <ReorderButton orderId={o.id} variant="ghost" />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {outstanding > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-paper px-6 py-4">
          <p className="text-sm text-bark">
            {money(outstanding)} outstanding across {invoices.filter((i) => i.status !== "paid").length} invoices.
          </p>
          <Link href="/invoices">
            <Button variant="ghost" size="sm">
              Review invoices
            </Button>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
