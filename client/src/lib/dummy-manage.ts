// Stand-ins for what the Manage (private workspace) API will return until it exists.

export const MANAGE_ROLES = ["Landlord", "Artisan", "Professional"] as const;

/** Roles that have their own Manage workspace; the others share the landlord overview. */
export const ROLE_HOMES: Partial<Record<(typeof MANAGE_ROLES)[number], string>> = { Artisan: "/manage/artisan", Professional: "/manage/professional" };

export interface ManageStat {
  id: string;
  label: string;
  value: string;
  pill: string;
  tone: "green" | "blue" | "amber" | "red";
}

export const MANAGE_STATS: ManageStat[] = [
  { id: "occupancy", label: "Occupancy", value: "92%", pill: "11 of 12 units let", tone: "green" },
  { id: "rent", label: "Rent collected · Oct", value: "GHS 38,500", pill: "of GHS 42,000 due", tone: "blue" },
  { id: "orders", label: "Open work orders", value: "3", pill: "1 urgent", tone: "amber" },
  { id: "documents", label: "Documents expiring", value: "2", pill: "within 30 days", tone: "red" },
];

export interface ManageModule {
  id: string;
  title: string;
  note: string;
  icon: string;
}

export const MANAGE_MODULES: ManageModule[] = [
  { id: "properties", title: "Properties & units", note: "12 units in 3 properties", icon: "/icons/building-03.svg" },
  { id: "tenancies", title: "Tenancies", note: "11 active · 1 renewal due", icon: "/icons/user-group.svg" },
  { id: "rent", title: "Rent & payments", note: "GHS 3,500 overdue", icon: "/icons/wallet-01.svg" },
  { id: "maintenance", title: "Maintenance", note: "3 open work orders", icon: "/icons/wrench-01.svg" },
  { id: "inspections", title: "Inspections", note: "Next: Unit 2B, 28 Oct", icon: "/icons/checkmark-badge-01.svg" },
  { id: "documents", title: "Documents", note: "2 expiring soon", icon: "/icons/layers-01.svg" },
  { id: "listings", title: "Listings", note: "1 live · 1 draft", icon: "/icons/tag-01.svg" },
  { id: "enquiries", title: "Enquiries & leads", note: "5 new this week", icon: "/icons/message-01.svg" },
  { id: "analytics", title: "Analytics", note: "Income, occupancy, costs", icon: "/icons/analytics-01.svg" },
];

export type PlanTier = "Pro" | "Business" | "Enterprise";

/** The plan the visitor is on; tools above it are shown locked. */
export const CURRENT_PLAN: PlanTier = "Pro";

const PLAN_ORDER: PlanTier[] = ["Pro", "Business", "Enterprise"];

export function isUnlocked(tier: PlanTier) {
  return PLAN_ORDER.indexOf(tier) <= PLAN_ORDER.indexOf(CURRENT_PLAN);
}

export interface PremiumTool {
  id: string;
  title: string;
  tier: PlanTier;
}

export const PREMIUM_TOOLS: PremiumTool[] = [
  { id: "work-orders", title: "Maintenance & Work Orders", tier: "Pro" },
  { id: "crm", title: "CRM & Lead Management", tier: "Pro" },
  { id: "messages", title: "Automated Messages", tier: "Pro" },
  { id: "relationships", title: "Tenant & Guest Relationships", tier: "Pro" },
  { id: "staff", title: "Staff Accounts & Permissions", tier: "Business" },
  { id: "reporting", title: "Advanced Reporting", tier: "Business" },
  { id: "owners", title: "Owner Performance Dashboards", tier: "Business" },
  { id: "compliance", title: "Inspections & Compliance", tier: "Business" },
  { id: "branches", title: "Multi-Branch Management", tier: "Enterprise" },
  { id: "api", title: "API Access & Webhooks", tier: "Enterprise" },
  { id: "audit", title: "Audit Logs", tier: "Business" },
  { id: "ai", title: "AI Assistant & Automation", tier: "Enterprise" },
];

export interface AttentionItem {
  id: string;
  title: string;
  note: string;
  action: string;
}

export const ATTENTION_ITEMS: AttentionItem[] = [
  { id: "rent", title: "Rent overdue · Unit 2B", note: "GHS 3,500 due 1 Oct", action: "Send reminder" },
  { id: "tap", title: "Leaking kitchen tap · Unit 1A", note: "2 quotes: GHS 280, GHS 350", action: "Compare quotes" },
  { id: "fire", title: "Fire safety certificate", note: "Expires 14 Oct · Dzorwulu block", action: "Start renewal" },
];

export interface Workspace {
  id: string;
  name: string;
  note: string;
}

export const WORKSPACES: Workspace[] = [
  { id: "personal", name: "Madeline Price", note: "Personal · Landlord" },
  { id: "org", name: "Price Property Services", note: "Organisation · Business plan" },
];

// Properties & units (Figma node 1727:57482). Sample data: there is no rentals API yet.

export type PropertyTone = "vacancy" | "ok" | "repair";

export interface ManageProperty {
  id: string;
  name: string;
  /** The kind of building and where it is. */
  meta: string;
  /** What is in it: units and bedrooms. */
  details: string;
  area: string;
  image: string;
  status: { tone: PropertyTone; label: string };
  /** Rent per month in GHS across all units. */
  rent: number;
  units: number;
  let: number;
  letNote: string;
  badge?: string;
  repairs?: number;
  action: string;
}

export const MANAGE_PROPERTIES: ManageProperty[] = [
  { id: "adenta-court", name: "Adenta Court", meta: "Apartments · Adenta · Accra", details: "12 units · 2 and 3 bed", area: "Adenta", image: "/images/manage/property-1.jpg", status: { tone: "vacancy", label: "Vacancy" }, rent: 42000, units: 12, let: 10, letNote: "2 empty since November", repairs: 1, action: "List vacancy" },
  { id: "osu-shops", name: "Osu Shops", meta: "Commercial · Osu · Accra", details: "4 shops · Oxford Street", area: "Osu", image: "/images/manage/property-2.jpg", status: { tone: "vacancy", label: "Vacancy" }, rent: 18000, units: 4, let: 3, letNote: "Shop 4 is empty", action: "List vacancy" },
  { id: "east-legon", name: "East Legon Residence", meta: "House · East Legon · Accra", details: "1 unit · 4 bed", area: "East Legon", image: "/images/manage/property-3.jpg", status: { tone: "ok", label: "Fully let" }, rent: 9500, units: 1, let: 1, letNote: "Lease runs to Jun 2027", action: "View units" },
  { id: "tema-townhouses", name: "Tema Townhouses", meta: "Townhouses · Tema Comm. 25", details: "4 units · 3 bed", area: "Tema", image: "/images/manage/property-4.jpg", status: { tone: "repair", label: "Repair" }, rent: 5000, units: 4, let: 4, letNote: "", badge: "Roof leak", repairs: 2, action: "See repairs" },
];

// Tenancies (Figma node 1727:58712)

export type LeaseFilterKey = "all" | "renewal" | "moving" | "overdue" | "past";

export interface ManageLease {
  id: string;
  tenant: string;
  /** The property and unit, shown under the tenant's name. */
  unit: string;
  details: string;
  image: string;
  /** The tab this lease is listed under besides All; active and signing leases have none. */
  filter?: Exclude<LeaseFilterKey, "all" | "past">;
  status: { tone: DocumentTone; label: string };
  rent: number;
  ends: string;
  badge?: string;
  endsNote?: string;
  daysLeft: number | null;
  action: string;
}

export const MANAGE_LEASES: ManageLease[] = [
  { id: "kofi-boateng", tenant: "Kofi Boateng", unit: "Adenta Court · Unit 1A", details: "2 bed · Since Jul 2025", image: "/images/manage/property-1.jpg", filter: "overdue", status: { tone: "urgent", label: "Overdue" }, rent: 3500, ends: "30 Jun 2027", badge: "GHS 3,500 late", daysLeft: 206, action: "Remind" },
  { id: "adwoa-mensah", tenant: "Adwoa Mensah", unit: "Osu Shops · Shop 2", details: "Since Mar 2024", image: "/images/manage/property-2.jpg", filter: "overdue", status: { tone: "urgent", label: "Overdue" }, rent: 4500, ends: "31 Dec 2026", endsNote: "Notice given 1 Nov", daysLeft: 25, action: "Remind" },
  { id: "kwesi-appiah", tenant: "Kwesi Appiah", unit: "Adenta Court · Unit 3B", details: "2 bed · Since Jan 2025", image: "/images/manage/property-1.jpg", filter: "renewal", status: { tone: "unsigned", label: "Renewal" }, rent: 3500, ends: "31 Jan 2027", endsNote: "Renewal not offered yet", daysLeft: 56, action: "Offer renewal" },
  { id: "akosua-frimpong", tenant: "Akosua Frimpong", unit: "Adenta Court · Unit 4C", details: "Lease starts 1 Jan 2027", image: "/images/manage/property-1.jpg", status: { tone: "unsigned", label: "Signing" }, rent: 3500, ends: "31 Dec 2027", endsNote: "Waiting on tenant signature", daysLeft: null, action: "Remind" },
  { id: "ekua-addo", tenant: "Ekua Addo", unit: "Osu Shops · Shop 3", details: "Since Jan 2023", image: "/images/manage/property-2.jpg", filter: "moving", status: { tone: "later", label: "Moving out" }, rent: 4500, ends: "31 Dec 2026", endsNote: "Move-out check not booked", daysLeft: 25, action: "Plan move-out" },
  { id: "efua-owusu", tenant: "Efua Owusu", unit: "East Legon Residence", details: "4 bed · Since Jul 2024", image: "/images/manage/property-3.jpg", status: { tone: "ok", label: "Active" }, rent: 9500, ends: "30 Jun 2027", daysLeft: 206, action: "Message" },
];

