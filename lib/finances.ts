import { db } from "@/db";
import { pemasukan, pengeluaran, transfer, wallet } from "@/db/schema";
import { and, desc, eq, gte, ilike, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getRateLimiter } from "./rate-limiter";
import { cekWalletAktif } from "./wallets";
import {
  EditPemasukanSchema,
  EditPengeluaranSchema,
  PemasukanFormSchema,
  PengeluaranFormSchema,
} from "./types";

// Logika inti tanpa session: dipanggil server action (lib/actions/finances.ts) dan bot WhatsApp.
// Semua query difilter userId, jadi pemanggil wajib memastikan userId milik user yang sah.

/** Tanggal transaksi; kosong = waktu sekarang */
type Tanggal = { tanggal?: Date };
/** Isi form tanpa `tanggal` string; service menerimanya sebagai Date */
type Isi<T extends z.ZodType> = Omit<z.infer<T>, "tanggal"> & Tanggal;

// Rate limiter
async function consumerRateLimit(key: string) {
  try {
    await getRateLimiter().consume(key);
  } catch {
    throw new Error("Terlalu banyak request. Coba lagi nanti.");
  }
}

export async function addPemasukan(
  userId: string,
  data: Isi<typeof PemasukanFormSchema>,
) {
  await consumerRateLimit(`pemasukan_${userId}`);
  await cekWalletAktif(userId, data.wallet_id);

  // id dikembalikan supaya pemanggil (bot WhatsApp) bisa menawarkan urungkan
  const [baris] = await db
    .insert(pemasukan)
    .values({
      userId,
      walletId: data.wallet_id,
      nominal: data.nominal.toFixed(2),
      namaPemasukan: data.nama_pemasukan,
      kategori: data.kategori,
      createdAt: data.tanggal,
    })
    .returning({ id: pemasukan.id, createdAt: pemasukan.createdAt });

  return baris;
}

export async function editPemasukan(
  userId: string,
  data: Isi<typeof EditPemasukanSchema>,
) {
  await cekWalletAktif(userId, data.wallet_id);

  const updated = await db
    .update(pemasukan)
    .set({
      walletId: data.wallet_id,
      nominal: data.nominal.toFixed(2),
      namaPemasukan: data.nama_pemasukan,
      kategori: data.kategori,
      createdAt: data.tanggal,
    })
    .where(and(eq(pemasukan.id, data.id), eq(pemasukan.userId, userId)))
    .returning({ id: pemasukan.id });

  if (updated.length === 0) {
    throw new Error("Pemasukan not found!");
  }
}

export async function deletePemasukan(userId: string, id: number) {
  const deleted = await db
    .delete(pemasukan)
    .where(and(eq(pemasukan.id, id), eq(pemasukan.userId, userId)))
    .returning({ id: pemasukan.id });

  if (deleted.length === 0) {
    throw new Error("Pemasukan not found!");
  }
}

export async function addPengeluaran(
  userId: string,
  data: Isi<typeof PengeluaranFormSchema>,
) {
  await consumerRateLimit(`pengeluaran_${userId}`);
  await cekWalletAktif(userId, data.wallet_id);

  const [baris] = await db
    .insert(pengeluaran)
    .values({
      userId,
      walletId: data.wallet_id,
      nominal: data.nominal.toFixed(2),
      namaPengeluaran: data.nama_pengeluaran,
      kategori: data.kategori,
      createdAt: data.tanggal,
    })
    .returning({ id: pengeluaran.id, createdAt: pengeluaran.createdAt });

  return baris;
}

export async function editPengeluaran(
  userId: string,
  data: Isi<typeof EditPengeluaranSchema>,
) {
  await cekWalletAktif(userId, data.wallet_id);

  const updated = await db
    .update(pengeluaran)
    .set({
      walletId: data.wallet_id,
      nominal: data.nominal.toFixed(2),
      namaPengeluaran: data.nama_pengeluaran,
      kategori: data.kategori,
      createdAt: data.tanggal,
    })
    .where(and(eq(pengeluaran.id, data.id), eq(pengeluaran.userId, userId)))
    .returning({ id: pengeluaran.id });

  if (updated.length === 0) {
    throw new Error("Pengeluaran not found!");
  }
}

export async function deletePengeluaran(userId: string, id: number) {
  const deleted = await db
    .delete(pengeluaran)
    .where(and(eq(pengeluaran.id, id), eq(pengeluaran.userId, userId)))
    .returning({ id: pengeluaran.id });

  if (deleted.length === 0) {
    throw new Error("Pengeluaran not found!");
  }
}

/**
 * Total pemasukan, pengeluaran, dan saldo (termasuk saldo awal). Tanpa `walletId` berarti semua
 * wallet, termasuk yang diarsipkan, karena uangnya tetap ada. Transfer hanya dihitung untuk satu
 * wallet; untuk semua wallet hasil bersihnya selalu nol.
 */
