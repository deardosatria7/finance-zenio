"use server";

import { z } from "zod";
import {
  EditPemasukanSchema,
  EditPengeluaranSchema,
  PemasukanFormSchema,
  PengeluaranFormSchema,
} from "../types";
import { getUserSessionSSR } from "../session";
import {
  addPemasukan,
  addPengeluaran,
  deletePemasukan,
  deletePengeluaran,
  editPemasukan,
  editPengeluaran,
} from "../finances";
import { tanggalKeDate } from "../whatsapp/waktu";

// Server action adalah endpoint publik: input divalidasi ulang di sini, bukan hanya di form.
// parse() juga membuang field di luar schema. `tanggal` masuk sebagai string tervalidasi
// dan baru di sini jadi Date.

const IdSchema = z.number().int();

// Saat edit, "hari ini" harus tetap ditulis: tanggalKeDate mengembalikan undefined untuk
// hari ini, yang di update berarti tanggal lama dipertahankan
function tanggalUbahan(tanggal: string | undefined) {
  return tanggal ? (tanggalKeDate(tanggal) ?? new Date()) : undefined;
}

export async function AddNewPemasukan(
  data: z.infer<typeof PemasukanFormSchema>,
) {
  const session = await getUserSessionSSR();
  const { tanggal, ...isi } = PemasukanFormSchema.parse(data);
  await addPemasukan(session.user.id, {
    ...isi,
    tanggal: tanggalKeDate(tanggal),
  });
}

export async function EditPemasukan(data: z.infer<typeof EditPemasukanSchema>) {
  const session = await getUserSessionSSR();
  const { tanggal, ...isi } = EditPemasukanSchema.parse(data);
  await editPemasukan(session.user.id, {
    ...isi,
    tanggal: tanggalUbahan(tanggal),
  });
}

export async function DeletePemasukan(pemasukan_id: number) {
  const session = await getUserSessionSSR();
  await deletePemasukan(session.user.id, IdSchema.parse(pemasukan_id));
}

export async function AddNewPengeluaran(
  data: z.infer<typeof PengeluaranFormSchema>,
) {
  const session = await getUserSessionSSR();
  const { tanggal, ...isi } = PengeluaranFormSchema.parse(data);
  await addPengeluaran(session.user.id, {
    ...isi,
    tanggal: tanggalKeDate(tanggal),
  });
}

export async function EditPengeluaran(
  data: z.infer<typeof EditPengeluaranSchema>,
) {
  const session = await getUserSessionSSR();
  const { tanggal, ...isi } = EditPengeluaranSchema.parse(data);
  await editPengeluaran(session.user.id, {
    ...isi,
    tanggal: tanggalUbahan(tanggal),
  });
}

export async function DeletePengeluaran(pengeluaran_id: number) {
  const session = await getUserSessionSSR();
  await deletePengeluaran(session.user.id, IdSchema.parse(pengeluaran_id));
}
