// Project: Inkwell
// Location: frontend/src/app/payments/complete/page.tsx
// Purpose: The page people land on after paying (/payments/complete). It reads the
// payment reference from the web address, so it sits inside a Suspense boundary,
// which this version of Next.js requires. The backend tells Paystack to send
// people back to exactly this address.

import { Suspense } from "react";
import { PaymentComplete } from "@/components/PaymentComplete";

export default function PaymentCompletePage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <PaymentComplete />
    </Suspense>
  );
}

// Location: frontend/src/app/payments/complete/page.tsx
// End of file: page.tsx
