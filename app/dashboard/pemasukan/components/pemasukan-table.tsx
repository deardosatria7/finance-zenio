"use client";

import { Pemasukan, type Wallet, type WalletPilihan } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatRupiah } from "@/lib/utils";
import { ButtonEditPemasukan } from "./edit-pemasukan";
import { ButtonDeletePemasukan } from "./delete-pemasukan-button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { ReceiptText } from "lucide-react";

interface PemasukanTableProps {
  data: (Pemasukan & { wallet: Pick<Wallet, "nama"> | null })[];
  wallets: WalletPilihan[];
}

export default function PemasukanTable({ data, wallets }: PemasukanTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              Nama Pemasukan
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
                <EmptyState icon={ReceiptText} title="Belum ada data pemasukan" />
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => (
              <TableRow
                key={item.id}
              >
                <TableCell className="font-medium">
                  {item.namaPemasukan}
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

                <TableCell className="text-right font-semibold text-income">
                  {formatRupiah(item.nominal)}
                </TableCell>
                <TableCell className="font-semibold flex items-center justify-end gap-2">
                  <ButtonEditPemasukan
                    data={{
                      id: item.id,
                      nama_pemasukan: item.namaPemasukan,
                      nominal: Number(item.nominal),
                      kategori: item.kategori,
                      wallet_id: item.walletId,
                    }}
                    wallets={wallets}
                  />
                  <ButtonDeletePemasukan pemasukan_id={item.id} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
