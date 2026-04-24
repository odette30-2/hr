// Each KPI stat uses a distinct accent color for its value — the "multi-color stat
// numbers" principle from the design system. The white card on gray-100 page
// background creates the separation without borders or shadows.
type AccentColor = "blue" | "emerald" | "amber" | "red";

const accentMap: Record<AccentColor, string> = {
  blue:    "text-blue-500",
  emerald: "text-emerald-500",
  amber:   "text-amber-500",
  red:     "text-red-500",
};

interface StatCardProps {
  label: string;
  value: string;
  trend?: string;
  accent?: AccentColor;
}

export function StatCard({ label, value, trend, accent = "blue" }: StatCardProps) {
  return (
    <article className="rounded-lg bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p className={`mt-3 text-4xl font-extrabold tracking-tight ${accentMap[accent]}`}>
        {value}
      </p>
      {trend && (
        <p className="mt-2 text-xs font-medium text-gray-400">{trend}</p>
      )}
    </article>
  );
}
