"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

interface ItemKeranjang {
  id: number;
  nama: string;
  harga: number;
  jumlah: number;
  stok: number;
}

export default function Navbar() {
  const pathname = usePathname();
  const [jumlahItem, setJumlahItem] = useState(0);

  useEffect(() => {
    const hitung = () => {
      const data = localStorage.getItem("keranjang");
      if (data) {
        const keranjang: ItemKeranjang[] = JSON.parse(data);
        const total = keranjang.reduce((acc, item) => acc + item.jumlah, 0);
        setJumlahItem(total);
      } else {
        setJumlahItem(0);
      }
    };

    hitung();
    window.addEventListener("keranjang-berubah", hitung);

    return () => {
      window.removeEventListener("keranjang-berubah", hitung);
    };
  }, []);

  const menu = [
    { href: "/", teks: "Beranda" },
    { href: "/menu", teks: "Menu" },
    { href: "/favorit", teks: "Favorit" },
    {
      href: "/keranjang",
      teks: `Keranjang${jumlahItem > 0 ? ` (${jumlahItem})` : ""}`,
    },
    { href: "/riwayat", teks: "Riwayat" },
  ];

  return (
    <nav className="flex flex-wrap items-center gap-6 border-b border-slate-200 bg-white px-6 py-3 dark:border-slate-800 dark:bg-slate-900">
      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
        KantinKu
      </span>
      {menu.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          className={
            pathname === m.href
              ? "font-semibold text-blue-600 dark:text-blue-400"
              : "text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          }
        >
          {m.teks}
        </Link>
      ))}
    </nav>
  );
}
