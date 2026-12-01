import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/app/components/Navbar";
import localFont from "next/font/local";

const poppins = localFont({
  src: [
    { path: "./fonts/Poppins-Regular.ttf", weight: "400" },
    { path: "./fonts/Poppins-Bold.ttf", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: { default: "KantinKu", template: "%s" },
  description: "Katalog dan pemesanan menu kantin sekolah",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="antialiased">
      <body
        className={`${poppins.className} flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <Navbar />
        <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
        <footer className="border-t border-slate-200 bg-white p-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          KantinKu • dibuat di kelas Junior Web Developer
        </footer>
      </body>
    </html>
  );
}
