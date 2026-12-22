"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BanknoteArrowDown,
  BanknoteArrowUp,
  LayoutDashboard,
  MessageCircle,
  Wallet,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import SidebarFooterComponent from "../sidebar-footer";

const items = [
  { title: "Ringkasan", url: "/dashboard", icon: LayoutDashboard },
  { title: "Pemasukan", url: "/dashboard/pemasukan", icon: BanknoteArrowDown },
  { title: "Pengeluaran", url: "/dashboard/pengeluaran", icon: BanknoteArrowUp },
  { title: "Wallet", url: "/dashboard/wallet", icon: Wallet },
  { title: "WhatsApp", url: "/dashboard/whatsapp", icon: MessageCircle },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2 px-2 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wallet className="h-4 w-4" />
          </span>
          <span className="font-bold tracking-tight">Finance Zenio</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    className="h-10 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                  >
                    <Link
                      href={item.url}
                      aria-current={pathname === item.url ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarFooterComponent />
      </SidebarFooter>
    </Sidebar>
  );
}
