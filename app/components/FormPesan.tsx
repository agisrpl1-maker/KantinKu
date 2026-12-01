"use client";

import { useState } from "react";
import { Menu, rupiah } from "@/data/menu";

interface ItemKeranjang {
  id: number;
  nama: string;
  harga: number;
  jumlah: number;
  stok: number;
}

export default function FormPesan({ menu }: { menu: Menu }) {
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState("");

  if (menu.stok === 0) {
    return (
      <p className="mt-6 font-medium text-red-600 dark:text-red-400">
        Menu sudah habis.
      </p>
    );
  }

  const handleKurang = () => {
    if (jumlah > 1) {
      setJumlah(jumlah - 1);
      setPesan("");
    }
  };

  const handleTambah = () => {
    if (jumlah < menu.stok) {
      setJumlah(jumlah + 1);
      setPesan("");
    } else {
      setPesan(`Jumlah tidak boleh melebihi stok (${menu.stok})`);
    }
  };

  const handleSimpanKeKeranjang = () => {
    if (jumlah < 1 || jumlah > menu.stok) {
      setPesan("Jumlah pesanan tidak valid.");
      return;
    }

    const keranjangLama: ItemKeranjang[] = JSON.parse(
      localStorage.getItem("keranjang") || "[]"
    );
    const indexItem = keranjangLama.findIndex((item) => item.id === menu.id);

    if (indexItem > -1) {
      const totalBaru = keranjangLama[indexItem].jumlah + jumlah;
      if (totalBaru > menu.stok) {
        setPesan(`Total di keranjang melebihi stok (${menu.stok})`);
        return;
      }
      keranjangLama[indexItem].jumlah = totalBaru;
    } else {
      keranjangLama.push({
        id: menu.id,
        nama: menu.nama,
        harga: menu.harga,
        jumlah: jumlah,
        stok: menu.stok,
      });
    }

    localStorage.setItem("keranjang", JSON.stringify(keranjangLama));
    window.dispatchEvent(new Event("keranjang-berubah"));
    setPesan("Ditambahkan ke keranjang!");
  };

  const totalHarga = menu.harga * jumlah;
  const sukses = pesan.includes("Ditambahkan");

  return (
    <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
      <h2 className="text-lg font-semibold">Pesan menu</h2>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleKurang}
          aria-label="Kurangi"
          className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          -
        </button>
        <span className="w-8 text-center font-medium">{jumlah}</span>
        <button
          type="button"
          onClick={handleTambah}
          aria-label="Tambah"
          className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          +
        </button>
      </div>

      <p>
        Total: <b>{rupiah(totalHarga)}</b>
      </p>

      {pesan && (
        <p
          className={
            sukses
              ? "text-sm text-green-700 dark:text-green-400"
              : "text-sm text-red-600 dark:text-red-400"
          }
        >
          {pesan}
        </p>
      )}

      <button
        type="button"
        onClick={handleSimpanKeKeranjang}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        Tambah ke keranjang
      </button>
    </div>
  );
}
