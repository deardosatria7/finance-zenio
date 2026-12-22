import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/ui/app-sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="min-w-0 flex-1">
        <div className="p-2">
          <SidebarTrigger aria-label="Buka atau tutup menu" />
        </div>
        {children}
      </main>
    </SidebarProvider>
  );
}
