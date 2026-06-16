"use client";

import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import { accountById, products } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogRow } from "@/components/CatalogRow";

export default function CatalogPage() {
  const { accountId } = useSession();
  const { priceFor } = useStore();
  const account = accountById(accountId);
  if (!account) return null;

  const totalSavings = products.reduce(
    (sum, p) => sum + (p.listPrice - priceFor(account.id, p.id)),
    0,
  );
  const avgPct = Math.round(
    (totalSavings / products.reduce((sum, p) => sum + p.listPrice, 0)) * 100,
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Catalog"
        title="Your negotiated pricing"
        description={`Every price below is ${account.name}'s contracted wholesale rate, not retail. On average that is about ${avgPct}% under list across the catalog.`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((p, i) => (
          <CatalogRow key={p.id} account={account} product={p} index={i} />
        ))}
      </div>

      <p className="text-sm text-muted">
        Prices are per {products[0].size} bag. Order any item as a one-time
        purchase or set it to repeat weekly or biweekly as a standing order.
      </p>
    </div>
  );
}
