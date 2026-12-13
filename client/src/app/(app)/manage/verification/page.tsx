"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { PageContainer } from "@/components/shared/PageContainer";
import { VerificationDialog } from "@/components/shared/VerificationDialog";
import { VerificationStatusPill } from "@/components/shared/VerificationStatusPill";
import { VerificationWizard } from "@/components/shared/VerificationWizard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/context/SessionContext";
import { errorMessage } from "@/lib/errors";
import { describeVerification, VERIFICATION_KINDS, type Standing } from "@/lib/verification-flow";
import { latestByType, listVerifications, type VerificationType } from "@/lib/verification-api";
import { cn } from "@/lib/utils";
import type { VerificationDto } from "@/types/api/schema";

/** The member who asked is never named, and there is no service for these requests yet, so the notice is the design sample. */
const SAMPLE_REQUEST_BY = "20 Dec 2026";

/** Manage · Verification (Figma node 1754:59040): what you can get checked, and where each check stands. The checks themselves are the real ones from the verification service. */
export default function ManageVerificationPage() {
  const { user } = useSession();
  const verifications = useQuery({ queryKey: ["verifications"], queryFn: listVerifications });
  /** The details of a check already sent, to follow it or answer the reviewer. */
  const [open, setOpen] = useState<{ type: VerificationType; verification: VerificationDto | null } | null>(null);
  /** The send-something-new steps, opened on a check or on the choice of what to verify. */
  const [sending, setSending] = useState<{ type?: VerificationType } | null>(null);
  const [requestDismissed, setRequestDismissed] = useState(false);

  const rows = VERIFICATION_KINDS.map((row) => {
    const verification = latestByType(verifications.data ?? [], row.type);
    return { ...row, verification, ...describeVerification(verification, row.hint) };
  });
  const count = (standing: Standing) => rows.filter((row) => row.standing === standing).length;
  const identity = rows[0];
  const verified = identity.standing === "approved";
  const summary = [
    count("approved") && `${count("approved")} approved`,
    rows.filter((row) => row.verification?.status === "Pending").length && `${rows.filter((row) => row.verification?.status === "Pending").length} in review`,
    rows.filter((row) => row.action === "Fix").length && `${rows.filter((row) => row.action === "Fix").length} needs a fix`,
  ]
    .filter(Boolean)
    .join("  ·  ");

  function act(row: (typeof rows)[number]) {
    if (row.flow === "start") setSending({ type: row.type });
    else setOpen({ type: row.type, verification: row.verification });
  }

  return (
    <AppShell activeKey="manage" contentFullWidth>
      <PageContainer className="gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.4]">
            <h1 className="text-[26px] font-bold text-[#0f172a]">Verification</h1>
            <p className="text-sm text-[#64748b]">Show people you are who you say you are. It is free, and only our reviewers see your documents.</p>
          </div>
          <button type="button" onClick={() => setSending({})} className="shrink-0 whitespace-nowrap rounded-lg bg-[#1465e6] px-4 py-2.5 text-sm font-medium leading-[1.4] text-white hover:opacity-90">
            Get verified
          </button>
        </div>

        {!identity.verification && !requestDismissed && (
          <div className="flex items-center gap-4 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-6 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#fef3c7]">
              <Image src="/icons/manage-verify-users.svg" alt="" width={20} height={20} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
              <p className="text-sm font-semibold text-[#92400e]">A member asked us to confirm your identity</p>
              <p className="text-[13px] text-[#b45309]">Please verify your identity by {SAMPLE_REQUEST_BY}. It takes about 2 minutes. We never tell you who asked.</p>
            </div>
            <span className="hidden shrink-0 rounded-full bg-[#fef3c7] px-2 py-px text-[10px] font-medium leading-4 text-[#b45309] sm:block">Sample notice</span>
            <button type="button" aria-label="Dismiss" onClick={() => setRequestDismissed(true)} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] bg-white hover:bg-gray-50">
              <Image src="/icons/manage-verify-dismiss.svg" alt="" width={16} height={16} />
            </button>
          </div>
        )}

        {verifications.isError && <p className="text-sm text-[#dc2626]">{errorMessage(verifications.error)}</p>}

        {verifications.isPending ? (
          <Skeleton className="h-[112px] rounded-2xl" />
        ) : (
          <section className="flex items-center gap-5 rounded-2xl border border-[#e2e8f0] bg-white p-6">
            <span className={cn("flex size-14 shrink-0 items-center justify-center rounded-full", verified ? "bg-[#dcfce7]" : "bg-[#f1f5f9]")}>
              <Image src="/icons/manage-verify-badge.svg" alt="" width={32} height={32} className={cn(!verified && "opacity-40 grayscale")} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 leading-[1.4]">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-[#0f172a]">{verified ? "You are verified" : "You are not verified yet"}</h2>
                {verified && <span className="rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#166534]">ID verified</span>}
              </div>
              <p className="text-sm text-[#475569]">{verified ? "Your identity is checked. Your check mark shows next to your name on your profile and your listings." : "Your check mark shows next to your name once a reviewer approves your identity."}</p>
              {summary && <p className="whitespace-pre text-[13px] font-medium text-[#64748b]">{summary}</p>}
            </div>
            {user && (
              <Link href={`/profile/${user.id}`} className="shrink-0 whitespace-nowrap text-[13px] font-semibold text-[#1465e6]">
                See your profile ›
              </Link>
            )}
          </section>
        )}

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
          <div className="flex flex-col gap-1 px-5 pb-4 pt-5 leading-[1.4]">
            <h2 className="text-[15px] font-bold text-[#0f172a]">What you can get verified</h2>
            <p className="text-xs text-[#64748b]">Each one is checked by a person on the BiltLinx team. Pick what fits what you do.</p>
          </div>

          {verifications.isPending
            ? [0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-[78px] rounded-none border-t border-[#e2e8f0]" />)
            : rows.map((row) => (
                <div key={row.type} className="flex items-center gap-3.5 border-t border-[#e2e8f0] px-5 py-3.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#eff5ff]">
                    <Image src={`/icons/manage-verify-${row.icon}.svg`} alt="" width={20} height={20} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-[1.4]">
                    <p className="text-sm font-semibold text-[#0f172a]">{row.title}</p>
                    <p className="text-xs text-[#64748b]">{row.description}</p>
                    <p className={cn("text-xs font-medium", row.noteTone)}>{row.note}</p>
                  </div>
                  <span className="hidden w-[130px] shrink-0 sm:block">
                    <VerificationStatusPill standing={row.standing} label={row.label} />
                  </span>
                  <span className="flex w-20 shrink-0 justify-end">
                    <button
                      type="button"
                      onClick={() => act(row)}
                      className={cn("whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs", row.action === "Fix" ? "border-[#1465e6] bg-[#1465e6] font-semibold text-white hover:opacity-90" : "border-[#e2e8f0] bg-white font-medium text-[#0f172a] hover:bg-gray-50")}
                    >
                      {row.action}
                    </button>
                  </span>
                </div>
              ))}
        </section>

        <p className="text-xs text-[#64748b]">Looking for Merit Verification? It is a separate, paid check and is coming later.</p>
      </PageContainer>

      {sending && <VerificationWizard initialType={sending.type} onClose={() => setSending(null)} />}
      {open && <VerificationDialog key={open.type} type={open.type} verification={open.verification} onClose={() => setOpen(null)} />}
    </AppShell>
  );
}
