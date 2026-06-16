"use client";

import { useState } from "react";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";
import {
  accountById,
  blendStatusLabel,
  serviceLabel,
  type ServiceKind,
} from "@/lib/data";
import { date, money } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const field =
  "w-full rounded-lg border border-line-strong bg-cream px-3 py-2 text-sm text-espresso outline-none focus:border-amber";

const serviceCopy: Record<ServiceKind, string> = {
  training: "Latte art, brewing basics, flavor wheel, espresso technique.",
  support: "Grinder calibration, machine maintenance, quality checks.",
  catering: "Event service with trained baristas, from pop-ups to galas.",
};

const serviceStatusTone = {
  requested: "due",
  scheduled: "active",
  completed: "delivered",
} as const;

export default function ServicesPage() {
  const { accountId } = useSession();
  const { serviceRequests, blendRequests, requestService, requestBlend } =
    useStore();
  const account = accountById(accountId);

  const [kind, setKind] = useState<ServiceKind>("training");
  const [details, setDetails] = useState("");
  const [preferredDate, setPreferredDate] = useState("");

  const [blendName, setBlendName] = useState("");
  const [blendProfile, setBlendProfile] = useState("");

  if (!account) return null;

  function submitService(e: React.FormEvent) {
    e.preventDefault();
    if (!details.trim()) return;
    requestService(kind, details.trim(), preferredDate);
    setDetails("");
    setPreferredDate("");
  }

  function submitBlend(e: React.FormEvent) {
    e.preventDefault();
    if (!blendName.trim()) return;
    requestBlend(blendName.trim(), blendProfile.trim());
    setBlendName("");
    setBlendProfile("");
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Services"
        title="More than beans"
        description="Buunni wholesale includes staff training, equipment support, and event catering. Request any of it here, plus custom blends built for your bar."
      />

      {/* Service request form */}
      <Card as="form" onSubmit={submitService} className="p-6">
        <p className="eyebrow mb-3">Request a service</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(serviceLabel) as ServiceKind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                kind === k
                  ? "border-amber bg-amber/10"
                  : "border-line hover:border-line-strong"
              }`}
            >
              <span className="block font-medium text-espresso">
                {serviceLabel[k]}
              </span>
              <span className="mt-1 block text-xs text-muted">
                {serviceCopy[k]}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className="eyebrow mb-1 block">Details</label>
            <input
              className={field}
              placeholder="What do you need?"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>
          <div>
            <label className="eyebrow mb-1 block">Preferred date</label>
            <input
              type="date"
              className={field}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4">
          <Button type="submit" size="sm">
            Send request
          </Button>
        </div>
      </Card>

      {/* Existing service requests */}
      <div>
        <p className="eyebrow mb-3">Your requests</p>
        <div className="grid gap-3">
          {serviceRequests.length === 0 ? (
            <p className="text-sm text-muted">No service requests yet.</p>
          ) : (
            serviceRequests.map((s) => (
              <Card
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-espresso">
                      {serviceLabel[s.kind]}
                    </span>
                    <StatusPill tone={serviceStatusTone[s.status]}>
                      {s.status[0].toUpperCase() + s.status.slice(1)}
                    </StatusPill>
                  </div>
                  <p className="mt-1 text-sm text-muted">{s.details}</p>
                </div>
                {s.preferredDate ? (
                  <span className="text-sm text-bark">
                    {date(s.preferredDate)}
                  </span>
                ) : null}
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Custom blend */}
      <Card as="form" onSubmit={submitBlend} tone="lilac" className="p-6">
        <p className="eyebrow mb-1">Custom blend</p>
        <p className="mb-4 text-sm text-bark">
          Want something only yours? Describe the profile and Buunni will sample,
          price, and roast it for you.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="eyebrow mb-1 block">Blend name</label>
            <input
              className={field}
              placeholder="e.g. Sunrise Espresso"
              value={blendName}
              onChange={(e) => setBlendName(e.target.value)}
            />
          </div>
          <div>
            <label className="eyebrow mb-1 block">Flavor profile</label>
            <input
              className={field}
              placeholder="Bold, chocolatey, low acidity…"
              value={blendProfile}
              onChange={(e) => setBlendProfile(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4">
          <Button type="submit" size="sm" variant="secondary">
            Request blend
          </Button>
        </div>
      </Card>

      {/* Existing blend requests */}
      <div>
        <p className="eyebrow mb-3">Your blends</p>
        <div className="grid gap-3">
          {blendRequests.length === 0 ? (
            <p className="text-sm text-muted">No custom blends yet.</p>
          ) : (
            blendRequests.map((b) => (
              <Card
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5"
              >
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
                  <p className="mt-1 text-sm text-muted">{b.profile}</p>
                </div>
                {b.quotedPrice != null ? (
                  <span className="tabular text-sm text-espresso">
                    {money(b.quotedPrice)} / 5 lb
                  </span>
                ) : (
                  <span className="text-sm text-muted">Pricing pending</span>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
