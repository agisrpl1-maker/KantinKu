"use client";

import { useState } from "react";

export default function TombolFavorit({ menuId }: { menuId: number }) {
  const [isFavorit, setIsFavorit] = useState(() => {
    if (typeof window === "undefined") return false;
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    return favoritList.includes(menuId);
  });

  const toggleFavorit = () => {
    const favoritList = JSON.parse(localStorage.getItem("favorit") || "[]");
    const daftarBaru = isFavorit
      ? favoritList.filter((id: number) => id !== menuId)
      : [...favoritList, menuId];
    localStorage.setItem("favorit", JSON.stringify(daftarBaru));
    setIsFavorit(!isFavorit);
  };

  return (
    <button
      type="button"
      onClick={toggleFavorit}
      aria-pressed={isFavorit}
      className="mt-3 rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
    >
      {isFavorit ? "♥ Favorit" : "♡ Tambah favorit"}
    </button>
  );
}
