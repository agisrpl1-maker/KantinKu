"use client";

import { useState } from "react";
import { type Menu, rupiah } from "@/data/menu";
import Link from "next/link";

export default function KartuMenu({ menu }: { menu: Menu }) {
  const sisa = menu.stok;
  const terbatas = sisa > 0 && sisa <= 5;

  const [isFavorit, setIsFavorit] = useState(() => {
    if (typeof window === "undefined") return false;
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    return favoritList.includes(menu.id);
  });

  const toggleFavorit = (e: React.MouseEvent) => {
    e.preventDefault();
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    let daftarBaru;
    if (isFavorit) {
      daftarBaru = favoritList.filter((id: number) => id !== menu.id);
    } else {
      daftarBaru = [...favoritList, menu.id];
    }
    localStorage.setItem("favorit", JSON.stringify(daftarBaru));
    setIsFavorit(!isFavorit);
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${
        sisa === 0 ? "opacity-75" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {menu.kategori}
          </span>
          {terbatas && (
            <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              Terbatas
            </span>
          )}
        </div>
        <button
          onClick={toggleFavorit}
          className="text-lg text-blue-600 transition-transform hover:scale-110 dark:text-blue-400"
          title="Favorit"
        >
          {isFavorit ? "♥" : "♡"}
        </button>
      </div>

      <h3 className="mt-2 text-lg font-semibold">{menu.nama}</h3>
      <p className="mt-2 font-medium">{rupiah(menu.harga)}</p>

      <p
        className={
          sisa === 0
            ? "text-sm text-red-600 dark:text-red-400"
            : "text-sm text-green-700 dark:text-green-400"
        }
      >
        {sisa === 0 ? "Stok Habis" : `Sisa ${sisa} porsi`}
      </p>

      <Link
        href={`/menu/${menu.id}`}
        className="mt-3 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
      >
        Lihat Detail
      </Link>
    </div>
  );
}
