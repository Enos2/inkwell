// Project: Inkwell
// Location: frontend/src/lib/payout.ts
// Purpose: Checks a payout request before it is sent, using the same rules as the
// backend so people get an instant, clear message: the amount must be at least the
// minimum and no more than the balance, the payout details need 5 to 200
// characters, and for M-Pesa they must be a phone number like +254712345678.

import { parseAmountToCents } from "./money";
import type { PayoutMethod } from "./walletTypes";

export const PAYOUT_METHODS: readonly (readonly [PayoutMethod, string])[] = [
  ["MPESA", "M-Pesa (phone number)"],
  ["BANK_TRANSFER", "Bank transfer (account details)"],
  ["PAYPAL", "PayPal (email address)"],
  ["OTHER", "Other (explain how to pay you)"],
];

export function validatePayout(input: {
  amountText: string;
  method: PayoutMethod;
  details: string;
  availableCents: number;
  minCents: number;
}): { error: string | null; amountCents: number | null } {
  const amountCents = parseAmountToCents(input.amountText);
  if (amountCents === null) {
    return { error: "Enter an amount like 25 or 25.50.", amountCents: null };
  }
  if (amountCents < input.minCents) {
    return {
      error: `The smallest payout is $${(input.minCents / 100).toFixed(2)}.`,
      amountCents: null,
    };
  }
  if (amountCents > input.availableCents) {
    return { error: "That is more than your available balance.", amountCents: null };
  }

  const details = input.details.trim();
  if (details.length < 5 || details.length > 200) {
    return {
      error: "Tell us where to send the money (5 to 200 characters).",
      amountCents: null,
    };
  }
  if (input.method === "MPESA" && !/^\+?\d{9,15}$/.test(details.replace(/\s/g, ""))) {
    return {
      error: "For M-Pesa, enter the phone number, for example +254712345678.",
      amountCents: null,
    };
  }

  return { error: null, amountCents };
}

// Location: frontend/src/lib/payout.ts
// End of file: payout.ts
