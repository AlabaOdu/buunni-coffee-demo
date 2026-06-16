// Mock data for the Buunni wholesale portal demo.
// Reference data (accounts, products, buyers) is read-only.
// Orders, standing orders, and invoices are the seed for the mutable store
// in lib/store.tsx. No real backend; structured so it could later swap to
// Supabase/Stripe.

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export type AccountType = "cafe" | "grocer" | "roaster";
export type NetTerms = 15 | 30;

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  initials: string;
  city: string;
  netTerms: NetTerms;
  memberSince: string; // ISO date
  primaryBuyerId: string;
  /** Negotiated wholesale price per product id (per 5 lb bag). */
  pricing: Record<string, number>;
};

export type ProductFormat = "Whole bean" | "Ground";

export type Product = {
  id: string;
  name: string;
  origin: string;
  roast: string;
  format: ProductFormat;
  size: string;
  /** List / suggested price per 5 lb bag, struck through against negotiated. */
  listPrice: number;
  notes: string;
};

export type BuyerRole =
  | "Owner"
  | "Café Manager"
  | "Operations"
  | "Barista Lead"
  | "Store Manager"
  | "Buyer";

export type Buyer = {
  id: string;
  accountId: string;
  name: string;
  role: BuyerRole;
  email: string;
  lastActive: string; // ISO date
};

export type OrderStatus = "delivered" | "processing" | "scheduled";

export type OrderLine = {
  productId: string;
  qty: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  accountId: string;
  buyerId: string;
  date: string; // ISO date placed
  status: OrderStatus;
  lines: OrderLine[];
  invoiceId: string | null;
};

export type Cadence = "weekly" | "biweekly";
export type StandingStatus = "active" | "paused";

export type StandingOrder = {
  id: string;
  accountId: string;
  buyerId: string;
  cadence: Cadence;
  nextRun: string; // ISO date
  status: StandingStatus;
  lines: OrderLine[];
};

export type InvoiceStatus = "paid" | "due" | "overdue";

export type Invoice = {
  id: string;
  accountId: string;
  orderId: string;
  terms: NetTerms;
  issueDate: string; // ISO date
  dueDate: string; // ISO date
  status: InvoiceStatus;
};

// ----------------------------------------------------------------------------
// Products (Buunni beans, sold wholesale by the 5 lb bag)
// ----------------------------------------------------------------------------

export const products: Product[] = [
  {
    id: "p-yirg",
    name: "Yirgacheffe",
    origin: "Gedeo Zone, Ethiopia",
    roast: "Light",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 96,
    notes: "Floral, bergamot, stone fruit. Single origin.",
  },
  {
    id: "p-sidamo",
    name: "Sidamo",
    origin: "Sidama, Ethiopia",
    roast: "Medium",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 92,
    notes: "Berry, citrus, soft cocoa finish.",
  },
  {
    id: "p-harrar",
    name: "Harrar",
    origin: "Eastern Highlands, Ethiopia",
    roast: "Medium-dark",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 98,
    notes: "Wild blueberry, dark chocolate, full body.",
  },
  {
    id: "p-limu",
    name: "Limu",
    origin: "Oromia, Ethiopia",
    roast: "Medium",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 90,
    notes: "Balanced, winey, clean acidity.",
  },
  {
    id: "p-esp-wb",
    name: "Buunni Espresso Blend",
    origin: "Ethiopia blend",
    roast: "Dark",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 88,
    notes: "Syrupy, cocoa, dried fig. The café workhorse.",
  },
  {
    id: "p-esp-gr",
    name: "Buunni Espresso Blend",
    origin: "Ethiopia blend",
    roast: "Dark",
    format: "Ground",
    size: "5 lb",
    listPrice: 88,
    notes: "Ground for espresso. Same blend, ready to pull.",
  },
  {
    id: "p-house",
    name: "House Blend",
    origin: "Ethiopia blend",
    roast: "Medium",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 84,
    notes: "Round, approachable, all-day drip.",
  },
  {
    id: "p-decaf",
    name: "Decaf Sidamo",
    origin: "Sidama, Ethiopia",
    roast: "Medium",
    format: "Whole bean",
    size: "5 lb",
    listPrice: 102,
    notes: "Swiss Water decaf. Smooth, no bitterness.",
  },
];