export async function getSaldo(userId: string, walletId?: number) {
  const [[masuk], [keluar], [awal], [tf]] = await Promise.all([
    db
      .select({ total: sql<string>`COALESCE(SUM(${pemasukan.nominal}), 0)` })
      .from(pemasukan)
      .where(
        and(
          eq(pemasukan.userId, userId),
          walletId !== undefined ? eq(pemasukan.walletId, walletId) : undefined,
        ),
      ),
    db
      .select({ total: sql<string>`COALESCE(SUM(${pengeluaran.nominal}), 0)` })
      .from(pengeluaran)
      .where(
        and(
          eq(pengeluaran.userId, userId),
          walletId !== undefined
            ? eq(pengeluaran.walletId, walletId)
            : undefined,
        ),
      ),
    db
      .select({ total: sql<string>`COALESCE(SUM(${wallet.saldoAwal}), 0)` })
      .from(wallet)
      .where(
        and(
          eq(wallet.userId, userId),
          walletId !== undefined ? eq(wallet.id, walletId) : undefined,
        ),
      ),
    walletId === undefined
      ? [{ bersih: "0" }]
      : db
          .select({
            bersih: sql<string>`COALESCE(SUM(CASE WHEN ${transfer.keWalletId} = ${walletId}
              THEN ${transfer.nominal} ELSE -${transfer.nominal} END), 0)`,
          })
          .from(transfer)
          .where(
            and(
              eq(transfer.userId, userId),
              or(
                eq(transfer.dariWalletId, walletId),
                eq(transfer.keWalletId, walletId),
              ),
            ),
          ),
  ]);

  const totalPemasukan = Number(masuk.total);
  const totalPengeluaran = Number(keluar.total);
  const saldoAwal = Number(awal.total);
  // Transfer masuk dikurangi transfer keluar
  const transferBersih = Number(tf.bersih);

  return {
    totalPemasukan,
    totalPengeluaran,
    saldoAwal,
    transferBersih,
    saldo: saldoAwal + totalPemasukan - totalPengeluaran + transferBersih,
  };
}

export type Transaksi = {
  jenis: "pemasukan" | "pengeluaran";
  id: number;
  nama: string;
  nominal: number;
  kategori: string;
  createdAt: Date;
  // null untuk transaksi dari aplikasi versi lama yang belum diisi wallet-nya (sebelum migrasi B)
  walletNama: string | null;
};

/** Penyempit opsional riwayat; `dari` inklusif, `sampai` eksklusif */
export type RiwayatFilter = {
  jenis?: "pemasukan" | "pengeluaran";
  walletId?: number;
  dari?: Date;
  sampai?: Date;
};

/** Kondisi wallet opsional; `and()` mengabaikan undefined */
const diWallet = (
  kolom: typeof pemasukan.walletId | typeof pengeluaran.walletId,
  walletId?: number,
) => (walletId !== undefined ? eq(kolom, walletId) : undefined);

