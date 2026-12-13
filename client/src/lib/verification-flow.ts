import { formatDate } from "@/lib/format";
import type { VerificationType } from "@/lib/verification-api";
import type { VerificationDto } from "@/types/api/schema";

/** A document the reviewer needs for one kind of check. */
export interface EvidenceNeed {
  classification: string;
  label: string;
  optional?: boolean;
}

/** What each check you can ask for is called and asks for (Figma nodes 1754:59040 and 1755:59329 to 1755:59594). */
export interface VerificationKind {
  type: VerificationType;
  title: string;
  /** The line under the title on the Verification page. */
  description: string;
  /** The line under the title when choosing what to verify. */
  choice: string;
  /** What the check adds to your profile or listing, for the row when nothing has been sent. */
  hint: string;
  /** What the documents should show, above the upload slots. */
  evidenceHint: string;
  needs: EvidenceNeed[];
  /** The check mark that shows once it is approved. */
  badge: string;
  /** The last step of "what happens next". */
  outcome: string;
  icon: "users" | "briefcase" | "wrench" | "home";
}

export const VERIFICATION_KINDS: VerificationKind[] = [
  {
    type: "Identity",
    title: "Identity",
    description: "Ghana Card or passport, and a selfie holding it",
    choice: "Your name, checked against a Ghana Card or passport.",
    hint: "Adds the check mark next to your name.",
    evidenceHint: "A Ghana Card or passport, and a selfie of you holding it. Clear and readable.",
    needs: [
      { classification: "IdDocument", label: "Ghana Card or passport" },
      { classification: "Selfie", label: "Selfie holding your ID" },
    ],
    badge: "ID verified",
    outcome: "Once approved, ID verified shows next to your name.",
    icon: "users",
  },
  {
    type: "Business",
    title: "Business",
    description: "Business registration certificate and TIN",
    choice: "For companies, agencies and registered shops.",
    hint: "Adds Business verified to your profile.",
    evidenceHint: "Your business registration certificate. All pages, clear and readable.",
    needs: [
      { classification: "BusinessRegistration", label: "Business registration certificate" },
      { classification: "Other", label: "TIN certificate", optional: true },
    ],
    badge: "Business verified",
    outcome: "Once approved, Business verified shows on your profile.",
    icon: "briefcase",
  },
  {
    type: "Professional",
    title: "Professional or artisan credentials",
    description: "Licence, certificate or trade body membership card",
    choice: "For architects, surveyors, electricians, masons and more.",
    hint: "Adds Licence verified to your profile.",
    evidenceHint: "Your licence, certificate or membership card. Clear and readable.",
    needs: [
      { classification: "ProfessionalCertificate", label: "Licence, certificate or membership card" },
      { classification: "Other", label: "Another credential", optional: true },
    ],
    badge: "Licence verified",
    outcome: "Once approved, Licence verified shows on your profile.",
    icon: "wrench",
  },
  {
    type: "PropertyAuthority",
    title: "Property ownership",
    description: "Title deed, land certificate or indenture, one per property",
    choice: "For owners listing their own property. One check per property.",
    hint: "Adds Owner verified to that listing.",
    evidenceHint: "Title deed, land certificate or indenture. All pages, clear and readable.",
    needs: [
      { classification: "OwnershipDocument", label: "Ownership document" },
      { classification: "Other", label: "Site plan or ground rent receipt", optional: true },
    ],
    badge: "Owner verified",
    outcome: "Once approved, Owner verified shows on this listing for 2 years.",
    icon: "home",
  },
];

export const kindOf = (type: VerificationType) => VERIFICATION_KINDS.find((kind) => kind.type === type);

export type Standing = "approved" | "review" | "rejected" | "none";

/** How one check stands: its pill, what the button does, and the line under it. */
export function describeVerification(verification: VerificationDto | null, hint: string) {
  const status = verification?.status ?? "";
  if (status === "Verified")
    return { standing: "approved" as const, label: "Approved", action: "View", flow: "view" as const, note: verification?.expiresAt ? `Valid until ${formatDate(verification.expiresAt)}` : "Checked by a Biltlinx reviewer", noteTone: "text-[#15803d]" };
  if (status === "Pending")
    return { standing: "review" as const, label: "In review", action: "View", flow: "view" as const, note: `Sent ${formatDate(verification?.submittedAt ?? "")}. Most checks take 2 working days.`, noteTone: "text-[#b45309]" };
  if (status === "MoreInformationRequired")
    return { standing: "review" as const, label: "More info needed", action: "Fix", flow: "respond" as const, note: verification?.reviewNote ?? "The reviewer needs a little more from you.", noteTone: "text-[#b45309]" };
  if (status) return { standing: "rejected" as const, label: status, action: "Fix", flow: "start" as const, note: verification?.reviewNote ?? "This check needs to be sent again.", noteTone: "text-[#b91c1c]" };
  return { standing: "none" as const, label: "Not started", action: "Start", flow: "start" as const, note: hint, noteTone: "text-[#64748b]" };
}
