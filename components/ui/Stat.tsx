import { Card, type CardTone } from "./Card";

export function Stat({
  label,
  value,
  sub,
  tone = "paper",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: CardTone;
}) {
  return (
    <Card tone={tone} className="p-5">
      <p className="eyebrow">{label}</p>
      <p className="tabular mt-2 text-2xl text-espresso">{value}</p>
      {sub ? <p className="mt-1 text-sm text-muted">{sub}</p> : null}
    </Card>
  );
}
