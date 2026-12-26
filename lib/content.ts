import {
  Activity,
  Briefcase,
  Building2,
  CalendarDays,
  Church,
  FileSpreadsheet,
  GraduationCap,
  Hand,
  Heart,
  KeyRound,
  Link2,
  Lock,
  QrCode,
  RectangleEllipsis,
  ScanLine,
  Search,
  Share2,
  ShieldCheck,
  Store,
  Ticket,
  UserPlus,
  UserX,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";

/** Swap these for your real routes once the app shell exists. */
export const LINKS = {
  signIn: "/sign-in",
  getStarted: "/get-started",
  forgotPassword: "/forgot-password",
  verifyEmail: "/verify-email",
  dashboard: "/dashboard",
  events: "/dashboard/events",
  newEvent: "/dashboard/events/new",
  billing: "/dashboard/billing",
  settings: "/dashboard/settings",
  help: "https://www.eventflowafrica.com",
} as const;

export const REG_LINK_PLACEHOLDER = "checkin.eventflow.africa/r/product-launch";

export const NAV_LINKS = [
  { label: "Product", href: "#product", id: "product" },
  { label: "How It Works", href: "#how-it-works", id: "how-it-works" },
  { label: "Use Cases", href: "#use-cases", id: "use-cases" },
  { label: "Pricing", href: "#pricing", id: "pricing" },
] as const;

/** Navigation for standalone pages (pricing, etc.): sections live on the landing page. */
export const SITE_NAV = [
  { label: "Product", href: "/#product", id: "product" },
  { label: "How It Works", href: "/#how-it-works", id: "how-it-works" },
  { label: "Use Cases", href: "/#use-cases", id: "use-cases" },
  { label: "Pricing", href: "/pricing", id: "pricing" },
] as const;

export const SITE_FOOTER_LINKS = [...SITE_NAV, { label: "FAQs", href: "#faq", id: "faq" }] as const;

export const FOOTER_LINKS = [...NAV_LINKS, { label: "FAQs", href: "#faq", id: "faq" }] as const;

export const PRODUCT_FEATURES: { n: string; title: string; text: string; icon: LucideIcon }[] = [
  {
    n: "01",
    title: "Collect registrations",
    text: "Build registration pages, collect attendee information and manage who gets access.",
    icon: UserPlus,
  },
  {
    n: "02",
    title: "Verify attendees",
    text: "Issue unique attendee codes and provide seamless QR-based check-in.",
    icon: ScanLine,
  },
  {
    n: "03",
    title: "Manage attendance",
    text: "Track arrivals, manage registrants and know who actually attended.",
    icon: Activity,
  },
];

export const START_OPTIONS: {
  icon: LucideIcon;
  status: string;
  available: boolean;
  title: string;
  text: string;
}[] = [
  {
    icon: CalendarDays,
    status: "Available now",
    available: true,
    title: "Create an Event",
    text: "Set up your event, build its registration form and share the link. Everything runs inside Check-in.",
  },
  {
    icon: FileSpreadsheet,
    status: "Available now",
    available: true,
    title: "Import Attendees",
    text: "Already have a guest list? Upload a CSV or add attendees manually, and each person gets a unique code.",
  },
  {
    icon: Link2,
    status: "Optional · coming soon",
    available: false,
    title: "Connect an Existing Event",
    text: "Bring in events from EventFlow Tickets or Forms when those connections become available for your account.",
  },
];

export const STEPS: { id: string; title: string; tab: string; text: string; icon: LucideIcon }[] = [
  {
    id: "create",
    tab: "Create your event",
    title: "Create your event",
    text: "Add your event details, choose who can register and build a registration form with the questions you need. No other platform required.",
    icon: CalendarDays,
  },
  {
    id: "share",
    tab: "Share your registration link",
    title: "Share your registration link",
    text: "Send one link by WhatsApp, email or social media. Guests register in under a minute and you see every response land.",
    icon: Share2,
  },
  {
    id: "codes",
    tab: "Attendees receive unique codes",
    title: "Attendees receive unique codes",
    text: "Every confirmed guest gets a personal code. Approve requests first if you want to control exactly who comes.",
    icon: KeyRound,
  },
  {
    id: "qr",
    tab: "Guests get a QR ticket",
    title: "Guests get a QR ticket",
    text: "Each confirmed guest gets a ticket with their own QR code and 8-digit code. They open it on their phone and show it at the entrance.",
    icon: QrCode,
  },
  {
    id: "scan",
    tab: "Scan at the door",
    title: "Scan at the door",
    text: "Your door team scans each guest's QR code with any phone, or types the 8-digit code. Duplicate codes are rejected on the spot.",
    icon: ScanLine,
  },
  {
    id: "track",
    tab: "Track attendance live",
    title: "Track attendance live",
    text: "Watch arrivals roll in as they happen, and know exactly who actually attended.",
    icon: Activity,
  },
];

export type UseCase = {
  id: string;
  title: string;
  icon: LucideIcon;
  /** Optional real photo (e.g. "/images/use-cases/wedding.jpg"). Falls back to the generated scene. */
  photo?: string;
  palette: { from: string; to: string; accent: string; dark?: boolean };
  pass: { event: string; guest: string; category: string; code: string };
  chips: [string, string];
};

export const USE_CASES: UseCase[] = [
  {
    id: "weddings",
    title: "Weddings and private celebrations",
    icon: Heart,
    palette: { from: "#ffd9e2", to: "#fff1dc", accent: "#e11d48" },
    pass: { event: "Chioma & Tunde", guest: "Aunty Ngozi", category: "Family", code: "EF-2026-10482" },
    chips: ["Invitation-only", "Revocable access"],
  },
  {
    id: "conferences",
    title: "Business conferences",
    icon: Briefcase,
    palette: { from: "#d9e2ff", to: "#ece8ff", accent: "#0b0b6e" },
    pass: { event: "Lagos Product Summit", guest: "Amara Okafor", category: "Delegate", code: "EF-2026-83495" },
    chips: ["Unique credentials", "Attendee search"],
  },
  {
    id: "workshops",
    title: "Workshops and training",
    icon: GraduationCap,
    palette: { from: "#d6f5df", to: "#eefad0", accent: "#15803d" },
    pass: { event: "Design Sprint Workshop", guest: "Tolu Adeyemi", category: "Attendee", code: "EF-2026-55120" },
    chips: ["Attendance records", "Manual check-in"],
  },
  {
    id: "church",
    title: "Church and community events",
    icon: Church,
    palette: { from: "#fdecc4", to: "#fde0dc", accent: "#b45309" },
    pass: { event: "Thanksgiving Service", guest: "Bro. Samuel", category: "Member", code: "EF-2026-30871" },
    chips: ["Staff-assisted", "Free for everyone"],
  },
  {
    id: "corporate",
    title: "Corporate gatherings",
    icon: Building2,
    palette: { from: "#dfe6f0", to: "#f2f5f9", accent: "#0b0b6e" },
    pass: { event: "Q3 All-Hands", guest: "David Johnson", category: "Staff", code: "EF-2026-77203" },
    chips: ["Approvals", "Live arrivals"],
  },
  {
    id: "private",
    title: "Private and invitation-only events",
    icon: Lock,
    palette: { from: "#1b1050", to: "#3b1b7a", accent: "#a3e635", dark: true },
    pass: { event: "Launch Dinner", guest: "Guest of Honour", category: "VIP Access", code: "EF-2026-00017" },
    chips: ["Invitation codes", "Approvals"],
  },
  {
    id: "exhibitions",
    title: "Exhibitions and networking events",
    icon: Store,
    palette: { from: "#ffe2cc", to: "#ffd6ec", accent: "#c2410c" },
    pass: { event: "Lagos Expo Day", guest: "Zainab Bello", category: "Exhibitor", code: "EF-2026-64419" },
    chips: ["Guest approval", "Door team ready"],
  },
];

export const ACCESS_FEATURES: { id: string; icon: LucideIcon; title: string; text: string }[] = [
  { id: "invite", icon: Lock, title: "Invitation-only registration", text: "Only guests with your invitation code can register." },
  { id: "approve", icon: CheckCheck, title: "Registration approvals", text: "Review each request before a code is issued." },
  { id: "creds", icon: KeyRound, title: "Unique attendee credentials", text: "Every confirmed guest gets their own code." },
  { id: "revoke", icon: UserX, title: "Revocable access", text: "Revoke a registration and its code stops working instantly." },
  { id: "search", icon: Search, title: "Attendee search", text: "Find anyone on your list in seconds." },
  { id: "manual", icon: Hand, title: "Manual check-in", text: "Check guests in yourself when needed." },
  { id: "staff", icon: ShieldCheck, title: "Staff-assisted verification", text: "Your door team can verify and check in guests." },
];

export const INTEGRATIONS: { icon: LucideIcon; title: string; text: string; kind?: "csv" }[] = [
  { icon: Ticket, title: "EventFlow Tickets", text: "For paid ticket sales, ticket categories, purchases and automatic ticket synchronization." },
  { icon: RectangleEllipsis, title: "EventFlow Forms", text: "For advanced registration forms and form submission synchronization." },
  { icon: FileSpreadsheet, kind: "csv", title: "CSV import", text: "Export your guest list from Google Sheets, Selar, TixAfrica or any ticketing platform, then import the CSV here. Everyone gets their own code." },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "Can I use EventFlow Check-in without EventFlow Tickets?",
    a: "Yes. Check-in does the whole job on its own. Create your event, build a registration page and start collecting attendees. EventFlow Tickets is only needed if you want native paid ticket sales.",
  },
  {
    q: "Do attendees need to download an app?",
    a: "No. Guests register on a web page and get a QR ticket they open on their phone. Your door team scans it in the browser or types the code, so there is nothing to install on either side.",
  },
  {
    q: "Does every attendee get a unique code?",
    a: "Yes. Every confirmed guest gets their own code. Duplicate and revoked codes are rejected at check-in.",
  },
  {
    q: "Can I import existing registrations?",
    a: "Yes. Upload a CSV of your guest list and each person is issued a unique code.",
  },
  {
    q: "Can I manually add attendees?",
    a: "Yes. Add attendees one at a time whenever you need to, and each one gets a unique code.",
  },
  {
    q: "Can I run private or invitation-only events?",
    a: "Yes. Require an invitation code, approve each registration before a code is issued, and revoke access instantly if plans change.",
  },
  {
    q: "Does checking in use another credit?",
    a: "No. One credit covers one attendee, and check-ins are always free.",
  },
  {
    q: "Can my team help attendees check in?",
    a: "Yes. Your door team can search the guest list, verify attendees and check guests in manually.",
  },
];

