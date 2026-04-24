"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { ArrowLeft, FileText, Pencil, Plus, Check } from "lucide-react";
import { toggleTemplateActive, createTemplate } from "@/lib/actions/templates";
import { useRouter } from "next/navigation";
import type { TemplateRow } from "@/lib/queries/templates";

type Props = { templates: TemplateRow[] };

export function TemplatesClient({ templates }: Props) {
  const t = useTranslations("templatesPage");
  const [addOpen, setAddOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = (id: string) => {
    startTransition(async () => {
      await toggleTemplateActive(id);
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              {t("addTemplate")}
            </Button>
          }
        />
      </div>

      {templates.length === 0 && (
        <Card>
          <p className="text-center text-sm text-gray-500 py-8">Aucun template configuré.</p>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {templates.map((tpl) => (
          <Card key={tpl.id} className={!tpl.isActive ? "opacity-60" : ""}>
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-50 p-3">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">{tpl.name}</h3>
                  <Badge variant={tpl.isActive ? "success" : "muted"}>
                    {tpl.isActive ? t("active") : t("inactive")}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span>{t("version")} {tpl.version}</span>
                  <span>{t("modified")} {tpl.lastModified}</span>
                </div>
                <div className="mt-3 flex gap-1">
                  <Button variant="ghost" size="sm"><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="sm" disabled={isPending} onClick={() => handleToggle(tpl.id)}>
                    <Check className="h-3.5 w-3.5" />
                    {tpl.isActive ? t("deactivate") : t("activate")}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <AddTemplateModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

function AddTemplateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("templatesPage");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const docTypes = [
    "ATTESTATION_TRAVAIL",
    "FICHE_DE_PAIE",
    "DECISION_CONGE",
    "ORDRE_DE_MISSION",
    "CERTIFICAT_SCOLARITE",
    "CERTIFICAT_CESSATION",
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createTemplate(null, fd);
      if (result?.error) setError(result.error);
      else {
        setError(null);
        onClose();
        router.refresh();
      }
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={t("addTemplate")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Input label="Nom du template" name="name" required />
        <Select
          label="Type de document"
          name="type"
          options={docTypes.map((d) => ({ value: d, label: d.replace(/_/g, " ") }))}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={isPending}>{isPending ? "..." : "Créer"}</Button>
        </div>
      </form>
    </Modal>
  );
}
