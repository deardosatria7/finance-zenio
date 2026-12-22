"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { useState, useTransition } from "react";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aktif = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(aktif);
  const [terakhir, setTerakhir] = useState(aktif);
  const [isPending, startTransition] = useTransition();

  // Ikuti URL kalau berubah dari luar, mis. "Reset filter" atau tombol back
  if (aktif !== terakhir) {
    setTerakhir(aktif);
    setSearch(aktif);
  }

  // Kata kosong berarti hapus pencarian; halaman selalu kembali ke 1
  const cari = (kata: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (kata.trim()) params.set("search", kata.trim());
    else params.delete("search");
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  return (
    <div className="flex w-full max-w-md items-center gap-2">
      <Input
        aria-label="Cari nama transaksi"
        placeholder="Cari nama transaksi..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && cari(search)}
        disabled={isPending}
        className="bg-card text-sm"
      />
      {aktif && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Hapus pencarian"
          onClick={() => {
            setSearch("");
            cari("");
          }}
          disabled={isPending}
        >
          <X />
        </Button>
      )}
      <Button
        type="button"
        size="icon"
        aria-label="Cari"
        onClick={() => cari(search)}
        disabled={isPending}
      >
        <Search />
      </Button>
    </div>
  );
}

export default SearchBar;
