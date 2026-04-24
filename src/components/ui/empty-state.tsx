import { Construction } from "lucide-react";
import type { ReactNode } from "react";

// Flat empty state: icon in a solid-colored circle (flat icon treatment from
// design system). Gray-100 background block, no dashed borders.
interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg bg-gray-100 px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500 text-white">
        {icon ?? <Construction className="h-8 w-8" />}
      </div>
      <h3 className="text-lg font-bold tracking-tight text-gray-900">
        {title}
      </h3>
      <p className="mt-2 max-w-sm text-sm text-gray-500">{description}</p>
    </div>
  );
}
