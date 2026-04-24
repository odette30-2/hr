"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ShieldCheck, ArrowLeft, Mail, Check } from "lucide-react";
import { requestPasswordReset, type ResetRequestResult } from "@/lib/actions/password-reset";

export default function ForgotPasswordPage() {
  const t = useTranslations("login");
  const tApp = useTranslations("app");
  const [resetLink, setResetLink] = useState<string | null>(null);

  const [state, formAction, isPending] = useActionState<ResetRequestResult | null, FormData>(
    async (prev, fd) => {
      const result = await requestPasswordReset(prev, fd);
      if (result.token) {
        setResetLink(`/reset-password?token=${result.token}`);
      }
      return result;
    },
    null,
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <p className="text-lg font-extrabold tracking-tight text-gray-900">
            {tApp("shortName")}
          </p>
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
          Mot de passe oublié
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Entrez votre adresse e-mail pour recevoir un lien de réinitialisation.
        </p>

        <div className="mt-8 rounded-lg bg-white p-8">
          {state?.success ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-md bg-emerald-50 p-4">
                <Check className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-emerald-800">Demande envoyée</p>
                  <p className="mt-1 text-xs text-emerald-600">
                    Si l&apos;adresse existe, un lien de réinitialisation a été généré.
                  </p>
                </div>
              </div>

              {resetLink && (
                <div className="rounded-md bg-blue-50 p-4">
                  <p className="text-xs font-semibold text-blue-700">Lien de réinitialisation (dev) :</p>
                  <Link
                    href={resetLink}
                    className="mt-1 block text-sm font-medium text-blue-600 underline break-all"
                  >
                    {resetLink}
                  </Link>
                </div>
              )}

              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  <ArrowLeft className="h-4 w-4" />
                  Retour à la connexion
                </Button>
              </Link>
            </div>
          ) : (
            <form className="space-y-5" action={formAction}>
              {state?.error && (
                <div className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-600">
                  {state.error}
                </div>
              )}

              <div className="flex items-center gap-3 rounded-md bg-amber-50 p-3">
                <Mail className="h-4 w-4 text-amber-600" />
                <p className="text-xs text-amber-700">
                  En production, un e-mail sera envoyé. En dev, le lien s&apos;affiche directement.
                </p>
              </div>

              <Input
                name="email"
                label="Adresse e-mail"
                type="email"
                placeholder="admin@grh.dz"
                required
              />

              <Button type="submit" className="w-full" size="lg" loading={isPending}>
                Envoyer le lien
              </Button>

              <div className="text-center">
                <Link href="/login" className="text-sm text-blue-600 hover:underline">
                  <ArrowLeft className="mr-1 inline h-3 w-3" />
                  Retour à la connexion
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
