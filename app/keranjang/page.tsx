"use client";

import { useState } from "react";
import { rupiah } from "@/data/menu";
import Link from "next/link";

interface ItemKeranjang {
  id: number;
  nama: string;
  harga: number;
  jumlah: number;
  stok: number;
}

interface StrukPesanan {
  id: number;
  nama: string;
  kelas: string;
  metode: string;
  item: ItemKeranjang[];
  subtotal: number;
  diskon: number;
  ongkir: number;
  total: number;
  tanggal: string;
}

export default function HalamanKeranjang() {
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>(() => {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem("keranjang");
    return data ? JSON.parse(data) : [];
  });

  const [inputPromo, setInputPromo] = useState("");
  const [promoAktif, setPromoAktif] = useState(false);
  const [pesanPromo, setPesanPromo] = useState("");

  const [metodeKirim, setMetodeKirim] = useState("ambil");
  const [namaPemesan, setNamaPemesan] = useState("");
  const [kelas, setKelas] = useState("");
  const [pesanError, setPesanError] = useState("");

  const [strukData, setStrukData] = useState<StrukPesanan | null>(null);

  const simpanDanPerbarui = (dataBaru: ItemKeranjang[]) => {
    setKeranjang(dataBaru);
    localStorage.setItem("keranjang", JSON.stringify(dataBaru));
    window.dispatchEvent(new Event("keranjang-berubah"));
  };

  const handleKurang = (id: number) => {
    const dataBaru = keranjang.map((item) => {
      if (item.id === id && item.jumlah > 1) {
        return { ...item, jumlah: item.jumlah - 1 };
      }
      return item;
    });
    simpanDanPerbarui(dataBaru);
  };

  const handleTambah = (id: number) => {
    const dataBaru = keranjang.map((item) => {
      if (item.id === id && item.jumlah < item.stok) {
        return { ...item, jumlah: item.jumlah + 1 };
      }
      return item;
    });
    simpanDanPerbarui(dataBaru);
  };

  const handleHapus = (id: number) => {
    const dataBaru = keranjang.filter((item) => item.id !== id);
    simpanDanPerbarui(dataBaru);
  };

  const subtotal = keranjang.reduce(
    (acc, item) => acc + item.harga * item.jumlah,
    0
  );

  const handlePakaiPromo = () => {
    if (inputPromo.trim().toUpperCase() === "HEMAT10") {
      if (subtotal >= 20000) {
        setPromoAktif(true);
        setPesanPromo("Promo HEMAT10 dipakai: diskon 10%.");
      } else {
        setPromoAktif(false);
        setPesanPromo("Promo HEMAT10 butuh belanja minimal Rp 20.000.");
      }
    } else {
      setPromoAktif(false);
      setPesanPromo("Kode promo tidak dikenal.");
    }
  };

  const diskon = promoAktif && subtotal >= 20000 ? Math.round(subtotal * 0.1) : 0;
  const ongkir = metodeKirim === "diantar" ? 2000 : 0;
  const totalBayar = subtotal - diskon + ongkir;

  const handlePesanSekarang = (e: React.FormEvent) => {
    e.preventDefault();
    if (namaPemesan.trim().length < 3) {
      setPesanError("Nama pemesan wajib diisi minimal 3 huruf.");
      return;
    }
    if (metodeKirim === "diantar" && kelas.trim().length < 3) {
      setPesanError("Kelas wajib diisi minimal 3 karakter jika diantar.");
      return;
    }

    const pesananId = Number(new Date().getTime());
    const waktuSekarang = new Date().toLocaleString();

    const dataPesananBaru: StrukPesanan = {
      id: pesananId,
      nama: namaPemesan,
      kelas: metodeKirim === "diantar" ? kelas : "-",
      metode: metodeKirim,
      item: keranjang,
      subtotal,
      diskon,
      ongkir,
      total: totalBayar,
      tanggal: waktuSekarang,
    };

    const riwayatLama = JSON.parse(localStorage.getItem("riwayat") || "[]");
    localStorage.setItem(
      "riwayat",
      JSON.stringify([dataPesananBaru, ...riwayatLama])
    );

    setStrukData(dataPesananBaru);
    localStorage.removeItem("keranjang");
    setKeranjang([]);
    window.dispatchEvent(new Event("keranjang-berubah"));
    setPesanError("");
  };

  const kelasInput =
    "block w-full rounded border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500";

  if (strukData) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-green-700 dark:text-green-400">
          Pesanan Berhasil!
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          Terima kasih, <strong>{strukData.nama}</strong>.
        </p>

        <div className="my-4 space-y-2 border-y border-slate-200 py-3 dark:border-slate-800">
          <p className="text-sm font-semibold">Rincian Pesanan:</p>
          {strukData.item.map((i: ItemKeranjang) => (
            <div key={i.id} className="flex justify-between text-sm">
              <span>
                {i.nama} ×{i.jumlah}
              </span>
              <span>{rupiah(i.harga * i.jumlah)}</span>
            </div>
          ))}
        </div>

        <div className="mb-6 space-y-1 text-right text-sm text-slate-600 dark:text-slate-300">
          <p>Subtotal: {rupiah(strukData.subtotal)}</p>
          {strukData.diskon > 0 && (
            <p className="text-green-700 dark:text-green-400">
              Diskon: -{rupiah(strukData.diskon)}
            </p>
          )}
          <p>Ongkir: {rupiah(strukData.ongkir)}</p>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100">
            Total bayar: {rupiah(strukData.total)}
          </p>
          <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
            {strukData.metode === "diantar"
              ? `Diantar ke kelas: ${strukData.kelas}`
              : "Ambil sendiri di kantin"}
          </p>
        </div>

        <Link
          href="/menu"
          className="inline-block rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  if (keranjang.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-2xl font-bold">Keranjang Belanja</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Keranjang masih kosong.{" "}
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

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Keranjang Belanja</h1>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          <div className="space-y-3">
            {keranjang.map((item) => {
              const subtotalItem = item.harga * item.jumlah;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <h3 className="font-semibold">{item.nama}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {rupiah(item.harga)} × {item.jumlah} ={" "}
                      {rupiah(subtotalItem)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleKurang(item.id)}
                      aria-label={`Kurangi ${item.nama}`}
                      className="rounded border border-slate-300 px-2.5 py-1 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.jumlah}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTambah(item.id)}
                      aria-label={`Tambah ${item.nama}`}
                      className="rounded border border-slate-300 px-2.5 py-1 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => handleHapus(item.id)}
                      className="ml-2 text-xs text-red-600 underline dark:text-red-400"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 text-sm font-semibold">Kode Promo</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputPromo}
                onChange={(e) => setInputPromo(e.target.value)}
                placeholder="Masukkan kode promo (HEMAT10)"
                className={kelasInput}
              />
              <button
                type="button"
                onClick={handlePakaiPromo}
                className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Pakai
              </button>
            </div>
            {pesanPromo && (
              <p
                className={`mt-2 text-sm ${
                  promoAktif
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {pesanPromo}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 text-sm font-semibold">Cara Ambil</h2>
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="metode"
                  checked={metodeKirim === "ambil"}
                  onChange={() => setMetodeKirim("ambil")}
                />
                Ambil sendiri
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="metode"
                  checked={metodeKirim === "diantar"}
                  onChange={() => setMetodeKirim("diantar")}
                />
                Diantar (+Rp 2.000)
              </label>
            </div>
          </div>
        </div>

        <form
          onSubmit={handlePesanSekarang}
          className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-lg font-semibold">Data Pemesan</h2>

          <div>
            <input
              type="text"
              value={namaPemesan}
              onChange={(e) => setNamaPemesan(e.target.value)}
              placeholder="Nama pemesan"
              className={kelasInput}
            />
          </div>

          {metodeKirim === "diantar" && (
            <div>
              <input
                type="text"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                placeholder="Kelas tujuan (mis. X IPA 1)"
                className={kelasInput}
              />
            </div>
          )}

          <div className="space-y-1 border-t border-slate-200 pt-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{rupiah(subtotal)}</span>
            </div>
            {diskon > 0 && (
              <div className="flex justify-between text-green-700 dark:text-green-400">
                <span>Diskon</span>
                <span>-{rupiah(diskon)}</span>
              </div>
            )}
            {metodeKirim === "diantar" && (
              <div className="flex justify-between">
                <span>Ongkir</span>
                <span>{rupiah(ongkir)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-slate-100">
              <span>Total</span>
              <span>{rupiah(totalBayar)}</span>
            </div>
          </div>

          {pesanError && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {pesanError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Pesan Sekarang
          </button>
        </form>
      </div>
    </div>
  );
}
