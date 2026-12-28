import type { Metadata } from "next";
import "./globals.css";

// The name and short description the browser shows for the page.
export const metadata: Metadata = {
  title: "Backpack Brief",
  description: "School newsletters turned into one weekly view.",
};

// The frame around every page. Each page is placed where {children} is.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
