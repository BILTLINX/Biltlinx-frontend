"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ManageHeader } from "@/components/shared/ManageHeader";
import { ManageTabs } from "@/components/shared/ManageTabs";
import { PageContainer } from "@/components/shared/PageContainer";
import { RecordPaymentDialog } from "@/components/shared/RecordPaymentDialog";

/** The Manage header and tabs around every Payments page, so one payment opens inside the workspace like the list it came from. */
export function PaymentsFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [recording, setRecording] = useState(false);
  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <ManageHeader action={{ label: "Record a payment", onClick: () => setRecording(true) }} />
        <ManageTabs active="payments" />
        {children}
        {recording && <RecordPaymentDialog onClose={() => setRecording(false)} onSent={() => router.push("/manage/payments")} />}
      </PageContainer>
    </AppShell>
  );
}
