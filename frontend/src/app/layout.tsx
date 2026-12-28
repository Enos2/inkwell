// Project: Inkwell
// Location: frontend/src/app/layout.tsx
// Purpose: The frame around every page of the Inkwell website. It sets the page
// title, loads the styles, and wraps each page with the login state, the
// announcement banner (or maintenance page), a skip link for keyboard users, the
// navigation bar and the footer.
// It uses the computer's own fonts, so nothing is downloaded from Google.

import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ScrollHelpers } from "@/components/ScrollHelpers";
import { SiteGate } from "@/components/SiteGate";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  // Turns the share picture's address into a full one.
  metadataBase: new URL(SITE_URL),
  title: "Inkwell",
  description: "Where stories find their readers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {/* Applies the saved theme before the page is painted. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"light"}catch(e){}`,
          }}
        />
        <AuthProvider>
          <Suspense fallback={<p className="p-6 text-stone-500">Loading...</p>}>
            <SiteGate>
              <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-stone-900 focus:px-4 focus:py-2 focus:text-white"
              >
                Skip to content
              </a>
              <Navbar />
              <main id="content" tabIndex={-1} className="outline-none">
                {children}
              </main>
              <Footer />
              <ScrollHelpers />
            </SiteGate>
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}

// Location: frontend/src/app/layout.tsx
// End of file: layout.tsx
