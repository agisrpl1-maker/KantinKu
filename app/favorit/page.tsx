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
        if (!res.ok) throw new Error("Gagal mengambil data");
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

  if (loading) {
    return (
      <div>
        <h1 className="mb-4 text-2xl font-bold">Menu Favorit</h1>
        <p className="text-slate-500 dark:text-slate-400">Memuat...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="mb-4 text-2xl font-bold">Menu Favorit</h1>
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  const menuFavorit = menuList.filter((item) => favoritIds.includes(item.id));

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Menu Favorit</h1>
      {menuFavorit.length === 0 ? (
        <p className="text-slate-500 dark:text-slate-400">
          Belum ada favorit.{" "}
          <Link
            href="/menu"
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            Pilih menu
          </Link>
        </p>
      ) : (
        <ul className="space-y-2">
          {menuFavorit.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <Link
                href={`/menu/${item.id}`}
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                {item.nama}
              </Link>
              <span className="p-1 font-medium text-slate-600 dark:text-slate-300">
                {rupiah(item.harga)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
