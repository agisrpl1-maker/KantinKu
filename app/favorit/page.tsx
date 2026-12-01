"use client";

import { useState, useEffect } from "react";
import { Menu, rupiah } from "@/data/menu";
import Link from "next/link";

export default function HalamanFavorit() {
  const [favoritIds] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("favorit") || "[]");
  });

  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat data menu");
        return res.json();
      })
      .then((data) => {
        setMenuList(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="text-slate-500 dark:text-slate-400">Memuat...</p>;
  if (error) return <p className="text-red-600 dark:text-red-400">Gagal: {error}</p>;

  const menuFavorit = menuList.filter((item) => favoritIds.includes(item.id));

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Menu Favorit</h1>

      {menuFavorit.length === 0 ? (
        <p className="text-slate-500 dark:text-slate-400">
          Belum ada menu favorit.{" "}
          <Link
            href="/menu"
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            Pilih menu
          </Link>
        </p>
      ) : (
        <div className="space-y-3">
          {menuFavorit.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {item.kategori}
                </span>
                <h3 className="mt-1 font-semibold">{item.nama}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {rupiah(item.harga)}
                </p>
              </div>
              <Link
                href={`/menu/${item.id}`}
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
              >
                Lihat Detail
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