export const productById = (id: string): Product | undefined =>
  products.find((p) => p.id === id);

// ----------------------------------------------------------------------------
// Accounts (Buunni's wholesale customers) with negotiated pricing
// ----------------------------------------------------------------------------

export const accounts: Account[] = [
  {
    id: "acc-sweetleaf",
    name: "Sweetleaf Café",
    type: "cafe",
    initials: "SL",
    city: "Long Island City, NY",
    netTerms: 30,
    memberSince: "2023-02-14",
    primaryBuyerId: "b-sl-1",
    // Deepest discount — highest volume account.
    pricing: {
      "p-yirg": 62,
      "p-sidamo": 59,
      "p-harrar": 64,
      "p-limu": 58,
      "p-esp-wb": 56,
      "p-esp-gr": 56,
      "p-house": 53,
      "p-decaf": 67,
    },
  },
  {
    id: "acc-variety",
    name: "Variety Coffee",
    type: "roaster",
    initials: "VC",
    city: "Williamsburg, NY",
    netTerms: 15,
    memberSince: "2024-06-03",
    primaryBuyerId: "b-vc-1",
    pricing: {
      "p-yirg": 67,
      "p-sidamo": 64,
      "p-harrar": 69,
      "p-limu": 63,
      "p-esp-wb": 61,
      "p-esp-gr": 61,
      "p-house": 58,
      "p-decaf": 72,
    },
  },
  {
    id: "acc-fortgreene",
    name: "Fort Greene Provisions",
    type: "grocer",
    initials: "FG",
    city: "Fort Greene, NY",
    netTerms: 30,
    memberSince: "2025-01-22",
    primaryBuyerId: "b-fg-1",
    // Lighter discount — smaller grocery account.
    pricing: {
      "p-yirg": 74,
      "p-sidamo": 71,
      "p-harrar": 76,
      "p-limu": 70,
      "p-esp-wb": 68,
      "p-esp-gr": 68,
      "p-house": 65,
      "p-decaf": 79,
    },
  },
];

export const accountById = (id: string | null): Account | undefined =>
  accounts.find((a) => a.id === id);

export const accountPrice = (account: Account, productId: string): number =>
  account.pricing[productId] ?? productById(productId)?.listPrice ?? 0;

// ----------------------------------------------------------------------------
// Buyers (multiple per account)
// ----------------------------------------------------------------------------

export const buyers: Buyer[] = [
  // Sweetleaf
  {
    id: "b-sl-1",
    accountId: "acc-sweetleaf",
    name: "Mara Okafor",
    role: "Owner",
    email: "mara@sweetleaf.cafe",
    lastActive: "2026-06-15",
  },
  {
    id: "b-sl-2",
    accountId: "acc-sweetleaf",
    name: "Devon Reyes",
    role: "Café Manager",
    email: "devon@sweetleaf.cafe",
    lastActive: "2026-06-13",
  },
  {
    id: "b-sl-3",
    accountId: "acc-sweetleaf",
    name: "Priya Nair",
    role: "Barista Lead",
    email: "priya@sweetleaf.cafe",
    lastActive: "2026-06-10",
  },
  // Variety
  {
    id: "b-vc-1",
    accountId: "acc-variety",
    name: "Sam Whitfield",
    role: "Owner",
    email: "sam@varietycoffee.com",
    lastActive: "2026-06-14",
  },
  {
    id: "b-vc-2",
    accountId: "acc-variety",
    name: "Lena Cho",
    role: "Operations",
    email: "lena@varietycoffee.com",
    lastActive: "2026-06-12",
  },
  // Fort Greene
  {
    id: "b-fg-1",
    accountId: "acc-fortgreene",
    name: "Tomás Herrera",
    role: "Buyer",
    email: "tomas@fgprovisions.com",
    lastActive: "2026-06-11",
  },
  {
    id: "b-fg-2",
    accountId: "acc-fortgreene",
    name: "Grace Lin",
    role: "Store Manager",
    email: "grace@fgprovisions.com",
    lastActive: "2026-06-09",
  },
];

