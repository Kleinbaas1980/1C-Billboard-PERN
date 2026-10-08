import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "1C | Billboard Assets",
  description: "Billboard asset records, QR labels and maintenance.",
  other: {
  },
  icons: {
    icon: "/1c-logo.png",
    shortcut: "/1c-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}<small className="brand-credit">Empowered by 1 Crew 1 Project</small></body>
    </html>
  );
}
