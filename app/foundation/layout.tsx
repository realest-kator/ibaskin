import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Foundation",
  description:
    "The iBaskin Foundation: Give, Partner With Us, and The Listening Ear — faith-based counselling and community outreach.",
};

export default function FoundationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
