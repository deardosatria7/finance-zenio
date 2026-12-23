import Link from "next/link";
import {
  ArrowLeftRight,
  FileDown,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const FITUR = [
  {
    icon: LayoutDashboard,
    judul: "Ringkasan per bulan",
    isi: "Pemasukan, pengeluaran, dan sisa uang, dibandingkan dengan bulan lalu. Kategori terboros langsung kelihatan.",
  },
  {
    icon: MessageCircle,
    judul: "Catat lewat WhatsApp",
    isi: "Ketik seperti chat biasa. Bot mencatatnya, dan kamu bisa mengurungkan kalau salah.",
  },
  {
    icon: Wallet,
    judul: "Banyak wallet",
    isi: "Pisahkan uang tunai, rekening bank, dan dompet digital. Saldo tiap wallet dihitung sendiri.",
  },
  {
    icon: ArrowLeftRight,
    judul: "Transfer antar wallet",
    isi: "Pindah uang antar rekening tanpa terhitung sebagai pemasukan atau pengeluaran.",
  },
  {
    icon: FileDown,
    judul: "Export CSV",
    isi: "Unduh catatanmu dan olah lagi di spreadsheet.",
  },
  {
    icon: Lock,
    judul: "Masuk dengan Google",
    isi: "Tidak ada kata sandi baru untuk diingat, dan tiap akun hanya melihat datanya sendiri.",
  },
];

const CONTOH = [
  { pesan: "gajian 10jt", nama: "Gajian", nominal: "+Rp 10.000.000" },
  { pesan: "nasi padang 25rb", nama: "Nasi padang", nominal: "-Rp 25.000" },
  { pesan: "bensin 50rb", nama: "Bensin", nominal: "-Rp 50.000" },
];

function Logo() {
  return (
    <span className="flex items-center gap-2 font-bold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Wallet className="h-4 w-4" />
      </span>
      Finance Zenio
    </span>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <Logo />
        <Button asChild variant="outline">
          <Link href="/auth">Masuk</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance md:text-5xl">
              Catat setiap{" "}
              <span className="text-primary">
                pengeluaran/
                <wbr />
                pemasukan
              </span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground text-pretty">
              Pantau kemana uangmu pergi, catat melalui platform web atau kirim
              pesan ke WhatsApp, lalu lihat ringkasannya tiap bulan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/auth">Dashboard</Link>
              </Button>
              <Button size="lg" variant="ghost" asChild>
                <Link href="#fitur">Lihat fitur</Link>
              </Button>
            </div>
          </div>

          <figure className="rounded-2xl border bg-card p-5 shadow-sm">
            <figcaption className="text-sm text-muted-foreground">
              Contoh: dari chat jadi catatan
            </figcaption>
            <ul className="mt-4 space-y-4">
              {CONTOH.map((c) => (
                <li key={c.pesan} className="space-y-2">
                  <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm text-primary-foreground">
                    {c.pesan}
                  </p>
                  <p className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm">
                    <span className="font-medium">{c.nama}</span>
                    <span
                      className={`font-semibold whitespace-nowrap ${c.nominal.startsWith("+") ? "text-income" : "text-expense"}`}
                    >
                      {c.nominal}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </figure>
        </section>

        <section id="fitur" className="scroll-mt-8 border-t py-16">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Yang bisa kamu lakukan
          </h2>
          <ul className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FITUR.map((f) => (
              <li key={f.judul}>
                <f.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-semibold">{f.judul}</h3>
                <p className="mt-1 text-sm text-muted-foreground text-pretty">
                  {f.isi}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 md:px-8">
          <Logo />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Finance Zenio
          </p>
        </div>
      </footer>
    </div>
  );
}
