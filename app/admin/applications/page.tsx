"use client";

import { useStore } from "@/lib/store";
import { segmentLabel } from "@/lib/data";
import { date } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

const tone = {
  pending: "due",
  approved: "active",
  declined: "overdue",
} as const;

export default function AdminApplications() {
  const { applications, approveApplication, declineApplication } = useStore();

  const sorted = [...applications].sort((a, b) => {
    const order = { pending: 0, approved: 1, declined: 2 };
    if (order[a.status] !== order[b.status])
      return order[a.status] - order[b.status];
    return b.submittedAt.localeCompare(a.submittedAt);
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Applications"
        title="Wholesale inquiries"
        description="This is the inquiry form, email, and phone tag, collapsed into one inbox. Approve to onboard the account and set pricing."
      />

      <div className="grid gap-3">
        {sorted.map((a, i) => (
          <Card
            key={a.id}
            tone={a.status === "pending" && i % 2 === 0 ? "lilac" : "paper"}
            className="p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <h3 className="font-display text-xl text-espresso">
                    {a.businessName}
                  </h3>
                  <StatusPill tone={tone[a.status]}>
                    {a.status[0].toUpperCase() + a.status.slice(1)}
                  </StatusPill>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {segmentLabel[a.segment]} · {a.city} · {a.monthlyLbs} lbs/mo ·
                  applied {date(a.submittedAt)}
                </p>
                <p className="mt-2 max-w-2xl text-sm text-bark">{a.message}</p>
                <p className="mt-2 text-sm text-bark">
                  {a.contactName}{" "}
                  <span className="text-muted">
                    · {a.email} · {a.phone}
                  </span>
                </p>
              </div>

              {a.status === "pending" ? (
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => declineApplication(a.id)}
                  >
                    Decline
                  </Button>
                  <Button size="sm" onClick={() => approveApplication(a.id)}>
                    Approve
                  </Button>
                </div>
              ) : a.status === "approved" ? (
                <p className="shrink-0 text-sm text-olive">
                  Onboarded. Set pricing next.
                </p>
              ) : (
                <p className="shrink-0 text-sm text-muted">Declined</p>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
