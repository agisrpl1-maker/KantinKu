export function Judul({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="animate-fade-up mb-6 flex items-start gap-3">
      <span aria-hidden="true" className="mt-1.5 h-8 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-orange-400 to-rose-500" />
      <div>
        <h1 className="text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">{children}</h1>
        {sub && <p className="mt-1 text-stone-600">{sub}</p>}
      </div>
    </div>
  );
}

export function Kosong({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-fade-up rounded-3xl border-2 border-dashed border-orange-200 bg-white/70 p-10 text-center text-stone-500">
      <p className="mb-3 text-4xl" aria-hidden="true">🍽️</p>
      {children}
    </div>
  );
}

export const STAGGER = ["stagger-1", "stagger-2", "stagger-3", "stagger-4", "stagger-5", "stagger-6"];

export const kelasKartu = "rounded-3xl border border-orange-100 bg-white p-5 shadow-sm";

export const kelasInput =
  "mt-1 block w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-stone-900 transition-all duration-150 placeholder:text-stone-400 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/15";

export const kelasTombol =
  "inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

export const kelasTombolSekunder =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-stone-900 bg-white px-5 py-2 text-sm font-bold text-stone-900 transition-all hover:bg-stone-900 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

export const kelasTombolKecil =
  "inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700 transition-all hover:bg-orange-500 hover:text-white active:scale-90 disabled:cursor-not-allowed disabled:opacity-50";

export const kelasTautan =
  "group inline-flex items-center gap-1 text-sm font-bold text-orange-600 transition-colors hover:text-rose-600";

export const kelasBadgeKategori =
  "inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-700";
