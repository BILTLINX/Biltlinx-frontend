import type { QueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { ApiError } from "@/lib/api";
import type { EvidenceRequest, EvidenceUrlDto, VerificationDto, VerificationUploadTicketDto } from "@/types/api/schema";

export const VERIFICATION_TYPES = [
  {
    type: "Identity",
    title: "Identity",
    description: "A government ID and a selfie, checked by a Biltlinx reviewer.",
    icon: "/icons/user-circle.svg",
    classifications: ["IdDocument", "Selfie", "ProofOfAddress"],
  },
  {
    type: "Business",
    title: "Business",
    description: "Company registration and proof of address.",
    icon: "/icons/building-03.svg",
    classifications: ["BusinessRegistration", "ProofOfAddress", "Other"],
  },
  {
    type: "Professional",
    title: "Professional credential",
    description: "Your licence or certificate from a professional body.",
    icon: "/icons/briefcase-01.svg",
    classifications: ["ProfessionalCertificate", "IdDocument", "Other"],
  },
  {
    type: "PropertyAuthority",
    title: "Property authority",
    description: "Proof you can list a property: title, indenture or letting authority.",
    icon: "/icons/house-03-listing.svg",
    classifications: ["OwnershipDocument", "Other"],
  },
  {
    type: "StayOperator",
    title: "Stay operator",
    description: "Proof you run a hotel, guest house, hostel or short-let.",
    icon: "/icons/guest-house-sm.svg",
    classifications: ["BusinessRegistration", "ProofOfAddress", "Other"],
  },
] as const;

export type VerificationType = (typeof VERIFICATION_TYPES)[number]["type"];

export const CLASSIFICATION_LABEL: Record<string, string> = {
  IdDocument: "ID document",
  Selfie: "Selfie",
  ProofOfAddress: "Proof of address",
  BusinessRegistration: "Business registration",
  ProfessionalCertificate: "Professional certificate",
  OwnershipDocument: "Ownership document",
  Other: "Other",
};

const STATUS_RANK: Record<string, number> = { Verified: 5, MoreInformationRequired: 4, Pending: 3, Expired: 2, Rejected: 1, Revoked: 0 };

/** The submission of this type that counts: the furthest along, and the newest among equals. Null when none was sent. */
export function latestByType(items: VerificationDto[], type: string): VerificationDto | null {
  const matching = items.filter((item) => item.type === type);
  if (matching.length === 0) return null;
  return matching.reduce((best, item) => {
    const rank = STATUS_RANK[item.status ?? ""] ?? 0;
    const bestRank = STATUS_RANK[best.status ?? ""] ?? 0;
    if (rank !== bestRank) return rank > bestRank ? item : best;
    return item.submittedAt > best.submittedAt ? item : best;
  });
}

/** Refreshes everything that shows a verification, after one is sent or answered. */
export function refreshVerifications(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ["verifications"] });
  void queryClient.invalidateQueries({ queryKey: ["action-needed"] });
  void queryClient.invalidateQueries({ queryKey: ["me"] });
}

export function listVerifications() {
  return apiRequest<VerificationDto[]>("/verification");
}

export function getVerification(id: string) {
  return apiRequest<VerificationDto>(`/verification/${id}`);
}

export function submitVerification(input: { type: string; subjectId?: string; title?: string; declarationAccepted: boolean; evidence: EvidenceRequest[] }) {
  return apiRequest("/verification", { method: "POST", body: input });
}

export function respondToVerification(id: string, input: { message: string; evidence: EvidenceRequest[] }) {
  return apiRequest(`/verification/${id}/respond`, { method: "POST", body: input });
}

export function getEvidenceUrl(verificationId: string, evidenceId: string) {
  return apiRequest<EvidenceUrlDto>(`/verification/${verificationId}/evidence/${evidenceId}/url`);
}

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_BYTES = 10 * 1024 * 1024;

/** The reason a file cannot be sent as evidence, or null when it can. */
export function evidenceFileError(file: File): string | null {
  if (!ACCEPT.includes(file.type)) return "Use a JPEG, PNG, WebP or PDF file.";
  if (file.size > MAX_BYTES) return "Files must be 10 MB or smaller.";
  return null;
}

export async function uploadEvidence(file: File, classification: string): Promise<EvidenceRequest> {
  const problem = evidenceFileError(file);
  if (problem) throw new ApiError(problem, 400);
  const ticket = await apiRequest<VerificationUploadTicketDto>("/verification/uploads", {
    method: "POST",
    body: { contentType: file.type, sizeBytes: file.size },
  });
  const response = await fetch(ticket.uploadUrl as string, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  if (!response.ok) throw new ApiError("The upload failed. Please try again.", response.status);
  return { path: ticket.path, contentType: file.type, name: file.name, classification };
}

export interface PendingDocument {
  id: string;
  file: File;
  classification: string;
}

/** Sends the proof a lister attached to a listing (ownership, operator licence, certificate) for review, once the listing exists. */
export async function submitListingDocuments(input: { type: VerificationType; subjectId?: string; title: string; documents: PendingDocument[] }) {
  const evidence = await Promise.all(input.documents.map((document) => uploadEvidence(document.file, document.classification)));
  return submitVerification({ type: input.type, subjectId: input.subjectId, title: input.title, declarationAccepted: true, evidence });
}

/** The evidence kinds a verification type accepts, for the document picker. */
export function classificationOptions(type: VerificationType, only?: readonly string[]) {
  const config = VERIFICATION_TYPES.find((item) => item.type === type);
  return (config?.classifications ?? []).filter((value) => !only || only.includes(value)).map((value) => ({ value, label: CLASSIFICATION_LABEL[value] ?? value }));
}

/** Why you might ask Biltlinx to check someone else (Figma node 1856:62150). */
export const VERIFY_REQUEST_REASONS = [
  { key: "identity", title: "Who they are", description: "Their name, photo or identity may not be real" },
  { key: "business", title: "Their business", description: "The company or its registration may not be real" },
  { key: "credentials", title: "Their licence or credentials", description: "A licence, certificate or membership may be fake" },
  { key: "other", title: "Something else", description: "Tell us in the note below" },
] as const;

export type VerifyRequestReason = (typeof VERIFY_REQUEST_REASONS)[number]["key"];

export const VERIFY_REQUEST_NOTE_MAX = 500;

/** Asks Biltlinx to check another member. There is no endpoint for this yet, so nothing is sent: the request is only acknowledged. Replace the body with the call when it exists. */
export async function requestVerification(input: { accountId: string; reason: VerifyRequestReason; note: string; screenshot: File | null }) {
  void input;
  await new Promise((resolve) => setTimeout(resolve, 400));
}
