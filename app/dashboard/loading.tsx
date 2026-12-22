import { PageShell } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <PageShell>
      <p className="sr-only" role="status">
        Memuat...
      </p>
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-64" />
    </PageShell>
  );
}
