import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import SideNav from "./SideNav";
import TopBar from "./TopBar";
import Assistant from "./Assistant";

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block ${
          collapsed ? "w-[76px]" : "w-[248px]"
        }`}
      >
        <SideNav collapsed={collapsed} onToggle={() => setCollapsed((prev) => !prev)} />
      </aside>

      <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"}`}>
        <TopBar onOpenMobile={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7">{children}</main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[272px] border-0 bg-primary p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu da plataforma</SheetTitle>
          </SheetHeader>
          <SideNav mobile onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <Assistant />
    </div>
  );
}