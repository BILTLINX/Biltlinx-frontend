"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnchoredPanel } from "@/components/shared/AnchoredPanel";
import { NavIcon } from "@/components/shared/NavIcon";
import { VisibilityRow } from "@/components/shared/VisibilityRow";
import { MANAGE_ROLES, ROLE_HOMES } from "@/lib/dummy-manage";
import { cn } from "@/lib/utils";

export type ManageRole = (typeof MANAGE_ROLES)[number];

/** The "Viewing as" pill that switches between the Manage workspaces. It is here for demos and testing: which workspace you get will come from your account's roles. Roles without a workspace of their own go to /manage. */
export function ManageRoleSwitch({ role }: { role: ManageRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs leading-[17px] hover:bg-gray-50"
      >
        <span className="text-gray-500">Demo · Viewing as:</span>
        <span className="font-semibold text-[#0f172a]">{role}</span>
        <NavIcon icon="/icons/poll-chevron-down.svg" size={14} className={cn("bg-gray-500 transition-transform duration-150", open && "rotate-180")} />
      </button>

      <AnchoredPanel open={open} onClose={() => setOpen(false)} triggerRef={triggerRef} estimatedHeight={40 + MANAGE_ROLES.length * 40} minWidth={200}>
        {MANAGE_ROLES.map((option) => (
          <VisibilityRow
            key={option}
            label={option}
            selected={option === role}
            onClick={() => {
              setOpen(false);
              if (option !== role) router.push(ROLE_HOMES[option] ?? "/manage");
            }}
          />
        ))}
      </AnchoredPanel>
    </>
  );
}
