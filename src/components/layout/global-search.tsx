"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Search, Users, ReceiptText, Megaphone, X } from "lucide-react";
import { searchAction } from "@/lib/actions/search";
import type { SearchResult } from "@/lib/queries/search";

const typeIcons: Record<string, typeof Users> = {
  employee: Users,
  invoice: ReceiptText,
  announcement: Megaphone,
};

export function GlobalSearch() {
  const t = useTranslations("topbar");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const data = await searchAction(value);
        setResults(data);
        setOpen(data.length > 0);
      });
    }, 300);
  };

  return (
    <div ref={containerRef} className="relative max-w-sm flex-1">
      <Search
        className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        aria-hidden="true"
      />
      <input
        type="search"
        placeholder={t("search")}
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        className={[
          "w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10",
          "text-sm text-gray-900 placeholder:text-gray-400",
          "transition-all duration-200",
          "focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500",
        ].join(" ")}
      />
      {query && (
        <button
          onClick={() => { setQuery(""); setResults([]); setOpen(false); }}
          className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {open && (
        <div className="absolute top-full z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
          {isPending && (
            <div className="px-4 py-3 text-sm text-gray-400">Recherche...</div>
          )}
          {!isPending && results.length === 0 && (
            <div className="px-4 py-3 text-sm text-gray-400">Aucun résultat</div>
          )}
          <ul className="max-h-64 overflow-y-auto py-1">
            {results.map((r) => {
              const Icon = typeIcons[r.type] || Search;
              return (
                <li key={`${r.type}-${r.id}`}>
                  <Link
                    href={r.href}
                    onClick={() => { setOpen(false); setQuery(""); }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-gray-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{r.title}</p>
                      <p className="truncate text-xs text-gray-500">{r.subtitle}</p>
                    </div>
                    <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 uppercase">
                      {r.type}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
