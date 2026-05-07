import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Insurance Assistant",
  description:
    "Upload your insurance documents (PDF, Word, or image) and ask questions in your own words. Every answer comes only from your uploaded files and shows the exact source it was taken from. Your session stays private to you.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="min-h-screen flex flex-col">{children}</div>
      </body>
    </html>
  );
}
