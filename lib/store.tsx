"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "@/lib/session";
import { addDays, TODAY } from "@/lib/format";
import {
  accountById,
  accountPrice,
  orderTotal,
  seedApplications,
  seedBlendRequests,
  seedInvoices,
  seedOrders,
  seedServiceRequests,
  seedStandingOrders,
  type Application,
  type BlendRequest,
  type BlendStatus,
  type Cadence,
  type Invoice,
  type Order,
  type OrderLine,
  type Segment,
  type ServiceKind,
  type ServiceRequest,
  type StandingOrder,
} from "@/lib/data";

type StoreState = {
  orders: Order[];
  standingOrders: StandingOrder[];
  invoices: Invoice[];
  applications: Application[];
  serviceRequests: ServiceRequest[];
  blendRequests: BlendRequest[];
  /** accountId -> productId -> negotiated price (admin overrides). */
  priceOverrides: Record<string, Record<string, number>>;
};

type ApplicationInput = {
  businessName: string;
  segment: Segment;
  city: string;
  contactName: string;
  email: string;
  phone: string;
  monthlyLbs: number;
  message: string;
};

type StoreValue = {
  ready: boolean;

  // --- Buyer-scoped (current session account) ---
  orders: Order[];
  standingOrders: StandingOrder[];
  invoices: Invoice[];
  serviceRequests: ServiceRequest[];
  blendRequests: BlendRequest[];

  // --- Global (operator console) ---
  allOrders: Order[];
  allStandingOrders: StandingOrder[];
  allInvoices: Invoice[];
  applications: Application[];
  allServiceRequests: ServiceRequest[];
  allBlendRequests: BlendRequest[];

  // --- Lookups ---
  orderById: (id: string) => Order | undefined;
  invoiceForOrder: (orderId: string) => Invoice | undefined;
  invoiceAmount: (invoice: Invoice) => number;
  priceFor: (accountId: string, productId: string) => number;
  accountBalance: (accountId: string) => number;

  // --- Buyer mutations ---
  placeOrder: (lines: OrderLine[], buyerId?: string) => Order | undefined;
  createStanding: (
    lines: OrderLine[],
    cadence: Cadence,
    buyerId?: string,
  ) => StandingOrder | undefined;
  reorder: (orderId: string) => Order | undefined;
  toggleStandingOrder: (id: string) => void;
  payInvoice: (id: string) => void;
  requestService: (
    kind: ServiceKind,
    details: string,
    preferredDate: string,
  ) => void;
  requestBlend: (name: string, profile: string) => void;
  submitApplication: (input: ApplicationInput) => void;

  // --- Admin mutations ---
  approveApplication: (id: string) => void;
  declineApplication: (id: string) => void;
  setPrice: (accountId: string, productId: string, price: number) => void;
  advanceOrder: (orderId: string) => void;
  advanceService: (id: string) => void;
  priceBlend: (id: string, quotedPrice: number) => void;
  advanceBlend: (id: string) => void;

  resetDemo: () => void;
};

const STORAGE_KEY = "buunni:store:v3";

const StoreContext = createContext<StoreValue | null>(null);

