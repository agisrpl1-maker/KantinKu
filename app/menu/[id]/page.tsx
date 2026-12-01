import { notFound } from "next/navigation";
import { menu, rupiah } from "@/data/menu";
import Link from "next/link";
import FormPesan from "@/app/components/FormPesan";
import TombolFavorit from "@/app/components/TombolFavorit";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DetailMenu({ params }: PageProps) {
  const { id } = await params;
  const menuItem = menu.find((item) => item.id === Number(id));
  if (!menuItem) notFound();

  const menuTerkait = menu.filter(
    (item) => item.kategori === menuItem.kategori && item.id !== menuItem.id
  );

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950 dark:text-blue-300">
        {menuItem.kategori}
      </span>
      <h1 className="mt-2 text-3xl font-bold">{menuItem.nama}</h1>
      <p className="mt-4 text-xl font-semibold">{rupiah(menuItem.harga)}</p>
      <p className="text-slate-600 dark:text-slate-300">
        {menuItem.stok === 0 ? "Stok Habis" : `Sisa ${menuItem.stok} stok`}
      </p>

      <TombolFavorit menuId={menuItem.id} />
      <FormPesan menu={menuItem} />

      <section className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
        <h2 className="font-semibold">Menu terkait</h2>
        {menuTerkait.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Belum ada menu terkait.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {menuTerkait.map((item) => (
              <li key={item.id} className="flex items-center justify-between text-sm">
                <Link
                  href={`/menu/${item.id}`}
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  {item.nama}
                </Link>
                <span className="text-slate-600 dark:text-slate-400">
                  {rupiah(item.harga)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6">
        <Link
          href="/menu"
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          &larr; Kembali ke katalog
        </Link>
      </div>
    </article>
  );
}
