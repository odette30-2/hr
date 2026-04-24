"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ShieldCheck, ArrowLeft, Check } from "lucide-react";
import { resetPassword, type ResetResult } from "@/lib/actions/password-reset";

export default function ResetPasswordPage() {
  const tApp = useTranslations("app");
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [state, formAction, isPending] = useActionState<ResetResult | null, FormData>(
    resetPassword,
    null,
  );

  useEffect(() => {
    if (state?.success) {
      setTimeout(() => router.push("/login"), 3000);
    }
  }, [state?.success, router]);

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
        <div className="text-center">
          <p className="text-lg font-bold text-gray-900">Jeton manquant</p>
          <p className="mt-2 text-sm text-gray-500">Ce lien de réinitialisation est invalide.</p>
          <Link href="/login" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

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
          Nouveau mot de passe
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Choisissez un nouveau mot de passe sécurisé.
        </p>

        <div className="mt-8 rounded-lg bg-white p-8">
          {state?.success ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-md bg-emerald-50 p-4">
                <Check className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-emerald-800">Mot de passe mis à jour</p>
                  <p className="mt-1 text-xs text-emerald-600">
                    Redirection vers la page de connexion...
                  </p>
                </div>
              </div>
              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  <ArrowLeft className="h-4 w-4" />
                  Se connecter
                </Button>
              </Link>
            </div>
          ) : (
            <form className="space-y-5" action={formAction}>
              <input type="hidden" name="token" value={token} />

              {state?.error && (
                <div className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-600">
                  {state.error}
                </div>
              )}

              <Input
                name="password"
                label="Nouveau mot de passe"
                type="password"
                placeholder="••••••••"
                required
              />
              <Input
                name="confirmPassword"
                label="Confirmer le mot de passe"
                type="password"
                placeholder="••••••••"
                required
              />

              <Button type="submit" className="w-full" size="lg" loading={isPending}>
                Réinitialiser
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
