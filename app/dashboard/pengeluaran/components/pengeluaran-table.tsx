"use client";

import { Pengeluaran, type Wallet, type WalletPilihan } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatRupiah } from "@/lib/utils";
import { ButtonEditPengeluaran } from "./edit-pengeluaran";
import { ButtonDeletePengeluaran } from "./delete-pengeluaran-button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { ReceiptText } from "lucide-react";

interface PengeluaranTableProps {
  data: (Pengeluaran & { wallet: Pick<Wallet, "nama"> | null })[];
  wallets: WalletPilihan[];
}

export default function PengeluaranTable({
  data,
  wallets,
}: PengeluaranTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              Nama Pengeluaran
            </TableHead>
            <TableHead>
              Kategori
            </TableHead>
            <TableHead>
              Wallet
            </TableHead>
            <TableHead>
              Tanggal
            </TableHead>
            <TableHead className="text-right">
              Nominal
            </TableHead>
            <TableHead className="text-right">
              Aksi
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <EmptyState icon={ReceiptText} title="Belum ada data pengeluaran" />
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => (
              <TableRow
                key={item.id}
              >
                <TableCell className="font-medium">
                  {item.namaPengeluaran}
                </TableCell>

                <TableCell>
                  <Badge variant="secondary">{item.kategori}</Badge>
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {item.wallet?.nama ?? "-"}
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>

                <TableCell className="text-right font-semibold text-expense">
                  {formatRupiah(item.nominal)}
                </TableCell>
                <TableCell className="font-semibold flex items-center justify-end gap-2">
                  <ButtonEditPengeluaran
                    data={{
                      id: item.id,
                      nama_pengeluaran: item.namaPengeluaran,
                      nominal: Number(item.nominal),
                      kategori: item.kategori,
                      wallet_id: item.walletId,
                    }}
                    wallets={wallets}
                  />
                  <ButtonDeletePengeluaran pengeluaran_id={item.id} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
