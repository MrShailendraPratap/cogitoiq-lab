import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PWAProvider } from "@/components/PWAProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CogitoiQ Lab — Interactive Curiosity Lab",
    template: "%s | CogitoiQ Lab",
  },
  description:
    "Explore science, space, data analytics, and logic hands-on. Companion interactive hub for CogitoiQ YouTube Shorts and Python/SQL data portfolio by Shailendra Pratap.",
  applicationName: "CogitoiQ Lab",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CogitoiQ Lab",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "CogitoiQ Lab — Interactive Curiosity Lab",
    description:
      "Interactive 3D simulations, CogitoiQ YouTube Shorts companion apps, Weekly Logic Arena, and Data Vault case studies by Shailendra Pratap.",
    type: "website",
    siteName: "CogitoiQ Lab",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0D12",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="flex min-h-screen flex-col font-sans antialiased selection:bg-[#38BDF8]/30 selection:text-white">
        <PWAProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </PWAProvider>
      </body>
    </html>
  );
}
