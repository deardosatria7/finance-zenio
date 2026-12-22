import { eq } from "drizzle-orm";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { CategoryBreakdown } from "@/components/category-breakdown";
import { EmptyState } from "@/components/empty-state";
import FinanceChart from "@/components/finance-chart";
import { MonthStepper } from "@/components/month-stepper";
import { PageHeader, PageShell } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/db";
import { pemasukan, pengeluaran } from "@/db/schema";
import {
  bacaBulan,
  bagianWIB,
  daftarBulan,
  geserBulan,
  kunciBulan,
  namaBulan,
  rentangPeriode,
} from "@/lib/periode";
import { getUserSessionSSR } from "@/lib/session";
import { formatDate, formatRupiah } from "@/lib/utils";
import { getSaldoPerWallet } from "@/lib/wallets";
import { ButtonAddNewPemasukan } from "./pemasukan/components/add-new-pemasukan";
import { ButtonAddNewPengeluaran } from "./pengeluaran/components/add-new-pengeluaran";

type Transaksi = {
  id: number;
  nama: string;
  kategori: string;
  nominal: string;
  createdAt: Date;
};

function jumlah(data: Transaksi[]) {
  return data.reduce((s, t) => s + Number(t.nominal), 0);
}

function antara(data: Transaksi[], dari: Date, sampai: Date) {
  return data.filter((t) => t.createdAt >= dari && t.createdAt < sampai);
}

