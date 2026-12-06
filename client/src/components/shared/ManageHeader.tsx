"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { ManageRoleSwitch, type ManageRole } from "@/components/shared/ManageRoleSwitch";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/SessionContext";
import { openListingDialog } from "@/hooks/useListingDialog";

const ACTION = "h-auto w-auto shrink-0 gap-2 rounded-lg px-4 py-2.5 text-sm font-medium leading-[1.4] lg:rounded-lg";

/** The top of every Manage page (Figma nodes 1714:56543 and 1728:60310): the title, who the workspace is for, the demo role switch, and the button that starts the main job of that role. The landlord's is a listing, started without leaving the page. */
export function ManageHeader({ role = "Landlord", action }: { role?: ManageRole; action?: { label: string; onClick: () => void } }) {
  const { user } = useSession();
  const button: ReactNode = (
    <Button variant="primary" onClick={action?.onClick ?? (() => openListingDialog())} className={ACTION}>
      <Image src="/icons/manage-plus.svg" alt="" width={16} height={16} />
      {action?.label ?? "Create listing"}
    </Button>
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 leading-[1.4]">
        <h1 className="text-[30px] font-bold text-[#0f172a]">Manage</h1>
        <p className="text-[15px] text-[#64748a]">Your private workspace{user ? `, ${user.username}` : ""}. Only you and people you add can see this.</p>
      </div>
      <ManageRoleSwitch role={role} />
      {button}
    </div>
  );
}