/** The tab counts and health figures cover all of the landlord's leases, not just the sample rows above. */
export const LEASE_TAB_COUNTS: Record<LeaseFilterKey, number> = { all: 21, renewal: 4, moving: 1, overdue: 2, past: 37 };
export const LEASE_DEPOSITS_HELD = 82000;

// Rent & payments (Figma node 1728:58454)

export type PaymentFilterKey = "all" | "overdue" | "due" | "paid" | "payouts";

export interface ManagePayment {
  id: string;
  tenant: string;
  unit: string;
  /** The line under the unit, such as "December rent". */
  note: string;
  image: string;
  /** The tab this payment is listed under besides All. */
  filter: Exclude<PaymentFilterKey, "all" | "payouts">;
  status: { tone: DocumentTone; label: string };
  amount: number;
  dueDate: string;
  dueNote?: string;
  daysLate: number | null;
  action: string;
}

export const MANAGE_PAYMENTS: ManagePayment[] = [
  { id: "adwoa-mensah", tenant: "Adwoa Mensah", unit: "Osu Shops · Shop 2", note: "December rent", image: "/images/manage/property-2.jpg", filter: "overdue", status: { tone: "urgent", label: "Overdue" }, amount: 4500, dueDate: "1 Dec 2026", dueNote: "No reply to reminder", daysLate: 5, action: "Remind" },
  { id: "kofi-boateng", tenant: "Kofi Boateng", unit: "Adenta Court · Unit 1A", note: "December rent", image: "/images/manage/property-1.jpg", filter: "overdue", status: { tone: "urgent", label: "Overdue" }, amount: 3500, dueDate: "1 Dec 2026", dueNote: "Reminder sent 3 Dec", daysLate: 5, action: "Remind" },
  { id: "kwesi-appiah", tenant: "Kwesi Appiah", unit: "Adenta Court · Unit 3B", note: "December rent", image: "/images/manage/property-1.jpg", filter: "due", status: { tone: "unsigned", label: "Due" }, amount: 3500, dueDate: "8 Dec 2026", dueNote: "In 2 days", daysLate: null, action: "Remind" },
  { id: "akosua-frimpong", tenant: "Akosua Frimpong", unit: "Adenta Court · Unit 4C", note: "December rent", image: "/images/manage/property-1.jpg", filter: "due", status: { tone: "unsigned", label: "Due" }, amount: 3500, dueDate: "9 Dec 2026", dueNote: "In 3 days", daysLate: null, action: "Remind" },
  { id: "yaw-darko", tenant: "Yaw Darko", unit: "Tema Townhouses · No. 2", note: "December rent", image: "/images/manage/property-4.jpg", filter: "due", status: { tone: "unsigned", label: "Due" }, amount: 1250, dueDate: "10 Dec 2026", dueNote: "In 4 days", daysLate: null, action: "Remind" },
  { id: "efua-owusu", tenant: "Efua Owusu", unit: "East Legon Residence", note: "December rent · Paid 1 Dec", image: "/images/manage/property-3.jpg", filter: "paid", status: { tone: "ok", label: "Paid" }, amount: 9500, dueDate: "Paid 1 Dec 2026", daysLate: null, action: "Receipt" },
];

/** The tab counts and health figures cover all of December's payments, not just the sample rows above. */
export const PAYMENT_TAB_COUNTS: Record<PaymentFilterKey, number> = { all: 21, overdue: 2, due: 3, paid: 16, payouts: 4 };
export const PAYMENT_MONTHS = ["December 2026", "November 2026", "October 2026"];

/** Expected and collected rent per month, in thousands of GHS. */
export const COLLECTION_CHART = [
  { month: "May", expected: 60, collected: 58 },
  { month: "Jun", expected: 62, collected: 62 },
  { month: "Jul", expected: 64, collected: 60 },
  { month: "Aug", expected: 66, collected: 66 },
  { month: "Sep", expected: 68, collected: 63 },
  { month: "Oct", expected: 68, collected: 62 },
];

export const OVERDUE_TENANTS = [
  { id: "yaw", name: "Yaw Darko", note: "Adenta A3 · 12 days late", amount: 3000, avatar: "/images/manage/overdue-yaw.png" },
  { id: "kofi", name: "Kofi Boateng", note: "Spintex shop 2 · 5 days late", amount: 3200, avatar: "/images/manage/overdue-kofi.png" },
];

// Maintenance (Figma node 1728:59074)

export type RepairFilterKey = "open" | "noone" | "fixing" | "fixed";

export interface ManageRepair {
  id: string;
  title: string;
  /** The property and unit, shown under the title. */
  place: string;
  /** Who reported it, or who is fixing it. */
  note: string;
  image: string;
  stage: Exclude<RepairFilterKey, "open">;
  status: { tone: DocumentTone; label: string };
  cost: string;
  reported: string;
  reportedNote?: string;
  daysOpen: number | null;
  action: string;
}

export const MANAGE_REPAIRS: ManageRepair[] = [
  { id: "roof-leak", title: "Roof leak over bedroom", place: "Tema Townhouses · No. 3", note: "Reported by Yaw Darko", image: "/images/manage/property-4.jpg", stage: "noone", status: { tone: "urgent", label: "Urgent" }, cost: "No quote yet", reported: "Fri 4 Dec", reportedNote: "Photos added", daysOpen: 2, action: "Find someone" },
  { id: "water-heater", title: "Water heater not working", place: "Adenta Court · Unit 3B", note: "Reported by Kwesi Appiah", image: "/images/manage/property-1.jpg", stage: "noone", status: { tone: "unsigned", label: "No one yet" }, cost: "No quote yet", reported: "Thu 3 Dec", reportedNote: "2 quotes in: GHS 280, GHS 350", daysOpen: 3, action: "Compare quotes" },
  { id: "gate-motor", title: "Gate motor not opening", place: "Osu Shops", note: "Kojo Electrical", image: "/images/manage/property-2.jpg", stage: "fixing", status: { tone: "later", label: "Fixing" }, cost: "GHS 1,800", reported: "Tue 1 Dec", reportedNote: "Visit on Mon 7 Dec", daysOpen: 5, action: "Message" },
  { id: "kitchen-tap", title: "Kitchen tap leaking", place: "Adenta Court · Unit 1A", note: "Ama Plumbing", image: "/images/manage/property-1.jpg", stage: "fixing", status: { tone: "later", label: "Fixing" }, cost: "GHS 350", reported: "Mon 30 Nov", reportedNote: "Parts ordered", daysOpen: 6, action: "Message" },
  { id: "repaint-stairwell", title: "Repaint stairwell", place: "Tema Townhouses", note: "Finishing Pros", image: "/images/manage/property-4.jpg", stage: "fixing", status: { tone: "later", label: "Fixing" }, cost: "GHS 2,050", reported: "Wed 25 Nov", reportedNote: "Half done", daysOpen: 11, action: "Message" },
  { id: "lounge-socket", title: "Faulty socket in lounge", place: "East Legon Residence", note: "Kojo Electrical", image: "/images/manage/property-3.jpg", stage: "fixed", status: { tone: "ok", label: "Fixed" }, cost: "GHS 450", reported: "Fixed Sat 28 Nov", daysOpen: null, action: "Rate the job" },
];

/** The tab counts and health figures cover all of the landlord's repairs, not just the sample rows above. */
export const REPAIR_TAB_COUNTS: Record<RepairFilterKey, number> = { open: 5, noone: 2, fixing: 3, fixed: 9 };

// Inspections (Figma node 1728:59690)

export type InspectionFilterKey = "all" | "booked" | "overdue" | "unsigned" | "done";

export interface ManageInspection {
  id: string;
  /** The property and unit, shown as the row's title. */
  unit: string;
  tenant: string;
  inspector: string;
  image: string;
  stage: Exclude<InspectionFilterKey, "all">;
  status: { tone: DocumentTone; label: string };
  type: string;
  date: string;
  dateNote?: string;
  issues: number | null;
  action: string;
}

