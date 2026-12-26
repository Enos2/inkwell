// Project: Inkwell
// Location: frontend/src/app/copyright/page.tsx
// Purpose: How to report copied work (/copyright).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Copyright | Inkwell" };

const sections: [string, string][] = [
  ["Reporting copied work", "If something on Inkwell copies your work without permission, email us. You can also use the Report button on it."],
  ["What to send", "Your name and contact details, a link to your original, a link to the copy, a statement that you own the work or act for the owner and that your report is true, and your signature (a typed name is fine)."],
  ["What happens next", "We review the report, may hide the work while we do, and tell the person who posted it."],
  ["If your work was removed", "If you think it was a mistake, reply with why you have the right to publish it."],
  ["Repeat offences", "Accounts that repeatedly post copied work may be closed."],
];

export default function CopyrightPage() {
  return <InfoPage title="Copyright" sections={sections} />;
}
