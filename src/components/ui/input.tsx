import { forwardRef, type InputHTMLAttributes } from "react";

// Flat input: solid gray-100 background, no border.
// Focus = white background + hard blue ring (no glow, just a crisp 2px solid outline).
// Labels use uppercase tracking — "label" = structural, functional text.
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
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
        <input
          ref={ref}
          id={id}
          className={[
            "block w-full rounded-md",
            "bg-gray-100 px-4 py-2.5",
            "text-sm text-gray-900 placeholder:text-gray-400",
            "transition-all duration-200",
            "focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500",
            "disabled:cursor-not-allowed disabled:opacity-40",
            error ? "ring-2 ring-red-500" : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
        {error && (
          <p className="text-xs font-medium text-red-500">{error}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
