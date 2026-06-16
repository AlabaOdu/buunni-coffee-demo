"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import {
  accountById,
  blendStatusLabel,
  buyerById,
  serviceLabel,
} from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const serviceTone = {
  requested: "due",
  scheduled: "active",
  completed: "delivered",
} as const;

const serviceCta = {
  requested: "Schedule",
  scheduled: "Mark complete",
  completed: null,
} as const;

export default function AdminRequests() {
  const {
    allServiceRequests,
    allBlendRequests,
    advanceService,
    priceBlend,
    advanceBlend,
  } = useStore();

  const services = [...allServiceRequests].sort((a, b) =>
    a.status === b.status
      ? b.createdAt.localeCompare(a.createdAt)
      : a.status === "requested"
        ? -1
        : 1,
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Requests"
        title="Services and custom blends"
        description="Training, equipment support, catering, and bespoke blends. Move each one along as you handle it."
      />

      {/* Services */}
      <div>
        <p className="eyebrow mb-3">Service requests</p>
        <div className="grid gap-3">
          {services.map((s) => {
            const account = accountById(s.accountId);
            const buyer = buyerById(s.buyerId);
            const cta = serviceCta[s.status];
            return (
              <Card
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-espresso">
                      {serviceLabel[s.kind]}
                    </span>
                    <StatusPill tone={serviceTone[s.status]}>
                      {s.status[0].toUpperCase() + s.status.slice(1)}
                    </StatusPill>
                  </div>
                  <p className="mt-1 text-sm text-bark">{s.details}</p>
                  <p className="mt-1 text-sm text-bark">
                    {account?.name}{" "}
                    <span className="text-muted">· {buyer?.name}</span>
                    {s.preferredDate ? (
                      <span className="text-muted">
                        {" "}
                        · prefers {date(s.preferredDate)}
                      </span>
                    ) : (
                      ""
                    )}
                  </p>
                </div>
                {cta ? (
                  <Button size="sm" onClick={() => advanceService(s.id)}>
                    {cta}
                  </Button>
                ) : (
                  <span className="text-sm text-muted">Done</span>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Custom blends */}
      <div>
        <p className="eyebrow mb-3">Custom blends</p>
        <div className="grid gap-3">
          {allBlendRequests.map((b) => {
            const account = accountById(b.accountId);
            return (
              <Card key={b.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg text-espresso">
                        {b.name}
                      </span>
                      <StatusPill
                        tone={b.status === "approved" ? "active" : "due"}
                      >
                        {blendStatusLabel[b.status]}
                      </StatusPill>
                    </div>
                    <p className="mt-1 text-sm text-bark">{b.profile}</p>
                    <p className="mt-1 text-sm text-bark">
                      {account?.name}
                      {b.quotedPrice != null ? (
                        <span className="text-muted">
                          {" "}
                          · quoted {money(b.quotedPrice)} / 5 lb
                        </span>
                      ) : (
                        ""
                      )}
                    </p>
                  </div>
                  <BlendActions
                    status={b.status}
                    onPrice={(v) => priceBlend(b.id, v)}
                    onAdvance={() => advanceBlend(b.id)}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BlendActions({
  status,
  onPrice,
  onAdvance,
}: {
  status: string;
  onPrice: (v: number) => void;
  onAdvance: () => void;
}) {
  const [price, setPrice] = useState("");

  if (status === "approved") {
    return <span className="text-sm text-olive">Approved</span>;
  }
  if (status === "requested") {
    return (
      <Button size="sm" onClick={onAdvance}>
        Start sampling
      </Button>
    );
  }
  if (status === "sampling") {
    return (
      <div className="flex items-center gap-2">
        <input
          inputMode="decimal"
          placeholder="$ / 5 lb"
          className="tabular w-20 rounded-md border border-line-strong bg-cream px-2 py-1 text-right text-sm outline-none focus:border-amber"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <Button
          size="sm"
          onClick={() => {
            const n = Number(price);
            if (Number.isFinite(n) && n > 0) onPrice(n);
          }}
        >
          Send quote
        </Button>
      </div>
    );
  }
  // priced
  return (
    <Button size="sm" onClick={onAdvance}>
      Mark approved
    </Button>
  );
}
