/**
 * iBaskin Media — Centralised Brand Configuration
 *
 * All brand identity values, design tokens, and USD currency config.
 */

export const colors = {
  forest: "#0d503f",
  forestDeep: "#0d4c3b",
  forestDark: "#16372c",
  terracotta: "#d44c0c",
  gold: "#ffe51f",
  goldWarm: "#f9bd00",
  charcoal: "#1f1e1d",
  ink: "#0a0a0c",
  warmWhite: "#f9f9f9",
  cream: "#fff8f5",
  surfaceWhite: "#ffffff",
  surfaceLight: "#f5f5f5",
  textPrimary: "#1f1e1d",
  textSecondary: "#666662",
  textMuted: "#757575",
  borderLight: "#e5e3dc",
  borderSubtle: "#1d1e1c14",
} as const;

export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "iBaskin Media",
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT_NAME || "iBaskin",
  tagline: "Faith · Worship · Books",
  headline: "Creative Storytelling that inspire, uplift & transform",
  description:
    "A faith-based media house creating inspiring and uplifting content through books, music, worship, and visual storytelling.",
  email: process.env.NEXT_PUBLIC_BRAND_EMAIL || "iBaskinmedia@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ibaskin.media",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  social: {
    facebook: "https://www.facebook.com/share/19RTyZ2HEv/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/ibaskin_?stkn=MWc4M2wwNmFhdG44eA%3D%3D&utm_source=qr",
    tiktok: "https://www.tiktok.com/@ibaskin_?_r=1&_t=ZS-9A9Pv9YHjfu",
    youtube: "https://www.youtube.com/@iBaskinMedia",
  },
  currency: {
    code: "USD" as const,
    symbol: "$",
  },
} as const;

export const seo = {
  keywords: [
    "iBaskin Media",
    "Faith-based media house",
    "Christian books",
    "Hey Woman Magazine",
    "iBaskin Music",
    "iBaskin Foundation",
    "The Listening Ear",
    "Christian storytelling",
    "Worship music",
  ],
};
