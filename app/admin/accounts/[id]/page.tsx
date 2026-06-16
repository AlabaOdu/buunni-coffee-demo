"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  accountById,
  buyersForAccount,
  orderTotal,
  products,
  segmentLabel,
} from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";

export default function AdminAccountDetail() {
  const params = useParams<{ id: string }>();
  const { allOrders, accountBalance, priceFor, setPrice } = useStore();
  const account = accountById(params.id);

  if (!account) {
    return (
      <div className="space-y-4">
        <p className="eyebrow">Account not found</p>
        <Link href="/admin/accounts" className="text-amber-dark hover:underline">
          Back to accounts
        </Link>
      </div>
    );
  }

  const team = buyersForAccount(account.id);
  const orders = [...allOrders]
    .filter((o) => o.accountId === account.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/accounts"
          className="text-sm text-amber-dark hover:underline"
        >
          ← Accounts
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso font-display text-base text-paper">
            {account.initials}
          </span>
          <div>
            <h1 className="font-display text-3xl text-espresso">
              {account.name}
            </h1>
            <p className="text-sm text-muted">
              {segmentLabel[account.type]} · {account.city} · Net{" "}
              {account.netTerms} · partner since {date(account.memberSince)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Balance due</p>
          <p className="tabular mt-2 text-2xl text-espresso">
            {money(accountBalance(account.id))}
          </p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Orders</p>
          <p className="tabular mt-2 text-2xl text-espresso">{orders.length}</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Buyers</p>
          <p className="tabular mt-2 text-2xl text-espresso">{team.length}</p>
        </Card>
      </div>

      {/* Pricing editor */}
      <Card className="overflow-hidden">
        <div className="border-b border-line px-6 py-4">
          <p className="eyebrow">Negotiated pricing</p>
          <p className="mt-1 text-sm text-bark">
            Set this account&apos;s wholesale price per product. Changes are
            live: the buyer sees them on their next catalog view.
          </p>
        </div>
        <div className="grid grid-cols-12 gap-2 border-b border-line px-6 py-2">
          <span className="eyebrow col-span-6">Product</span>
          <span className="eyebrow col-span-2 text-right">List</span>
          <span className="eyebrow col-span-2 text-right">Negotiated</span>
          <span className="eyebrow col-span-2 text-right">Discount</span>
        </div>
        <div className="divide-y divide-line">
          {products.map((p) => {
            const price = priceFor(account.id, p.id);
            const pct = Math.round(
              ((p.listPrice - price) / p.listPrice) * 100,
            );
            return (
              <div
                key={p.id}
                className="grid grid-cols-12 items-center gap-2 px-6 py-3"
              >
                <div className="col-span-6">
                  <p className="text-sm font-medium text-espresso">{p.name}</p>
                  <p className="text-xs text-muted">
                    {p.roast} · {p.format}
                  </p>
                </div>
                <span className="tabular col-span-2 text-right text-sm text-muted">
                  {money(p.listPrice)}
                </span>
                <div className="col-span-2 flex justify-end">
                  <PriceInput
                    value={price}
                    onCommit={(v) => setPrice(account.id, p.id, v)}
                  />
                </div>
                <span className="tabular col-span-2 text-right text-sm text-olive">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Order history */}
      <Card className="p-6">
        <p className="eyebrow mb-4">Order history</p>
        <div className="divide-y divide-line">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium text-espresso">{date(o.date)}</p>
                <p className="text-xs text-muted">{o.lines.length} lines</p>
              </div>
              <div className="flex items-center gap-4">
                <StatusPill tone={o.status}>{o.status}</StatusPill>
                <span className="tabular text-sm text-espresso">
                  {money(orderTotal(o))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function PriceInput({
  value,
  onCommit,
}: {
  value: number;
  onCommit: (v: number) => void;
}) {
  const [text, setText] = useState(String(value));

  function commit() {
    const n = Number(text);
    if (Number.isFinite(n) && n > 0) onCommit(Math.round(n * 100) / 100);
    else setText(String(value));
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-sm text-muted">$</span>
      <input
        inputMode="decimal"
        className="tabular w-16 rounded-md border border-line-strong bg-cream px-2 py-1 text-right text-sm text-espresso outline-none focus:border-amber"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </div>
  );
}
