"use client";

import { useSyncExternalStore } from "react";
import type { ListingTarget } from "@/components/shared/CreateListingModal";

/** What the one shared "list a property, stay or service" dialog is open on. `null` is closed; `{ target: null }` is open on the "what are you listing?" choice. It is shared so a button on any page can open it without leaving the page. */
export interface ListingDialogState {
  target: ListingTarget | null;
}

let state: ListingDialogState | null = null;
const listeners = new Set<() => void>();

function set(next: ListingDialogState | null) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Open the dialog on a kind to create, or with no target on the choice between property, stay and service. */
export const openListingDialog = (target: ListingTarget | null = null) => set({ target });
export const closeListingDialog = () => set(null);

export function useListingDialogState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => null,
  );
}
