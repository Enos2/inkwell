// Project: Inkwell
// Location: frontend/src/app/contact/page.tsx
// Purpose: How to reach the Inkwell team (/contact).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Contact | Inkwell" };

const sections: [string, string][] = [
  ["Email us", "Use the address below. Tell us your username and what happened, with a link if you have one."],
  ["Payments", "Include the date and amount. Never send card numbers or PINs."],
  ["Copyright and safety", "See the Copyright and Safety pages for what to include."],
];

export default function ContactPage() {
  return <InfoPage title="Contact" sections={sections} />;
}