export const buyerById = (id: string): Buyer | undefined =>
  buyers.find((b) => b.id === id);

export const buyersForAccount = (accountId: string): Buyer[] =>
  buyers.filter((b) => b.accountId === accountId);

// ----------------------------------------------------------------------------
// Seed orders (delivered history per account)
// ----------------------------------------------------------------------------

export const seedOrders: Order[] = [
  // --- Sweetleaf (Net 30) ---
  {
    id: "ord-sl-1001",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-1",
    date: "2026-03-04",
    status: "delivered",
    invoiceId: "inv-sl-1001",
    lines: [
      { productId: "p-yirg", qty: 6, unitPrice: 62 },
      { productId: "p-esp-wb", qty: 10, unitPrice: 56 },
      { productId: "p-house", qty: 8, unitPrice: 53 },
    ],
  },
  {
    id: "ord-sl-1002",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-2",
    date: "2026-04-08",
    status: "delivered",
    invoiceId: "inv-sl-1002",
    lines: [
      { productId: "p-sidamo", qty: 8, unitPrice: 59 },
      { productId: "p-esp-gr", qty: 6, unitPrice: 56 },
    ],
  },
  {
    id: "ord-sl-1003",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-2",
    date: "2026-04-30",
    status: "delivered",
    invoiceId: "inv-sl-1003",
    lines: [
      { productId: "p-yirg", qty: 6, unitPrice: 62 },
      { productId: "p-esp-wb", qty: 10, unitPrice: 56 },
      { productId: "p-decaf", qty: 3, unitPrice: 67 },
    ],
  },
  {
    id: "ord-sl-1004",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-1",
    date: "2026-05-28",
    status: "delivered",
    invoiceId: "inv-sl-1004",
    lines: [
      { productId: "p-house", qty: 10, unitPrice: 53 },
      { productId: "p-harrar", qty: 4, unitPrice: 64 },
    ],
  },
  {
    id: "ord-sl-1005",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-3",
    date: "2026-06-10",
    status: "delivered",
    invoiceId: "inv-sl-1005",
    lines: [
      { productId: "p-esp-wb", qty: 12, unitPrice: 56 },
      { productId: "p-yirg", qty: 6, unitPrice: 62 },
    ],
  },

  // --- Variety Coffee (Net 15) ---
  {
    id: "ord-vc-2001",
    accountId: "acc-variety",
    buyerId: "b-vc-1",
    date: "2026-04-15",
    status: "delivered",
    invoiceId: "inv-vc-2001",
    lines: [
      { productId: "p-esp-wb", qty: 8, unitPrice: 61 },
      { productId: "p-harrar", qty: 4, unitPrice: 69 },
      { productId: "p-yirg", qty: 4, unitPrice: 67 },
    ],
  },
  {
    id: "ord-vc-2002",
    accountId: "acc-variety",
    buyerId: "b-vc-2",
    date: "2026-05-12",
    status: "delivered",
    invoiceId: "inv-vc-2002",
    lines: [
      { productId: "p-esp-wb", qty: 8, unitPrice: 61 },
      { productId: "p-sidamo", qty: 6, unitPrice: 64 },
    ],
  },
  {
    id: "ord-vc-2003",
    accountId: "acc-variety",
    buyerId: "b-vc-1",
    date: "2026-05-30",
    status: "delivered",
    invoiceId: "inv-vc-2003",
    lines: [
      { productId: "p-esp-wb", qty: 10, unitPrice: 61 },
      { productId: "p-harrar", qty: 4, unitPrice: 69 },
    ],
  },
  {
    id: "ord-vc-2004",
    accountId: "acc-variety",
    buyerId: "b-vc-2",
    date: "2026-06-09",
    status: "delivered",
    invoiceId: "inv-vc-2004",
    lines: [
      { productId: "p-yirg", qty: 4, unitPrice: 67 },
      { productId: "p-limu", qty: 4, unitPrice: 63 },
    ],
  },

  // --- Fort Greene Provisions (Net 30) ---
  {
    id: "ord-fg-3001",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-1",
    date: "2026-03-20",
    status: "delivered",
    invoiceId: "inv-fg-3001",
    lines: [
      { productId: "p-house", qty: 6, unitPrice: 65 },
      { productId: "p-decaf", qty: 2, unitPrice: 79 },
      { productId: "p-sidamo", qty: 4, unitPrice: 71 },
    ],
  },
  {
    id: "ord-fg-3002",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-2",
    date: "2026-04-25",
    status: "delivered",
    invoiceId: "inv-fg-3002",
    lines: [
      { productId: "p-house", qty: 8, unitPrice: 65 },
      { productId: "p-yirg", qty: 2, unitPrice: 74 },
    ],
  },
  {
    id: "ord-fg-3003",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-1",
    date: "2026-05-08",
    status: "delivered",
    invoiceId: "inv-fg-3003",
    lines: [
      { productId: "p-house", qty: 6, unitPrice: 65 },
      { productId: "p-decaf", qty: 2, unitPrice: 79 },
    ],
  },
  {
    id: "ord-fg-3004",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-2",
    date: "2026-06-05",
    status: "delivered",
    invoiceId: "inv-fg-3004",
    lines: [
      { productId: "p-limu", qty: 4, unitPrice: 70 },
      { productId: "p-harrar", qty: 2, unitPrice: 76 },
    ],
  },
];

