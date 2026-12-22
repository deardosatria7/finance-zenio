"use client";

import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <PageShell>
      <div className="flex flex-col items-center rounded-xl border bg-card pb-8">
        <EmptyState
          icon={CircleAlert}
          title="Data gagal dimuat"
          description="Ada masalah di server. Data kamu tidak berubah."
        />
        <Button onClick={reset}>Coba lagi</Button>
      </div>
    </PageShell>
  );
}
