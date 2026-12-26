// Project: Inkwell
// Location: frontend/src/app/privacy/page.tsx
// Purpose: The Privacy Policy page (/privacy).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Privacy Policy | Inkwell" };

const sections: [string, string][] = [
  [
    "What we collect",
    "Your account details, what you write and post, your messages, and your activity such as reading progress, likes and follows. Passwords are stored in hashed form.",
  ],
  [
    "Why we use it",
    "To run your account, show and recommend stories, send account emails, process payments, show ads and keep the site safe.",
  ],
  [
    "Cookies and storage",
    "We use cookies and browser storage to keep you signed in and remember choices. Advertising partners may set their own cookies.",
  ],
  [
    "Who else handles it",
    "Service providers for hosting, image storage, email, payments and advertising receive the data they need to do that work.",
  ],
  [
    "What others see",
    "Your public profile and published work can be seen by anyone.",
  ],
  [
    "Your choices",
    "You can edit your details and delete your account in Settings, or email us to ask for a copy or correction of your data. Some records, such as payments, may need to be kept by law.",
  ],
];

export default function PrivacyPage() {
  return <InfoPage title="Privacy Policy" sections={sections} />;
}