function banding(kini: number, lalu: number, labelLalu: string) {
  if (lalu === 0) return `Belum ada pembanding di ${labelLalu}`;
  const p = Math.round(((kini - lalu) / lalu) * 100);
  if (p === 0) return `Hampir sama dengan ${labelLalu}`;
  return `${p > 0 ? "Naik" : "Turun"} ${Math.abs(p)}% dari ${labelLalu}`;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getUserSessionSSR();
  const params = await searchParams;
  const pilih = bacaBulan(params.bulan);
  const periode = rentangPeriode(pilih);
  const label = namaBulan(pilih);

  const [saldoWallet, barisMasuk, barisKeluar] = await Promise.all([
    getSaldoPerWallet(session.user.id),
    db.select().from(pemasukan).where(eq(pemasukan.userId, session.user.id)),
    db
      .select()
      .from(pengeluaran)
      .where(eq(pengeluaran.userId, session.user.id)),
  ]);
  const semuaMasuk = barisMasuk.map((t) => ({ ...t, nama: t.namaPemasukan }));
  const semuaKeluar = barisKeluar.map((t) => ({
    ...t,
    nama: t.namaPengeluaran,
  }));
  const walletAktif = saldoWallet.filter((w) => w.archivedAt === null);

  // Saldo adalah posisi sekarang, tidak ikut bulan yang dipilih. Saldo awal wallet
  // arsip ikut dihitung, sama seperti getSaldo()
  const saldo =
    saldoWallet.reduce((s, w) => s + w.saldoAwal, 0) +
    jumlah(semuaMasuk) -
    jumlah(semuaKeluar);

  const masukBulanIni = antara(semuaMasuk, periode.dari, periode.sampai);
  const keluarBulanIni = antara(semuaKeluar, periode.dari, periode.sampai);
  const totalMasuk = jumlah(masukBulanIni);
  const totalKeluar = jumlah(keluarBulanIni);
  const selisih = totalMasuk - totalKeluar;

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const bulan = geserBulan(pilih, i - 5);
    const diBulanIni = (t: Transaksi) =>
      kunciBulan(bagianWIB(t.createdAt)) === kunciBulan(bulan);
    return {
      bulan: namaBulan(bulan, "short"),
      pemasukan: jumlah(semuaMasuk.filter(diBulanIni)),
      pengeluaran: jumlah(semuaKeluar.filter(diBulanIni)),
    };
  });

  const perKategori: Record<string, number> = {};
  for (const t of keluarBulanIni) {
    const k = t.kategori || "Lainnya";
    perKategori[k] = (perKategori[k] ?? 0) + Number(t.nominal);
  }
  const categoryData = Object.entries(perKategori)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const tertua = [...semuaMasuk, ...semuaKeluar].reduce(
    (min, t) => (t.createdAt < min ? t.createdAt : min),
    new Date(),
  );

  const query = `month=${pilih.bulan}&year=${pilih.tahun}`;

  return (
    <PageShell>
      <PageHeader
        title="Ringkasan"
        description={`Halo, ${session.user.name}. Ini kondisi keuangan kamu.`}
      >
        <MonthStepper
          pilih={pilih}
          berjalan={periode.berjalan}
          daftar={daftarBulan(tertua, pilih)}
        />
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`Pemasukan ${label}`}
          value={totalMasuk}
          tone="masuk"
          hint={banding(
            totalMasuk,
            jumlah(antara(semuaMasuk, periode.dariLalu, periode.sampaiLalu)),
            periode.labelLalu,
          )}
          href={`/dashboard/pemasukan?${query}`}
        />
        <StatCard
          label={`Pengeluaran ${label}`}
          value={totalKeluar}
          tone="keluar"
          hint={banding(
            totalKeluar,
            jumlah(antara(semuaKeluar, periode.dariLalu, periode.sampaiLalu)),
            periode.labelLalu,
          )}
          href={`/dashboard/pengeluaran?${query}`}
        />
        <StatCard
          label={selisih < 0 ? "Tekor" : "Sisa"}
          value={selisih}
          hint={
            selisih < 0
              ? "Pengeluaran lebih besar dari pemasukan"
              : "Pemasukan dikurangi pengeluaran"
          }
        />
        <StatCard
          label="Saldo saat ini"
          value={saldo}
          hint="Semua wallet, tidak tergantung bulan"
          href="/dashboard/wallet"
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <CategoryBreakdown
          data={categoryData}
          periode={label}
          href={`/dashboard/pengeluaran?${query}`}
        />
        <FinanceChart monthlyData={monthlyData} />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Saldo per wallet</h2>
          <Link
            href="/dashboard/wallet"
            className="text-sm text-primary hover:underline"
          >
            Kelola wallet
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {walletAktif.map((w) => (
            <StatCard
              key={w.id}
              label={w.isDefault ? `${w.nama} (default)` : w.nama}
              value={w.saldo}
            />
          ))}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <DaftarTransaksi
          jenis="pemasukan"
          data={masukBulanIni}
          periode={label}
          aksi={<ButtonAddNewPemasukan small_ver wallets={walletAktif} />}
        />
        <DaftarTransaksi
          jenis="pengeluaran"
          data={keluarBulanIni}
          periode={label}
          aksi={<ButtonAddNewPengeluaran small_ver wallets={walletAktif} />}
        />
      </div>
    </PageShell>
  );
}

function DaftarTransaksi({
  jenis,
  data,
  periode,
  aksi,
}: {
  jenis: "pemasukan" | "pengeluaran";
  data: Transaksi[];
  periode: string;
  aksi: React.ReactNode;
}) {
  const masuk = jenis === "pemasukan";
  const terbaru = [...data]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">
          {masuk ? "Pemasukan" : "Pengeluaran"} terbaru
        </CardTitle>
        {aksi}
      </CardHeader>
      <CardContent>
        {terbaru.length === 0 ? (
          <EmptyState
            icon={masuk ? ArrowUpRight : ArrowDownRight}
            title={`Belum ada ${jenis} di ${periode}`}
          />
        ) : (
          <ul className="divide-y">
            {terbaru.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{t.nama}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.kategori} · {formatDate(t.createdAt)}
                  </p>
                </div>
                <p
                  className={`font-semibold whitespace-nowrap ${masuk ? "text-income" : "text-expense"}`}
                >
                  {masuk ? "+" : "-"}
                  {formatRupiah(t.nominal)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
