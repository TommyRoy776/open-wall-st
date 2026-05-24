import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Wall St — Smart Stock Analysis",
  description: "Snowflake analysis, valuations, and financial health for any stock",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
