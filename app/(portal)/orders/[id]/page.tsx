"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  buyerById,
  lineTotal,
  orderTotal,
  productById,
  totalBags,
} from "@/lib/data";
import { date, dueLabel, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { ReorderButton } from "@/components/ReorderButton";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orderById, invoiceForOrder } = useStore();
  const order = orderById(params.id);

  if (!order) {
    return (
      <div className="space-y-4">
        <p className="eyebrow">Order not found</p>
        <Link href="/orders" className="text-amber-dark hover:underline">
          Back to orders
        </Link>
      </div>
    );
  }

  const placedBy = buyerById(order.buyerId);
  const invoice = invoiceForOrder(order.id);
  const total = orderTotal(order);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/orders"
          className="text-sm text-amber-dark hover:underline"
        >
          ← All orders
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Order · {order.id}</p>
            <h1 className="font-display text-3xl text-espresso md:text-4xl">
              {date(order.date)}
            </h1>
            <p className="mt-2 text-bark">
              {totalBags(order.lines)} bags · placed by {placedBy?.name ?? "—"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusPill tone={order.status}>{order.status}</StatusPill>
            <ReorderButton orderId={order.id} size="md" />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-12 gap-2 border-b border-line px-6 py-3">
          <span className="eyebrow col-span-6">Product</span>
          <span className="eyebrow col-span-2 text-right">Qty</span>
          <span className="eyebrow col-span-2 text-right">Unit</span>
          <span className="eyebrow col-span-2 text-right">Line</span>
        </div>
        <div className="divide-y divide-line">
          {order.lines.map((l) => {
            const p = productById(l.productId);
            return (
              <div
                key={l.productId}
                className="grid grid-cols-12 items-center gap-2 px-6 py-4"
              >
                <div className="col-span-6">
                  <p className="font-medium text-espresso">{p?.name}</p>
                  <p className="text-xs text-muted">
                    {p?.roast} · {p?.format} · {p?.size}
                  </p>
                </div>
                <span className="tabular col-span-2 text-right text-sm text-bark">
                  {l.qty}
                </span>
                <span className="tabular col-span-2 text-right text-sm text-bark">
                  {money(l.unitPrice)}
                </span>
                <span className="tabular col-span-2 text-right text-sm text-espresso">
                  {money(lineTotal(l))}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-line px-6 py-4">
          <span className="text-sm font-medium text-bark">Order total</span>
          <span className="tabular text-xl text-espresso">{money(total)}</span>
        </div>
      </Card>

      {invoice ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="eyebrow mb-1">Invoice · {invoice.id}</p>
            <p className="text-bark">
              Net {invoice.terms} · issued {date(invoice.issueDate)} ·{" "}
              {invoice.status === "paid"
                ? "paid in full"
                : dueLabel(invoice.dueDate)}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <StatusPill tone={invoice.status} />
            <Link
              href="/invoices"
              className="text-sm text-amber-dark hover:underline"
            >
              View invoices
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
