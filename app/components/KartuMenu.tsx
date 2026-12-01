"use client";

import { useState } from "react";
import { type Menu, rupiah } from "@/data/menu";
import Link from "next/link";

export default function KartuMenu({ menu }: { menu: Menu }) {
  const sisa = menu.stok;
  const laris = sisa > 0 && sisa <= 5;

  const [isFavorit, setIsFavorit] = useState(() => {
    if (typeof window === "undefined") return false;
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    return favoritList.includes(menu.id);
  });

  const toggleFavorit = (e: React.MouseEvent) => {
    e.preventDefault();
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    const daftarBaru = isFavorit
      ? favoritList.filter((id: number) => id !== menu.id)
      : [...favoritList, menu.id];
    localStorage.setItem("favorit", JSON.stringify(daftarBaru));
    setIsFavorit(!isFavorit);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {menu.kategori}
          </span>
          {laris && (
            <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              Laris
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={toggleFavorit}
          aria-pressed={isFavorit}
          aria-label={isFavorit ? "Hapus dari favorit" : "Tambah ke favorit"}
          className="text-base text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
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
        {sisa === 0 ? "Stok Habis" : `Sisa ${sisa} stok`}
      </p>

      <Link
        href={`/menu/${menu.id}`}
        aria-disabled={sisa === 0}
        tabIndex={sisa === 0 ? -1 : undefined}
        className={`mt-3 inline-block rounded px-3 py-1.5 text-sm text-white ${
          sisa === 0
            ? "pointer-events-none bg-slate-400 dark:bg-slate-700"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        Lihat Detail
      </Link>
    </div>
  );
}
