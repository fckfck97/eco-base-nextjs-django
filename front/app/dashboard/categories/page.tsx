import type { Metadata } from "next";
import CategoriesView from "./CategoriesView";

export const metadata: Metadata = {
  title: "Categorías",
  description: "Administra las categorías del catálogo.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CategoriesView />;
}