export const MANAGE_INSPECTIONS: ManageInspection[] = [
  { id: "adenta-4c", unit: "Adenta Court · Unit 4C", tenant: "Akosua Frimpong", inspector: "not assigned", image: "/images/manage/property-1.jpg", stage: "overdue", status: { tone: "urgent", label: "Overdue" }, type: "Routine", date: "Was due 30 Nov", dateNote: "Not booked yet", issues: null, action: "Book it" },
  { id: "osu-3", unit: "Osu Shops · Shop 3", tenant: "Ekua Addo", inspector: "you", image: "/images/manage/property-2.jpg", stage: "booked", status: { tone: "unsigned", label: "Booked" }, type: "Move-out", date: "Tue 8 Dec, 10:00", dateNote: "Tenant confirmed", issues: null, action: "Remind tenant" },
  { id: "east-legon", unit: "East Legon Residence", tenant: "Efua Owusu", inspector: "Ama B.", image: "/images/manage/property-3.jpg", stage: "booked", status: { tone: "unsigned", label: "Booked" }, type: "Routine", date: "Fri 11 Dec, 14:00", dateNote: "Waiting on tenant", issues: null, action: "Remind tenant" },
  { id: "tema-3", unit: "Tema Townhouses · No. 3", tenant: "Yaw Darko", inspector: "you", image: "/images/manage/property-4.jpg", stage: "booked", status: { tone: "unsigned", label: "Booked" }, type: "Repair check", date: "Mon 14 Dec, 09:00", issues: null, action: "Remind tenant" },
  { id: "adenta-3b", unit: "Adenta Court · Unit 3B", tenant: "Kwesi Appiah", inspector: "you", image: "/images/manage/property-1.jpg", stage: "unsigned", status: { tone: "later", label: "Unsigned" }, type: "Routine", date: "Done 20 Nov", issues: 2, action: "Remind" },
  { id: "adenta-1a", unit: "Adenta Court · Unit 1A", tenant: "Kofi Boateng", inspector: "Ama B.", image: "/images/manage/property-1.jpg", stage: "unsigned", status: { tone: "later", label: "Unsigned" }, type: "Move-in", date: "Done 18 Nov", issues: null, action: "Remind" },
];

/** The tab counts and health figures cover all of the landlord's inspections, not just the sample rows above. */
export const INSPECTION_TAB_COUNTS: Record<InspectionFilterKey, number> = { all: 20, booked: 3, overdue: 1, unsigned: 2, done: 14 };

// Documents (Figma node 1058:29691)

export const DOCUMENT_TYPES = ["Lease", "Certificate", "Insurance", "Title", "Receipt"] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/** How a document's status pill looks: blue for what needs a signature, red when it runs out soon, grey when it runs out later, green when it is fine. */
export type DocumentTone = "unsigned" | "urgent" | "later" | "ok";

export type ManageDocument = {
  id: string;
  name: string;
  /** The property it belongs to. */
  property: string;
  /** The second line: the property and who it concerns. */
  subtitle: string;
  /** The third line: the file, or who issued it. */
  meta: string;
  thumbnail: string;
  type: DocumentType;
  status: { tone: DocumentTone; label: string };
  /** The date it runs out, or why it does not. */
  expires: string;
  /** Under the date: how long is left, or who checked it. */
  expiresNote?: string;
  /** Shown beside the date, e.g. "1 of 2 signed". */
  badge?: string;
  /** The one thing to do with it. */
  action: string;
};

/** Sample documents (Figma node 1728:60310), until there is a documents API. */
export const MANAGE_DOCUMENTS: ManageDocument[] = [
  { id: "d1", name: "Lease renewal · Unit 3B", property: "Adenta Court", subtitle: "Adenta Court · Kwesi Appiah", meta: "PDF · Sent Wed 2 Dec", thumbnail: "/images/manage/doc-thumb-1.jpg", type: "Lease", status: { tone: "unsigned", label: "Unsigned" }, expires: "31 Jan 2028", badge: "1 of 2 signed", action: "Remind" },
  { id: "d2", name: "Lease renewal · No. 2", property: "Tema Townhouses", subtitle: "Tema Townhouses · Yaw Darko", meta: "PDF · Sent Thu 3 Dec", thumbnail: "/images/manage/doc-thumb-2.jpg", type: "Lease", status: { tone: "unsigned", label: "Unsigned" }, expires: "28 Feb 2028", badge: "1 of 2 signed", action: "Remind" },
  { id: "d3", name: "Fire safety certificate", property: "Osu Shops", subtitle: "Osu Shops", meta: "Ghana National Fire Service", thumbnail: "/images/manage/doc-thumb-3.jpg", type: "Certificate", status: { tone: "urgent", label: "Expiring" }, expires: "15 Dec 2026", expiresNote: "In 9 days", action: "Renew" },
  { id: "d4", name: "Building insurance", property: "Adenta Court", subtitle: "Adenta Court", meta: "Enterprise Insurance", thumbnail: "/images/manage/doc-thumb-1.jpg", type: "Insurance", status: { tone: "later", label: "Expiring" }, expires: "20 Jan 2027", expiresNote: "In 45 days", action: "Renew" },
  { id: "d5", name: "Land title certificate", property: "East Legon Residence", subtitle: "East Legon Residence", meta: "PDF · 2.4 MB · Added 10 Oct", thumbnail: "/images/manage/doc-thumb-4.jpg", type: "Title", status: { tone: "ok", label: "Checked ✓" }, expires: "Does not expire", expiresNote: "Checked by Biltlinx", action: "Open" },
  { id: "d6", name: "Rent receipt · December", property: "East Legon Residence", subtitle: "Efua Owusu", meta: "PDF · Sent Tue 1 Dec", thumbnail: "/images/manage/doc-thumb-4.jpg", type: "Receipt", status: { tone: "ok", label: "Sent" }, expires: "Does not expire", action: "Open" },
];

// Listings (Figma node 1059:29461)

export const LISTING_KPIS = [
  { id: "active", label: "Active listings", icon: "/icons/house-03.svg", value: "9", note: "Pro plan: 25 max", tone: "text-gray-500" },
  { id: "views", label: "Views (30 days)", icon: "/icons/analytics-01.svg", value: "4,812", note: "+18%", tone: "text-[#16a34a]" },
  { id: "saves", label: "Saves", icon: "/icons/favourite.svg", value: "312" },
  { id: "enquiries", label: "Enquiries", icon: "/icons/message-01.svg", value: "57", note: "11 unanswered", tone: "text-[#dc2626]" },
];

export type ListingStage = "active" | "draft" | "paused" | "closed";
export type ListingCheckKind = "checked" | "pending" | "none";

export type ManageListing = {
  id: string;
  title: string;
  detail: string;
  image: string;
  price: string;
  views?: number;
  enquiries?: number;
  check: { kind: ListingCheckKind; label: string };
  stage: ListingStage;
  /** Status pill label; promoted listings read "Boosted" while still active. */
  status: { label: string; tone: "boosted" | "active" | "muted" };
  action: string;
};

export const MANAGE_LISTINGS: ManageListing[] = [
  { id: "l1", title: "4-bed detached house with BQ", detail: "For sale · East Legon Hills", image: "/images/manage/listing-house.png", price: "GHS 1,850,000", views: 2140, enquiries: 23, check: { kind: "checked", label: "Title checked ✓" }, stage: "active", status: { label: "Boosted", tone: "boosted" }, action: "Edit" },
  { id: "l2", title: "Adenta Heights · A4", detail: "To let · 2-bed", image: "/images/manage/listing-adenta.png", price: "GHS 2,800 / month", views: 810, enquiries: 14, check: { kind: "checked", label: "Authority checked ✓" }, stage: "active", status: { label: "Active", tone: "active" }, action: "Edit" },
  { id: "l3", title: "Airport Res. · Flat 3", detail: "To let from 1 Nov", image: "/images/manage/report-photo-2.png", price: "GHS 4,200 / month", views: 655, enquiries: 9, check: { kind: "checked", label: "Authority checked ✓" }, stage: "active", status: { label: "Active", tone: "active" }, action: "Edit" },
  { id: "l4", title: "Oyarifa townhouse · short stay", detail: "Stay · sleeps 6", image: "/images/manage/listing-stay.png", price: "GHS 650 / night", views: 1002, enquiries: 8, check: { kind: "none", label: "Not checked" }, stage: "active", status: { label: "Active", tone: "active" }, action: "Edit" },
  { id: "l5", title: "Spintex shop 2", detail: "To let · commercial", image: "/images/manage/listing-shop.png", price: "GHS 3,200 / month", views: 205, enquiries: 3, check: { kind: "pending", label: "Pending check" }, stage: "paused", status: { label: "Paused", tone: "muted" }, action: "Resume" },
  { id: "l6", title: "Plot · Prampram 100×70", detail: "For sale · land · draft", image: "/images/manage/wo-photo-2.png", price: "GHS 120,000", check: { kind: "pending", label: "Add documents" }, stage: "draft", status: { label: "Draft", tone: "muted" }, action: "Finish" },
];

/** Counts are the whole account, not just the sample rows above. */
export const LISTING_FILTERS: { key: ListingStage; label: string; count: number }[] = [
  { key: "active", label: "Active", count: 9 },
  { key: "draft", label: "Drafts", count: 2 },
  { key: "paused", label: "Paused", count: 1 },
  { key: "closed", label: "Sold / let", count: 14 },
];

