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
      <p
        className={
          menuItem.stok === 0
            ? "text-red-600 dark:text-red-400"
            : "text-slate-600 dark:text-slate-300"
        }
      >
        {menuItem.stok === 0 ? "Stok Habis" : `Sisa ${menuItem.stok} porsi`}
      </p>

      <TombolFavorit menuId={menuItem.id} />
      <FormPesan menu={menuItem} />

      <section className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
        <h2 className="mb-2 font-semibold">Menu terkait</h2>
        {menuTerkait.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Belum ada menu terkait.
          </p>
        ) : (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {menuTerkait.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/menu/${item.id}`}
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  {item.nama}
                </Link>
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
          &larr; Kembali ke Katalog
        </Link>
      </div>
    </article>
  );
}