/* ------------------------------ Pricing page ------------------------------ */

export const FREE_STARTER = {
  credits: 50,
  features: [
    "Create events independently",
    "Custom registration fields",
    "Public registration page",
    "Unique attendee access codes",
    "QR code check-in",
    "Attendee management",
    "Automatic confirmation, reminder and check-in emails",
    "Basic attendance reports",
  ],
};

/** Prices in naira. TODO: confirm with billing before launch. */
export const CREDIT_PACKAGES = [
  { credits: 100, price: 5000, per: 50, popular: false },
  { credits: 250, price: 10000, per: 40, popular: false },
  { credits: 500, price: 17500, per: 35, popular: true },
  { credits: 1000, price: 30000, per: 30, popular: false },
  { credits: 2500, price: 65000, per: 26, popular: false },
] as const;

export const PACKAGE_FEATURES = (credits: number) => [
  `${credits.toLocaleString("en-US")} attendee credits`,
  "Use across any of your events",
  "Credits never expire with a subscription",
  "Resend attendee codes individually",
];

export const PRICING_FAQS: { q: string; a: string }[] = [
  {
    q: "Can I use EventFlow Check-in without EventFlow Tickets?",
    a: "Yes. Standalone events work independently: create an event, collect registrations, issue attendee codes and check guests in without connecting any other EventFlow product.",
  },
  {
    q: "Do I need a monthly subscription?",
    a: "No. Credits are one-time purchases, so there is nothing to renew and no recurring charge.",
  },
  {
    q: "What happens when my credits run out?",
    a: "Attendees who are already confirmed can still check in. To confirm new registrations you add more credits, which you can do at any time.",
  },
  {
    q: "Can I purchase additional credits?",
    a: "Yes. Buy a credit package whenever an event needs more capacity. Your new credits are added to your workspace balance.",
  },
  {
    q: "Can I use my credits for multiple events?",
    a: "Yes. Purchased credits are shared across your workspace and can be allocated to any eligible event.",
  },
  {
    q: "Does checking in an attendee consume another credit?",
    a: "No. A credit covers one confirmed registration. Check-ins, repeated scans and failed verification attempts never use extra credits.",
  },
  {
    q: "Can I import existing registrations?",
    a: "Yes. You can import registrations from a CSV file, or connect an EventFlow source when it is available for your account. Each confirmed attendee uses one credit.",
  },
  {
    q: "Can I manually add attendees?",
    a: "Yes. Organizers can add attendees by hand. Each confirmed attendee uses one credit, like any other registration.",
  },
  {
    q: "Can I manage private and invitation-only events?",
    a: "Yes. Choose open registration, approval required or invitation only, and mark an event private, from the Access & approval step when you create it.",
  },
];