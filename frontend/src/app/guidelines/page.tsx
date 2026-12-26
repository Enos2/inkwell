// Project: Inkwell
// Location: frontend/src/app/guidelines/page.tsx
// Purpose: The Community Guidelines page (/guidelines).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Community Guidelines | Inkwell" };

const sections: [string, string][] = [
  [
    "Be kind",
    "No harassment, hate or threats against anyone.",
  ],
  [
    "Post your own work",
    "Do not copy other people or post work you have no right to share.",
  ],
  [
    "Protect children",
    "Any content that sexualises a minor is banned and may be reported to the authorities.",
  ],
  [
    "Label mature stories",
    "Mark adult themes as mature so readers can choose.",
  ],
  [
    "No spam or scams",
    "Do not flood comments, mislead people or ask for their passwords or payment details.",
  ],
  [
    "Report problems",
    "Use the Report button. Breaking these rules can lead to removal of content or your account.",
  ],
];

export default function GuidelinesPage() {
  return <InfoPage title="Community Guidelines" sections={sections} />;
}