// Enquiries & leads (Figma node 1059:29837)

export const LEAD_KPIS = [
  { id: "new", label: "New this week", icon: "/icons/message-01.svg", value: "19", note: "11 unanswered", tone: "text-[#dc2626]" },
  { id: "viewings", label: "Viewings booked", icon: "/icons/calendar-03.svg", value: "7" },
  { id: "conversion", label: "Conversion", icon: "/icons/analytics-01.svg", value: "12%", note: "Enquiry → deal", tone: "text-[#16a34a]" },
  { id: "reply", label: "Avg. reply time", icon: "/icons/notification-03.svg", value: "1h 40m", note: "Top agents: under 1h", tone: "text-gray-500" },
];

export type LeadStage = "new" | "contacted" | "viewing" | "offer" | "won";
export type LeadSource = "Listings" | "Feed posts" | "Profile";

export type Lead = {
  id: string;
  name: string;
  avatar: string;
  stage: LeadStage;
  source: LeadSource;
  subject: string;
  note: string;
  time: string;
  /** Blue dot: the lead hasn't been answered yet. */
  unread?: boolean;
};

export const LEAD_STAGES: { key: LeadStage; label: string }[] = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "viewing", label: "Viewing booked" },
  { key: "offer", label: "Offer / application" },
  { key: "won", label: "Won" },
];

export const LEADS: Lead[] = [
  { id: "kofi", name: "Kofi Mensah", avatar: "/images/manage/lead-kofi.png", stage: "new", source: "Feed posts", subject: "4-bed East Legon Hills", note: "“Is the price negotiable?”", time: "5m ago", unread: true },
  { id: "esi", name: "Esi Owusu", avatar: "/images/manage/lead-esi.png", stage: "new", source: "Listings", subject: "Adenta A4", note: "“Can I view on Saturday?”", time: "1h ago", unread: true },
  { id: "abena", name: "Abena Owusu", avatar: "/images/manage/lead-abena.png", stage: "contacted", source: "Listings", subject: "4-bed East Legon Hills", note: "Sent documents list", time: "Yesterday" },
  { id: "joseph", name: "Joseph Tetteh", avatar: "/images/manage/lead-joseph.png", stage: "contacted", source: "Profile", subject: "Airport Flat 3", note: "Called · wants Nov move-in", time: "2d" },
  { id: "kwame", name: "Kwame Asare", avatar: "/images/manage/lead-kwame.png", stage: "viewing", source: "Listings", subject: "4-bed East Legon Hills", note: "Sat 24 Oct · 10:00", time: "Confirmed" },
  { id: "ama", name: "Ama Darko", avatar: "/images/manage/lead-ama.png", stage: "viewing", source: "Feed posts", subject: "Adenta A4", note: "Sun 25 Oct · 2:00", time: "Confirmed" },
  { id: "nana", name: "Nana Yeboah", avatar: "/images/manage/lead-nana.png", stage: "offer", source: "Listings", subject: "4-bed East Legon Hills", note: "Offer GHS 1,720,000", time: "Counter?" },
  { id: "akosua", name: "Akosua Frimpong", avatar: "/images/manage/lead-akosua.png", stage: "won", source: "Listings", subject: "Airport Flat 5", note: "Signed · GHS 3,500 / mo", time: "20 Oct" },
];

export const LEAD_SOURCES = ["All sources", "Listings", "Feed posts", "Profile"] as const;
export type LeadSourceFilter = (typeof LEAD_SOURCES)[number];

export const FEATURED_LEAD = {
  leadId: "kofi",
  title: "Kofi Mensah · 4-bed detached house with BQ",
  messages: [
    { id: "m1", from: "lead", text: "Hello, is the price negotiable? I can pay in two instalments." },
    { id: "m2", from: "you", text: "Hi Kofi, yes, the owner is open to serious offers. Would you like to view it this weekend?" },
  ],
  quickReplies: ["Share viewing slots", "Send documents list", "Ask for budget"],
  details: [
    { label: "Source", value: "Feed post · 21 Oct" },
    { label: "Budget", value: "GHS 1.6m – 1.8m" },
    { label: "Buying", value: "Within 3 months" },
    { label: "Verification", value: "ID verified ✓", tone: "text-[#16a34a]" },
  ],
};

// Analytics (Figma node 1059:30190)

/** Headline figures on Manage · Analytics (Figma node 1728:61532). Sample data: there is no analytics API yet. */
export const ANALYTICS_KPIS = [
  { id: "income", label: "Rent income", hint: "Collected this period", value: "GHS 74,900", trend: "6% ↗" },
  { id: "views", label: "Listing views", hint: "Last 30 days", value: "4,812", trend: "18% ↗" },
  { id: "enquiries", label: "Enquiries", hint: "People who asked", value: "68", trend: "52% ↗" },
  { id: "occupancy", label: "Units let", hint: "21 of 24 units", value: "88%", trend: undefined },
];

/** Relative bar heights in pixels for the 200px chart; the last month is the current one. */
export const INCOME_BY_MONTH = [
  { month: "Nov", height: 60 },
  { month: "Dec", height: 75 },
  { month: "Jan", height: 90 },
  { month: "Feb", height: 85 },
  { month: "Mar", height: 100 },
  { month: "Apr", height: 105 },
  { month: "May", height: 115 },
  { month: "Jun", height: 130 },
  { month: "Jul", height: 120 },
  { month: "Aug", height: 145 },
  { month: "Sep", height: 150 },
  { month: "Oct", height: 175 },
];

export const ENQUIRY_SOURCES = [
  { label: "Properties search", percent: 42, color: "bg-brand-900", about: "People who found you by searching" },
  { label: "Feed posts", percent: 28, color: "bg-[#498cf8]", about: "People who saw your posts" },
  { label: "Your profile", percent: 14, color: "bg-[#93c5fd]", about: "People who opened your profile" },
  { label: "Marketplace", percent: 10, color: "bg-[#bfdbfe]", about: "People who found you on the marketplace" },
  { label: "Concierge", percent: 6, color: "bg-[#dbeafe]", about: "People the concierge sent your way" },
];

/** The listings with the most enquiries in the last 30 days. */
export const MOST_ASKED = [
  { id: "m1", title: "4-bed house, East Legon", enquiries: 16 },
  { id: "m2", title: "Shop space, Osu Oxford St", enquiries: 13 },
  { id: "m3", title: "Serviced plot, Oyibi", enquiries: 12 },
  { id: "m4", title: "2-bed apartment, Adenta", enquiries: 6 },
  { id: "m5", title: "3-bed townhouse, Tema Comm. 25", enquiries: 3 },
];

// Manage as an artisan (Figma node 1081:32631)

export const ARTISAN_TABS = [
  { key: "overview", label: "Overview", href: "/manage/artisan" },
  { key: "jobs", label: "Jobs", href: "/manage/artisan/jobs" },
  { key: "quotes", label: "Quotes", href: "/manage/artisan/quotes" },
  { key: "schedule", label: "Schedule", href: "/manage/artisan/schedule" },
  { key: "workOrders", label: "Work orders", href: "/manage/artisan/work-orders" },
  { key: "payments", label: "Payments", href: "/manage/artisan/payments" },
  { key: "services", label: "Services & portfolio", href: "/manage/artisan/services" },
] as const;

export const ARTISAN_PROFILE = { name: "Kwabena Asante", trade: "Electrician" };

export const ARTISAN_KPIS = [
  { id: "jobs", label: "Active jobs", icon: "/icons/briefcase-01.svg", value: "5", note: "2 today", tone: "text-gray-500" },
  { id: "quotes", label: "Quotes waiting", icon: "/icons/tag-01.svg", value: "3", note: "GHS 4,250 in total", tone: "text-gray-500" },
  { id: "earned", label: "Earned in Oct", icon: "/icons/wallet-01.svg", value: "GHS 7,860", note: "+14% vs Sep", tone: "text-[#16a34a]" },
  { id: "rating", label: "Rating", icon: "/icons/star.svg", value: "4.8 ★", note: "From 124 reviews", tone: "text-gray-500" },
];

export type VisitKind = "progress" | "confirmed" | "quote";

export const ARTISAN_TODAY = {
  heading: "Today · Tue 21 Oct",
  visits: [
    { id: "v1", time: "8:00 am", title: "Re-wire bedroom sockets", place: "East Legon · Daniel Kumi", status: { kind: "progress" as VisitKind, label: "In progress" } },
    { id: "v2", time: "1:30 pm", title: "Install ceiling fans × 3", place: "Adenta · Efua Mensah", status: { kind: "confirmed" as VisitKind, label: "Confirmed" } },
    { id: "v3", time: "4:00 pm", title: "Site visit · new quote", place: "Spintex · Kofi Boateng", status: { kind: "quote" as VisitKind, label: "Quote visit" } },
  ],
};

