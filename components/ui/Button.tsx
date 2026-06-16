import { cx } from "./cx";

type Variant = "primary" | "secondary" | "ghost" | "subtle";
type Size = "sm" | "md";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber cursor-pointer select-none";

const variants: Record<Variant, string> = {
  primary: "bg-amber text-espresso hover:bg-amber-dark hover:text-paper",
  secondary: "bg-espresso text-paper hover:bg-bark",
  ghost: "border border-line-strong text-bark hover:border-bark hover:bg-paper",
  subtle: "text-bark hover:bg-line/50",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-3.5 py-1.5",
  md: "text-sm px-5 py-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cx(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
