"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Shield, Lock, Clock, Eye } from "lucide-react";
import { saveSettings } from "@/lib/actions/settings";
import { useRouter } from "next/navigation";

type Props = { settings: Record<string, string> };

export function SecuritySettingsClient({ settings }: Props) {
  const t = useTranslations("securityPage");
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const [minLength, setMinLength] = useState(settings["security.minPasswordLength"]);
  const [requireUpper, setRequireUpper] = useState(settings["security.requireUpper"] === "true");
  const [requireDigit, setRequireDigit] = useState(settings["security.requireDigit"] === "true");
  const [requireSpecial, setRequireSpecial] = useState(settings["security.requireSpecial"] === "true");
  const [passwordExpiry, setPasswordExpiry] = useState(settings["security.passwordExpiry"]);
  const [maxAttempts, setMaxAttempts] = useState(settings["security.maxAttempts"]);
  const [sessionTimeout, setSessionTimeout] = useState(settings["security.sessionTimeout"]);
  const [concurrentSessions, setConcurrentSessions] = useState(settings["security.concurrentSessions"]);
  const [ipRestriction, setIpRestriction] = useState(settings["security.ipRestriction"]);
  const [auditRetention, setAuditRetention] = useState(settings["security.auditRetention"]);
  const [logLevel, setLogLevel] = useState(settings["security.logLevel"]);
  const [twoFactor, setTwoFactor] = useState(settings["security.twoFactor"] === "true");

  const handleSave = () => {
    const fd = new FormData();
    const entries: [string, string][] = [
      ["setting.security.minPasswordLength", minLength],
      ["setting.security.requireUpper", String(requireUpper)],
      ["setting.security.requireDigit", String(requireDigit)],
      ["setting.security.requireSpecial", String(requireSpecial)],
      ["setting.security.passwordExpiry", passwordExpiry],
      ["setting.security.maxAttempts", maxAttempts],
      ["setting.security.sessionTimeout", sessionTimeout],
      ["setting.security.concurrentSessions", concurrentSessions],
      ["setting.security.ipRestriction", ipRestriction],
      ["setting.security.auditRetention", auditRetention],
      ["setting.security.logLevel", logLevel],
      ["setting.security.twoFactor", String(twoFactor)],
    ];
    entries.forEach(([k, v]) => fd.set(k, v));

    startTransition(async () => {
      const result = await saveSettings(null, fd);
      if (result?.error) setError(result.error);
      else {
        setSaved(true);
        setError(null);
        router.refresh();
        setTimeout(() => setSaved(false), 2500);
      }
    });
  };

  const toggleItems = [
    { label: t("requireUpper"), checked: requireUpper, set: setRequireUpper },
    { label: t("requireDigit"), checked: requireDigit, set: setRequireDigit },
    { label: t("requireSpecial"), checked: requireSpecial, set: setRequireSpecial },
    { label: t("twoFactor"), checked: twoFactor, set: setTwoFactor },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <Button onClick={handleSave} disabled={isPending}>
              <Save className="h-4 w-4" />
              {saved ? t("saved") : t("save")}
            </Button>
          }
        />
      </div>

      {error && <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Card>
        <CardHeader title={t("passwordPolicy")} description={t("passwordPolicyDesc")} icon={<Lock className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Input label={t("minLength")} value={minLength} onChange={(e) => setMinLength(e.target.value)} type="number" />
          <Input label={t("passwordExpiry")} value={passwordExpiry} onChange={(e) => setPasswordExpiry(e.target.value)} type="number" />
          <Input label={t("maxAttempts")} value={maxAttempts} onChange={(e) => setMaxAttempts(e.target.value)} type="number" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {toggleItems.slice(0, 3).map((item) => (
            <label key={item.label} className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2.5 text-sm cursor-pointer">
              <input type="checkbox" checked={item.checked} onChange={(e) => item.set(e.target.checked)} className="accent-blue-500" />
              {item.label}
            </label>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title={t("sessionManagement")} description={t("sessionManagementDesc")} icon={<Clock className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Input label={t("sessionTimeout")} value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} type="number" />
          <Select
            label={t("concurrentSessions")}
            value={concurrentSessions}
            onChange={(e) => setConcurrentSessions(e.target.value)}
            options={[
              { value: "1", label: t("singleSession") },
              { value: "3", label: t("limitedSessions") },
              { value: "0", label: t("unlimitedSessions") },
            ]}
          />
          <Select
            label={t("ipRestriction")}
            value={ipRestriction}
            onChange={(e) => setIpRestriction(e.target.value)}
            options={[
              { value: "none", label: t("noRestriction") },
              { value: "intranet", label: t("intranetOnly") },
              { value: "whitelist", label: t("ipWhitelist") },
            ]}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title={t("auditMonitoring")} description={t("auditMonitoringDesc")} icon={<Eye className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Input label={t("auditRetention")} value={auditRetention} onChange={(e) => setAuditRetention(e.target.value)} type="number" />
          <Select
            label={t("logLevel")}
            value={logLevel}
            onChange={(e) => setLogLevel(e.target.value)}
            options={[
              { value: "full", label: t("fullLogging") },
              { value: "changes", label: t("changesOnly") },
              { value: "critical", label: t("criticalOnly") },
            ]}
          />
          <label className="flex items-center gap-2 self-end rounded-md bg-gray-50 px-3 py-2.5 text-sm cursor-pointer">
            <input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="accent-blue-500" />
            {t("twoFactor")}
          </label>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("activeSessions")} description={t("activeSessionsDesc")} icon={<Shield className="h-4 w-4" />} />
        <div className="mt-4 text-sm text-gray-500">
          <p>{t("currentSession")}</p>
          <Badge variant="success" className="mt-2">{t("currentSession")}</Badge>
        </div>
      </Card>
    </div>
  );
}
