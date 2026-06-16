import { cx } from "./cx";

export type PillTone =
  | "paid"
  | "due"
  | "overdue"
  | "active"
  | "paused"
  | "processing"
  | "delivered"
  | "scheduled"
  | "neutral";

const tones: Record<PillTone, string> = {
  paid: "bg-olive/15 text-olive border-olive/30",
  due: "bg-gold/15 text-[#946417] border-gold/40",
  overdue: "bg-clay/12 text-clay-dark border-clay/30",
  active: "bg-olive/15 text-olive border-olive/30",
  paused: "bg-line text-muted border-line-strong",
  processing: "bg-amber/15 text-amber-dark border-amber/40",
  delivered: "bg-line text-bark border-line-strong",
  scheduled: "bg-amber/15 text-amber-dark border-amber/40",
  neutral: "bg-line text-bark border-line-strong",
};

const labels: Partial<Record<PillTone, string>> = {
  paid: "Paid",
  due: "Due",
  overdue: "Overdue",
  active: "Active",
  paused: "Paused",
  processing: "Processing",
  delivered: "Delivered",
  scheduled: "Scheduled",
};

export function StatusPill({
  tone,
  children,
}: {
  tone: PillTone;
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children ?? labels[tone] ?? tone}
    </span>
  );
}
