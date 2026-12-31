import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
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
      <body className="min-h-full flex flex-col">
        {/* Clerk runs the optional sign-in. Its telemetry is turned off,
            and its windows use the app's own color and font. */}
        <ClerkProvider
          telemetry={false}
          appearance={{ variables: { colorPrimary: "#4f46e5", fontFamily: "inherit" } }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
