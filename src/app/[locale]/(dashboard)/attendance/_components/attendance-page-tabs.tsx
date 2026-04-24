"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { ImportCsvDialog } from "./import-csv-dialog";

interface AttendancePageTabsProps {
  activeTab: string;
}

export function AttendancePageTabs({ activeTab }: AttendancePageTabsProps) {
  const t = useTranslations("attendancePage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [importOpen, setImportOpen] = useState(false);

  function switchTab(tab: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={activeTab === "grid" ? "primary" : "ghost"}
        size="sm"
        onClick={() => switchTab("grid")}
      >
        {t("monthlyGrid")}
      </Button>
      <Button
        variant={activeTab === "summary" ? "primary" : "ghost"}
        size="sm"
        onClick={() => switchTab("summary")}
      >
        {t("summary")}
      </Button>
      <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
        <Upload className="h-4 w-4" />
        {t("importCsv")}
      </Button>

      <ImportCsvDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
