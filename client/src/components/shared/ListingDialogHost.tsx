"use client";

import { CreateListingModal } from "@/components/shared/CreateListingModal";
import { closeListingDialog, useListingDialogState } from "@/hooks/useListingDialog";

/** The one create-listing dialog, mounted once for the whole app and opened with `openListingDialog(target)`. */
export function ListingDialogHost() {
  const dialog = useListingDialogState();
  return dialog ? <CreateListingModal initial={dialog.target} onClose={closeListingDialog} /> : null;
}
