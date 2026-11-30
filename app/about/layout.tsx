import type { Metadata } from "next";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  title: `About | ${brand.name}`,
  description: `Learn about ${brand.name} — a faith-based media house creating inspiring content through books, music, worship, and visual storytelling.`,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About ${brand.name}`,
    description: brand.description,
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