// ----------------------------------------------------------------------------
// Seed invoices (auto-generated from orders; mix of paid/due/overdue)
// Relative to TODAY = 2026-06-16.
// ----------------------------------------------------------------------------

export const seedInvoices: Invoice[] = [
  // Sweetleaf (Net 30)
  { id: "inv-sl-1001", accountId: "acc-sweetleaf", orderId: "ord-sl-1001", terms: 30, issueDate: "2026-03-04", dueDate: "2026-04-03", status: "paid" },
  { id: "inv-sl-1002", accountId: "acc-sweetleaf", orderId: "ord-sl-1002", terms: 30, issueDate: "2026-04-08", dueDate: "2026-05-08", status: "paid" },
  { id: "inv-sl-1003", accountId: "acc-sweetleaf", orderId: "ord-sl-1003", terms: 30, issueDate: "2026-04-30", dueDate: "2026-05-30", status: "overdue" },
  { id: "inv-sl-1004", accountId: "acc-sweetleaf", orderId: "ord-sl-1004", terms: 30, issueDate: "2026-05-28", dueDate: "2026-06-27", status: "due" },
  { id: "inv-sl-1005", accountId: "acc-sweetleaf", orderId: "ord-sl-1005", terms: 30, issueDate: "2026-06-10", dueDate: "2026-07-10", status: "due" },

  // Variety (Net 15)
  { id: "inv-vc-2001", accountId: "acc-variety", orderId: "ord-vc-2001", terms: 15, issueDate: "2026-04-15", dueDate: "2026-04-30", status: "paid" },
  { id: "inv-vc-2002", accountId: "acc-variety", orderId: "ord-vc-2002", terms: 15, issueDate: "2026-05-12", dueDate: "2026-05-27", status: "paid" },
  { id: "inv-vc-2003", accountId: "acc-variety", orderId: "ord-vc-2003", terms: 15, issueDate: "2026-05-30", dueDate: "2026-06-14", status: "overdue" },
  { id: "inv-vc-2004", accountId: "acc-variety", orderId: "ord-vc-2004", terms: 15, issueDate: "2026-06-09", dueDate: "2026-06-24", status: "due" },

  // Fort Greene (Net 30)
  { id: "inv-fg-3001", accountId: "acc-fortgreene", orderId: "ord-fg-3001", terms: 30, issueDate: "2026-03-20", dueDate: "2026-04-19", status: "paid" },
  { id: "inv-fg-3002", accountId: "acc-fortgreene", orderId: "ord-fg-3002", terms: 30, issueDate: "2026-04-25", dueDate: "2026-05-25", status: "paid" },
  { id: "inv-fg-3003", accountId: "acc-fortgreene", orderId: "ord-fg-3003", terms: 30, issueDate: "2026-05-08", dueDate: "2026-06-07", status: "overdue" },
  { id: "inv-fg-3004", accountId: "acc-fortgreene", orderId: "ord-fg-3004", terms: 30, issueDate: "2026-06-05", dueDate: "2026-07-05", status: "due" },
];

