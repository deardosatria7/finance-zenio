// Nominal di form ditulis gaya Indonesia: titik pemisah ribuan, koma desimal.

/** Rapikan ketikan jadi "25.000" atau "12.500,5"; karakter lain dibuang */
export function rapikanAngka(teks: string) {
  const bersih = teks.replace(/[^\d,]/g, "");
  const koma = bersih.indexOf(",");
  const bulat = (koma < 0 ? bersih : bersih.slice(0, koma))
    .replace(/^0+(?=\d)/, "")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (koma < 0) return bulat;
  // numeric(15,2): dua angka di belakang koma
  const desimal = bersih.slice(koma + 1).replace(/,/g, "").slice(0, 2);
  return `${bulat || "0"},${desimal}`;
}

export function bacaAngka(teks: string) {
  return Number(teks.replace(/\./g, "").replace(",", ".")) || 0;
}

export function tulisAngka(nilai: number) {
  return nilai ? rapikanAngka(String(nilai).replace(".", ",")) : "";
}

/** Posisi kursor setelah dirapikan: tetap di belakang digit/koma ke-n yang sama */
export function posisiKursor(hasil: string, sebelum: string) {
  let sisa = sebelum.replace(/[^\d,]/g, "").length;
  let i = 0;
  while (i < hasil.length && sisa > 0) {
    if (hasil[i] !== ".") sisa--;
    i++;
  }
  return i;
}
