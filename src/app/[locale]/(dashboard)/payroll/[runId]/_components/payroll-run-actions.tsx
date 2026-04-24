"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { validatePayrollRun, finalizePayrollRun } from "@/lib/actions/payroll";
import { CheckCircle2, Lock } from "lucide-react";

export function PayrollRunActions({ runId, status }: { runId: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleValidate = () => {
    startTransition(async () => {
      await validatePayrollRun(runId);
      router.refresh();
    });
  };

  const handleFinalize = () => {
    startTransition(async () => {
      await finalizePayrollRun(runId);
      router.refresh();
    });
  };

  if (status === "BROUILLON") {
    return (
      <Button variant="primary" size="sm" onClick={handleValidate} disabled={isPending}>
        <CheckCircle2 className="h-4 w-4" />
        {isPending ? "Validation…" : "Valider"}
      </Button>
    );
  }

  if (status === "VALIDE") {
    return (
      <Button variant="primary" size="sm" onClick={handleFinalize} disabled={isPending}>
        <Lock className="h-4 w-4" />
        {isPending ? "Finalisation…" : "Finaliser"}
      </Button>
    );
  }

  return null;
}
