import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "BriefReady", description: "Turn client requests into clear project briefs." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
