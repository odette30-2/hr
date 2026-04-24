import { forwardRef, type SelectHTMLAttributes } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[];
}

// Same visual language as Input: gray-100 bg, no border, hard focus ring.
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, placeholder, options, id, className = "", ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={[
            "block w-full rounded-md bg-gray-100 px-4 py-2.5",
            "text-sm text-gray-900",
            "transition-all duration-200",
            "focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500",
            "disabled:cursor-not-allowed disabled:opacity-40",
            error ? "ring-2 ring-red-500" : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-xs font-medium text-red-500">{error}</p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
