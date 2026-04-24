import type { ReactNode } from "react";

// Solid color blocks — no rings, no pastels, no soft tints.
// Uppercase label style emphasizes the "status label" function.
type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "muted";

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-blue-500 text-white",
  success: "bg-emerald-500 text-white",
  warning: "bg-amber-400 text-gray-900",   // amber needs dark text for AA contrast
  danger:  "bg-red-500 text-white",
  info:    "bg-sky-500 text-white",
  muted:   "bg-gray-200 text-gray-700",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-md",
        "px-2 py-0.5",
        "text-xs font-semibold uppercase tracking-wide",
        variantStyles[variant],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
