"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui/cx";

const nav = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/accounts", label: "Accounts" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/orders", label: "Fulfillment" },
  { href: "/admin/invoices", label: "Receivables" },
  { href: "/admin/requests", label: "Requests" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-espresso px-5 py-7 text-paper">
      <Link href="/admin" className="block px-2">
        <span className="eyebrow block text-gold">Buunni Coffee</span>
        <span className="font-display text-2xl leading-none text-paper">
          Operator
        </span>
      </Link>

      <nav className="mt-9 flex flex-col gap-1">
        {nav.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cx(
                "rounded-full px-4 py-2 text-sm transition-colors",
                active
                  ? "bg-amber/25 font-medium text-paper"
                  : "text-paper/70 hover:bg-paper/10",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="mt-auto px-2 pt-8 text-xs text-paper/50">
        The work that used to be email, phone, and spreadsheets. In one place.
      </p>
    </aside>
  );
}
