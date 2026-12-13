"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AskToVerifyDialog } from "@/components/shared/AskToVerifyDialog";
import { VerifyConfirmationDialog } from "@/components/shared/VerifyConfirmationDialog";
import { comingSoonHref } from "@/lib/coming-soon";
import { copyLink, shareLink } from "@/lib/share";
import { cn } from "@/lib/utils";

const ITEM = "flex w-full gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-[#f4f6f9]";

interface ProfileMoreMenuProps {
  name: string;
  /** Whose profile this is, for the request to verify. */
  accountId: string;
  /** The line under the name in the request dialog. */
  subtitle: string;
  avatar: string;
  /** Your own profile can be shared but not reported, and you can't ask to verify yourself. */
  own: boolean;
}

/** The "…" beside Save on a profile (Figma node 1855:62163): share it, copy its link, ask Biltlinx to verify the person, or report it. */
export function ProfileMoreMenu({ name, accountId, subtitle, avatar, own }: ProfileMoreMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [asked, setAsked] = useState(false);
  const close = () => setOpen(false);
  const url = () => window.location.href;

  return (
    <div className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`More about ${name}`} onClick={() => setOpen((current) => !current)} className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-gray-200 hover:bg-gray-50">
        <Image src="/icons/more-horizontal.svg" alt="" width={16} height={16} />
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={close} className="fixed inset-0 z-10 cursor-default" />
          <div role="menu" className="absolute right-0 top-full z-20 mt-1.5 flex w-[300px] max-w-[calc(100vw-2rem)] flex-col gap-0.5 rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-[0px_12px_40px_0px_#0f17292e]">
            <button type="button" role="menuitem" className={cn(ITEM, "text-sm font-medium text-[#0f172a]")} onClick={() => { close(); void shareLink(`${name} on Biltlinx`, url()); }}>
              Share profile
            </button>
            <button type="button" role="menuitem" className={cn(ITEM, "text-sm font-medium text-[#0f172a]")} onClick={() => { close(); void copyLink(url()); }}>
              Copy profile link
            </button>
            {!own && (
              <>
                <div aria-hidden className="h-px bg-[#e2e8f0]" />
                <button type="button" role="menuitem" className={cn(ITEM, "bg-[#eff5ff] hover:bg-[#e4eefe]")} onClick={() => { close(); setAsking(true); }}>
                  <Image src="/icons/manage-verify-sent.svg" alt="" width={18} height={18} className="mt-px shrink-0 self-start" />
                  <span className="flex min-w-0 flex-col gap-0.5 leading-[1.3]">
                    <span className="text-sm font-semibold text-[#1465e6]">Ask BiltLinx to verify</span>
                    <span className="text-xs text-[#475569]">Ask us to check who they are, their business or their licence.</span>
                  </span>
                </button>
                <button type="button" role="menuitem" className={ITEM} onClick={() => { close(); router.push(comingSoonHref("Report profile")); }}>
                  <span className="flex min-w-0 flex-col gap-0.5 leading-[1.3]">
                    <span className="text-sm font-medium text-[#b91c1c]">Report profile</span>
                    <span className="text-xs text-[#475569]">For spam, abuse or scams</span>
                  </span>
                </button>
              </>
            )}
          </div>
        </>
      )}

      {asking && <AskToVerifyDialog accountId={accountId} name={name} subtitle={subtitle} avatar={avatar} onClose={() => setAsking(false)} onSent={() => { setAsking(false); setAsked(true); }} />}
      {asked && <VerifyConfirmationDialog title="Request sent" message={`We will ask ${name} to verify and tell you the outcome. They will not see your name.`} status="Status: Requested" onDone={() => setAsked(false)} />}
    </div>
  );
}
