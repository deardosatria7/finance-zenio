"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  KATEGORI_PEMASUKAN,
  PemasukanFormSchema,
  type WalletPilihan,
} from "@/lib/types";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RupiahInput } from "@/components/rupiah-input";
import { hariIniWIB } from "@/lib/whatsapp/waktu";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddNewPemasukan } from "@/lib/actions/finances";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

type AddNewPemasukanFormProps = {
  wallets: WalletPilihan[];
  onSuccess?: () => void;
};

type ButtonAddNewPengeluaranProps = {
  small_ver?: boolean;
  wallets: WalletPilihan[];
};

export function ButtonAddNewPemasukan({
  small_ver = false,
  wallets,
}: ButtonAddNewPengeluaranProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {small_ver ? (
        <Button
          onClick={() => setOpen(true)}
          size="icon-sm"
          aria-label="Tambah pemasukan"
        >
          <Plus className="w-4 h-4" />
        </Button>
      ) : (
        <Button
          onClick={() => setOpen(true)}
        >
          <Plus />
          Tambah pemasukan
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pemasukan</DialogTitle>
          </DialogHeader>
          <AddNewPemasukanForm
            wallets={wallets}
            onSuccess={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AddNewPemasukanForm({
  wallets,
  onSuccess,
}: AddNewPemasukanFormProps) {
  const [loadingStates, setLoadingStates] = useState({ isSubmitting: false });
  const router = useRouter();
  const form = useForm<z.infer<typeof PemasukanFormSchema>>({
    resolver: zodResolver(PemasukanFormSchema),
    defaultValues: {
      nama_pemasukan: "",
      nominal: 0,
      tanggal: hariIniWIB(),
      kategori: "Lainnya",
      wallet_id: wallets.find((w) => w.isDefault)?.id,
    },
  });

  async function onSubmit(values: z.infer<typeof PemasukanFormSchema>) {
    try {
      setLoadingStates((prev) => ({ ...prev, isSubmitting: true }));
      await AddNewPemasukan(values);
      toast.success("Berhasil menambahkan pemasukan!");
      onSuccess?.();
      form.reset();
      router.refresh();
    } catch (error) {
      console.log(error);
      toast.error(error instanceof Error ? error.message : "Terjadi error!");
    } finally {
      setLoadingStates((prev) => ({ ...prev, isSubmitting: false }));
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormDescription>
          Isi form berikut untuk menambahkan data pemasukan baru.
        </FormDescription>

        <FormField
          control={form.control}
          name="nama_pemasukan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Pemasukan</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Gaji bulanan" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="kategori"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kategori</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {KATEGORI_PEMASUKAN.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="wallet_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Wallet</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(Number(v))}
                defaultValue={field.value ? String(field.value) : undefined}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih wallet" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {wallets.map((w) => (
                    <SelectItem key={w.id} value={String(w.id)}>
                      {w.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nominal"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nominal</FormLabel>
              <FormControl>
                <RupiahInput
                  placeholder="0"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tanggal"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal</FormLabel>
              <FormControl>
                <Input type="date" max={hariIniWIB()} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={loadingStates.isSubmitting}
        >
          {loadingStates.isSubmitting ? "Menyimpan..." : "Simpan"}
        </Button>
      </form>
    </Form>
  );
}
