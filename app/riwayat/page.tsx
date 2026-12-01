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

  const totalItem = riwayat.reduce(
    (acc, p) => acc + p.item.reduce((n, i) => n + i.jumlah, 0),
    0
  );
  const totalBelanjaSemua = riwayat.reduce((acc, curr) => acc + curr.total, 0);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Daftar Pesanan</h1>
        <button
          type="button"
          onClick={handleHapusRiwayat}
          className="text-xs text-red-600 underline dark:text-red-400"
        >
          Hapus riwayat
        </button>
      </div>

      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
        {riwayat.length} pesanan · {totalItem} item · total{" "}
        {rupiah(totalBelanjaSemua)}
      </p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left dark:bg-slate-800">
            <tr>
              <th className="p-2">Waktu</th>
              <th className="p-2">Menu</th>
              <th className="p-2">Pemesan</th>
              <th className="p-2">Metode</th>
              <th className="p-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {riwayat.map((pesanan) => (
              <tr
                key={pesanan.id}
                className="border-t border-slate-200 dark:border-slate-800"
              >
                <td className="p-2 text-slate-500 dark:text-slate-400">
                  {pesanan.tanggal}
                </td>
                <td className="p-2">
                  {pesanan.item.map((i) => `${i.nama} ×${i.jumlah}`).join(", ")}
                </td>
                <td className="p-2">
                  {pesanan.nama}
                  {pesanan.kelas && pesanan.kelas !== "-" && (
                    <span className="ml-1.5 rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {pesanan.kelas}
                    </span>
                  )}
                </td>
                <td className="p-2">
                  <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                    {pesanan.metode === "diantar" ? "Diantar" : "Ambil sendiri"}
                  </span>
                </td>
                <td className="p-2 font-medium">{rupiah(pesanan.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
