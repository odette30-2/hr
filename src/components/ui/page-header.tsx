import type { ReactNode } from "react";

// Typography as interface: the title IS the hierarchy signal.
// Extra-bold with tight tracking (-0.02em) follows the design system's
// "Headings: Bold/Extra Bold, tight letter-spacing" principle.
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
        )}
      </div>
      {action && <div className="mt-3 shrink-0 sm:mt-0">{action}</div>}
    </div>
  );
}
