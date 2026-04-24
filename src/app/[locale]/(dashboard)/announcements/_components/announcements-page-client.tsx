"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { Pin, Megaphone, Plus, Trash2, Search } from "lucide-react";
import type { AnnouncementRow } from "@/lib/queries/announcements";
import { createAnnouncement, deleteAnnouncement, toggleAnnouncementPin } from "@/lib/actions/announcements";
import { useRouter } from "next/navigation";

const priorityVariant: Record<string, "danger" | "warning" | "info"> = {
  high: "danger",
  medium: "warning",
  normal: "info",
};

interface Props {
  announcements: AnnouncementRow[];
  dbConnected: boolean;
}

export function AnnouncementsPageClient({ announcements, dbConnected }: Props) {
  const t = useTranslations("announcementsPage");
  const [publishOpen, setPublishOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const filtered = announcements.filter((a) => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.body.toLowerCase().includes(search.toLowerCase());
    const matchPriority = !filterPriority || a.priority === filterPriority;
    return matchSearch && matchPriority;
  });

  const handlePublish = (formData: FormData) => {
    startTransition(async () => {
      const result = await createAnnouncement(null, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setError("");
        setPublishOpen(false);
        router.refresh();
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteAnnouncement(id);
      router.refresh();
    });
  };

  const handleTogglePin = (id: string) => {
    startTransition(async () => {
      await toggleAnnouncementPin(id);
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Button onClick={() => setPublishOpen(true)}>
            <Plus className="h-4 w-4" />
            {t("publish")}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("stats.total")} value={String(announcements.length)} accent="blue" />
        <StatCard label={t("stats.pinned")} value={String(announcements.filter((a) => a.pinned).length)} accent="amber" />
        <StatCard label={t("stats.highPriority")} value={String(announcements.filter((a) => a.priority === "high").length)} accent="red" />
      </div>

      <Card className="bg-blue-50">
        <CardHeader title={t("streamlinedTitle")} description={t("streamlinedDesc")} icon={<Megaphone className="h-4 w-4" />} />
      </Card>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" placeholder={t("searchAnnouncements")} value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md bg-gray-100 py-2.5 pe-4 ps-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          options={[
            { value: "", label: t("allPriorities") },
            { value: "high", label: t("priorities.high") },
            { value: "medium", label: t("priorities.medium") },
            { value: "normal", label: t("priorities.normal") },
          ]}
          className="min-w-[160px]"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((announcement) => (
          <Card key={announcement.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {announcement.pinned && (
                    <Badge variant="info"><Pin className="mr-1 h-3.5 w-3.5" />{t("pinned")}</Badge>
                  )}
                  <Badge variant={priorityVariant[announcement.priority] ?? "info"}>
                    {t(`priorities.${announcement.priority as "high" | "medium" | "normal"}`)}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-gray-900">{announcement.title}</h3>
                <p className="text-sm text-gray-600">{announcement.body}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-end text-xs text-gray-500">
                  <p>{announcement.createdAt}</p>
                  <p>{announcement.audience}</p>
                  <p className="text-gray-400">Par {announcement.authorName}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleTogglePin(announcement.id)} disabled={isPending}>
                    <Pin className={`h-3.5 w-3.5 ${announcement.pinned ? "text-blue-500" : ""}`} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(announcement.id)} disabled={isPending}>
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><p className="text-sm text-gray-500 text-center py-4">Aucune annonce pour le moment.</p></Card>
        )}
      </div>

      <Modal open={publishOpen} onClose={() => setPublishOpen(false)} title={t("publishTitle")}>
        <form action={handlePublish} className="space-y-4">
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <Input name="title" label={t("formTitle")} required />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">{t("formBody")}</label>
            <textarea name="body" rows={4} required
              className="block w-full rounded-md bg-gray-100 px-4 py-2.5 text-sm text-gray-900 transition-all duration-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input name="audience" label={t("formAudience")} defaultValue="All staff" />
            <Select name="priority" label={t("formPriority")} options={[
              { value: "normal", label: t("priorities.normal") },
              { value: "medium", label: t("priorities.medium") },
              { value: "high", label: t("priorities.high") },
            ]} />
          </div>
          <label className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2.5 text-sm cursor-pointer">
            <input type="checkbox" name="pinned" className="accent-blue-500" />
            {t("pinThisAnnouncement")}
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setPublishOpen(false)}>{t("cancel")}</Button>
            <Button type="submit" loading={isPending}>{t("publishBtn")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
