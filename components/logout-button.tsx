"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";

export default function LogoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      try {
        await authClient.signOut();
        toast.success("Berhasil keluar");
        router.push("/auth");
        router.refresh(); // wajib agar session tersinkron
      } catch {
        toast.error("Gagal keluar");
      }
    });
  };

  return (
    <Button
      variant="ghost"
      onClick={handleLogout}
      disabled={isPending}
      className="w-full justify-start text-muted-foreground"
    >
      <LogOut />
      {isPending ? "Keluar..." : "Keluar"}
    </Button>
  );
}
