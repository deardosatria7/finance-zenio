import { PageHeader, PageShell } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getUserSessionSSR } from "@/lib/session";
import { getLinkByUser } from "@/lib/whatsapp/link";
import { formatDate } from "@/lib/utils";
import { WhatsappLinkActions } from "./components/whatsapp-link-actions";

const CONTOH_PESAN = [
  "makan siang nasi padang 25rb",
  "kemarin beli bensin 50rb",
  "gajian 8,5jt",
  "kopi 20rb pakai gopay",
  "transfer 500rb dari bca ke gopay",
  "hapus parkir kemarin",
  "saldo aku berapa?",
];

export default async function WhatsappPage() {
  const session = await getUserSessionSSR();
  const link = await getLinkByUser(session.user.id);

  return (
    <PageShell>
      <PageHeader
        title="WhatsApp"
        description="Catat pemasukan dan pengeluaran, atau cek saldo, lewat chat"
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Bot WhatsApp</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm">
            Status:{" "}
            {link ? (
              <span className="font-medium text-income">
                Terhubung sejak {formatDate(link.createdAt)}
              </span>
            ) : (
              <span className="font-medium text-muted-foreground">
                Belum terhubung
              </span>
            )}
          </p>

          <WhatsappLinkActions linked={link !== null} />

          <div className="text-sm text-muted-foreground">
            <p className="mb-1">Contoh pesan ke bot:</p>
            <ul className="list-disc pl-5">
              {CONTOH_PESAN.map((pesan) => (
                <li key={pesan}>
                  <code>{pesan}</code>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
