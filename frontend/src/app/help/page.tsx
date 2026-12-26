// Project: Inkwell
// Location: frontend/src/app/help/page.tsx
// Purpose: The Help page (/help).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Help | Inkwell" };

const sections: [string, string][] = [
  [
    "How do I start writing?",
    "Create an account, open Write and apply to be a writer. Once approved, you can publish stories.",
  ],
  [
    "I forgot my password",
    "Use the forgot password link on the sign in page.",
  ],
  [
    "How do I report something?",
    "Press Report beside the story or comment.",
  ],
  [
    "How do I delete my account?",
    "Open Settings and choose to delete your account. This cannot be undone.",
  ],
  [
    "I have a payment problem",
    "Email us with the date, the amount and your username. Never send card numbers or PINs.",
  ],
];

export default function HelpPage() {
  return <InfoPage title="Help" sections={sections} />;
}
