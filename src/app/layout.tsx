import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UAE Talent — Engineer Recruitment",
  description: "India → UAE engineer recruitment platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-base font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
