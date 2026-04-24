"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown } from "lucide-react";

const locales = [
  { code: "fr", label: "Français", flag: "🇩🇿" },
  { code: "ar", label: "العربية", flag: "🇩🇿" },
  { code: "en", label: "English",  flag: "🇬🇧" },
] as const;

// Flat dropdown: gray-100 trigger, white panel, no shadows anywhere.
export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = locales.find((l) => l.code === locale) ?? locales[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={[
          "flex items-center gap-1.5 rounded-md px-3 py-2",
          "text-sm font-medium text-gray-600",
          "transition-all duration-200 hover:bg-gray-100 hover:text-gray-900",
          "focus-visible:ring-2 focus-visible:ring-blue-500",
        ].join(" ")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className="absolute end-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-lg bg-white"
          role="listbox"
          aria-label="Sélectionner la langue"
        >
          {locales.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={l.code === locale}
              onClick={() => {
                router.replace(pathname, { locale: l.code });
                setOpen(false);
              }}
              className={[
                "flex w-full items-center gap-3 px-4 py-2.5 text-start text-sm",
                "transition-colors duration-150",
                l.code === locale
                  ? "bg-blue-500 font-semibold text-white"
                  : "text-gray-700 hover:bg-gray-100",
              ].join(" ")}
            >
              <span aria-hidden="true">{l.flag}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
