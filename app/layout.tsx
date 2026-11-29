import "./globals.css";
import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Gelasio,
  Poppins,
  Inter,
  DM_Sans,
  DM_Serif_Display,
  Geist_Mono,
} from "next/font/google";
import { brand, colors, seo } from "@/lib/brand";
import { CartProvider } from "./context/CartContext";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import CartDrawer from "./components/CartDrawer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const gelasio = Gelasio({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gelasio",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dm-serif",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  brand.url;

export const viewport: Viewport = {
  themeColor: colors.forest,
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "iBaskin Media | Faith, Worship, Books & Stories",
    template: "%s | iBaskin Media",
  },
  description: brand.description,
  keywords: seo.keywords,
  authors: [{ name: "iBaskin Media", url: baseUrl }],
  creator: "iBaskin Media",
  publisher: "iBaskin Media",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    siteName: "iBaskin Media",
    title: "iBaskin Media | Faith, Worship, Books & Stories",
    description: brand.description,
    images: [
      {
        url: "/images/ibaskin/JokDteypH9kdiqU0yNo0VOeotM-001d97.png",
        width: 1200,
        height: 630,
        alt: "iBaskin Media — Faith, Worship, Books & Stories",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "iBaskin Media | Faith, Worship, Books & Stories",
    description: brand.description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${gelasio.variable} ${poppins.variable} ${inter.variable} ${dmSans.variable} ${dmSerifDisplay.variable} ${geistMono.variable} scroll-smooth overflow-x-hidden`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-[#f9f9f9] text-[#1f1e1d] font-sans min-h-screen flex flex-col justify-between overflow-x-hidden">
        <CartProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