export const ARTISAN_NEW_REQUESTS = [
  { id: "r1", title: "Fix faulty DB board", detail: "Madina · GHS 400 – 700 · 2h ago" },
  { id: "r2", title: "Wire new 2-bed apartment", detail: "Oyarifa · GHS 6,000+ · 5h ago" },
];

// Artisan jobs (Figma node 1081:32983)

export type JobStage = "booked" | "progress" | "awaiting" | "paid";

export const JOB_STAGES: { key: JobStage; label: string }[] = [
  { key: "booked", label: "Booked" },
  { key: "progress", label: "In progress" },
  { key: "awaiting", label: "Awaiting payment" },
  { key: "paid", label: "Paid" },
];

export interface ArtisanJob {
  id: string;
  stage: JobStage;
  title: string;
  client: string;
  when: string;
  amount: number;
  thisWeek?: boolean;
  overdue?: boolean;
}

export const ARTISAN_JOBS: ArtisanJob[] = [
  { id: "J-2209", stage: "booked", title: "Install ceiling fans × 3", client: "Efua Mensah · Adenta", when: "Tue 1:30 pm", amount: 450, thisWeek: true },
  { id: "J-2210", stage: "booked", title: "Outdoor security lights", client: "Joseph Tetteh · Tema", when: "Fri 10:00 am", amount: 780, thisWeek: true },
  { id: "J-2207", stage: "progress", title: "Re-wire bedroom sockets", client: "Daniel Kumi · East Legon", when: "Started today", amount: 650, thisWeek: true },
  { id: "J-2203", stage: "awaiting", title: "Replace DB board", client: "Akua M. · Madina", when: "Done 18 Oct", amount: 1250, thisWeek: true, overdue: true },
  { id: "J-2198", stage: "paid", title: "Fault finding · shop 2", client: "Kofi Boateng · Spintex", when: "Paid 15 Oct", amount: 300 },
  { id: "J-2195", stage: "paid", title: "Install inverter", client: "Nana Yeboah · Airport", when: "Paid 12 Oct", amount: 2100 },
];

/** Counts are the whole account, not just the sample cards. */
export const JOB_FILTERS = [
  { key: "all", label: "All" },
  { key: "week", label: "This week" },
  { key: "overdue", label: "Overdue" },
] as const;
export type JobFilterKey = (typeof JOB_FILTERS)[number]["key"];

export function matchesJobFilter(job: ArtisanJob, filter: JobFilterKey) {
  if (filter === "week") return Boolean(job.thisWeek);
  if (filter === "overdue") return Boolean(job.overdue);
  return true;
}

// Artisan quotes (Figma node 1081:33273)

export const QUOTE_KPIS = [
  { id: "sent", label: "Sent this month", icon: "/icons/tag-01.svg", value: "14" },
  { id: "win", label: "Win rate", icon: "/icons/checkmark-badge-01.svg", value: "43%", note: "+6% vs Sep", tone: "text-[#16a34a]" },
  { id: "waiting", label: "Waiting on client", icon: "/icons/clock-01.svg", value: "3", note: "GHS 4,250", tone: "text-gray-500" },
  { id: "expiring", label: "Expiring soon", icon: "/icons/notification-03.svg", value: "1", note: "Tomorrow", tone: "text-[#dc2626]" },
];

export type QuoteKind = "viewed" | "waiting" | "accepted" | "expiring" | "declined";

export interface ArtisanQuote {
  id: string;
  title: string;
  detail: string;
  client: { name: string; avatar: string };
  amount: number;
  sent: string;
  status: { kind: QuoteKind; label: string };
  action: "Follow up" | "Edit" | "Open job" | "Extend" | "View";
}

export const ARTISAN_QUOTES: ArtisanQuote[] = [
  { id: "Q-1189", title: "Wire new 2-bed apartment", detail: "Q-1189 · from Request Board", client: { name: "Esi Owusu", avatar: "/images/manage/quote-esi.png" }, amount: 6400, sent: "20 Oct", status: { kind: "viewed", label: "Viewed · waiting" }, action: "Follow up" },
  { id: "Q-1188", title: "Fix faulty DB board", detail: "Q-1188", client: { name: "Yaw Darko", avatar: "/images/manage/quote-yaw.png" }, amount: 650, sent: "19 Oct", status: { kind: "waiting", label: "Waiting" }, action: "Edit" },
  { id: "Q-1185", title: "Install ceiling fans × 3", detail: "Q-1185", client: { name: "Efua Mensah", avatar: "/images/manage/quote-efua.png" }, amount: 450, sent: "16 Oct", status: { kind: "accepted", label: "Accepted → job" }, action: "Open job" },
  { id: "Q-1182", title: "Solar inverter install", detail: "Q-1182 · expires tomorrow", client: { name: "Kwame Asare", avatar: "/images/manage/quote-kwame.png" }, amount: 3150, sent: "14 Oct", status: { kind: "expiring", label: "Expiring" }, action: "Extend" },
  { id: "Q-1179", title: "Rewire shop 4", detail: "Q-1179", client: { name: "Kofi Boateng", avatar: "/images/manage/quote-kofi.png" }, amount: 2200, sent: "10 Oct", status: { kind: "declined", label: "Declined · price" }, action: "View" },
];

export const QUOTE_FILTERS = ["All", "Waiting", "Accepted", "Declined", "Drafts"] as const;
export type QuoteFilterKey = (typeof QUOTE_FILTERS)[number];

export function matchesQuoteFilter(quote: { status: { kind: QuoteKind } }, filter: QuoteFilterKey) {
  const kind = quote.status.kind;
  if (filter === "Waiting") return kind === "viewed" || kind === "waiting" || kind === "expiring";
  if (filter === "Accepted") return kind === "accepted";
  if (filter === "Declined") return kind === "declined";
  if (filter === "Drafts") return false;
  return true;
}

// Artisan schedule (Figma node 1082:33095)

export type ScheduleKind = "job" | "booking" | "quote" | "blocked";

export interface ScheduleEvent {
  id: string;
  /** 0 = Monday of the sample week. */
  day: number;
  /** Hour of the day in 24h time, e.g. 13.5 for 1:30 pm. */
  start: number;
  hours: number;
  title: string;
  place?: string;
  kind: ScheduleKind;
}

/** The sample week; "today" in the mock data is Tuesday 21 Oct 2026. */
export const SCHEDULE_WEEK_START = new Date(2026, 9, 20);
export const SCHEDULE_TODAY = new Date(2026, 9, 21);
export const SCHEDULE_FIRST_HOUR = 8;
export const SCHEDULE_LAST_HOUR = 20;

export const SCHEDULE_EVENTS: ScheduleEvent[] = [
  { id: "e1", day: 1, start: 8, hours: 2, title: "Re-wire sockets", place: "East Legon", kind: "job" },
  { id: "e2", day: 1, start: 13.5, hours: 1.5, title: "Ceiling fans", place: "Adenta", kind: "booking" },
  { id: "e3", day: 1, start: 16, hours: 1, title: "Quote visit", place: "Spintex", kind: "quote" },
  { id: "e4", day: 2, start: 9, hours: 3, title: "Re-wire sockets", place: "East Legon", kind: "job" },
  { id: "e5", day: 3, start: 10, hours: 2, title: "DB board check", place: "Madina", kind: "booking" },
  { id: "e6", day: 4, start: 9, hours: 2.5, title: "Security lights", place: "Tema", kind: "booking" },
  { id: "e7", day: 5, start: 8, hours: 2, title: "Blocked · personal", kind: "blocked" },
];

export const SCHEDULE_LEGEND: { kind: ScheduleKind; label: string }[] = [
  { kind: "job", label: "Job" },
  { kind: "booking", label: "Confirmed booking" },
  { kind: "quote", label: "Quote visit" },
  { kind: "blocked", label: "Blocked" },
];

// Artisan work orders (Figma node 1082:33388)

export const ARTISAN_WORK_ORDER_KPIS = [
  { id: "new", label: "New", icon: "/icons/wrench-01.svg", value: "2", note: "Respond within 24h", tone: "text-[#dc2626]" },
  { id: "accepted", label: "Accepted", icon: "/icons/briefcase-01.svg", value: "4" },
  { id: "done", label: "Completed in Oct", icon: "/icons/checkmark-badge-01.svg", value: "9" },
  { id: "paid", label: "Paid through Biltlinx", icon: "/icons/wallet-01.svg", value: "GHS 3,950" },
];

export type OrderStatus = "new" | "progress" | "paid" | "declined";
export type OrderPriority = "Urgent" | "High" | "Medium" | "Low";

export interface ArtisanWorkOrder {
  id: string;
  title: string;
  detail: string;
  from: { name: string; role: string; avatar: string };
  property: string;
  priority: OrderPriority;
  status: OrderStatus;
}

