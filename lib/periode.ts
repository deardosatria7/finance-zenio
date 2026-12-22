// Periode bulanan dalam WIB. Server berjalan di UTC, jadi batas bulan tidak boleh
// memakai new Date(y, m, 1). Sengaja tanpa import supaya aman dipakai di mana saja.

const geserWIB = 7 * 60 * 60 * 1000; // WIB tidak punya DST

export type Bulan = { tahun: number; bulan: number }; // bulan 1-12

/** Komponen tanggal sebuah waktu menurut WIB */
export function bagianWIB(date: Date) {
  const d = new Date(date.getTime() + geserWIB);
  return {
    tahun: d.getUTCFullYear(),
    bulan: d.getUTCMonth() + 1,
    hari: d.getUTCDate(),
  };
}

/** 00:00 WIB; bulan atau hari di luar rentang digulung seperti Date.UTC */
export function waktuWIB(tahun: number, bulan: number, hari = 1) {
  return new Date(Date.UTC(tahun, bulan - 1, hari) - geserWIB);
}

export function geserBulan({ tahun, bulan }: Bulan, n: number): Bulan {
  const d = new Date(Date.UTC(tahun, bulan - 1 + n, 1));
  return { tahun: d.getUTCFullYear(), bulan: d.getUTCMonth() + 1 };
}

export function kunciBulan({ tahun, bulan }: Bulan) {
  return `${tahun}-${String(bulan).padStart(2, "0")}`;
}

/** "YYYY-MM" dari URL; yang tidak valid atau di masa depan jatuh ke bulan berjalan */
export function bacaBulan(nilai: unknown, sekarang = new Date()): Bulan {
  const kini = bagianWIB(sekarang);
  const berjalan = { tahun: kini.tahun, bulan: kini.bulan };
  const cocok =
    typeof nilai === "string" ? /^(\d{4})-(0[1-9]|1[0-2])$/.exec(nilai) : null;
  if (!cocok || Number(cocok[1]) < 2000 || nilai! > kunciBulan(berjalan)) {
    return berjalan;
  }
  return { tahun: Number(cocok[1]), bulan: Number(cocok[2]) };
}

/** Pilihan bulan, terbaru dulu: mundur sampai tanggal tertua, minimal setahun */
export function daftarBulan(
  tertua: Date,
  pilih: Bulan,
  sekarang = new Date(),
) {
  const kini = bagianWIB(sekarang);
  const batas = [
    kunciBulan(bagianWIB(tertua)),
    kunciBulan(pilih),
    kunciBulan(geserBulan(kini, -11)),
  ].sort()[0];
  const hasil: Bulan[] = [];
  for (let i = 0; ; i++) {
    const b = geserBulan(kini, -i);
    if (kunciBulan(b) < batas) return hasil;
    hasil.push(b);
  }
}

export function namaBulan(
  { tahun, bulan }: Bulan,
  gaya: "long" | "short" = "long",
) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    month: gaya,
    year: gaya === "long" ? "numeric" : undefined,
  }).format(new Date(Date.UTC(tahun, bulan - 1, 1)));
}

/**
 * Rentang [dari, sampai) bulan terpilih dan pembandingnya. Bulan berjalan belum penuh,
 * jadi dibandingkan dengan tanggal yang sama di bulan lalu, bukan sebulan penuh.
 */
export function rentangPeriode(pilih: Bulan, sekarang = new Date()) {
  const lalu = geserBulan(pilih, -1);
  const kini = bagianWIB(sekarang);
  const berjalan = kini.tahun === pilih.tahun && kini.bulan === pilih.bulan;

  const dari = waktuWIB(pilih.tahun, pilih.bulan);
  const sampai = waktuWIB(pilih.tahun, pilih.bulan + 1);
  const dariLalu = waktuWIB(lalu.tahun, lalu.bulan);

  // Bulan lalu bisa lebih pendek (31 Mar vs Feb)
  const hariLalu = Math.min(
    kini.hari,
    new Date(Date.UTC(lalu.tahun, lalu.bulan, 0)).getUTCDate(),
  );
  const sampaiLalu = berjalan
    ? waktuWIB(lalu.tahun, lalu.bulan, hariLalu + 1)
    : dari;

  return {
    berjalan,
    dari,
    sampai,
    dariLalu,
    sampaiLalu,
    labelLalu: berjalan
      ? `1–${hariLalu} ${namaBulan(lalu, "short")}`
      : namaBulan(lalu),
  };
}