function seedState(): StoreState {
  return {
    orders: structuredClone(seedOrders),
    standingOrders: structuredClone(seedStandingOrders),
    invoices: structuredClone(seedInvoices),
    applications: structuredClone(seedApplications),
    serviceRequests: structuredClone(seedServiceRequests),
    blendRequests: structuredClone(seedBlendRequests),
    priceOverrides: {},
  };
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 5)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { accountId } = useSession();
  const [state, setState] = useState<StoreState>(seedState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // Merge over seed so new fields are present if an older blob exists.
        setState({ ...seedState(), ...(JSON.parse(raw) as StoreState) });
      }
    } catch {
      // ignore corrupt/unavailable storage; keep seed
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, ready]);

  const priceFor = useCallback(
    (acctId: string, productId: string): number => {
      const override = state.priceOverrides[acctId]?.[productId];
      if (typeof override === "number") return override;
      const account = accountById(acctId);
      return account ? accountPrice(account, productId) : 0;
    },
    [state.priceOverrides],
  );

  // Place a one-time order and auto-generate its net-terms invoice.
  const placeOrder = useCallback(
    (lines: OrderLine[], buyerId?: string): Order | undefined => {
      const account = accountById(accountId);
      if (!account || lines.length === 0) return undefined;

      const newOrderId = newId(`ord-${account.initials.toLowerCase()}`);
      const newInvoiceId = newId(`inv-${account.initials.toLowerCase()}`);

      const newOrder: Order = {
        id: newOrderId,
        accountId: account.id,
        buyerId: buyerId ?? account.primaryBuyerId,
        date: TODAY,
        status: "processing",
        lines,
        invoiceId: newInvoiceId,
      };

      const newInvoice: Invoice = {
        id: newInvoiceId,
        accountId: account.id,
        orderId: newOrderId,
        terms: account.netTerms,
        issueDate: TODAY,
        dueDate: addDays(TODAY, account.netTerms),
        status: "due",
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        invoices: [newInvoice, ...prev.invoices],
      }));

      return newOrder;
    },
    [accountId],
  );

  // Set up a recurring (standing) order. First delivery lands next cadence.
  const createStanding = useCallback(
    (
      lines: OrderLine[],
      cadence: Cadence,
      buyerId?: string,
    ): StandingOrder | undefined => {
      const account = accountById(accountId);
      if (!account || lines.length === 0) return undefined;

      const so: StandingOrder = {
        id: newId("so"),
        accountId: account.id,
        buyerId: buyerId ?? account.primaryBuyerId,
        cadence,
        nextRun: addDays(TODAY, cadence === "weekly" ? 7 : 14),
        status: "active",
        lines,
      };

      setState((prev) => ({
        ...prev,
        standingOrders: [so, ...prev.standingOrders],
      }));

      return so;
    },
    [accountId],
  );

  // Reorder a past order at current negotiated pricing.
  const reorder = useCallback(
    (orderId: string): Order | undefined => {
      const account = accountById(accountId);
      const source = state.orders.find((o) => o.id === orderId);
      if (!account || !source) return undefined;
      const lines: OrderLine[] = source.lines.map((l) => ({
        productId: l.productId,
        qty: l.qty,
        unitPrice: priceFor(account.id, l.productId),
      }));
      return placeOrder(lines, source.buyerId);
    },
    [accountId, state.orders, priceFor, placeOrder],
  );

  const toggleStandingOrder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      standingOrders: prev.standingOrders.map((so) =>
        so.id === id
          ? { ...so, status: so.status === "active" ? "paused" : "active" }
          : so,
      ),
    }));
  }, []);

  const payInvoice = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) =>
        inv.id === id ? { ...inv, status: "paid" } : inv,
      ),
    }));
  }, []);

  const requestService = useCallback(
    (kind: ServiceKind, details: string, preferredDate: string) => {
      const account = accountById(accountId);
      if (!account) return;
      const req: ServiceRequest = {
        id: newId("svc"),
        accountId: account.id,
        buyerId: account.primaryBuyerId,
        kind,
        details,
        preferredDate,
        status: "requested",
        createdAt: TODAY,
      };
      setState((prev) => ({
        ...prev,
        serviceRequests: [req, ...prev.serviceRequests],
      }));
    },
    [accountId],
  );

  const requestBlend = useCallback(
    (name: string, profile: string) => {
      const account = accountById(accountId);
      if (!account) return;
      const req: BlendRequest = {
        id: newId("bl"),
        accountId: account.id,
        buyerId: account.primaryBuyerId,
        name,
        profile,
        quotedPrice: null,
        status: "requested",
        createdAt: TODAY,
      };
      setState((prev) => ({
        ...prev,
        blendRequests: [req, ...prev.blendRequests],
      }));
    },
    [accountId],
  );

  const submitApplication = useCallback((input: ApplicationInput) => {
    const app: Application = {
      id: newId("app"),
      ...input,
      status: "pending",
      submittedAt: TODAY,
    };
    setState((prev) => ({
      ...prev,
      applications: [app, ...prev.applications],
    }));
  }, []);

  const approveApplication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, status: "approved" } : a,
      ),
    }));
  }, []);

  const declineApplication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, status: "declined" } : a,
      ),
    }));
  }, []);

  const setPrice = useCallback(
    (acctId: string, productId: string, price: number) => {
      setState((prev) => ({
        ...prev,
        priceOverrides: {
          ...prev.priceOverrides,
          [acctId]: { ...prev.priceOverrides[acctId], [productId]: price },
        },
      }));
    },
    [],
  );

  const advanceOrder = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.status === "processing"
          ? { ...o, status: "delivered" }
          : o,
      ),
    }));
  }, []);

  const advanceService = useCallback((id: string) => {
    const next: Record<string, ServiceRequest["status"]> = {
      requested: "scheduled",
      scheduled: "completed",
      completed: "completed",
    };
    setState((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((s) =>
        s.id === id ? { ...s, status: next[s.status] } : s,
      ),
    }));
  }, []);

  const priceBlend = useCallback((id: string, quotedPrice: number) => {
    setState((prev) => ({
      ...prev,
      blendRequests: prev.blendRequests.map((b) =>
        b.id === id ? { ...b, quotedPrice, status: "priced" } : b,
      ),
    }));
  }, []);

  const advanceBlend = useCallback((id: string) => {
    const next: Record<BlendStatus, BlendStatus> = {
      requested: "sampling",
      sampling: "priced",
      priced: "approved",
      approved: "approved",
    };
    setState((prev) => ({
      ...prev,
      blendRequests: prev.blendRequests.map((b) =>
        b.id === id ? { ...b, status: next[b.status] } : b,
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => setState(seedState()), []);

  const value = useMemo<StoreValue>(() => {
    const invoiceAmount = (invoice: Invoice) => {
      const order = state.orders.find((o) => o.id === invoice.orderId);
      return order ? orderTotal(order) : 0;
    };
    const accountBalance = (acctId: string) =>
      state.invoices
        .filter((i) => i.accountId === acctId && i.status !== "paid")
        .reduce((sum, i) => sum + invoiceAmount(i), 0);

    return {
      ready,
      // Buyer-scoped
      orders: state.orders.filter((o) => o.accountId === accountId),
      standingOrders: state.standingOrders.filter(
        (so) => so.accountId === accountId,
      ),
      invoices: state.invoices.filter((i) => i.accountId === accountId),
      serviceRequests: state.serviceRequests.filter(
        (s) => s.accountId === accountId,
      ),
      blendRequests: state.blendRequests.filter(
        (b) => b.accountId === accountId,
      ),
      // Global
      allOrders: state.orders,
      allStandingOrders: state.standingOrders,
      allInvoices: state.invoices,
      applications: state.applications,
      allServiceRequests: state.serviceRequests,
      allBlendRequests: state.blendRequests,
      // Lookups
      orderById: (id: string) => state.orders.find((o) => o.id === id),
      invoiceForOrder: (orderId: string) =>
        state.invoices.find((i) => i.orderId === orderId),
      invoiceAmount,
      priceFor,
      accountBalance,
      // Mutations
      placeOrder,
      createStanding,
      reorder,
      toggleStandingOrder,
      payInvoice,
      requestService,
      requestBlend,
      submitApplication,
      approveApplication,
      declineApplication,
      setPrice,
      advanceOrder,
      advanceService,
      priceBlend,
      advanceBlend,
      resetDemo,
    };
  }, [
    state,
    accountId,
    ready,
    priceFor,
    placeOrder,
    createStanding,
    reorder,
    toggleStandingOrder,
    payInvoice,
    requestService,
    requestBlend,
    submitApplication,
    approveApplication,
    declineApplication,
    setPrice,
    advanceOrder,
    advanceService,
    priceBlend,
    advanceBlend,
    resetDemo,
  ]);

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