export const ARTISAN_WORK_ORDERS: ArtisanWorkOrder[] = [
  { id: "WO-1182", title: "Burst pipe check · electrics", detail: "WO-1182 · photos attached", from: { name: "Madeline Price", role: "Landlord", avatar: "/images/manage/client-madeline.png" }, property: "Adenta Heights · A3", priority: "Urgent", status: "new" },
  { id: "WO-1175", title: "Re-wire bedroom sockets", detail: "WO-1175", from: { name: "Madeline Price", role: "Landlord", avatar: "/images/manage/client-madeline.png" }, property: "East Legon 3-bed", priority: "Medium", status: "progress" },
  { id: "WO-1169", title: "Replace outdoor lights", detail: "WO-1169", from: { name: "Prime Homes GH", role: "Property manager", avatar: "/images/manage/client-prime.png" }, property: "Tema Comm. 25", priority: "Low", status: "new" },
  { id: "WO-1150", title: "Fault finding · shop 2", detail: "WO-1150", from: { name: "Madeline Price", role: "Landlord", avatar: "/images/manage/client-madeline.png" }, property: "Spintex shop units", priority: "High", status: "paid" },
];

export const FEATURED_WORK_ORDER_REQUEST = {
  id: "WO-1182",
  from: "Madeline Price",
  message: "“Water leak under the kitchen sink reached a socket. Please check the circuit is safe before the plumber starts.” · Due today",
  photos: ["/images/manage/wo-photo-1.png", "/images/manage/wo-photo-2.png"],
  callOut: "GHS 250",
};

// Artisan payments (Figma node 1082:33698)

export const ARTISAN_AVAILABLE_PAYOUT = 2340;

export const ARTISAN_PAYMENT_KPIS = [
  { id: "held", label: "Held for jobs in progress", icon: "/icons/message-lock-02.svg", value: "GHS 1,100", note: "Released on sign-off", tone: "text-gray-500" },
  { id: "unpaid", label: "Unpaid invoices", icon: "/icons/notification-03.svg", value: "GHS 1,250", note: "1 overdue", tone: "text-[#dc2626]" },
  { id: "year", label: "Earned this year", icon: "/icons/analytics-01.svg", value: "GHS 64,200" },
];

export const ARTISAN_PAYOUT_PLAN = { next: "Fri 24 Oct", account: "MTN MoMo ··· 4471", schedule: "payouts every Friday" };

export type InvoiceKind = "overdue" | "held" | "payout" | "paid";

export interface ArtisanInvoice {
  id: string;
  /** Payout rows have no client avatar. */
  client: { name: string; avatar?: string };
  job: string;
  amount: number;
  due: string;
  status: { kind: InvoiceKind; label: string };
}

export const ARTISAN_INVOICES: ArtisanInvoice[] = [
  { id: "INV-0412", client: { name: "Akua M.", avatar: "/images/manage/quote-efua.png" }, job: "Replace DB board", amount: 1250, due: "18 Oct", status: { kind: "overdue", label: "Overdue 3 days" } },
  { id: "INV-0411", client: { name: "Daniel Kumi", avatar: "/images/manage/quote-kofi.png" }, job: "Re-wire sockets · 50%", amount: 325, due: "Paid", status: { kind: "held", label: "Held" } },
  { id: "PAYOUT", client: { name: "Payout to MTN MoMo" }, job: "4 jobs", amount: 2780, due: "17 Oct", status: { kind: "payout", label: "Paid out" } },
  { id: "INV-0409", client: { name: "Kofi Boateng", avatar: "/images/manage/quote-kwame.png" }, job: "Fault finding · shop 2", amount: 300, due: "15 Oct", status: { kind: "paid", label: "Paid" } },
];

export const INVOICE_FILTERS = ["All", "Unpaid", "Paid", "Payouts"] as const;
export type InvoiceFilterKey = (typeof INVOICE_FILTERS)[number];

export function matchesInvoiceFilter(invoice: ArtisanInvoice, filter: InvoiceFilterKey) {
  const kind = invoice.status.kind;
  if (filter === "Unpaid") return kind === "overdue";
  if (filter === "Paid") return kind === "paid" || kind === "held";
  if (filter === "Payouts") return kind === "payout";
  return true;
}

// Artisan services & portfolio (Figma node 1082:34009)

export interface ArtisanService {
  id: string;
  title: string;
  /** Pricing basis and views, shown under the title; "Paused" is added when the service is switched off. */
  detail: string;
  price: string;
  active: boolean;
}

export const ARTISAN_SERVICES: ArtisanService[] = [
  { id: "s1", title: "House wiring (new build)", detail: "per 2-bed · materials quoted · 1,204 views", price: "From GHS 4,500", active: true },
  { id: "s2", title: "Socket & switch repairs", detail: "call-out, includes 30 min · 2,980 views", price: "GHS 150", active: true },
  { id: "s3", title: "Ceiling fan installation", detail: "per fan · 640 views", price: "GHS 150", active: true },
  { id: "s4", title: "Inverter & solar install", detail: "labour only · 410 views", price: "From GHS 1,800", active: true },
  { id: "s5", title: "DB board replacement", detail: "per board · 322 views", price: "From GHS 900", active: true },
  { id: "s6", title: "Emergency call-out (night)", detail: "after 8 pm", price: "GHS 300", active: false },
];

export const ARTISAN_PORTFOLIO = {
  total: 18,
  projects: [
    { id: "p1", title: "Full re-wire · East Legon", detail: "4-bed · Aug 2026", image: "/images/manage/wo-photo-1.png" },
    { id: "p2", title: "New build wiring · Oyarifa", detail: "3-bed · Jun 2026", image: "/images/manage/listing-house.png" },
    { id: "p3", title: "Solar + inverter · Airport", detail: "5 kVA · May 2026", image: "/images/manage/listing-adenta.png" },
    { id: "p4", title: "Shop fit-out · Spintex", detail: "3 units · Mar 2026", image: "/images/manage/wo-photo-2.png" },
  ],
};

export const ARTISAN_CREDENTIALS = [
  { id: "c1", label: "ID verified ✓", verified: true },
  { id: "c2", label: "Energy Commission licence · Class 2 ✓", verified: true },
  { id: "c3", label: "Trade test certificate · pending check", verified: false },
];

// Manage as a professional (Figma node 1083:33644)

export const PROFESSIONAL_TABS = [
  { key: "overview", label: "Overview", href: "/manage/professional" },
  { key: "clients", label: "Clients", href: "/manage/professional/clients" },
  { key: "leads", label: "Leads", href: "/manage/professional/leads" },
  { key: "quotes", label: "Quotes", href: "/manage/professional/quotes" },
  { key: "appointments", label: "Appointments", href: "/manage/professional/appointments" },
  { key: "payments", label: "Payments", href: "/manage/professional/payments" },
  { key: "services", label: "Services & portfolio", href: "/manage/professional/services" },
] as const;

export const PROFESSIONAL_PROFILE = { name: "Ama Boatengmaa", trade: "Architect" };

export const PROFESSIONAL_KPIS = [
  { id: "clients", label: "Active clients", icon: "/icons/user-group.svg", value: "8", note: "3 projects in design", tone: "text-gray-500" },
  { id: "appointments", label: "Appointments this week", icon: "/icons/calendar-03.svg", value: "6", note: "2 site visits", tone: "text-gray-500" },
  { id: "quotes", label: "Quotes waiting", icon: "/icons/tag-01.svg", value: "2", note: "GHS 5,700", tone: "text-gray-500" },
  { id: "fees", label: "Fees in Oct", icon: "/icons/wallet-01.svg", value: "GHS 18,450", note: "+9% vs Sep", tone: "text-[#16a34a]" },
];

export type AppointmentKind = "video" | "site" | "paid";

export const PROFESSIONAL_APPOINTMENTS = [
  { id: "a1", when: "Today 11:00", title: "Design review · video call", who: "Andy Ansong · Legon Courtyard House", tag: { kind: "video" as AppointmentKind, label: "Video" }, action: "Join" },
  { id: "a2", when: "Today 3:00", title: "Site visit · 1 hr", who: "Abena Owusu · Adenta", tag: { kind: "site" as AppointmentKind, label: "Site visit" }, action: "Details" },
  { id: "a3", when: "Wed 10:00", title: "First consultation", who: "Kofi Mensah · new lead", tag: { kind: "paid" as AppointmentKind, label: "Paid · GHS 250" }, action: "Details" },
];

export const PROFESSIONAL_PIPELINE = [
  { label: "New enquiries", count: 4 },
  { label: "Consultation booked", count: 2 },
  { label: "Quote sent", count: 2 },
  { label: "Won this month", count: 3 },
];

export const PROFESSIONAL_PROFILE_STRENGTH = { percent: 85, hint: "Add 2 more portfolio projects to reach 100%." };

// Professional clients (Figma node 1083:34004)

export type ClientStageKind = "design" | "permit" | "build" | "concept" | "accepted";
export type MilestoneState = "done" | "waiting" | "todo";

export interface ProfessionalClient {
  id: string;
  name: string;
  since: string;
  avatar: string;
  project: string;
  stage: { kind: ClientStageKind; label: string };
  balance: number;
  /** Only the sample client the design opens has a full project panel. */
  panel?: {
    subtitle: string;
    avatar: string;
    milestones: { label: string; state: MilestoneState; note?: string }[];
    files: string[];
    invoiced: number;
    paid: number;
  };
}

