import type { Metadata } from "next";
import KatalogMenu from "@/app/components/KatalogMenu";
import { menu } from "@/data/menu";

export const metadata: Metadata = { title: "Katalog Menu" };

export default function HalamanMenu() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Katalog Menu</h1>
      <KatalogMenu menu={menu} />
    </div>
  );
}
