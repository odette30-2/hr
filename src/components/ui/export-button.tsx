"use client";

import { Download } from "lucide-react";
import { Button } from "./button";

type Props = {
  href: string;
  label?: string;
};

export function ExportCsvButton({ href, label = "Exporter CSV" }: Props) {
  return (
    <a href={href} download>
      <Button variant="secondary" size="sm">
        <Download className="h-4 w-4" />
        {label}
      </Button>
    </a>
  );
}
