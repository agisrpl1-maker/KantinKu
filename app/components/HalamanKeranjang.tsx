"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  bacaKeranjang,
  EVENT_KERANJANG_BERUBAH,
  hitungSubtotal,
  type ItemKeranjang,
  simpanKeranjang,
} from "../../data/keranjang";
import { menu, rupiah } from "../../data/menu";
import { bacaSemuaStok, EVENT_STOK_MENU_BERUBAH, type DaftarStok } from "../../data/stok";
import { simpanCheckout } from "../../data/checkout";

const MINIMUM_PROMO = 20_000;
const BIAYA_ONGKIR = 2_000;

export default function HalamanKeranjang() {
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [stokMenu, setStokMenu] = useState<DaftarStok>(
    Object.fromEntries(menu.map((item) => [item.id, item.stock])),
  );
  const [stokError, setStokError] = useState(false);
  const [siap, setSiap] = useState(false);
  const [tahapCheckout, setTahapCheckout] = useState(false);
  const [namaPemesan, setNamaPemesan] = useState("");
  const [metode, setMetode] = useState<"Ambil sendiri" | "Diantar">("Ambil sendiri");
  const [kelas, setKelas] = useState("");
  const [kodePromo, setKodePromo] = useState("");
  const [promoAktif, setPromoAktif] = useState(false);
  const promoAktifRef = useRef(false);
  const [pesan, setPesan] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  const aturPromoAktif = useCallback((aktif: boolean) => {
    promoAktifRef.current = aktif;
    setPromoAktif(aktif);
  }, []);

  const muatKeranjang = useCallback(() => {
    try {
      const keranjangTerbaru = bacaKeranjang();
      setKeranjang(keranjangTerbaru);
      if (promoAktifRef.current && hitungSubtotal(keranjangTerbaru) < MINIMUM_PROMO) {
        aturPromoAktif(false);
        setKodePromo("");
        setPesan(`Promo HEMAT10 dibatalkan karena subtotal di bawah ${rupiah(MINIMUM_PROMO)}.`);
      } else {
        setPesan("");
      }
    } catch (error) {
      console.error("Gagal membaca keranjang.", error);
      setPesan("Keranjang tidak dapat dibaca. Periksa penyimpanan browser.");
    } finally {
      setSiap(true);
    }
  }, [aturPromoAktif]);

  useEffect(() => {
    function muatStok() {
      try {
        setStokMenu(bacaSemuaStok());
        setStokError(false);
      } catch (error) {
        console.error("Gagal membaca stok menu.", error);
        setStokError(true);
        setPesan("Stok menu tidak dapat dibaca. Coba muat ulang halaman.");
      }
    }

    const timer = window.setTimeout(muatKeranjang, 0);
    const timerStok = window.setTimeout(muatStok, 0);
    window.addEventListener(EVENT_KERANJANG_BERUBAH, muatKeranjang);
    window.addEventListener("storage", muatKeranjang);
    window.addEventListener(EVENT_STOK_MENU_BERUBAH, muatStok);
    window.addEventListener("storage", muatStok);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(timerStok);
      window.removeEventListener(EVENT_KERANJANG_BERUBAH, muatKeranjang);
      window.removeEventListener("storage", muatKeranjang);
      window.removeEventListener(EVENT_STOK_MENU_BERUBAH, muatStok);
      window.removeEventListener("storage", muatStok);
    };
  }, [muatKeranjang]);

  const subtotal = useMemo(() => hitungSubtotal(keranjang), [keranjang]);
  const diskon = promoAktif && subtotal >= MINIMUM_PROMO ? Math.round(subtotal * 0.1) : 0;
  const ongkir = metode === "Diantar" && keranjang.length > 0 ? BIAYA_ONGKIR : 0;
  const total = subtotal - diskon + ongkir;

  function simpanPerubahan(keranjangBaru: ItemKeranjang[]) {
    try {
      const promoDibatalkan =
        promoAktifRef.current && hitungSubtotal(keranjangBaru) < MINIMUM_PROMO;
      if (promoDibatalkan) {
        aturPromoAktif(false);
      }
      simpanKeranjang(keranjangBaru);
      setKeranjang(keranjangBaru);
      setPesanSukses("");
      if (promoDibatalkan) {
        setKodePromo("");
        setPesan(`Promo HEMAT10 dibatalkan karena subtotal di bawah ${rupiah(MINIMUM_PROMO)}.`);
      } else {
        setPesan("");
      }
    } catch (error) {
      console.error("Gagal memperbarui keranjang.", error);
      setPesan("Perubahan keranjang gagal disimpan. Coba lagi.");
    }
  }

  function ubahJumlah(id: number, jumlah: number) {
    const itemMenu = menu.find((item) => item.id === id);
    if (!itemMenu) {
      setPesan("Menu pada keranjang tidak ditemukan. Hapus item tersebut untuk melanjutkan.");
      return;
    }
    if (jumlah <= 0) {
      simpanPerubahan(keranjang.filter((item) => item.id !== id));
      return;
    }
    if (jumlah > stokMenu[id]) {
      setPesan(`Jumlah ${itemMenu.nama} tidak boleh melebihi stok (${stokMenu[id]}).`);
      return;
    }
    simpanPerubahan(keranjang.map((item) => (item.id === id ? { ...item, jumlah } : item)));
  }

  function pakaiPromo() {
    const kode = kodePromo.trim().toLocaleUpperCase("id-ID").replace("I", "1").replace("O", "0");
    if (kode !== "HEMAT10") {
      aturPromoAktif(false);
      setPesan("Kode promo tidak dikenal.");
      return;
    }
    if (subtotal < MINIMUM_PROMO) {
      aturPromoAktif(false);
      setPesan(`Promo HEMAT10 butuh belanja minimal ${rupiah(MINIMUM_PROMO)}.`);
      return;
    }
    setKodePromo(kode);
    aturPromoAktif(true);
    setPesan("Promo HEMAT10 dipakai: diskon 10%.");
  }

  function pesanSekarang(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesan("");
    setPesanSukses("");

    if (namaPemesan.trim().length < 3) {
      setPesan("Nama pemesan minimal 3 huruf.");
      return;
    }
    if (metode === "Diantar" && kelas.trim().length < 3) {
      setPesan("Kelas minimal 3 karakter.");
      return;
    }

    const itemPesanan = keranjang.map((baris) => {
      const itemMenu = menu.find((item) => item.id === baris.id);
      return itemMenu ? { baris, itemMenu } : undefined;
    });
    const itemTidakValid = itemPesanan.find(
      (item) => !item || item.baris.jumlah > stokMenu[item.baris.id],
    );
    if (itemTidakValid) {
      setPesan("Ada menu yang jumlahnya melebihi stok. Periksa kembali keranjang.");
      return;
    }
    if (stokError) {
      setPesan("Stok menu tidak dapat dibaca. Coba muat ulang halaman.");
      return;
    }
    if (itemPesanan.length === 0) {
      setPesan("Keranjang masih kosong.");
      return;
    }

    const jumlahDiskon = promoAktif && subtotal >= MINIMUM_PROMO ? Math.round(subtotal * 0.1) : 0;
    const jumlahOngkir = metode === "Diantar" ? BIAYA_ONGKIR : 0;
    const totalBayar = subtotal - jumlahDiskon + jumlahOngkir;
    const detailPesanan = itemPesanan.flatMap((item) =>
      item
        ? [
            {
              id: item.itemMenu.id,
              nama: item.itemMenu.nama,
              jumlah: item.baris.jumlah,
              harga: item.itemMenu.harga,
            },
          ]
        : [],
    );
    const pesanan = {
      id: `${Date.now()}`,
      namaPemesan: namaPemesan.trim(),
      metode,
      ...(metode === "Diantar" ? { kelas: kelas.trim() } : {}),
      items: detailPesanan,
      subtotal,
      diskon: jumlahDiskon,
      ongkir: jumlahOngkir,
      total: totalBayar,
      dibuatPada: new Date().toISOString(),
    };

    try {
      simpanCheckout(pesanan, keranjang);
      setKeranjang([]);
      setTahapCheckout(false);
      setPesan("");
      aturPromoAktif(false);
      setKodePromo("");
      setNamaPemesan("");
      setKelas("");
      setMetode("Ambil sendiri");
      setPesanSukses(
        `Terima kasih, ${pesanan.namaPemesan}! ${
          metode === "Diantar" ? `Pesanan diantar ke kelas ${kelas.trim()}.` : "Pesanan diambil sendiri di kantin."
        } Subtotal ${rupiah(subtotal)}, diskon ${rupiah(jumlahDiskon)}, ongkir ${rupiah(jumlahOngkir)}, total bayar ${rupiah(totalBayar)}. Keranjang dikosongkan dan pesanan disimpan ke riwayat.`,
      );
    } catch (error) {
      console.error("Gagal menyelesaikan checkout.", error);
      setPesan(error instanceof Error ? error.message : "Checkout gagal disimpan. Coba lagi.");
    }
  }

  if (!siap) {
    return <p className="py-8 text-center text-slate-600">Memuat keranjang...</p>;
  }

  const adaItem = keranjang.length > 0;

  return (
    <section>
      <h1 className="mb-6 text-4xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-slate-100 dark:to-slate-300">
        {tahapCheckout ? "Checkout" : "Keranjang Belanja"}
      </h1>

      {pesanSukses && (
        <p aria-live="polite" className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400">
          {pesanSukses} <Link href="/riwayat" className="font-semibold underline hover:no-underline">Lihat riwayat</Link>
        </p>
      )}
      {pesan && <p aria-live="polite" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400">{pesan}</p>}

      {!adaItem ? (
        <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-12 text-center dark:bg-slate-800/50 dark:border-slate-700">
          <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 dark:bg-slate-700">
            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">Keranjang masih kosong</p>
          <Link href="/menu" className="mt-4 inline-flex items-center gap-2 text-blue-600 hover:underline dark:text-blue-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Lihat Menu
          </Link>
        </div>
      ) : !tahapCheckout ? (
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <section className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
            <h2 className="mb-4 pb-4 border-b border-slate-200 font-bold text-lg dark:border-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Barang Dipilih ({keranjang.reduce((jumlah, item) => jumlah + item.jumlah, 0)})
              </span>
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {keranjang.map((baris) => {
                const item = menu.find((pilihan) => pilihan.id === baris.id);
                return (
                  <div key={baris.id} className="flex justify-between gap-4 py-4">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{item?.nama ?? "Menu tidak tersedia"}</p>
                      {item ? (
                        <div className="mt-3 flex items-center gap-3">
                          <button 
                            type="button" 
                            aria-label={`Kurangi ${item.nama}`} 
                            onClick={() => ubahJumlah(baris.id, baris.jumlah - 1)}
                            className="rounded-lg border-2 border-slate-300 bg-white p-1.5 hover:bg-slate-50 transition-colors dark:bg-slate-800 dark:border-slate-600 dark:hover:bg-slate-700"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          <span className="w-12 text-center font-semibold">{baris.jumlah}</span>
                          <button 
                            type="button" 
                            aria-label={`Tambah ${item.nama}`} 
                            disabled={baris.jumlah >= (stokMenu[item.id] ?? 0)} 
                            onClick={() => ubahJumlah(baris.id, baris.jumlah + 1)}
                            className="rounded-lg border-2 border-slate-300 bg-white p-1.5 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:bg-slate-800 dark:border-slate-600 dark:hover:bg-slate-700"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            onClick={() => ubahJumlah(baris.id, 0)} 
                            className="ml-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : (
                        <button 
                          type="button" 
                          onClick={() => ubahJumlah(baris.id, 0)} 
                          className="mt-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{item ? rupiah(item.harga * baris.jumlah) : "—"}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
            <h3 className="font-bold text-lg">Ringkasan Belanja</h3>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-semibold">{rupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between border-t pt-4 text-lg font-bold border-slate-200 dark:border-slate-700">
              <span>Total</span>
              <span className="text-blue-600 dark:text-blue-400">{rupiah(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => setTahapCheckout(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-500/50 transition-all hover:shadow-xl hover:shadow-blue-500/60 hover:scale-105 active:scale-95"
            >
              <span>Lanjut ke Checkout</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </aside>
        </div>
      ) : (
        <form onSubmit={pesanSekarang} className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setTahapCheckout(false)}
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Kembali ke Keranjang
            </button>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Informasi Pemesan
              </h3>
              <label htmlFor="nama-pemesan" className="block">
                <span className="block text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Nama Pemesan</span>
                <input
                  id="nama-pemesan"
                  value={namaPemesan}
                  onChange={(event) => setNamaPemesan(event.target.value)}
                  required
                  minLength={3}
                  placeholder="Minimal 3 huruf"
                  className="w-full rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
                />
              </label>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
                Kode Promo
              </h3>
              <div className="flex gap-2">
                <input
                  id="kode-promo"
                  value={kodePromo}
                  onChange={(event) => setKodePromo(event.target.value)}
                  placeholder="HEMAT10"
                  className="min-w-0 flex-1 rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
                />
                <button 
                  type="button" 
                  onClick={pakaiPromo} 
                  className="rounded-lg bg-slate-800 px-6 py-2.5 font-semibold text-white hover:bg-slate-700 transition-colors dark:bg-slate-700 dark:hover:bg-slate-600"
                >
                  Pakai
                </button>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Diskon 10% untuk belanja minimal {rupiah(MINIMUM_PROMO)}.</p>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Metode Pengambilan
              </h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="metode" 
                  checked={metode === "Ambil sendiri"} 
                  onChange={() => setMetode("Ambil sendiri")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="group-hover:text-blue-600 transition-colors">Ambil sendiri</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="metode" 
                  checked={metode === "Diantar"} 
                  onChange={() => setMetode("Diantar")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="group-hover:text-blue-600 transition-colors">Diantar ({rupiah(BIAYA_ONGKIR)})</span>
              </label>
              {metode === "Diantar" && (
                <label htmlFor="kelas-pemesan" className="block mt-4">
                  <span className="block text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Kelas</span>
                  <input
                    id="kelas-pemesan"
                    value={kelas}
                    onChange={(event) => setKelas(event.target.value)}
                    required
                    minLength={3}
                    placeholder="Contoh: XII RPL 1"
                    className="w-full rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-900 dark:border-slate-600 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
                  />
                </label>
              )}
            </section>

            <button 
              type="submit" 
              disabled={stokError} 
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-500/50 transition-all hover:shadow-xl hover:shadow-blue-500/60 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Pesan Sekarang</span>
            </button>
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-sm dark:bg-slate-800/50 dark:border-slate-700">
            <div className="mb-4 flex justify-between border-b pb-4 font-bold border-slate-200 dark:border-slate-700">
              <h2 className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Pesanan ({keranjang.reduce((jumlah, item) => jumlah + item.jumlah, 0)})
              </h2>
              <Link href="/menu" className="font-normal text-sm text-blue-600 hover:underline dark:text-blue-400">Ubah</Link>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {keranjang.map((baris) => {
                const item = menu.find((pilihan) => pilihan.id === baris.id);
                return (
                  <div key={baris.id} className="flex justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-100">{item?.nama ?? "Menu tidak tersedia"}</p>
                      {item ? (
                        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {baris.jumlah} × {rupiah(item.harga)}
                        </div>
                      ) : (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">Menu tidak tersedia</p>
                      )}
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{item ? rupiah(item.harga * baris.jumlah) : "—"}</span>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-2 border-t pt-4 text-sm border-slate-200 dark:border-slate-700">
              <div className="flex justify-between"><dt className="text-slate-600 dark:text-slate-400">Subtotal</dt><dd className="font-semibold">{rupiah(subtotal)}</dd></div>
              {diskon > 0 && <div className="flex justify-between text-green-600 dark:text-green-400"><dt>Diskon</dt><dd className="font-semibold">−{rupiah(diskon)}</dd></div>}
              {metode === "Diantar" && <div className="flex justify-between"><dt className="text-slate-600 dark:text-slate-400">Ongkir</dt><dd className="font-semibold">{rupiah(BIAYA_ONGKIR)}</dd></div>}
              <div className="flex justify-between border-t pt-3 text-lg font-bold border-slate-200 dark:border-slate-700">
                <dt>Total</dt>
                <dd className="text-blue-600 dark:text-blue-400">{rupiah(total)}</dd>
              </div>
            </dl>
          </aside>
        </form>
      )}
    </section>
  );
}
