import { PageHeader, PageShell } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { EmptyState } from "@/components/empty-state";
import { db } from "@/db";
import { pemasukan, pengeluaran } from "@/db/schema";
import { getUserSessionSSR } from "@/lib/session";
import type { Pemasukan, Pengeluaran } from "@/lib/types";
import { and, eq, gte, lt } from "drizzle-orm";
import { ButtonAddNewPemasukan } from "./pemasukan/components/add-new-pemasukan";
import { ButtonAddNewPengeluaran } from "./pengeluaran/components/add-new-pengeluaran";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import Link from "next/link";
import { formatRupiah, formatDate } from "@/lib/utils";
import FinanceChart from "@/components/finance-chart";
import { getSaldoPerWallet } from "@/lib/wallets";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agt",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export default async function DashboardPage() {
  const session = await getUserSessionSSR();
  const saldoWallet = await getSaldoPerWallet(session.user.id);
  const walletAktif = saldoWallet.filter((w) => w.archivedAt === null);
  let pengeluaranAll: Pengeluaran[] = [];
  let pemasukanAll: Pemasukan[] = [];

  pengeluaranAll = await db
    .select()
    .from(pengeluaran)
    .where(eq(pengeluaran.userId, session.user.id));

  pemasukanAll = await db
    .select()
    .from(pemasukan)
    .where(eq(pemasukan.userId, session.user.id));

  const totalPemasukan = pemasukanAll.reduce(
    (sum, item) => sum + Number.parseFloat(item.nominal),
    0,
  );
  const totalPengeluaran = pengeluaranAll.reduce(
    (sum, item) => sum + Number.parseFloat(item.nominal),
    0,
  );
  // Saldo awal semua wallet (termasuk arsip) ikut dihitung, sama seperti getSaldo()
  const totalSaldoAwal = saldoWallet.reduce((sum, w) => sum + w.saldoAwal, 0);
  const saldo = totalSaldoAwal + totalPemasukan - totalPengeluaran;

  const recentPemasukan = [...pemasukanAll]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);
  const recentPengeluaran = [...pengeluaranAll]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  // Build monthly data for last 6 months
  const now = new Date();
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const nextD = new Date(d.getFullYear(), d.getMonth() + 1, 1);

    const masuk = pemasukanAll
      .filter((p) => {
        const t = new Date(p.createdAt);
        return t >= d && t < nextD;
      })
      .reduce((s, p) => s + Number(p.nominal), 0);

    const keluar = pengeluaranAll
      .filter((p) => {
        const t = new Date(p.createdAt);
        return t >= d && t < nextD;
      })
      .reduce((s, p) => s + Number(p.nominal), 0);

    return {
      bulan: MONTH_LABELS[d.getMonth()],
      pemasukan: masuk,
      pengeluaran: keluar,
    };
  });

  // Category breakdown for pengeluaran
  const categoryMap: Record<string, number> = {};
  for (const p of pengeluaranAll) {
    const k = p.kategori || "Lainnya";
    categoryMap[k] = (categoryMap[k] ?? 0) + Number(p.nominal);
  }
  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return (
    <PageShell>
        <PageHeader
          title="Ringkasan"
          description={`Halo, ${session.user.name}. Ini kondisi keuangan kamu.`}
        />

        <div className="grid gap-3 md:grid-cols-3">
          <StatCard label="Saldo saat ini" value={saldo} />
          <StatCard
            label="Total pemasukan"
            value={totalPemasukan}
            tone="masuk"
            hint={`${pemasukanAll.length} transaksi sepanjang waktu`}
            href="/dashboard/pemasukan"
          />
          <StatCard
            label="Total pengeluaran"
            value={totalPengeluaran}
            tone="keluar"
            hint={`${pengeluaranAll.length} transaksi sepanjang waktu`}
            href="/dashboard/pengeluaran"
          />
        </div>

        {/* Saldo per wallet */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Saldo per Wallet</h2>
            <Link
              href="/dashboard/wallet"
              className="text-sm text-muted-foreground hover:underline"
            >
              Kelola wallet
            </Link>
          </div>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            {walletAktif.map((w) => (
              <Card key={w.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {w.nama}
                    {w.isDefault && " (default)"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-xl font-bold ${
                      w.saldo < 0 ? "text-expense" : ""
                    }`}
                  >
                    {formatRupiah(w.saldo)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div>
          <FinanceChart monthlyData={monthlyData} categoryData={categoryData} />
        </div>

        {/* Recent Transactions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">
                Pemasukan Terbaru
              </CardTitle>
              <ButtonAddNewPemasukan small_ver={true} wallets={walletAktif} />
            </CardHeader>
            <CardContent>
              {recentPemasukan.length > 0 ? (
                <div className="space-y-3">
                  {recentPemasukan.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {item.namaPemasukan}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.kategori} · {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-semibold text-income">
                          +{formatRupiah(item.nominal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ArrowUpRight}
                  title="Belum ada data pemasukan"
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">
                Pengeluaran Terbaru
              </CardTitle>
              <ButtonAddNewPengeluaran small_ver={true} wallets={walletAktif} />
            </CardHeader>
            <CardContent>
              {recentPengeluaran.length > 0 ? (
                <div className="space-y-3">
                  {recentPengeluaran.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {item.namaPengeluaran}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.kategori} · {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-semibold text-expense">
                          -{formatRupiah(item.nominal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ArrowDownRight}
                  title="Belum ada data pengeluaran"
                />
              )}
            </CardContent>
          </Card>
        </div>
    </PageShell>
  );
}
