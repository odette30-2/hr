"use client";

import { useState, useActionState } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { importCsv, type AttendanceActionState } from "@/lib/actions/attendance";
import { Upload } from "lucide-react";

interface ImportCsvDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ImportCsvDialog({ open, onClose }: ImportCsvDialogProps) {
  const t = useTranslations("attendancePage");
  const tc = useTranslations("common");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[]>([]);

  const [state, formAction, isPending] = useActionState<AttendanceActionState, FormData>(
    importCsv,
    null,
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        const lines = text.split(/\r?\n/).filter(Boolean);
        setPreview(lines.slice(0, 6));
      };
      reader.readAsText(f);
    } else {
      setPreview([]);
    }
  }

  function handleClose() {
    setFile(null);
    setPreview([]);
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title={t("importTitle")}>
      <p className="mb-4 text-sm text-gray-500">{t("importDesc")}</p>

      {state?.error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="mb-4 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {t("importSuccess", { valid: state.valid ?? 0, errors: state.errors ?? 0 })}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="csv-file"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
          >
            {t("selectFile")}
          </label>
          <input
            id="csv-file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="mt-2 block w-full text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-blue-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-600"
          />
        </div>

        {preview.length > 0 && (
          <div className="overflow-x-auto rounded-md bg-gray-50 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Preview
            </p>
            <pre className="text-xs text-gray-600">
              {preview.map((line, i) => (
                <div key={i} className={i === 0 ? "font-bold text-gray-900" : ""}>
                  {line}
                </div>
              ))}
              {preview.length >= 6 && (
                <div className="text-gray-400">...</div>
              )}
            </pre>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={isPending} disabled={!file}>
            <Upload className="h-4 w-4" />
            {isPending ? t("importing") : t("import")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
