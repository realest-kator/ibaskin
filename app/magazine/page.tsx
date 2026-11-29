import React from "react";
import { getCatalogByCategory } from "@/lib/ibaskinData";
import MagazineClient from "./MagazineClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hey Woman Magazine",
  description:
    "Stories worth reading. Perspectives worth keeping — Hey Woman Magazine.",
};

export default async function MagazinePage() {
  const magazines = await getCatalogByCategory("magazine");
  return <MagazineClient magazines={magazines} />;
}