// ----------------------------------------------------------------------------
// Seed standing orders
// ----------------------------------------------------------------------------

export const seedStandingOrders: StandingOrder[] = [
  {
    id: "so-sl-1",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-1",
    cadence: "biweekly",
    nextRun: "2026-06-22",
    status: "active",
    lines: [
      { productId: "p-esp-wb", qty: 10, unitPrice: 56 },
      { productId: "p-yirg", qty: 6, unitPrice: 62 },
      { productId: "p-house", qty: 8, unitPrice: 53 },
    ],
  },
  {
    id: "so-sl-2",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-2",
    cadence: "weekly",
    nextRun: "2026-06-18",
    status: "paused",
    lines: [{ productId: "p-sidamo", qty: 4, unitPrice: 59 }],
  },
  {
    id: "so-vc-1",
    accountId: "acc-variety",
    buyerId: "b-vc-1",
    cadence: "weekly",
    nextRun: "2026-06-19",
    status: "active",
    lines: [
      { productId: "p-esp-wb", qty: 8, unitPrice: 61 },
      { productId: "p-harrar", qty: 4, unitPrice: 69 },
    ],
  },
  {
    id: "so-fg-1",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-1",
    cadence: "biweekly",
    nextRun: "2026-06-25",
    status: "active",
    lines: [
      { productId: "p-house", qty: 6, unitPrice: 65 },
      { productId: "p-decaf", qty: 2, unitPrice: 79 },
    ],
  },
];

// ----------------------------------------------------------------------------
// Derived helpers
// ----------------------------------------------------------------------------

export const lineTotal = (line: OrderLine): number => line.qty * line.unitPrice;

export const orderTotal = (order: Order): number =>
  order.lines.reduce((sum, l) => sum + lineTotal(l), 0);

export const standingTotal = (so: StandingOrder): number =>
  so.lines.reduce((sum, l) => sum + lineTotal(l), 0);

/** Total bag count on an order or standing order. */
export const totalBags = (lines: OrderLine[]): number =>
  lines.reduce((sum, l) => sum + l.qty, 0);

// ----------------------------------------------------------------------------
// Wholesale applications (the "Inquire Now" flow the portal replaces)
// ----------------------------------------------------------------------------

export type Segment =
  | "cafe"
  | "grocer"
  | "roaster"
  | "hotel"
  | "restaurant"
  | "office";

export const segmentLabel: Record<Segment, string> = {
  cafe: "Café",
  grocer: "Grocer",
  roaster: "Roaster",
  hotel: "Hotel",
  restaurant: "Restaurant",
  office: "Office",
};

export type ApplicationStatus = "pending" | "approved" | "declined";

export type Application = {
  id: string;
  businessName: string;
  segment: Segment;
  city: string;
  contactName: string;
  email: string;
  phone: string;
  monthlyLbs: number;
  message: string;
  status: ApplicationStatus;
  submittedAt: string; // ISO date
};

