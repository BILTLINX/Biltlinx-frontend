"use client";

import Link from "next/link";
import { ManageRoleSwitch, type ManageRole } from "@/components/shared/ManageRoleSwitch";

/** The breadcrumb and role switch at the top of the artisan and professional Manage pages. */
export function ArtisanRoleBar({ page, role = "Artisan" }: { page: string; role?: ManageRole }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] leading-[19px] text-gray-500">
        <Link href="/manage" className="hover:text-brand-900">
          Manage
        </Link>
        <span aria-hidden>/</span>
        <span className="text-[#334155]">{page}</span>
      </nav>
      <ManageRoleSwitch role={role} />
    </div>
  );
}
