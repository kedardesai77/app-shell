import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "App Shell",
  description: "Starter shell: auth, database, and a profile, ready to build on.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="min-h-screen bg-white text-neutral-900 antialiased">
          <Nav />
          <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}
