// Project: Inkwell
// Location: frontend/src/app/layout.tsx
// Purpose: The frame around every page of the Inkwell website. It sets the page
// title, loads the styles, and wraps each page with the login state, the
// announcement banner (or maintenance page), and the navigation bar. It uses the
// computer's own fonts, so nothing is downloaded from Google.

import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { ScrollHelpers } from "@/components/ScrollHelpers";
import { SiteGate } from "@/components/SiteGate";

export const metadata: Metadata = {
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
              <Navbar />
              <main>{children}</main>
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
