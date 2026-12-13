// Project: Inkwell
// Location: frontend/src/lib/walletTypes.ts
// Purpose: The shapes of the information the backend sends for a writer's wallet,
// membership tiers, and the admin payment screens (see API.md). All money is in
// US dollar cents.

import type { Tier } from "./money";

export type Wallet = {
  currency: "USD";
  availableCents: number;
  lifetimeEarnedCents: number;
  minPayoutCents: number;
  pendingPayout: {
    id: string;
    amountCents: number;
    method: string;
    createdAt: string;
  } | null;
};

export type LedgerEntry = {
  id: string;
  type: string;
  amountCents: number;
  note: string | null;
  createdAt: string;
};

export type PayoutMethod = "MPESA" | "BANK_TRANSFER" | "PAYPAL" | "OTHER";
export type PayoutStatus = "PENDING" | "PAID" | "REJECTED";

export type MyPayout = {
  id: string;
  amountCents: number;
  method: PayoutMethod;
  status: PayoutStatus;
  handledNote: string | null;
  createdAt: string;
  handledAt: string | null;
};

export type MyTier = Tier & { activeMembers: number };

export type PaymentSettings = {
  kesPerUsd: number | null;
  premiumPriceCents: number;
  platformFeePercent: number;
};

export type PaymentsSummary = {
  currency: "USD";
  grossCents: number;
  byPurpose: { purpose: string; payments: number; grossCents: number }[];
  writerEarnedCents: number;
  platformRevenueCents: number;
  owedToWritersCents: number;
  pendingPayouts: { count: number; amountCents: number };
};

export type AdminPayout = {
  id: string;
  amountCents: number;
  method: PayoutMethod;
  details: string;
  status: PayoutStatus;
  handledNote: string | null;
  createdAt: string;
  handledAt: string | null;
  user: { id: string; username: string; displayName: string; email: string };
  handledBy: { id: string; username: string } | null;
};

export type AdminPaymentRow = {
  id: string;
  providerRef: string;
  provider: string;
  purpose: string;
  amountCents: number;
  currency: "USD" | "KES";
  usdCents: number;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  failureNote: string | null;
  createdAt: string;
  completedAt: string | null;
  user: { id: string; username: string };
};

// Location: frontend/src/lib/walletTypes.ts
// End of file: walletTypes.ts
