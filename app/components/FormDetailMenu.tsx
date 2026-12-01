"use client";

import { useCallback, useEffect, useState } from "react";
import {
  bacaKeranjang,
  EVENT_KERANJANG_BERUBAH,
  type ItemKeranjang,
  simpanKeranjang,
} from "../../data/keranjang";
import type { Menu } from "../../data/menu";
import { bacaStok } from "../../data/stok";
import useStokMenu from "./useStokMenu";

export default function FormDetailMenu({ item }: { item: Menu }) {
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState("");
  const [pesanTipe, setPesanTipe] = useState<"success" | "error">("success");
  const { stok, error: stokError } = useStokMenu(item.id, item.stock);

  const muatKeranjang = useCallback(() => {
    try {
      setKeranjang(bacaKeranjang());
    } catch (error) {
      console.error("Gagal membaca keranjang.", error);
      setPesan("Keranjang tidak dapat dibaca. Coba muat ulang halaman.");
      setPesanTipe("error");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(muatKeranjang, 0);
    window.addEventListener(EVENT_KERANJANG_BERUBAH, muatKeranjang);
    window.addEventListener("storage", muatKeranjang);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(EVENT_KERANJANG_BERUBAH, muatKeranjang);
      window.removeEventListener("storage", muatKeranjang);
    };
  }, [muatKeranjang]);

  const jumlahDiKeranjang = keranjang.find((baris) => baris.id === item.id)?.jumlah ?? 0;
  const sisaStok = Math.max(0, stok - jumlahDiKeranjang);
  const stokTidakCukup = stok <= 0 || sisaStok <= 0;

  function tambahKeKeranjang(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const jumlahAkhir = keranjang.find((baris) => baris.id === item.id)?.jumlah ?? 0;
    if (jumlah < 1) {
      setPesan("Jumlah minimal 1 untuk ditambahkan ke keranjang.");
      setPesanTipe("error");
      return;
    }

    let stokTerbaru: number;
    try {
      stokTerbaru = bacaStok(item.id);
    } catch (error) {
      console.error("Gagal membaca stok menu.", error);
      setPesan("Stok tidak dapat dibaca. Coba muat ulang halaman.");
      setPesanTipe("error");
      return;
    }
    if (jumlahAkhir + jumlah > stokTerbaru) {
      setPesan(`Jumlah melebihi stok tersedia. Sisa stok: ${Math.max(0, stokTerbaru - jumlahAkhir)}.`);
      setPesanTipe("error");
      return;
    }

    const barisAda = keranjang.some((baris) => baris.id === item.id);
    const keranjangBaru = barisAda
      ? keranjang.map((baris) =>
          baris.id === item.id ? { ...baris, jumlah: baris.jumlah + jumlah } : baris,
        )
      : [...keranjang, { id: item.id, jumlah }];

    try {
      simpanKeranjang(keranjangBaru);
      setKeranjang(keranjangBaru);
      setJumlah(1);
      setPesan(`${item.nama} berhasil ditambahkan ke keranjang!`);
      setPesanTipe("success");
    } catch (error) {
      console.error("Gagal menyimpan keranjang.", error);
      setPesan("Gagal menyimpan keranjang. Periksa penyimpanan browser lalu coba lagi.");
      setPesanTipe("error");
    }
  }

  if (stokError) {
    return (
      <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:bg-red-900/20 dark:border-red-800">
        <svg className="w-12 h-12 mx-auto text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="mt-3 font-semibold text-red-700 dark:text-red-400">Stok tidak dapat dimuat</p>
        <p className="mt-1 text-sm text-red-600 dark:text-red-500">Coba muat ulang halaman</p>
      </div>
    );
  }

  if (stok === 0) {
    return (
      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6 text-center dark:bg-amber-900/20 dark:border-amber-800">
        <svg className="w-12 h-12 mx-auto text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <p className="mt-3 text-lg font-semibold text-amber-700 dark:text-amber-400">Menu habis</p>
        <p className="mt-1 text-sm text-amber-600 dark:text-amber-500">Menu ini sedang tidak tersedia</p>
      </div>
    );
  }

  return (
    <form onSubmit={tambahKeKeranjang} className="mt-8 space-y-6 border-t border-slate-200 pt-6 dark:border-slate-700">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Pesan Menu
        </h2>
        <p className="mt-2 flex items-center gap-2 text-sm">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
            sisaStok > 5 
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
          }`}>
            <span className={`h-2 w-2 rounded-full ${sisaStok > 5 ? "bg-green-500" : "bg-amber-500"}`}></span>
            {stok} stok tersedia
          </span>
        </p>
      </div>

      {jumlahDiKeranjang > 0 && (
        <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400">
          <p className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Sudah ada <strong>{jumlahDiKeranjang}</strong> di keranjang. Tersedia untuk ditambahkan: <strong>{Math.max(0, sisaStok)}</strong>
          </p>
        </div>
      )}

      {!stokTidakCukup && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="jumlah-menu" className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Jumlah Pesanan
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setJumlah(Math.max(1, jumlah - 1))}
                className="rounded-lg border-2 border-slate-300 bg-white p-2 font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <input
                id="jumlah-menu"
                type="number"
                min={1}
                max={sisaStok}
                value={jumlah}
                onChange={(event) => {
                  const nilai = Number(event.target.value);
                  setJumlah(Number.isInteger(nilai) && nilai >= 1 ? Math.min(nilai, sisaStok) : 1);
                  setPesan("");
                }}
                className="w-20 rounded-lg border-2 border-slate-300 bg-white px-4 py-2 text-center text-lg font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
              />
              <button
                type="button"
                onClick={() => setJumlah(Math.min(sisaStok, jumlah + 1))}
                disabled={jumlah >= sisaStok}
                className="rounded-lg border-2 border-slate-300 bg-white p-2 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-3 font-semibold text-white shadow-lg shadow-blue-500/50 transition-all hover:shadow-xl hover:shadow-blue-500/60 hover:scale-105 active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Tambah ke Keranjang
            </button>
          </div>
        </div>
      )}

      {stokTidakCukup && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-center dark:bg-amber-900/20 dark:border-amber-800">
          <p className="font-semibold text-amber-700 dark:text-amber-400">Stok menu ini sudah ada di keranjang</p>
        </div>
      )}

      {pesan && (
        <div 
          role="alert" 
          aria-live="polite" 
          className={`rounded-lg border px-4 py-3 ${
            pesanTipe === "success"
              ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
              : "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
          }`}
        >
          <p className="flex items-center gap-2 font-medium">
            {pesanTipe === "success" ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {pesan}
          </p>
        </div>
      )}
    </form>
  );
}

