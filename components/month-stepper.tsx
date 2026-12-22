"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { geserBulan, kunciBulan, namaBulan, type Bulan } from "@/lib/periode";

export function MonthStepper({
  pilih,
  berjalan,
  daftar,
}: {
  pilih: Bulan;
  berjalan: boolean;
  daftar: Bulan[]; // terbaru dulu
}) {
  const router = useRouter();
  const tahunAda = [...new Set(daftar.map((b) => b.tahun))];
  const href = (n: number) => `?bulan=${kunciBulan(geserBulan(pilih, n))}`;

  return (
    <nav
      aria-label="Pilih bulan"
      className="flex items-center gap-1 rounded-lg border bg-card p-1"
    >
      <Button variant="ghost" size="icon-sm" asChild>
        <Link href={href(-1)} aria-label="Bulan sebelumnya">
          <ChevronLeft />
        </Link>
      </Button>
      <Select
        value={kunciBulan(pilih)}
        onValueChange={(v) => router.push(`?bulan=${v}`)}
      >
        <SelectTrigger
          aria-label="Loncat ke bulan"
          className="h-8 min-w-44 justify-center border-0 font-semibold shadow-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {tahunAda.map((tahun) => (
            <SelectGroup key={tahun}>
              <SelectLabel>{tahun}</SelectLabel>
              {daftar
                .filter((b) => b.tahun === tahun)
                .map((b) => (
                  <SelectItem key={kunciBulan(b)} value={kunciBulan(b)}>
                    {namaBulan(b)}
                  </SelectItem>
                ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      {berjalan ? (
        <Button
          variant="ghost"
          size="icon-sm"
          disabled
          aria-label="Bulan berikutnya"
        >
          <ChevronRight />
        </Button>
      ) : (
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href={href(1)} aria-label="Bulan berikutnya">
            <ChevronRight />
          </Link>
        </Button>
      )}
    </nav>
  );
}
