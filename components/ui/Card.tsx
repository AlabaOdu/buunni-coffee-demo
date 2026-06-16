import { cx } from "./cx";

export type CardTone = "paper" | "lilac" | "espresso";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  as?: React.ElementType;
  tone?: CardTone;
};

const tones: Record<CardTone, string> = {
  paper: "bg-paper border-line",
  lilac: "bg-lilac border-lilac-line",
  espresso: "bg-espresso border-espresso text-paper",
};

export function Card({
  as: Tag = "div",
  tone = "paper",
  className,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cx(
        "rounded-[var(--radius-card)] border",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
