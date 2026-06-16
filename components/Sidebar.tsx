"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui/cx";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/catalog", label: "Catalog" },
  { href: "/orders", label: "Orders" },
  { href: "/standing-orders", label: "Standing Orders" },
  { href: "/invoices", label: "Invoices" },
  { href: "/services", label: "Services" },
  { href: "/team", label: "Team" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-paper/60 px-5 py-7">
      <Link href="/dashboard" className="block px-2">
        <span className="eyebrow block">Buunni Coffee</span>
        <span className="font-display text-2xl leading-none text-espresso">
          Wholesale
        </span>
      </Link>

      <nav className="mt-9 flex flex-col gap-1">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cx(
                "rounded-full px-4 py-2 text-sm transition-colors",
                active
                  ? "bg-amber/18 font-medium text-espresso"
                  : "text-bark hover:bg-line/50",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="mt-auto px-2 pt-8 text-xs text-muted">
        Net terms billing. Negotiated pricing. No email threads.
      </p>
    </aside>
  );
}
