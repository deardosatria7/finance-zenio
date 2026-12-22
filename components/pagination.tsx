"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "./ui/button";

export default function Pagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  const router = useRouter();
  const params = useSearchParams();

  function goToPage(page: number) {
    const search = new URLSearchParams(params.toString());
    search.set("page", page.toString());
    router.push(`?${search.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Sebelumnya
      </Button>
      <Button
        variant="outline"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Berikutnya
      </Button>
      <span className="ml-auto text-sm text-muted-foreground">
        Halaman {currentPage} dari {totalPages}
      </span>
    </div>
  );
}
