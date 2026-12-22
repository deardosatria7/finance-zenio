"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { bacaAngka, posisiKursor, rapikanAngka, tulisAngka } from "@/lib/angka";

export function RupiahInput({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: number;
  onChange: (nilai: number) => void;
}) {
  const [teks, setTeks] = useState(() => tulisAngka(value));

  // Nilai diubah dari luar, mis. form.reset()
  if (bacaAngka(teks) !== value) setTeks(tulisAngka(value));

  function ubah(mentah: string, el: HTMLInputElement) {
    const hasil = rapikanAngka(mentah);
    const kursor = posisiKursor(hasil, mentah.slice(0, el.selectionStart ?? 0));
    // Tulis ke DOM dulu supaya kursor tidak loncat ke ujung saat re-render
    el.value = hasil;
    el.setSelectionRange(kursor, kursor);
    setTeks(hasil);
    onChange(bacaAngka(hasil));
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        {...props}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className="pl-10"
        value={teks}
        onChange={(e) => ubah(e.target.value, e.target)}
        onPaste={(e) => {
          // "25000.00" dari CSV/bank: titiknya desimal, bukan ribuan
          const tempel = e.clipboardData.getData("text").trim();
          if (!/^\d+\.\d{2}$/.test(tempel)) return;
          e.preventDefault();
          const el = e.currentTarget;
          el.value = tempel.replace(".", ",");
          el.setSelectionRange(el.value.length, el.value.length);
          ubah(el.value, el);
        }}
      />
    </div>
  );
}
