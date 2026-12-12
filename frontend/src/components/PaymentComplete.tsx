// Project: Inkwell
// Location: frontend/src/components/PaymentComplete.tsx
// Purpose: The page people land on after paying (/payments/complete?reference=...).
// Paystack sends them here after the payment page; in test mode the sandbox box
// does. It asks the backend whether the payment went through. Confirmation can
// take a few seconds, so while it is still pending the page checks again every 3
// seconds, up to 8 times.

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { formatMoney, PURPOSE_LABELS, type PaymentItem } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";

type VerifyReply = {
  payment: Pick<
    PaymentItem,
    "providerRef" | "purpose" | "amountCents" | "currency" | "status" | "completedAt"
  > | null;
};

const MAX_CHECKS = 8;

export function PaymentComplete() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref");
  const { user, ready, refresh } = useAuth();
  const [attempt, setAttempt] = useState(0);

  const result = useFetch<VerifyReply>(
    user && reference ? `/payments/verify/${encodeURIComponent(reference)}` : null,
    { reloadKey: attempt, keepPrevious: true }
  );

  const payment = result.data?.payment ?? null;
  const status = payment?.status;

  // Still pending: look again in 3 seconds.
  useEffect(() => {
    if (status !== "PENDING" || attempt >= MAX_CHECKS) return;
    const timer = setTimeout(() => setAttempt((count) => count + 1), 3000);
    return () => clearTimeout(timer);
  }, [status, attempt]);

  // A successful Premium payment changes the person's account, so reload it.
  useEffect(() => {
    if (status === "SUCCESS") void refresh();
  }, [status, refresh]);

  const card = "mx-auto max-w-lg px-4 py-16 text-center";

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className={card}>
        <h1 className="text-2xl font-bold">Payment</h1>
        <p className="mt-3 text-stone-600">Sign in to see your payment.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!reference) {
    return (
      <div className={card}>
        <p className="text-stone-600">This page needs a payment reference.</p>
        <Link href="/payments" className="mt-4 inline-block underline">
          See your payments
        </Link>
      </div>
    );
  }

  return (
    <div className={card}>
      <h1 className="text-2xl font-bold">Your payment</h1>

      <div className="mt-6 space-y-4">
        {result.error ? (
          <FormMessage kind="error">{result.error}</FormMessage>
        ) : !payment ? (
          <p className="text-stone-500">Checking your payment...</p>
        ) : status === "SUCCESS" ? (
          <>
            <FormMessage kind="success">
              Thank you! Your {PURPOSE_LABELS[payment.purpose].toLowerCase()} of{" "}
              {formatMoney(payment.amountCents, payment.currency)} went through.
            </FormMessage>
            <p className="text-sm text-stone-500">Reference: {payment.providerRef}</p>
          </>
        ) : status === "PENDING" ? (
          <>
            <p className="text-stone-600">
              {attempt >= MAX_CHECKS
                ? "We have not heard back from the payment service yet. It may still arrive, so check My payments in a few minutes."
                : "Waiting for the payment service to confirm..."}
            </p>
            <p className="text-sm text-stone-500">Reference: {payment.providerRef}</p>
          </>
        ) : (
          <FormMessage kind="error">
            This payment {status === "REFUNDED" ? "was refunded" : "did not go through"}.
            You were not charged for anything that failed.
          </FormMessage>
        )}
      </div>

      <div className="mt-8 flex justify-center gap-3 text-sm">
        <Link
          href="/payments"
          className="rounded-lg border border-stone-300 px-4 py-2 hover:bg-stone-100"
        >
          My payments
        </Link>
        <Link
          href="/"
          className="rounded-lg bg-stone-900 px-4 py-2 text-white hover:bg-stone-700"
        >
          Home
        </Link>
      </div>
    </div>
  );
}

// Location: frontend/src/components/PaymentComplete.tsx
// End of file: PaymentComplete.tsx
