import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { bagianWIB, waktuWIB } from "./periode";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**Function untuk format rupiah */
export function formatRupiah(value: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value));
}

/**Function untuk format timestampz */
export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

/**Rentang tanggal filter bulan/tahun (WIB); dateTo eksklusif, bulan tanpa tahun memakai tahun berjalan */
export function getDateRange(
  month: number | null,
  year: number | null,
): { dateFrom: Date | null; dateTo: Date | null } {
  if (month) {
    const tahun = year || bagianWIB(new Date()).tahun;
    return {
      dateFrom: waktuWIB(tahun, month),
      dateTo: waktuWIB(tahun, month + 1),
    };
  }
  if (year) {
    return { dateFrom: waktuWIB(year, 1), dateTo: waktuWIB(year + 1, 1) };
  }
  return { dateFrom: null, dateTo: null };
}
