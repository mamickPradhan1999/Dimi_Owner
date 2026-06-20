import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dimi PropertyCare",
  description: "Property, rent, agreement, and service management frontend.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