export const seedApplications: Application[] = [
  {
    id: "app-1001",
    businessName: "Greenpoint Coffee House",
    segment: "cafe",
    city: "Greenpoint, NY",
    contactName: "Nadia Brooks",
    email: "nadia@greenpointcoffee.com",
    phone: "718-555-0142",
    monthlyLbs: 80,
    message:
      "Opening a second location and want a single-origin Ethiopian for the pour-over bar. Looking for weekly delivery.",
    status: "pending",
    submittedAt: "2026-06-13",
  },
  {
    id: "app-1002",
    businessName: "The Wythe Hotel",
    segment: "hotel",
    city: "Williamsburg, NY",
    contactName: "Marcus Feld",
    email: "fnb@wythehotel.com",
    phone: "718-555-0199",
    monthlyLbs: 60,
    message:
      "Need a house blend for in-room and lobby service, plus barista training for the F&B team.",
    status: "pending",
    submittedAt: "2026-06-14",
  },
  {
    id: "app-1003",
    businessName: "Lentil Press Offices",
    segment: "office",
    city: "Flatiron, NY",
    contactName: "Dana Quist",
    email: "ops@lentilpress.com",
    phone: "212-555-0177",
    monthlyLbs: 25,
    message:
      "Office of 120. Want ground espresso for the pantry machines on a biweekly standing order.",
    status: "pending",
    submittedAt: "2026-06-15",
  },
];

// ----------------------------------------------------------------------------
// Service requests (training, equipment support, catering)
// ----------------------------------------------------------------------------

export type ServiceKind = "training" | "support" | "catering";
export type ServiceStatus = "requested" | "scheduled" | "completed";

export const serviceLabel: Record<ServiceKind, string> = {
  training: "Staff training",
  support: "Equipment service",
  catering: "Coffee catering",
};

export type ServiceRequest = {
  id: string;
  accountId: string;
  buyerId: string;
  kind: ServiceKind;
  details: string;
  preferredDate: string; // ISO date
  status: ServiceStatus;
  createdAt: string; // ISO date
};

export const seedServiceRequests: ServiceRequest[] = [
  {
    id: "svc-2001",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-3",
    kind: "training",
    details: "Latte art refresher for three new baristas.",
    preferredDate: "2026-06-24",
    status: "scheduled",
    createdAt: "2026-06-10",
  },
  {
    id: "svc-2002",
    accountId: "acc-variety",
    buyerId: "b-vc-2",
    kind: "support",
    details: "Grinder calibration and burr check on the main espresso bar.",
    preferredDate: "2026-06-20",
    status: "requested",
    createdAt: "2026-06-13",
  },
  {
    id: "svc-2003",
    accountId: "acc-fortgreene",
    buyerId: "b-fg-2",
    kind: "catering",
    details:
      "Pop-up coffee cart with a trained barista for our store anniversary, about 150 guests.",
    preferredDate: "2026-07-02",
    status: "requested",
    createdAt: "2026-06-14",
  },
];

// ----------------------------------------------------------------------------
// Custom blend requests
// ----------------------------------------------------------------------------

export type BlendStatus = "requested" | "sampling" | "priced" | "approved";

export const blendStatusLabel: Record<BlendStatus, string> = {
  requested: "Requested",
  sampling: "Sampling",
  priced: "Priced",
  approved: "Approved",
};

export type BlendRequest = {
  id: string;
  accountId: string;
  buyerId: string;
  name: string;
  profile: string;
  quotedPrice: number | null; // per 5 lb bag once priced
  status: BlendStatus;
  createdAt: string; // ISO date
};

export const seedBlendRequests: BlendRequest[] = [
  {
    id: "bl-3001",
    accountId: "acc-sweetleaf",
    buyerId: "b-sl-1",
    name: "Sweetleaf Morning",
    profile: "Low-acid, chocolatey, comforting all-day drip for regulars.",
    quotedPrice: 57,
    status: "priced",
    createdAt: "2026-05-30",
  },
  {
    id: "bl-3002",
    accountId: "acc-variety",
    buyerId: "b-vc-1",
    name: "LES Espresso",
    profile: "Bold, syrupy, dark cocoa. Built for a high-volume espresso bar.",
    quotedPrice: null,
    status: "requested",
    createdAt: "2026-06-12",
  },
];
