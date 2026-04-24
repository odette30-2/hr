"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PeriodPickerProps {
  year: number;
  month: number;
}

const MONTH_NAMES_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export function PeriodPicker({ year, month }: PeriodPickerProps) {
  const t = useTranslations("attendancePage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function navigate(dir: -1 | 1) {
    let newMonth = month + dir;
    let newYear = year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    } else if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", `${newYear}-${String(newMonth).padStart(2, "0")}`);
    router.push(`${pathname}?${params.toString()}`);
  }

  const label = `${MONTH_NAMES_FR[month - 1]} ${year}`;

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {t("period")}
      </span>
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} aria-label="Previous month">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="min-w-[140px] text-center text-sm font-bold text-gray-900">
        {label}
      </span>
      <Button variant="ghost" size="sm" onClick={() => navigate(1)} aria-label="Next month">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
