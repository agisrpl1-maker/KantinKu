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
    let daftarBaru;
    if (isFavorit) {
      daftarBaru = favoritList.filter((id: number) => id !== menuId);
    } else {
      daftarBaru = [...favoritList, menuId];
    }
    localStorage.setItem("favorit", JSON.stringify(daftarBaru));
    setIsFavorit(!isFavorit);
  };

  return (
    <button
      onClick={toggleFavorit}
      className="mt-3 rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
    >
      {isFavorit ? "♥ Favorit" : "♡ Tambah favorit"}
    </button>
  );
}
