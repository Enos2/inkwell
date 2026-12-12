// Project: Inkwell
// Location: frontend/src/lib/money.ts
// Purpose: Money helpers and the shapes of payment information. Every price on
// Inkwell is saved in US dollar cents. Readers can pay in US dollars or Kenyan
// shillings (KES), converted with the rate the Super Admin sets. The conversion
// functions follow exactly the same rules as the backend (so the price shown is
// the price charged): shillings round UP when charging and DOWN when converting
// back.

import type { Person } from "./types";

export type Currency = "USD" | "KES";

export type GiftType = {
  id: string;
  name: string;
  emoji: string;
  priceCents: number;
  isActive: boolean;
};

export type PaymentConfig = {
  paymentsEnabled: boolean;
  sandbox: boolean;
  currencies: { code: Currency; available: boolean }[];
  kesPerUsd: number | null;
  tips: { minUsdCents: number; maxUsdCents: number };
  premium: { priceCents: number; days: number };
  membershipDays: number;
  writerSharePercent: number;
  giftTypes: GiftType[];
};

export type Tier = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  isActive: boolean;
};

// What the backend answers when a payment is started.
export type CheckoutReply = {
  payment: {
    reference: string;
    purpose: "TIP" | "GIFT" | "MEMBERSHIP" | "PREMIUM";
    amountCents: number;
    currency: Currency;
    usdCents: number;
  };
  checkoutUrl: string | null;
  sandbox: boolean;
};

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export type PaymentItem = {
  id: string;
  providerRef: string;
  purpose: "TIP" | "GIFT" | "MEMBERSHIP" | "PREMIUM";
  amountCents: number;
  currency: Currency;
  usdCents: number;
  status: PaymentStatus;
  createdAt: string;
  completedAt: string | null;
};

export type MembershipItem = {
  id: string;
  status: string;
  startedAt: string;
  endsAt: string | null;
  isActive: boolean;
  tier: {
    id: string;
    name: string;
    priceCents: number;
    currency: string;
    isActive: boolean;
    writer: Person;
  };
};

// US dollar cents to the amount to charge in the chosen currency.
export function usdToCharge(
  usdCents: number,
  currency: Currency,
  kesPerUsd: number | null
): number {
  if (currency === "USD" || !kesPerUsd) return usdCents;
  return Math.ceil(usdCents * kesPerUsd);
}

// An amount in the chosen currency to US dollar cents.
export function chargeToUsd(
  amountCents: number,
  currency: Currency,
  kesPerUsd: number | null
): number {
  if (currency === "USD" || !kesPerUsd) return amountCents;
  return Math.floor(amountCents / kesPerUsd);
}

export function formatMoney(cents: number, currency: Currency): string {
  const major = (cents / 100).toFixed(2);
  if (currency === "USD") return `$${major}`;
  const [whole, fraction] = major.split(".");
  return `KES ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${fraction}`;
}

// Turns what a person typed ("5", "5.5", "1200.00") into cents, or null when it
// is not a valid amount.
export function parseAmountToCents(text: string): number | null {
  const cleaned = text.trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(parseFloat(cleaned) * 100);
  return cents > 0 ? cents : null;
}

// What to do once the backend has started a payment: send the person to the
// payment page (live mode), show the test-payment box (sandbox mode), or stop
// because the reply holds neither.
export type NextStep =
  | { kind: "redirect"; url: string }
  | { kind: "sandbox" }
  | { kind: "unknown" };

export function nextStep(reply: CheckoutReply): NextStep {
  if (reply.checkoutUrl) return { kind: "redirect", url: reply.checkoutUrl };
  if (reply.sandbox) return { kind: "sandbox" };
  return { kind: "unknown" };
}

// True when a saved date is still in the future (for example Premium that has not
// ended yet).
export function isInFuture(iso: string | null): boolean {
  return iso !== null && new Date(iso).getTime() > Date.now();
}

export const PURPOSE_LABELS: Record<PaymentItem["purpose"], string> = {
  TIP: "Tip",
  GIFT: "Gift",
  MEMBERSHIP: "Membership",
  PREMIUM: "Premium",
};

// Location: frontend/src/lib/money.ts
// End of file: money.ts