/** Transaksi terbaru dari kedua tabel, dari yang paling baru */
export async function getRiwayat(
  userId: string,
  limit = 5,
  filter: RiwayatFilter = {},
): Promise<Transaksi[]> {
  const rentang = (
    kolom: typeof pemasukan.createdAt | typeof pengeluaran.createdAt,
  ) =>
    and(
      filter.dari ? gte(kolom, filter.dari) : undefined,
      filter.sampai ? lt(kolom, filter.sampai) : undefined,
    );

  // `limit` teratas dari tiap tabel pasti memuat `limit` teratas gabungannya
  const [masuk, keluar] = await Promise.all([
    filter.jenis === "pengeluaran"
      ? []
      : db
          .select({ t: pemasukan, walletNama: wallet.nama })
          .from(pemasukan)
          .leftJoin(wallet, eq(wallet.id, pemasukan.walletId))
          .where(
            and(
              eq(pemasukan.userId, userId),
              rentang(pemasukan.createdAt),
              diWallet(pemasukan.walletId, filter.walletId),
            ),
          )
          .orderBy(desc(pemasukan.createdAt))
          .limit(limit),
    filter.jenis === "pemasukan"
      ? []
      : db
          .select({ t: pengeluaran, walletNama: wallet.nama })
          .from(pengeluaran)
          .leftJoin(wallet, eq(wallet.id, pengeluaran.walletId))
          .where(
            and(
              eq(pengeluaran.userId, userId),
              rentang(pengeluaran.createdAt),
              diWallet(pengeluaran.walletId, filter.walletId),
            ),
          )
          .orderBy(desc(pengeluaran.createdAt))
          .limit(limit),
  ]);

  return [
    ...masuk.map(({ t, walletNama }) => ({
      jenis: "pemasukan" as const,
      id: t.id,
      nama: t.namaPemasukan,
      nominal: Number(t.nominal),
      kategori: t.kategori,
      createdAt: t.createdAt,
      walletNama,
    })),
    ...keluar.map(({ t, walletNama }) => ({
      jenis: "pengeluaran" as const,
      id: t.id,
      nama: t.namaPengeluaran,
      nominal: Number(t.nominal),
      kategori: t.kategori,
      createdAt: t.createdAt,
      walletNama,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

/**
 * Transaksi milik user yang namanya memuat `kataKunci`, terbaru dulu. Dipakai bot untuk
 * menyusun daftar kandidat sebelum edit/hapus — LLM tidak pernah tahu ID transaksi.
 */
export async function cariTransaksi(
  userId: string,
  kataKunci: string,
  filter: RiwayatFilter = {},
  limit = 5,
): Promise<Transaksi[]> {
  // % di kata kunci user akan jadi wildcard SQL, jadi di-escape lebih dulu
  const pola = `%${kataKunci.replace(/[\\%_]/g, "\\$&")}%`;

  const [masuk, keluar] = await Promise.all([
    filter.jenis === "pengeluaran"
      ? []
      : db
          .select({ t: pemasukan, walletNama: wallet.nama })
          .from(pemasukan)
          .leftJoin(wallet, eq(wallet.id, pemasukan.walletId))
          .where(
            and(
              eq(pemasukan.userId, userId),
              ilike(pemasukan.namaPemasukan, pola),
              filter.dari ? gte(pemasukan.createdAt, filter.dari) : undefined,
              filter.sampai
                ? lt(pemasukan.createdAt, filter.sampai)
                : undefined,
              diWallet(pemasukan.walletId, filter.walletId),
            ),
          )
          .orderBy(desc(pemasukan.createdAt))
          .limit(limit),
    filter.jenis === "pemasukan"
      ? []
      : db
          .select({ t: pengeluaran, walletNama: wallet.nama })
          .from(pengeluaran)
          .leftJoin(wallet, eq(wallet.id, pengeluaran.walletId))
          .where(
            and(
              eq(pengeluaran.userId, userId),
              ilike(pengeluaran.namaPengeluaran, pola),
              filter.dari ? gte(pengeluaran.createdAt, filter.dari) : undefined,
              filter.sampai
                ? lt(pengeluaran.createdAt, filter.sampai)
                : undefined,
              diWallet(pengeluaran.walletId, filter.walletId),
            ),
          )
          .orderBy(desc(pengeluaran.createdAt))
          .limit(limit),
  ]);

  return [
    ...masuk.map(({ t, walletNama }) => ({
      jenis: "pemasukan" as const,
      id: t.id,
      nama: t.namaPemasukan,
      nominal: Number(t.nominal),
      kategori: t.kategori,
      createdAt: t.createdAt,
      walletNama,
    })),
    ...keluar.map(({ t, walletNama }) => ({
      jenis: "pengeluaran" as const,
      id: t.id,
      nama: t.namaPengeluaran,
      nominal: Number(t.nominal),
      kategori: t.kategori,
      createdAt: t.createdAt,
      walletNama,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

/** Perubahan sebagian; field yang tidak disebut dibiarkan apa adanya */
export type PerubahanTransaksi = {
  nama?: string;
  nominal?: number;
  kategori?: string;
  tanggal?: Date;
  walletId?: number;
};

/**
 * Edit sebagian satu transaksi. Beda dengan editPemasukan/editPengeluaran yang menimpa semua
 * kolom dari form dashboard: pesan chat seperti "yang bensin tadi ternyata 60rb" hanya menyebut
 * satu kolom.
 */
export async function updateTransaksi(
  userId: string,
  jenis: "pemasukan" | "pengeluaran",
  id: number,
  perubahan: PerubahanTransaksi,
) {
  if (perubahan.walletId !== undefined) {
    await cekWalletAktif(userId, perubahan.walletId);
  }

  const isi = {
    walletId: perubahan.walletId,
    nominal: perubahan.nominal?.toFixed(2),
    kategori: perubahan.kategori,
    createdAt: perubahan.tanggal,
  };

  const updated =
    jenis === "pemasukan"
      ? await db
          .update(pemasukan)
          .set({ ...isi, namaPemasukan: perubahan.nama })
          .where(and(eq(pemasukan.id, id), eq(pemasukan.userId, userId)))
          .returning({ id: pemasukan.id })
      : await db
          .update(pengeluaran)
          .set({ ...isi, namaPengeluaran: perubahan.nama })
          .where(and(eq(pengeluaran.id, id), eq(pengeluaran.userId, userId)))
          .returning({ id: pengeluaran.id });

  if (updated.length === 0) {
    throw new Error("Transaksi not found!");
  }
}
