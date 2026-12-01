import Link from "next/link";
import { menu } from "@/data/menu";
import KartuMenu from "@/app/components/KartuMenu";

export default function Beranda() {
  const pilihan = menu.slice(0, 3);
  return (
    <div>
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold">Temukan menu pilihan Anda</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Makanan, minuman, dan camilan. Pesan langsung dari kantin di sini.
        </p>
        <Link
          href="/menu"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          Lihat semua menu
        </Link>
      </section>
      <h2 className="mb-3 text-xl font-semibold">Menu pilihan</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pilihan.map((item) => (
          <KartuMenu key={item.id} menu={item} />
        ))}
      </div>
    </div>
  );
}
