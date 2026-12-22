import Link from "next/link";
import { ReceiptText, SearchX } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bagianWIB, kunciBulan } from "@/lib/periode";
import { cn, formatRupiah } from "@/lib/utils";

export type BarisTransaksi = {
  id: number;
  nama: string;
  kategori: string;
  nominal: string;
  wallet: string | null;
  createdAt: Date;
  aksi: React.ReactNode;
};

/** "YYYY-MM-DD" menurut WIB, dipakai untuk mengelompokkan per hari */
export function kunciHari(date: Date) {
  const b = bagianWIB(date);
  return `${kunciBulan(b)}-${String(b.hari).padStart(2, "0")}`;
}

function judulHari(kunci: string) {
  if (kunci === kunciHari(new Date())) return "Hari ini";
  if (kunci === kunciHari(new Date(Date.now() - 86_400_000))) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${kunci}T12:00:00+07:00`));
}

export function TransactionList({
  jenis,
  data,
  totalPerHari,
  terfilter,
}: {
  jenis: "pemasukan" | "pengeluaran";
  data: BarisTransaksi[]; // urut dari yang terbaru
  totalPerHari: Record<string, number>; // seluruh hari itu, bukan hanya halaman ini
  terfilter: boolean;
}) {
  const warna = jenis === "pemasukan" ? "text-income" : "text-expense";

  if (data.length === 0) {
    return (
      <div className="rounded-xl border bg-card">
        {terfilter ? (
          <div className="pb-6">
            <EmptyState
              icon={SearchX}
              title="Tidak ada yang cocok"
              description="Coba kata kunci, bulan, atau wallet lain."
            />
            <div className="flex justify-center">
              <Button variant="outline" asChild>
                <Link href={`/dashboard/${jenis}`}>Reset filter</Link>
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title={`Belum ada ${jenis}`}
            description={`Tekan "Tambah ${jenis}" untuk membuat catatan pertama.`}
          />
        )}
      </div>
    );
  }

  const hari = new Map<string, BarisTransaksi[]>();
  for (const t of data) {
    const k = kunciHari(t.createdAt);
    hari.set(k, [...(hari.get(k) ?? []), t]);
  }

  return (
    <div className="flex flex-col gap-4">
      {[...hari].map(([kunci, baris]) => (
        <section
          key={kunci}
          className="overflow-hidden rounded-xl border bg-card"
        >
          <h2 className="flex flex-wrap justify-between gap-2 border-b bg-muted/50 px-4 py-2 text-sm">
            <span className="font-semibold">{judulHari(kunci)}</span>
            <span className="text-muted-foreground">
              Total {formatRupiah(totalPerHari[kunci] ?? 0)}
            </span>
          </h2>
          <ul className="divide-y">
            {baris.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
              >
                <div className="min-w-40 flex-1">
                  <p className="font-medium break-words">{t.nama}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{t.kategori}</Badge>
                    <span>{t.wallet ?? "Tanpa wallet"}</span>
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <p className={cn("font-semibold whitespace-nowrap", warna)}>
                    {formatRupiah(t.nominal)}
                  </p>
                  <div className="flex gap-2">{t.aksi}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