export const PROFESSIONAL_CLIENTS: ProfessionalClient[] = [
  { id: "andy", name: "Andy Ansong", since: "Since Mar 2026", avatar: "/images/manage/client-andy.png", project: "Legon Courtyard House", stage: { kind: "design", label: "Design · rev 2" }, balance: 0 },
  {
    id: "abena",
    name: "Abena Owusu",
    since: "Since Jun 2026",
    avatar: "/images/manage/quote-efua.png",
    project: "Adenta renovation",
    stage: { kind: "permit", label: "Permit submitted" },
    balance: 1200,
    panel: {
      subtitle: "Adenta renovation · ID verified ✓",
      avatar: "/images/manage/client-abena-lg.png",
      milestones: [
        { label: "Brief & measured survey", state: "done", note: "Done" },
        { label: "Concept design", state: "done", note: "Done" },
        { label: "Permit drawings", state: "done", note: "Done" },
        { label: "Permit approval", state: "waiting", note: "Waiting on Assembly" },
        { label: "Site supervision", state: "todo", note: "Not started" },
      ],
      files: ["Permit drawings rev 3.pdf", "Site survey.pdf", "Contract signed.pdf"],
      invoiced: 6000,
      paid: 4800,
    },
  },
  { id: "horizon", name: "Horizon Developments", since: "Organisation", avatar: "/images/manage/client-prime.png", project: "Adenta Heights Ph 2", stage: { kind: "build", label: "Construction" }, balance: 0 },
  { id: "kwame", name: "Kwame Asare", since: "Since Sep 2026", avatar: "/images/manage/quote-kwame.png", project: "Trasacco villa", stage: { kind: "concept", label: "Concept" }, balance: 1800 },
  { id: "esi", name: "Esi Owusu", since: "Since Oct 2026", avatar: "/images/manage/client-prime.png", project: "Oyarifa 3-bed", stage: { kind: "accepted", label: "Quote accepted" }, balance: 0 },
];

/** Counts are the whole practice, not just the sample rows. */
export const CLIENT_FILTERS = [
  { key: "active", label: "Active" },
  { key: "past", label: "Past" },
] as const;
export type ClientFilterKey = (typeof CLIENT_FILTERS)[number]["key"];

// Professional leads (Figma node 1083:34315)

export const PROFESSIONAL_LEAD_KPIS = [
  { id: "new", label: "New this week", icon: "/icons/message-01.svg", value: "4", note: "2 unanswered", tone: "text-[#dc2626]" },
  { id: "booked", label: "Consultations booked", icon: "/icons/calendar-03.svg", value: "2" },
  { id: "win", label: "Win rate", icon: "/icons/analytics-01.svg", value: "38%" },
  { id: "reply", label: "Avg. reply", icon: "/icons/clock-01.svg", value: "52 min", note: "Top 10% of architects", tone: "text-[#16a34a]" },
];

export type ProfessionalLeadStage = "new" | "booked" | "quoted" | "won";

export const PROFESSIONAL_LEAD_STAGES: { key: ProfessionalLeadStage; label: string }[] = [
  { key: "new", label: "New" },
  { key: "booked", label: "Consultation booked" },
  { key: "quoted", label: "Quote sent" },
  { key: "won", label: "Won" },
];

export const PROFESSIONAL_LEADS = [
  { id: "kofi", stage: "new" as ProfessionalLeadStage, name: "Kofi Mensah", avatar: "/images/manage/lead-kofi.png", subject: "4-bed house · East Legon", note: "“Can you do drawings and permit?”" },
  { id: "yaw", stage: "new" as ProfessionalLeadStage, name: "Yaw Osei", avatar: "/images/manage/lead-ama.png", subject: "Shop front · Osu", note: "“Need a quick concept”" },
  { id: "kwesi", stage: "booked" as ProfessionalLeadStage, name: "Kwesi Appiah", avatar: "/images/manage/lead-kwame.png", subject: "Extension · Adenta", note: "Wed 10:00 · site visit" },
  { id: "daniel", stage: "quoted" as ProfessionalLeadStage, name: "Daniel Kumi", avatar: "/images/manage/lead-joseph.png", subject: "Duplex · Tema", note: "GHS 4,200 · sent 18 Oct" },
  { id: "nana", stage: "quoted" as ProfessionalLeadStage, name: "Nana Ama", avatar: "/images/manage/lead-esi.png", subject: "Interior · Cantonments", note: "GHS 1,500 · viewed" },
  { id: "esi", stage: "won" as ProfessionalLeadStage, name: "Esi Owusu", avatar: "/images/manage/lead-esi.png", subject: "Oyarifa 3-bed", note: "Accepted · GHS 1,545" },
];

// Professional quotes (Figma node 1083:34576)

export const PROFESSIONAL_QUOTE_KPIS = [
  { id: "sent", label: "Sent this month", icon: "/icons/tag-01.svg", value: "9" },
  { id: "win", label: "Win rate", icon: "/icons/checkmark-badge-01.svg", value: "38%" },
  { id: "waiting", label: "Waiting on client", icon: "/icons/clock-01.svg", value: "2", note: "GHS 5,700", tone: "text-gray-500" },
  { id: "expiring", label: "Expiring soon", icon: "/icons/notification-03.svg", value: "0" },
];

export interface ProfessionalQuote {
  id: string;
  title: string;
  detail: string;
  client: { name: string; avatar: string };
  fee: number;
  sent: string;
  status: { kind: Exclude<QuoteKind, "expiring">; label: string };
  action: "Follow up" | "Edit" | "Open client" | "View";
}

export const PROFESSIONAL_QUOTES: ProfessionalQuote[] = [
  { id: "FP-0331", title: "Duplex drawings & permit", detail: "FP-0331 · 3 milestones", client: { name: "Daniel Kumi", avatar: "/images/manage/quote-kofi.png" }, fee: 4200, sent: "18 Oct", status: { kind: "viewed", label: "Viewed · waiting" }, action: "Follow up" },
  { id: "FP-0330", title: "Interior concept", detail: "FP-0330", client: { name: "Nana Ama", avatar: "/images/manage/client-prime.png" }, fee: 1500, sent: "17 Oct", status: { kind: "waiting", label: "Waiting" }, action: "Edit" },
  { id: "FP-0329", title: "Drawings & permit pack", detail: "FP-0329", client: { name: "Esi Owusu", avatar: "/images/manage/client-prime.png" }, fee: 1545, sent: "15 Oct", status: { kind: "accepted", label: "Accepted → client" }, action: "Open client" },
  { id: "FP-0325", title: "Commercial fit-out", detail: "FP-0325", client: { name: "Prime Homes GH", avatar: "/images/manage/quote-yaw.png" }, fee: 9800, sent: "02 Oct", status: { kind: "declined", label: "Declined · timing" }, action: "View" },
];

// Professional appointments (Figma node 1083:34861)

export type AppointmentTone = "video" | "person" | "paid" | "office";

export interface ProfessionalAppointment {
  id: string;
  time: string;
  title: string;
  who: string;
  tag: { tone: AppointmentTone; label: string };
  action: "Join" | "Directions" | "Details";
}

export const PROFESSIONAL_APPOINTMENT_DAYS: { label: string; appointments: ProfessionalAppointment[] }[] = [
  {
    label: "Today · Tue 21 Oct",
    appointments: [
      { id: "p1", time: "11:00 – 11:30", title: "Design review", who: "Andy Ansong · Legon Courtyard House", tag: { tone: "video", label: "Video call" }, action: "Join" },
      { id: "p2", time: "15:00 – 16:00", title: "Site visit", who: "Abena Owusu · Adenta", tag: { tone: "person", label: "In person · Adenta" }, action: "Directions" },
    ],
  },
  {
    label: "Wed 22 Oct",
    appointments: [{ id: "p3", time: "10:00 – 11:00", title: "First consultation", who: "Kofi Mensah · 4-bed East Legon", tag: { tone: "paid", label: "Site visit · paid GHS 450" }, action: "Details" }],
  },
  {
    label: "Fri 24 Oct",
    appointments: [{ id: "p4", time: "14:00 – 14:30", title: "Permit follow-up", who: "Ga East Assembly", tag: { tone: "office", label: "Office" }, action: "Details" }],
  },
];

export const BOOKABLE_SERVICES = [
  { id: "b1", title: "Video call · 30 min", price: "GHS 250", on: true },
  { id: "b2", title: "Site visit · 1 hr", price: "GHS 450", on: true },
  { id: "b3", title: "Office visit · 1 hr", price: "GHS 350", on: true },
  { id: "b4", title: "Free intro call · 15 min", price: "Free", on: false },
];

export const BOOKING_RULES = [
  { label: "Booking window", value: "Up to 4 weeks ahead" },
  { label: "Cancellation", value: "Free up to 24 hrs before" },
];

// Professional payments (Figma node 1083:35099)

export const PROFESSIONAL_AVAILABLE_PAYOUT = 2340;

