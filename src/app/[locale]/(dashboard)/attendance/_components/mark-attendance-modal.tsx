"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { upsertAttendance, type AttendanceActionState } from "@/lib/actions/attendance";
import type { AttendanceStatus } from "@/generated/prisma/client/client";

interface MarkAttendanceModalProps {
  open: boolean;
  onClose: () => void;
  employeeId: string;
  employeeName: string;
  date: string;
  currentStatus?: AttendanceStatus;
}

const STATUS_OPTIONS: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "RETARD",
  "DEMI_JOURNEE",
  "EN_CONGE",
  "FERIE",
  "MISSION",
];

export function MarkAttendanceModal({
  open,
  onClose,
  employeeId,
  employeeName,
  date,
  currentStatus,
}: MarkAttendanceModalProps) {
  const t = useTranslations("attendancePage");
  const tc = useTranslations("common");
  const [state, formAction, isPending] = useActionState<AttendanceActionState, FormData>(
    upsertAttendance,
    null,
  );

  useEffect(() => {
    if (state?.success) {
      onClose();
    }
  }, [state?.success, onClose]);

  const statusOptions = STATUS_OPTIONS.map((s) => ({
    value: s,
    label: t(`statuses.${s}`),
  }));

  return (
    <Modal open={open} onClose={onClose} title={t("markAttendance")}>
      <div className="mb-4 space-y-1">
        <p className="text-sm font-medium text-gray-900">{employeeName}</p>
        <p className="text-xs text-gray-500">{date}</p>
      </div>

      {state?.error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="employeeId" value={employeeId} />
        <input type="hidden" name="date" value={date} />

        <Select
          id="status"
          name="status"
          label={t("status")}
          options={statusOptions}
          defaultValue={currentStatus || "PRESENT"}
          placeholder={t("selectStatus")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="checkIn"
            name="checkIn"
            type="time"
            label={t("checkIn")}
          />
          <Input
            id="checkOut"
            name="checkOut"
            type="time"
            label={t("checkOut")}
          />
        </div>

        <Input
          id="note"
          name="note"
          label={t("note")}
          placeholder="..."
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={isPending}>
            {tc("save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
