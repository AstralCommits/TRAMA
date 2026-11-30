import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, UserRound, RotateCcw, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/hooks/useWorkspace";
import { initials } from "@/lib/format";
import ProfileDialog from "./ProfileDialog";

export default function AccountMenu() {
  const { owner, demo, resetDemo, leaveDemo } = useWorkspace();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Menu da conta"
            className="press grid h-10 w-10 place-items-center rounded-full bg-secondary text-[13px] font-semibold text-primary hover:bg-secondary/70"
          >
            {initials(owner?.name)}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-50 w-60 rounded-xl border-border bg-card">
          <DropdownMenuLabel className="pb-1">
            <span className="block truncate text-[13px] font-semibold text-foreground">{owner?.name || "Minha conta"}</span>
            <span className="block truncate text-[11px] font-normal text-muted-foreground">{owner?.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setProfileOpen(true)} className="gap-2 text-[13px]">
            <UserRound className="h-4 w-4" /> Perfil
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="gap-2 text-[13px]">
            <Link to="/">
              <Globe className="h-4 w-4" /> Voltar ao site
            </Link>
          </DropdownMenuItem>
          {demo && (
            <DropdownMenuItem onSelect={resetDemo} className="gap-2 text-[13px]">
              <RotateCcw className="h-4 w-4" /> Recomeçar dados de exemplo
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="gap-2 text-[13px] text-destructive focus:text-destructive">
            <Link to="/" onClick={leaveDemo}>
              <LogOut className="h-4 w-4" /> Sair
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}