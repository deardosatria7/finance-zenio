import Link from "next/link";
import { cn, formatRupiah } from "@/lib/utils";

const TONE = {
  netral: "",
  masuk: "text-income",
  keluar: "text-expense",
};

export function StatCard({
  label,
  value,
  hint,
  tone = "netral",
  href,
  className,
}: {
  label: React.ReactNode;
  value: string | number;
  hint?: React.ReactNode;
  tone?: keyof typeof TONE;
  href?: string;
  className?: string;
}) {
  const card = (
    <div
      className={cn(
        "h-full rounded-xl border bg-card p-5",
        href && "transition-colors hover:border-primary/50",
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      {/* Saldo minus selalu merah, apa pun tone-nya */}
      <p
        className={cn(
          "mt-2 text-2xl font-bold tracking-tight break-words",
          Number(value) < 0 ? "text-expense" : TONE[tone],
        )}
      >
        {formatRupiah(value)}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );

  return href ? (
    <Link href={href} className="block rounded-xl">
      {card}
    </Link>
  ) : (
    card
  );
}
