// Project: Inkwell
// Location: frontend/src/app/terms/page.tsx
// Purpose: The Terms of Service page (/terms).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Terms of Service | Inkwell" };

const sections: [string, string][] = [
  [
    "Using Inkwell",
    "By creating an account or using the site you agree to these terms and the community guidelines. You must be at least 13 years old, and old enough to agree to these terms where you live.",
  ],
  [
    "Your account",
    "Keep your password private. You are responsible for what happens on your account.",
  ],
  [
    "Your writing",
    "You keep the rights to what you publish. You give Inkwell permission to store, display and share it on the service so that others can read it.",
  ],
  [
    "What you may post",
    "Only post work you made or have permission to use, and follow the community guidelines.",
  ],
  [
    "Payments",
    "Paid features are processed by a payment provider. Prices are shown before you pay. Refunds are considered case by case unless the law says otherwise.",
  ],
  [
    "Moderation",
    "We may hide content, or suspend or close accounts, that break these terms.",
  ],
  [
    "Changes and liability",
    "The service is provided as it is. We may change it or these terms, and continued use means you accept the changes. Nothing here limits rights the law gives you.",
  ],
];

export default function TermsPage() {
  return <InfoPage title="Terms of Service" sections={sections} />;
}
