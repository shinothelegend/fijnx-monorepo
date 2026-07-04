import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "FijnX | Institutional Trade Finance",
  description:
    "The world's first regulated tokenized trade finance marketplace. Access institutional-grade SME receivables with real-time on-chain settlement.",
  keywords: ["trade finance", "DeFi", "UAE", "DIFC", "Polygon", "receivables", "letter of credit"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body className="bg-background text-on-surface antialiased min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
