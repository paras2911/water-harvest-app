import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "RWH–DSS | Rainwater Harvesting System Selection using AHP–TOPSIS",
  description:
    "An intelligent Decision Support System for selecting and ranking the most suitable Rainwater Harvesting (RWH) system using AHP and TOPSIS multi-criteria decision making techniques.",
  keywords: [
    "rainwater harvesting",
    "system selection",
    "MCDM",
    "AHP",
    "TOPSIS",
    "decision support system",
    "water management",
  ],
  openGraph: {
    title: "RWH–DSS | Rainwater Harvesting System Selection using AHP–TOPSIS",
    description:
      "Intelligent DSS for rainwater harvesting system selection using AHP-TOPSIS algorithms.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#111827",
              color: "#f0f6ff",
              border: "1px solid rgba(99,179,237,0.15)",
              borderRadius: "12px",
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
            },
            success: {
              iconTheme: { primary: "#10b981", secondary: "#fff" },
            },
            error: {
              iconTheme: { primary: "#f43f5e", secondary: "#fff" },
            },
          }}
        />
      </body>
    </html>
  );
}