export const PROFESSIONAL_PAYMENT_KPIS = [
  { id: "held", label: "Held for milestones in progress", icon: "/icons/message-lock-02.svg", value: "GHS 1,100", note: "Released on sign-off", tone: "text-gray-500" },
  { id: "unpaid", label: "Unpaid invoices", icon: "/icons/notification-03.svg", value: "GHS 1,200", note: "1 overdue", tone: "text-[#dc2626]" },
  { id: "year", label: "Earned this year", icon: "/icons/analytics-01.svg", value: "GHS 64,200" },
];

export const PROFESSIONAL_PAYOUT_PLAN = { next: "Fri 24 Oct", account: "GCB Bank ··· 2210", schedule: "payouts every Friday" };

export const PROFESSIONAL_INVOICES: ArtisanInvoice[] = [
  { id: "INV-0412", client: { name: "Abena Owusu", avatar: "/images/manage/quote-efua.png" }, job: "Permit approval milestone", amount: 1200, due: "18 Oct", status: { kind: "overdue", label: "Overdue 3 days" } },
  { id: "INV-0411", client: { name: "Kwame Asare", avatar: "/images/manage/quote-kofi.png" }, job: "Concept design · deposit", amount: 1800, due: "Paid", status: { kind: "held", label: "Held" } },
  { id: "PAYOUT", client: { name: "Payout to MTN MoMo" }, job: "5 milestones", amount: 2780, due: "17 Oct", status: { kind: "payout", label: "Paid out" } },
  { id: "INV-0409", client: { name: "Horizon Developments", avatar: "/images/manage/quote-kwame.png" }, job: "Construction drawings", amount: 3000, due: "15 Oct", status: { kind: "paid", label: "Paid" } },
];

// Professional services & portfolio (Figma node 1083:35425)

export const PROFESSIONAL_SERVICES: ArtisanService[] = [
  { id: "ps1", title: "Architectural drawings & permit pack", detail: "per drawing set · 3 weeks · 1,204 views", price: "From GHS 1,500", active: true },
  { id: "ps2", title: "Site visit & design consultation", detail: "per 1-hour visit · 2,980 views", price: "GHS 450", active: true },
  { id: "ps3", title: "Renovation design", detail: "per room · 640 views", price: "GHS 450", active: true },
  { id: "ps4", title: "Interior concept", detail: "per space · 410 views", price: "From GHS 1,500", active: true },
  { id: "ps5", title: "Construction supervision", detail: "paid monthly · 322 views", price: "5% of build cost", active: true },
  { id: "ps6", title: "3D visualisation only", detail: "images only", price: "GHS 600", active: false },
];

export const PROFESSIONAL_PORTFOLIO = {
  total: 18,
  projects: [
    { id: "pp1", title: "Legon Courtyard House", detail: "4-bed · Aug 2026", image: "/images/manage/wo-photo-1.png" },
    { id: "pp2", title: "Oyarifa 3-bed", detail: "3-bed · Jun 2026", image: "/images/manage/listing-house.png" },
    { id: "pp3", title: "Adenta Heights units", detail: "5 kVA · May 2026", image: "/images/manage/listing-adenta.png" },
    { id: "pp4", title: "Trasacco villa", detail: "3 units · Mar 2026", image: "/images/manage/wo-photo-2.png" },
  ],
};

export const PROFESSIONAL_CREDENTIALS = [
  { id: "pc1", label: "ID verified ✓", verified: true },
  { id: "pc2", label: "Energy Commission licence · Class 2 ✓", verified: true },
  { id: "pc3", label: "ARC licence · pending check", verified: false },
];

/* Manage · Payments (Figma node 1756:59676). Biltlinx doesn't move money: these are records two people keep of what one paid the other. There is no API for them yet. */

export type PaymentRecordStatus = "awaiting" | "confirm" | "paid" | "rejected" | "cancelled";

/** Why money someone says they sent was not accepted, and what they were told. */
export interface PaymentRejection {
  reason: string;
  message: string;
}

export interface PaymentRecord {
  rejection?: PaymentRejection;
  id: string;
  title: string;
  /** Who it is to or from, and what for. */
  detail: string;
  note?: { text: string; tone: "warning" | "danger" | "muted" };
  icon: "home" | "building" | "wrench" | "verified";
  status: PaymentRecordStatus;
  amount: number;
  /** Money coming to you rather than from you. */
  incoming?: boolean;
  date: string;
  action: { label: string; primary?: boolean };
  /** Who you pay, and by when, for money you still owe. */
  payee?: string;
  due?: string;
  /** Counts towards "Paid, last 30 days" once it is paid. */
  recent?: boolean;
  /* What the receipt shows (Figma node 1758:60172). */
  recordId: string;
  paidWith?: { method: string; reference: string };
  /** Issued once the payment is confirmed. */
  receiptNumber?: string;
  confirmedAt?: string;
  /** The line under the title on the receipt, and under the payee's name. Otherwise taken from `detail`. */
  receiptLine?: string;
  payeeNote?: string;
  /** What the person receiving it checks before confirming (Figma node 1757:59886). */
  review?: {
    paidBy: string;
    paidFor: string;
    recorded: string;
    recordedAt: string;
    proof: { name: string; size: string; uploadedAt: string };
  };
}

export const PAYMENT_RECORDS: PaymentRecord[] = [
  { id: "rent-dec", recordId: "BLX-T-2026-01850", receiptNumber: "BLX-R-2026-00421", title: "Rent, December", detail: "To Kofi Asante · 2-bed apartment, Adenta", note: { text: "Due 10 Dec", tone: "warning" }, icon: "home", status: "awaiting", amount: 4500, date: "1 Dec 2026", action: { label: "I’ve paid", primary: true }, payee: "Kofi Asante", due: "10 Dec" },
  { id: "booking-yaw", recordId: "BLX-T-2026-01842", paidWith: { method: "Mobile money · MTN MoMo", reference: "MP241204.1832.C77" }, receiptNumber: "BLX-R-2026-00418", receiptLine: "Guest house, East Legon · 12 to 14 Dec 2026 · 2 nights × GHS 650", payeeNote: "Lizzie’s Place, East Legon", title: "Booking, Lizzie’s Place", detail: "From Yaw Boateng · 12 to 14 Dec, 2 nights", note: { text: "Yaw sent proof. Check your account, then confirm.", tone: "warning" }, icon: "building", status: "confirm", amount: 1300, incoming: true, date: "4 Dec 2026", action: { label: "Check and confirm", primary: true }, recent: true,
    review: { paidBy: "Yaw Boateng", paidFor: "Lizzie’s Place, 12 to 14 Dec (2 nights)", recorded: "4 Dec 2026, 10:12", recordedAt: "4 Dec, 10:12", proof: { name: "momo-receipt.jpg", size: "182 KB", uploadedAt: "4 Dec, 10:14" } } },
  { id: "survey", recordId: "BLX-T-2026-01820", paidWith: { method: "Mobile money · MTN MoMo", reference: "MP261203.1120.B40" }, title: "Survey deposit", detail: "To Mensah Surveys · Building survey and valuation", note: { text: "Waiting for Mensah Surveys to confirm", tone: "muted" }, icon: "wrench", status: "confirm", amount: 600, date: "3 Dec 2026", action: { label: "Receipt" } },
  { id: "merit", recordId: "BLX-T-2026-01795", paidWith: { method: "Bank transfer", reference: "GT-261202-0093" }, title: "Merit Verification fee", detail: "To Biltlinx", note: { text: "Not accepted: the reference doesn’t match", tone: "danger" }, icon: "verified", status: "rejected", amount: 500, date: "2 Dec 2026", action: { label: "Fix", primary: true }, payee: "Biltlinx" },
  { id: "rent-nov", recordId: "BLX-T-2026-01512", paidWith: { method: "Mobile money · MTN MoMo", reference: "MP261103.0842.K19" }, receiptNumber: "BLX-R-2026-00371", confirmedAt: "3 Nov 2026 at 14:05", title: "Rent, November", detail: "To Kofi Asante · 2-bed apartment, Adenta", icon: "home", status: "paid", amount: 4500, date: "3 Nov 2026", action: { label: "Receipt" } },
  { id: "booking-efua", recordId: "BLX-T-2026-01630", paidWith: { method: "Bank transfer", reference: "GT-261118-5521" }, receiptNumber: "BLX-R-2026-00389", confirmedAt: "18 Nov 2026 at 09:15", title: "Booking, Lizzie’s Place", detail: "From Efua Mensah · 21 to 24 Nov, 3 nights", icon: "building", status: "paid", amount: 1950, incoming: true, date: "18 Nov 2026", action: { label: "Receipt" }, recent: true },
  { id: "viewing", recordId: "BLX-T-2026-01577", title: "Viewing fee", detail: "To Adom Homes · 4-bed house, East Legon", note: { text: "Cancelled by Adom Homes", tone: "muted" }, icon: "home", status: "cancelled", amount: 200, date: "10 Nov 2026", action: { label: "Receipt" } },
];
