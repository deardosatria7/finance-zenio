import SearchBar from "@/components/search-bar";
import { db } from "@/db";
import { pengeluaran } from "@/db/schema";
import { getUserSessionSSR } from "@/lib/session";
import { and, eq, ilike, gte, lt, sql } from "drizzle-orm";
import { PageHeader, PageShell } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { getDateRange } from "@/lib/utils";
import { bagianWIB, waktuWIB } from "@/lib/periode";
import Pagination from "@/components/pagination";
import PengeluaranTable from "./components/pengeluaran-table";
import { ButtonAddNewPengeluaran } from "./components/add-new-pengeluaran";
import MonthFilter from "@/components/month-filter";
import ExportButton from "@/components/export-button";
import { getWallets } from "@/lib/wallets";
import WalletFilter from "@/components/wallet-filter";

export default async function PengeluaranPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getUserSessionSSR();
  const params = await searchParams;
  const now = new Date();
  const kini = bagianWIB(now);
  const startOfMonth = waktuWIB(kini.tahun, kini.bulan);
  const startOfNextMonth = waktuWIB(kini.tahun, kini.bulan + 1);

  const searchQuery =
    typeof params.search === "string" ? params.search.trim() : "";

  const page = Number(params.page ?? 1);
  const limit = Number(params.limit ?? 10);
  const offset = (page - 1) * limit;

  const filterMonth =
    typeof params.month === "string" ? Number(params.month) : null;
  const filterYear =
    typeof params.year === "string" ? Number(params.year) : null;

  // ?wallet=abc diabaikan, bukan dikirim ke DB sebagai NaN
  const filterWallet =
    typeof params.wallet === "string" && Number.isInteger(Number(params.wallet))
      ? Number(params.wallet)
      : null;
  const diWallet =
    filterWallet !== null ? eq(pengeluaran.walletId, filterWallet) : undefined;

  // Build filter date range for selected month/year
  const { dateFrom, dateTo } = getDateRange(filterMonth, filterYear);

  const baseWhere = and(
    eq(pengeluaran.userId, session.user.id),
    searchQuery
      ? ilike(pengeluaran.namaPengeluaran, `%${searchQuery}%`)
      : undefined,
    dateFrom ? gte(pengeluaran.createdAt, dateFrom) : undefined,
    dateTo ? lt(pengeluaran.createdAt, dateTo) : undefined,
    diWallet,
  );

  const [dataPengeluaran, countResult, allTimeResult, monthResult, wallets] =
    await Promise.all([
      db.query.pengeluaran.findMany({
        where: baseWhere,
        with: { wallet: { columns: { nama: true } } },
        orderBy: (p, { desc }) => desc(p.createdAt),
        limit,
        offset,
      }),

      db
        .select({ count: sql<number>`count(*)` })
        .from(pengeluaran)
        .where(baseWhere),

      db
        .select({
          total: sql<string>`COALESCE(SUM(${pengeluaran.nominal}), 0)`,
        })
        .from(pengeluaran)
        .where(and(eq(pengeluaran.userId, session.user.id), diWallet)),

      db
        .select({
          total: sql<string>`COALESCE(SUM(${pengeluaran.nominal}), 0)`,
        })
        .from(pengeluaran)
        .where(
          and(
            eq(pengeluaran.userId, session.user.id),
            gte(pengeluaran.createdAt, startOfMonth),
            lt(pengeluaran.createdAt, startOfNextMonth),
            diWallet,
          ),
        ),

      getWallets(session.user.id, { termasukArsip: true }),
    ]);

  // Filter memakai semua wallet (termasuk arsip); form hanya boleh memilih wallet aktif
  const walletAktif = wallets.filter((w) => w.archivedAt === null);

  const totalItems = Number(countResult[0].count);
  const totalPages = Math.ceil(totalItems / limit);

  const filteredTotal = dateFrom
    ? await db
        .select({
          total: sql<string>`COALESCE(SUM(${pengeluaran.nominal}), 0)`,
        })
        .from(pengeluaran)
        .where(baseWhere)
        .then((r) => r[0].total)
    : null;

  return (
    <PageShell>
        <PageHeader title="Pengeluaran" description="Semua catatan pengeluaran kamu">
          <ExportButton
            type="pengeluaran"
            month={filterMonth ?? undefined}
            year={filterYear ?? undefined}
            wallet={filterWallet ?? undefined}
          />
          <ButtonAddNewPengeluaran wallets={walletAktif} />
        </PageHeader>
        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
          <SearchBar />
          <MonthFilter />
          <WalletFilter wallets={wallets} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatCard
            label="Total pengeluaran sepanjang waktu"
            value={allTimeResult[0].total}
          />
          <StatCard
            label="Total pengeluaran bulan ini"
            value={monthResult[0].total}
          />
          {filteredTotal !== null && dateFrom && (
            <StatCard
              label="Total hasil filter"
              value={filteredTotal}
              tone="keluar"
              className="sm:col-span-2"
            />
          )}
        </div>
        <div>
          <PengeluaranTable data={dataPengeluaran} wallets={walletAktif} />
        </div>
        <div>
          {dataPengeluaran.length > 0 && (
            <Pagination currentPage={page} totalPages={totalPages} />
          )}
        </div>
    </PageShell>
  );
}
