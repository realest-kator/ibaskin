import React from "react";
import { getCatalogByCategory } from "@/lib/ibaskinData";
import BooksClient from "./BooksClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Books",
  description: "Books for the journey — Faith, growth, and becoming.",
};

export default async function BooksPage() {
  const books = await getCatalogByCategory("book");
  return <BooksClient books={books} />;
}
