"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ShieldCheck } from "lucide-react";
import { login, type LoginResult } from "@/lib/auth";
import { Link } from "@/i18n/navigation";

export default function LoginPage() {
  const t = useTranslations("login");
  const tApp = useTranslations("app");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [state, formAction, isPending] = useActionState<LoginResult | null, FormData>(
    login,
    null,
  );

  useEffect(() => {
    if (state?.success) {
      const from = searchParams.get("from") || "/dashboard";
      router.push(from);
      router.refresh();
    }
  }, [state?.success, router, searchParams]);

  return (
    <div className="flex min-h-screen">
      {/* Left: brand panel */}
      <div className="relative hidden flex-col overflow-hidden bg-blue-500 lg:flex lg:w-[480px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-20 -top-20 h-72 w-72 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -start-16 h-56 w-56 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-32 end-8 h-24 w-24 rotate-12 rounded-lg bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 start-8 h-12 w-12 rounded-full bg-blue-400/50"
        />

        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20">
              <ShieldCheck className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-100">
                {tApp("shortName")}
              </p>
              <p className="text-xs text-blue-200">{tApp("tagline")}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
              Gestion des Ressources Humaines
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-white">
              {tApp("name")}
            </h1>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-blue-100">
              Gestion des employés, présence, congés, paie et documents
              officiels avec traçabilité complète.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {["Sécurisé", "Auditables", "Multi-rôles", "Bilingue"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/20 px-3 py-1 text-xs font-semibold text-white"
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>

          <p className="text-xs text-blue-300">
            © {new Date().getFullYear()} GRH — Administration Publique Algérienne
          </p>
        </div>
      </div>

      {/* Right: login form */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-gray-100 px-6">
        <div className="absolute end-6 top-6">
          <LanguageSwitcher />
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
              <ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <p className="text-lg font-extrabold tracking-tight text-gray-900">
              {tApp("shortName")}
            </p>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
            {t("title")}
          </h2>
          <p className="mt-2 text-sm text-gray-500">{t("subtitle")}</p>

          <div className="mt-8 rounded-lg bg-white p-8">
            <form className="space-y-5" action={formAction}>
              {state?.error && (
                <div className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-600">
                  {state.error}
                </div>
              )}

              <Input
                id="email"
                name="email"
                label={t("email")}
                type="email"
                placeholder={t("emailPlaceholder")}
                autoComplete="email"
                required
              />
              <Input
                id="password"
                name="password"
                label={t("password")}
                type="password"
                placeholder={t("passwordPlaceholder")}
                autoComplete="current-password"
                required
              />

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 accent-blue-500"
                  />
                  {t("rememberMe")}
                </label>
                <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                  {t("forgotPassword") ?? "Mot de passe oublié ?"}
                </Link>
              </div>

              <Button type="submit" className="w-full" size="lg" loading={isPending}>
                {t("signIn")}
              </Button>

              <p className="text-center text-xs text-gray-400">
                admin@grh.dz / Admin@2026!
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
