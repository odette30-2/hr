import { getTranslations } from "next-intl/server";
import { getLeaveTypes } from "@/lib/queries/leave";
import { LeavePoliciesClient } from "./_components/leave-policies-client";

export default async function LeavePoliciesPage() {
  const t = await getTranslations("leavePoliciesPage");
  const leaveTypes = await getLeaveTypes();

  return <LeavePoliciesClient leaveTypes={leaveTypes} />;
}
