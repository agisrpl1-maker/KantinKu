"use client";

import { useEffect, useState } from "react";
import type { Menu } from "../../data/menu";
import { bacaFavorit } from "../../data/favorit";
import KartuMenu from "./KartuMenu";

export default function DaftarFavorit() {
  const [semuaMenu, setSemuaMenu] = useState<Menu[]>([]);
  const [idsFavorit, setIdsFavorit] = useState<number[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      try {
        setIdsFavorit(bacaFavorit());
      } catch (caught) {
        console.error("Gagal membaca daftar favorit.", caught);
        setError("Daftar favorit tidak dapat dibaca.");
      }

      fetch("/api/menu", { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Gagal mengambil data menu.");
          return response.json() as Promise<Menu[]>;
        })
        .then(setSemuaMenu)
        .catch((caught: unknown) => {
          if (caught instanceof Error && caught.name === "AbortError") return;
          console.error("Gagal mengambil menu favorit.", caught);
          setError("Menu favorit gagal dimuat.");
        })
        .finally(() => setMemuat(false));
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  if (memuat) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Memuat favorit...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:bg-red-900/20 dark:border-red-800">
        <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 dark:bg-red-900/30">
          <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="font-semibold text-red-700 dark:text-red-400">{error}</p>
      </div>
    );
  }

  const daftar = semuaMenu.filter((item) => idsFavorit.includes(item.id));

  if (daftar.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-12 text-center dark:bg-slate-800/50 dark:border-slate-700">
        <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 dark:bg-slate-700">
          <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">Belum ada menu favorit</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Mulai tambahkan menu favorit dari katalog
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {daftar.map((item) => (
        <KartuMenu key={item.id} item={item} />
      ))}
    </div>
  );
}

