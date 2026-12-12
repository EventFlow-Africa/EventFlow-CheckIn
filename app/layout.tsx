import type { Metadata, Viewport } from "next";
// Self-hosted variable fonts (no build-time network needed).
// Archivo "standard" carries both the weight and width axes — the wide display look.
import "@fontsource-variable/archivo/standard.css";
import "@fontsource-variable/noto-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventFlow Check-in — Event registration, access & attendance",
  description:
    "Collect registrations, issue unique attendee codes and check guests in with a single scan. Start with 50 free attendee credits. No monthly subscription.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
