"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";

interface MonthlyData {
  bulan: string;
  pemasukan: number;
  pengeluaran: number;
}

const SERI = [
  { key: "pemasukan", nama: "Pemasukan", warna: "var(--income)" },
  { key: "pengeluaran", nama: "Pengeluaran", warna: "var(--expense)" },
] as const;

function formatRupiahShort(value: number) {
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function Penanda({ warna }: { warna: string }) {
  return (
    <span
      className="inline-block h-2.5 w-2.5 rounded-sm"
      style={{ background: warna }}
    />
  );
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover p-3 text-sm shadow-lg">
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2">
          <Penanda warna={p.color} />
          {p.name}: {formatRupiah(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function FinanceChart({
  monthlyData,
}: {
  monthlyData: MonthlyData[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">6 bulan terakhir</CardTitle>
        <div className="flex gap-4 text-sm text-muted-foreground">
          {SERI.map((s) => (
            <span key={s.key} className="flex items-center gap-2">
              <Penanda warna={s.warna} />
              {s.nama}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={monthlyData} barGap={2}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="bulan"
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <YAxis
              tickFormatter={formatRupiahShort}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              width={52}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "var(--muted)" }}
            />
            {SERI.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.nama}
                fill={s.warna}
                maxBarSize={24}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>

        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-muted-foreground">
            Lihat angkanya
          </summary>
          <table className="mt-2 w-full">
            <thead className="text-muted-foreground">
              <tr>
                <th className="text-left font-normal">Bulan</th>
                {SERI.map((s) => (
                  <th key={s.key} className="text-right font-normal">
                    {s.nama}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthlyData.map((m) => (
                <tr key={m.bulan} className="border-t">
                  <td className="py-1">{m.bulan}</td>
                  {SERI.map((s) => (
                    <td key={s.key} className="text-right">
                      {formatRupiah(m[s.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  );
}
