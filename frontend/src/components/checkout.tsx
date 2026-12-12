// Project: Inkwell
// Location: frontend/src/components/checkout.tsx
// Purpose: The shared part of every payment button. useCheckout starts a payment
// with the backend and then does what the reply says: in live mode it sends the
// person to the Paystack payment page (cards and M-Pesa); in test (sandbox) mode
// it shows a "Complete test payment" box, because no real money moves. After a
// payment the person lands on the "Payment complete" page. SandboxBox is that
// test-mode box.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";
import { formatMoney, nextStep, type CheckoutReply } from "@/lib/money";

export function useCheckout() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<CheckoutReply | null>(null);

  async function start(path: string, body: unknown) {
    setError(null);
    setBusy(true);
    try {
      const reply = await api<CheckoutReply>(path, { method: "POST", body });
      const step = nextStep(reply);
      if (step.kind === "redirect") {
        window.location.assign(step.url);
        return;
      }
      if (step.kind === "sandbox") {
        setPending(reply);
        return;
      }
      setError("Could not start the payment. Please try again.");
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  async function finishSandbox() {
    if (!pending) return;
    setError(null);
    setBusy(true);
    try {
      await api(`/payments/sandbox/${pending.payment.reference}/complete`, {
        method: "POST",
      });
      router.push(
        `/payments/complete?reference=${encodeURIComponent(pending.payment.reference)}`
      );
    } catch (problem) {
      setError(errorMessage(problem));
      setBusy(false);
    }
  }

  return {
    busy,
    error,
    pending,
    start,
    finishSandbox,
    cancel: () => setPending(null),
  };
}

export function SandboxBox({
  pending,
  busy,
  error,
  onComplete,
  onCancel,
}: {
  pending: CheckoutReply;
  busy: boolean;
  error: string | null;
  onComplete: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm">
      <p className="font-semibold text-amber-900">Test mode: no real money moves</p>
      <p className="text-amber-900">
        Pretend to pay {formatMoney(pending.payment.amountCents, pending.payment.currency)}{" "}
        for this {pending.payment.purpose.toLowerCase()}.
      </p>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onComplete}
          className="rounded-lg bg-amber-700 px-4 py-2 text-white hover:bg-amber-800 disabled:opacity-60"
        >
          {busy ? "Working..." : "Complete test payment"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="rounded-lg border border-amber-400 px-4 py-2 hover:bg-amber-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// Location: frontend/src/components/checkout.tsx
// End of file: checkout.tsx
