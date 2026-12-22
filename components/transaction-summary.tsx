import Link from "next/link";
import { StatCard } from "@/components/stat-card";

export function TransactionSummary({
  jenis,
  terfilter,
  total,
  jumlah,
  bulanIni,
}: {
  jenis: "pemasukan" | "pengeluaran";
  terfilter: boolean;
  total: string; // mengikuti semua filter yang aktif
  jumlah: number;
  bulanIni: string;
}) {
  const tone = jenis === "pemasukan" ? "masuk" : "keluar";

  if (terfilter) {
    return (
      <div className="flex flex-col gap-2">
        <StatCard
          label="Total sesuai filter"
          value={total}
          tone={tone}
          hint={`${jumlah} transaksi`}
        />
        <Link
          href={`/dashboard/${jenis}`}
          className="self-start text-sm text-primary hover:underline"
        >
          Reset filter
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <StatCard
        label={`Total ${jenis} bulan ini`}
        value={bulanIni}
        tone={tone}
      />
      <StatCard
        label="Sepanjang waktu"
        value={total}
        hint={`${jumlah} transaksi`}
      />
    </div>
  );
}
