"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg items-center justify-center py-20">
      <Card>
        <div className="flex flex-col items-center text-center">
          <div className="rounded-xl bg-red-50 p-4">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Une erreur est survenue
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {error.message || "Erreur inattendue. Veuillez réessayer."}
          </p>
          {error.digest && (
            <p className="mt-1 font-mono text-xs text-gray-400">
              Code: {error.digest}
            </p>
          )}
          <Button onClick={reset} className="mt-6">
            Réessayer
          </Button>
        </div>
      </Card>
    </div>
  );
}
