import Link from "next/link";
import { PieChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { formatRupiah } from "@/lib/utils";

function persen(nilai: number, total: number) {
  const p = (nilai / total) * 100;
  return p < 1 ? "<1%" : `${Math.round(p)}%`;
}

export function CategoryBreakdown({
  data,
  periode,
  href,
}: {
  data: { name: string; value: number }[]; // urut dari yang terbesar
  periode: string;
  href: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Pengeluaran per kategori</CardTitle>
        {total > 0 && (
          <p className="text-sm text-muted-foreground">
            Terbesar: {data[0].name}, {persen(data[0].value, total)} dari
            pengeluaran {periode}
          </p>
        )}
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyState
            icon={PieChart}
            title={`Belum ada pengeluaran di ${periode}`}
          />
        ) : (
          <>
            <ul className="space-y-4">
              {data.map((d) => (
                <li key={d.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{d.name}</span>
                    <span className="whitespace-nowrap">
                      {formatRupiah(d.value)}
                      <span className="ml-2 inline-block w-10 text-right text-muted-foreground">
                        {persen(d.value, total)}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted">
                    <div
                      className="h-full min-w-1 rounded-full bg-expense"
                      style={{ width: `${(d.value / data[0].value) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href={href}
              className="mt-5 inline-block text-sm text-primary hover:underline"
            >
              Lihat transaksinya
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
