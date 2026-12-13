"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { comingSoonHref } from "@/lib/coming-soon";

export interface VerifiedPopoverItem {
  label: string;
  /** What was checked or until when, shown beside the chip. */
  note?: string;
}

interface VerifiedPopoverProps {
  /** "Verified by BiltLinx" on a profile, "Checked by BiltLinx" on a property. */
  title: string;
  items: VerifiedPopoverItem[];
  footnote: string;
  /** Names what the badge opens, for screen readers. */
  label: string;
  /** What you click. The green tick beside a name when left out. */
  trigger?: ReactNode;
}

/** The green tick beside a name, opening what BiltLinx checked (Figma nodes 1759:60411 and the property one). */
export function VerifiedPopover({ title, items, footnote, label, trigger }: VerifiedPopoverProps) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative flex shrink-0">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={label} onClick={() => setOpen((current) => !current)} className="flex">
        {trigger ?? <Image src="/icons/checkmark-badge-01.svg" alt="" width={18} height={18} />}
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
          <div role="dialog" aria-label={title} className="absolute left-0 top-full z-20 mt-2 flex w-[340px] max-w-[calc(100vw-3rem)] flex-col items-start gap-2.5 rounded-xl border border-[#e2e8f0] bg-white p-4 text-left text-base font-normal shadow-[0px_10px_30px_0px_#0f172929]">
            <p className="flex items-center gap-2 text-sm font-bold text-[#0f172a]">
              <Image src="/icons/checkmark-badge-01.svg" alt="" width={18} height={18} />
              {title}
            </p>
            {items.map((item) => (
              <p key={item.label} className="flex items-center gap-2">
                <span className="whitespace-nowrap rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#166534]">{item.label}</span>
                {item.note && <span className="text-xs text-[#64748b]">{item.note}</span>}
              </p>
            ))}
            <p className="text-[11px] leading-4 text-[#64748b]">{footnote}</p>
            <Link href={comingSoonHref("What we check")} className="text-xs font-semibold text-[#1465e6] hover:underline">
              What we check ›
            </Link>
          </div>
        </>
      )}
    </span>
  );
}
