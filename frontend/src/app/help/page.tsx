// Project: Inkwell
// Location: frontend/src/app/help/page.tsx
// Purpose: The Help page (/help).

import { InfoPage } from "@/components/InfoPage";

export const metadata = { title: "Help | Inkwell" };

const sections: [string, string][] = [
  ["How do I start writing?", "Create an account, open Write and apply to be a writer. Once approved, you can publish stories."],
  ["How do I find something to read?", "Use Search, browse Tags, or open Discover. Press the / key to jump to Search."],
  ["How do I keep stories together?", "Open Reading lists from the menu, create a list, then add stories from their pages. You can share a list's address."],
  ["Can Inkwell read a chapter to me?", "On a chapter page, press Read aloud. It uses the voice on your device, so it depends on your browser."],
  ["How do I invite a co-author?", "Open Co-authors, choose your story and enter their username. They must be an approved writer."],
  ["Can I keep a copy of my work?", "Yes. Use Export your writing in the footer to download a story as a text file."],
  ["Can I use dark mode?", "Open the Menu and choose Dark mode."],
  ["I forgot my password", "Use the forgot password link on the sign in page."],
  ["How do I report something?", "Press Report beside the story or comment."],
  ["How do I delete my account?", "Open Settings and choose to delete your account. Withdraw any wallet balance first. This cannot be undone."],
  ["I have a payment problem", "Email us with the date, the amount and your username. Never send card numbers or PINs."],
];

export default function HelpPage() {
  return <InfoPage title="Help" sections={sections} />;
}
