import { and, eq, gte, ilike, lt, sql } from "drizzle-orm";

import ExportButton from "@/components/export-button";
import MonthFilter from "@/components/month-filter";
import { PageHeader, PageShell } from "@/components/page-header";
import Pagination from "@/components/pagination";
import SearchBar from "@/components/search-bar";
import { kunciHari, TransactionList } from "@/components/transaction-list";
import { TransactionSummary } from "@/components/transaction-summary";
import WalletFilter from "@/components/wallet-filter";
import { db } from "@/db";
import { pengeluaran } from "@/db/schema";
import { bagianWIB, waktuWIB } from "@/lib/periode";
import { getUserSessionSSR } from "@/lib/session";
import { getDateRange } from "@/lib/utils";
import { getWallets } from "@/lib/wallets";
import { ButtonAddNewPengeluaran } from "./components/add-new-pengeluaran";
import { ButtonDeletePengeluaran } from "./components/delete-pengeluaran-button";
import { ButtonEditPengeluaran } from "./components/edit-pengeluaran";

/** Angka bulat >= 1 dari URL; selain itu pakai nilai bawaan */
function angka(nilai: unknown, bawaan: number) {
  const n = Math.floor(Number(nilai));
  return n >= 1 ? n : bawaan;
}

export default async function PengeluaranPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getUserSessionSSR();
  const params = await searchParams;

  const searchQuery =
    typeof params.search === "string" ? params.search.trim() : "";

  const page = angka(params.page, 1);
  const limit = angka(params.limit, 10);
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

  const kini = bagianWIB(new Date());
  const { dateFrom, dateTo } = getDateRange(filterMonth, filterYear);

  const baseWhere = and(
    eq(pengeluaran.userId, session.user.id),
    searchQuery
      ? ilike(pengeluaran.namaPengeluaran, `%${searchQuery}%`)
      : undefined,
    dateFrom ? gte(pengeluaran.createdAt, dateFrom) : undefined,
    dateTo ? lt(pengeluaran.createdAt, dateTo) : undefined,
    filterWallet !== null ? eq(pengeluaran.walletId, filterWallet) : undefined,
  );
  const total = sql<string>`COALESCE(SUM(${pengeluaran.nominal}), 0)`;

  const [rows, ringkasan, bulanIni, wallets] = await Promise.all([
    db.query.pengeluaran.findMany({
      where: baseWhere,
      with: { wallet: { columns: { nama: true } } },
      orderBy: (p, { desc }) => desc(p.createdAt),
      limit,
      offset,
    }),

    db
      .select({ total, count: sql<number>`count(*)` })
      .from(pengeluaran)
      .where(baseWhere),

    db
      .select({ total })
      .from(pengeluaran)
      .where(
        and(
          eq(pengeluaran.userId, session.user.id),
          gte(pengeluaran.createdAt, waktuWIB(kini.tahun, kini.bulan)),
          lt(pengeluaran.createdAt, waktuWIB(kini.tahun, kini.bulan + 1)),
        ),
      ),

    getWallets(session.user.id, { termasukArsip: true }),
  ]);

  // Total harian dihitung dari seluruh hari yang tampil, karena satu hari bisa
  // terpotong pagination
  const totalPerHari: Record<string, number> = {};
  if (rows.length > 0) {
    const awal = new Date(
      `${kunciHari(rows[rows.length - 1].createdAt)}T00:00:00+07:00`,
    );
    const akhir = new Date(`${kunciHari(rows[0].createdAt)}T00:00:00+07:00`);
    akhir.setUTCDate(akhir.getUTCDate() + 1);

    const sehari = await db
      .select({
        nominal: pengeluaran.nominal,
        createdAt: pengeluaran.createdAt,
      })
      .from(pengeluaran)
      .where(
        and(
          baseWhere,
          gte(pengeluaran.createdAt, awal),
          lt(pengeluaran.createdAt, akhir),
        ),
      );
    for (const t of sehari) {
      const k = kunciHari(t.createdAt);
      totalPerHari[k] = (totalPerHari[k] ?? 0) + Number(t.nominal);
    }
  }

  // Filter memakai semua wallet (termasuk arsip); form hanya boleh memilih wallet aktif
  const walletAktif = wallets.filter((w) => w.archivedAt === null);

  const jumlah = Number(ringkasan[0].count);
  const totalPages = Math.ceil(jumlah / limit);
  const terfilter = Boolean(searchQuery || dateFrom || filterWallet !== null);

  const data = rows.map((item) => ({
    id: item.id,
    nama: item.namaPengeluaran,
    kategori: item.kategori,
    nominal: item.nominal,
    wallet: item.wallet?.nama ?? null,
    createdAt: item.createdAt,
    aksi: (
      <>
        <ButtonEditPengeluaran
          data={{
            id: item.id,
            nama_pengeluaran: item.namaPengeluaran,
            nominal: Number(item.nominal),
            kategori: item.kategori,
            wallet_id: item.walletId,
            tanggal: kunciHari(item.createdAt),
          }}
          wallets={walletAktif}
        />
        <ButtonDeletePengeluaran pengeluaran_id={item.id} />
      </>
    ),
  }));

  return (
    <PageShell>
      <PageHeader
        title="Pengeluaran"
        description="Semua catatan pengeluaran kamu"
      >
        <ExportButton
          type="pengeluaran"
          month={filterMonth ?? undefined}
          year={filterYear ?? undefined}
          wallet={filterWallet ?? undefined}
        />
        <ButtonAddNewPengeluaran wallets={walletAktif} />
      </PageHeader>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchBar />
        <MonthFilter />
        <WalletFilter wallets={wallets} />
      </div>
      <TransactionSummary
        jenis="pengeluaran"
        terfilter={terfilter}
        total={ringkasan[0].total}
        jumlah={jumlah}
        bulanIni={bulanIni[0].total}
      />
      {/* Halaman di luar jangkauan juga dianggap terfilter supaya ada jalan kembali */}
      <TransactionList
        jenis="pengeluaran"
        data={data}
        totalPerHari={totalPerHari}
        terfilter={terfilter || page > 1}
      />
      {totalPages > 1 && rows.length > 0 && (
        <Pagination currentPage={page} totalPages={totalPages} />
      )}
    </PageShell>
  );
}
