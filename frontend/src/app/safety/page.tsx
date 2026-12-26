// Project: Inkwell
// Location: frontend/src/app/safety/page.tsx
// Purpose: Staying safe on Inkwell (/safety).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Safety | Inkwell" };

const sections: [string, string][] = [
  ["Report", "Press Report on a story, comment or person that breaks the rules."],
  ["Block", "Block someone you do not want to hear from. You can unblock them later."],
  ["Protect your account", "Use a password you use nowhere else. We will never ask for your password or M-Pesa PIN."],
  ["Meeting people", "Be careful about sharing your phone number, address or school with people you only know online."],
  ["In danger", "If someone is at immediate risk, contact your local emergency services first, then tell us."],
];

export default function SafetyPage() {
  return <InfoPage title="Safety" sections={sections} />;
}
