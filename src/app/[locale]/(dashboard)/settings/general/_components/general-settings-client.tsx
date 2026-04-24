"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ArrowLeft, Save, Building2, Globe, Clock, Hash, Palette } from "lucide-react";
import { saveSettings } from "@/lib/actions/settings";
import { useRouter } from "next/navigation";

type Props = { settings: Record<string, string> };

export function GeneralSettingsClient({ settings }: Props) {
  const t = useTranslations("generalSettingsPage");
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const [orgName, setOrgName] = useState(settings["org.name"]);
  const [orgNameAr, setOrgNameAr] = useState(settings["org.nameAr"]);
  const [orgCode, setOrgCode] = useState(settings["org.code"]);
  const [orgAddress, setOrgAddress] = useState(settings["org.address"]);
  const [orgPhone, setOrgPhone] = useState(settings["org.phone"]);
  const [orgEmail, setOrgEmail] = useState(settings["org.email"]);
  const [orgWebsite, setOrgWebsite] = useState(settings["org.website"]);
  const [defaultLocale, setDefaultLocale] = useState(settings["locale.default"]);
  const [timezone, setTimezone] = useState(settings["locale.timezone"]);
  const [dateFormat, setDateFormat] = useState(settings["locale.dateFormat"]);
  const [fiscalYearStart, setFiscalYearStart] = useState(settings["locale.fiscalYearStart"]);
  const [weekStart, setWeekStart] = useState(settings["locale.weekStart"]);
  const [currency, setCurrency] = useState(settings["locale.currency"]);
  const [matriculePrefix, setMatriculePrefix] = useState(settings["system.matriculePrefix"]);
  const [matriculeYear, setMatriculeYear] = useState(settings["system.matriculeYear"]);
  const [sessionTimeout, setSessionTimeout] = useState(settings["system.sessionTimeout"]);
  const [primaryColor, setPrimaryColor] = useState(settings["appearance.primaryColor"]);

  const handleSave = () => {
    const fd = new FormData();
    const entries: [string, string][] = [
      ["setting.org.name", orgName],
      ["setting.org.nameAr", orgNameAr],
      ["setting.org.code", orgCode],
      ["setting.org.address", orgAddress],
      ["setting.org.phone", orgPhone],
      ["setting.org.email", orgEmail],
      ["setting.org.website", orgWebsite],
      ["setting.locale.default", defaultLocale],
      ["setting.locale.timezone", timezone],
      ["setting.locale.dateFormat", dateFormat],
      ["setting.locale.fiscalYearStart", fiscalYearStart],
      ["setting.locale.weekStart", weekStart],
      ["setting.locale.currency", currency],
      ["setting.system.matriculePrefix", matriculePrefix],
      ["setting.system.matriculeYear", matriculeYear],
      ["setting.system.sessionTimeout", sessionTimeout],
      ["setting.appearance.primaryColor", primaryColor],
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

  const localeOptions = [
    { value: "fr", label: "Français" },
    { value: "ar", label: "العربية" },
    { value: "en", label: "English" },
  ];

  const timezoneOptions = [
    { value: "Africa/Algiers", label: "Africa/Algiers (UTC+1)" },
    { value: "Europe/Paris", label: "Europe/Paris (UTC+1/+2)" },
    { value: "UTC", label: "UTC" },
  ];

  const dateFormatOptions = [
    { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
    { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO)" },
    { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  ];

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, "0"),
    label: new Date(2026, i, 1).toLocaleString("en", { month: "long" }),
  }));

  const weekStartOptions = [
    { value: "sunday", label: t("sunday") },
    { value: "saturday", label: t("saturday") },
    { value: "monday", label: t("monday") },
  ];

  const currencyOptions = [
    { value: "DZD", label: "DZD — Dinar algérien" },
    { value: "EUR", label: "EUR — Euro" },
    { value: "USD", label: "USD — US Dollar" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <Button onClick={handleSave} disabled={isPending}>
              <Save className="h-4 w-4" />
              {saved ? t("saved") : t("saveSettings")}
            </Button>
          }
        />
      </div>

      {error && <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Card>
        <CardHeader title={t("orgSection")} description={t("orgSectionDesc")} icon={<Building2 className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input label={t("orgName")} value={orgName} onChange={(e) => setOrgName(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Input label={t("orgNameAr")} value={orgNameAr} onChange={(e) => setOrgNameAr(e.target.value)} dir="rtl" />
          </div>
          <Input label={t("orgCode")} value={orgCode} onChange={(e) => setOrgCode(e.target.value)} />
          <Input label={t("orgEmail")} value={orgEmail} onChange={(e) => setOrgEmail(e.target.value)} type="email" />
          <Input label={t("orgPhone")} value={orgPhone} onChange={(e) => setOrgPhone(e.target.value)} />
          <Input label={t("orgWebsite")} value={orgWebsite} onChange={(e) => setOrgWebsite(e.target.value)} />
          <div className="sm:col-span-2">
            <Input label={t("orgAddress")} value={orgAddress} onChange={(e) => setOrgAddress(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("localeSection")} description={t("localeSectionDesc")} icon={<Globe className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select label={t("defaultLocale")} value={defaultLocale} onChange={(e) => setDefaultLocale(e.target.value)} options={localeOptions} />
          <Select label={t("timezone")} value={timezone} onChange={(e) => setTimezone(e.target.value)} options={timezoneOptions} />
          <Select label={t("dateFormat")} value={dateFormat} onChange={(e) => setDateFormat(e.target.value)} options={dateFormatOptions} />
          <Select label={t("currency")} value={currency} onChange={(e) => setCurrency(e.target.value)} options={currencyOptions} />
          <Select label={t("weekStart")} value={weekStart} onChange={(e) => setWeekStart(e.target.value)} options={weekStartOptions} />
          <Select label={t("fiscalYearStart")} value={fiscalYearStart} onChange={(e) => setFiscalYearStart(e.target.value)} options={monthOptions} />
        </div>
      </Card>

      <Card>
        <CardHeader title={t("systemSection")} description={t("systemSectionDesc")} icon={<Hash className="h-4 w-4" />} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input label={t("matriculePrefix")} value={matriculePrefix} onChange={(e) => setMatriculePrefix(e.target.value)} />
          <Input label={t("matriculeYear")} value={matriculeYear} onChange={(e) => setMatriculeYear(e.target.value)} />
          <Input label={t("sessionTimeout")} value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} type="number" />
        </div>
      </Card>

      <Card>
        <CardHeader title={t("appearanceSection")} description={t("appearanceSectionDesc")} icon={<Palette className="h-4 w-4" />} />
        <div className="mt-5 space-y-4">
          <div className="flex items-end gap-4">
            <Input label={t("primaryColor")} value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="font-mono" />
            <div className="h-[42px] w-16 shrink-0 rounded-md" style={{ backgroundColor: primaryColor }} />
          </div>
          <div className="flex flex-wrap gap-2">
            {["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444", "#0EA5E9"].map((color) => (
              <button
                key={color}
                onClick={() => setPrimaryColor(color)}
                className={[
                  "h-8 w-8 rounded-md transition-transform hover:scale-110",
                  primaryColor === color ? "ring-2 ring-offset-2 ring-gray-900" : "",
                ].join(" ")}
                style={{ backgroundColor: color }}
                aria-label={color}
              />
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title={t("systemInfo")} description={t("systemInfoDesc")} icon={<Clock className="h-4 w-4" />} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: t("appVersion"), value: "1.0.0" },
            { label: t("nextjsVersion"), value: "16.2.2" },
            { label: t("dbEngine"), value: "PostgreSQL 16" },
            { label: t("serverTimezone"), value: "Africa/Algiers (UTC+1)" },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-gray-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{item.label}</p>
              <p className="mt-1 text-sm font-bold text-gray-900">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
