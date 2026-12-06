"use client";

import Image from "next/image";
import { useRef } from "react";
import { AnchoredPanel } from "@/components/shared/AnchoredPanel";

/** The "⋯" button at the end of a Manage table row, and the menu of actions it opens. */
export function RowMenu({ open, onToggle, onClose, items }: { open: boolean; onToggle: () => void; onClose: () => void; items: { label: string; run: () => void }[] }) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  if (items.length === 0) return null;
  return (
    <>
      <button ref={triggerRef} type="button" aria-label="More actions" aria-expanded={open} onClick={onToggle} className="flex rounded-lg p-1.5 hover:bg-gray-50">
        <Image src="/icons/manage-more.svg" alt="" width={20} height={20} />
      </button>
      <AnchoredPanel open={open} onClose={onClose} triggerRef={triggerRef} estimatedHeight={items.length * 36 + 40} minWidth={176}>
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.run();
              onClose();
            }}
            className="h-9 rounded-lg px-3 text-left text-[13px] text-[#334155] hover:bg-gray-50"
          >
            {item.label}
          </button>
        ))}
      </AnchoredPanel>
    </>
  );
}
