"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import type { Account, Cadence, Product } from "@/lib/data";
import { money } from "@/lib/format";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";

type Frequency = "once" | "weekly" | "biweekly";

const freqOptions: { value: Frequency; label: string }[] = [
  { value: "once", label: "One-time" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Biweekly" },
];

export function CatalogRow({
  account,
  product,
  index,
}: {
  account: Account;
  product: Product;
  index: number;
}) {
  const router = useRouter();
  const { orders, priceFor, placeOrder, createStanding } = useStore();

  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(5);
  const [freq, setFreq] = useState<Frequency>("once");
  const [done, setDone] = useState<string | null>(null);

  const price = priceFor(account.id, product.id);
  const save = product.listPrice - price;
  const pct = Math.round((save / product.listPrice) * 100);

  // Brand-colored placeholder, rotated per product. No network dependency.
  // Swap the placeholder block below for real product photos when available.
  const palette: [string, string][] = [
    ["#271a10", "#4a3726"], // espresso → bark
    ["#6e5aa0", "#574689"], // plum
    ["#bc5239", "#9c3f29"], // clay
    ["#66724f", "#4f5a3d"], // olive
    ["#c8964a", "#9c6f2f"], // gold
  ];
  const [from, to] = palette[index % palette.length];

  const lastOrder = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .find((o) => o.lines.some((l) => l.productId === product.id));

  function confirm() {
    const line = { productId: product.id, qty, unitPrice: price };
    if (freq === "once") {
      const order = placeOrder([line]);
      if (order) router.push(`/orders/${order.id}`);
      return;
    }
    const so = createStanding([line], freq as Cadence);
    if (so) {
      setDone(
        `Standing order set. First delivery ${freq === "weekly" ? "next week" : "in two weeks"}.`,
      );
      setOpen(false);
    }
  }

  return (
    <Card
      className="rise flex flex-col overflow-hidden"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Placeholder image */}
      <div
        className="relative flex h-44 w-full items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        role="img"
        aria-label={`${product.name} placeholder`}
      >
        {/* Coffee bean glyph */}
        <svg
          viewBox="0 0 100 100"
          className="h-16 w-16 text-paper/35"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="50"
            cy="50"
            rx="26"
            ry="38"
            transform="rotate(35 50 50)"
            stroke="currentColor"
            strokeWidth="5"
          />
          <path
            d="M38 28 C52 42, 48 58, 62 72"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute bottom-3 left-3 font-display text-lg text-paper/80">
          {product.name}
        </span>
        <span className="absolute left-3 top-3 rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium text-paper backdrop-blur">
          {product.roast}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-plum px-2.5 py-1 text-xs font-medium text-paper">
          {pct}% off list
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl text-espresso">{product.name}</h3>
        <p className="eyebrow mt-1">
          {product.format} · {product.size}
        </p>
        <p className="mt-2 text-sm text-bark">{product.notes}</p>
        <p className="mt-1 text-sm text-muted">{product.origin}</p>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="tabular text-2xl text-espresso">
                {money(price)}
              </span>
              <span className="tabular text-sm text-muted line-through">
                {money(product.listPrice)}
              </span>
            </div>
            <p className="text-sm text-olive">You save {money(save)} / bag</p>
          </div>
          <Button
            variant={open ? "ghost" : "primary"}
            size="sm"
            onClick={() => {
              setOpen((o) => !o);
              setDone(null);
            }}
          >
            {open ? "Close" : "Order"}
          </Button>
        </div>

        {lastOrder ? (
          <Link
            href={`/orders/${lastOrder.id}`}
            className="mt-3 text-sm text-amber-dark hover:underline"
          >
            In your last order →
          </Link>
        ) : null}
      </div>

      {done ? (
        <div className="border-t border-lilac-line bg-lilac px-5 py-3 text-sm text-plum-dark">
          {done}{" "}
          <Link href="/standing-orders" className="underline">
            View standing orders
          </Link>
        </div>
      ) : null}

      {open ? (
        <div className="border-t border-lilac-line bg-lilac px-5 py-4">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <label className="eyebrow mb-1 block">Bags (5 lb each)</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-paper text-bark hover:border-bark"
                >
                  −
                </button>
                <span className="tabular w-8 text-center text-espresso">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-paper text-bark hover:border-bark"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="eyebrow mb-1 block">Frequency</label>
              <div className="flex gap-1">
                {freqOptions.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFreq(f.value)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      freq === f.value
                        ? "border-plum bg-plum/15 text-plum-dark"
                        : "border-line-strong bg-paper text-bark hover:border-bark"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ml-auto text-right">
              <p className="eyebrow mb-1">
                {freq === "once" ? "Order total" : "Per delivery"}
              </p>
              <p className="tabular text-lg text-espresso">
                {money(price * qty)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            {freq !== "once" ? (
              <p className="text-sm text-muted">
                Repeats {freq}, billed to net {account.netTerms}. Pause any time.
              </p>
            ) : (
              <span />
            )}
            <Button size="sm" onClick={confirm}>
              {freq === "once" ? "Place order" : "Start standing order"}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
