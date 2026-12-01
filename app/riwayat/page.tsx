"use client";

import { useState } from "react";
import { rupiah } from "@/data/menu";
import Link from "next/link";

interface ItemPesanan {
  id: number;
  nama: string;
  harga: number;
  jumlah: number;
  stok: number;
}

interface Pesanan {
  id: number;
  nama: string;
  kelas: string;
  metode: string;
  item: ItemPesanan[];
  subtotal: number;
  diskon: number;
  ongkir: number;
  total: number;
  tanggal: string;
}

export default function HalamanRiwayat() {
  const [riwayat, setRiwayat] = useState<Pesanan[]>(() => {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem("riwayat");
    return data ? JSON.parse(data) : [];
  });

  const handleHapusRiwayat = () => {
    const konfirmasi = window.confirm(
      "Apakah Anda yakin ingin menghapus seluruh riwayat pesanan?"
    );
    if (konfirmasi) {
      localStorage.removeItem("riwayat");
      setRiwayat([]);
    }
  };

  if (riwayat.length === 0) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold">Daftar Pesanan</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Belum ada pesanan.{" "}
          <Link
            href="/menu"
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            Pilih menu
          </Link>
        </p>
      </div>
    );
  }

  const totalBelanjaSemua = riwayat.reduce((acc, curr) => acc + curr.total, 0);
  const totalPorsi = riwayat.reduce(
    (acc, curr) => acc + curr.item.reduce((t, i) => t + i.jumlah, 0),
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Riwayat Pesanan</h1>
        <button
          onClick={handleHapusRiwayat}
          className="text-xs text-red-600 underline dark:text-red-400"
        >
          Hapus Riwayat
        </button>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {riwayat.length} pesanan · {totalPorsi} porsi · total{" "}
        {rupiah(totalBelanjaSemua)}
      </p>

      {riwayat.map((pesanan) => (
        <div
          key={pesanan.id}
          className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
            <span>{pesanan.tanggal}</span>
            <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium uppercase text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {pesanan.metode}
            </span>
          </div>
          <p className="font-semibold">
            Pemesan: {pesanan.nama} ({pesanan.kelas})
          </p>
          <div className="space-y-1 border-y border-slate-200 py-2 dark:border-slate-800">
            {pesanan.item.map((i) => (
              <div
                key={i.id}
                className="flex justify-between text-sm text-slate-600 dark:text-slate-300"
              >
                <span>
                  {i.nama} x{i.jumlah}
                </span>
                <span>{rupiah(i.harga * i.jumlah)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1 text-right text-sm text-slate-600 dark:text-slate-300">
            <p>Subtotal: {rupiah(pesanan.subtotal)}</p>
            {pesanan.diskon > 0 && (
              <p className="text-green-700 dark:text-green-400">
                Diskon: -{rupiah(pesanan.diskon)}
              </p>
            )}
            {pesanan.ongkir > 0 && <p>Ongkir: {rupiah(pesanan.ongkir)}</p>}
            <p className="text-base font-bold text-slate-900 dark:text-slate-100">
              Total: {rupiah(pesanan.total)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
