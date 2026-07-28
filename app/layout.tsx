import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://supportpilot-ai.do-minicalberter8273.chatgpt.site"),
  title: "SupportPilot AI — Smarter customer support",
  description: "An AI-assisted customer support workspace for faster, more thoughtful conversations.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "SupportPilot AI — Smarter support. Faster resolutions.",
    description: "An AI-assisted customer support workspace built as a production-ready frontend case study.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SupportPilot AI workspace" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SupportPilot AI — Smarter support. Faster resolutions.",
    description: "A polished AI-assisted customer support workspace.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>{children}</body></html>;
}
