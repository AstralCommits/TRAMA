import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWorkspace } from "@/hooks/useWorkspace";

export default function ProfileDialog({ open, onOpenChange }) {
  const { owner, demo, updateOwnerName } = useWorkspace();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setName(owner?.name || "");
  }, [open, owner?.name]);

  const save = async () => {
    setSaving(true);
    try {
      await updateOwnerName(name.trim());
      toast.success("Perfil atualizado");
      onOpenChange(false);
    } catch {
      toast.error("Não foi possível salvar agora.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-2xl border-border bg-card">
        <DialogHeader className="text-left">
          <DialogTitle className="font-heading text-[19px] font-semibold">Perfil</DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {demo ? "Dados de exemplo da demonstração." : "Seus dados de acesso à TRAMA."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="profile-name" className="text-[13px]">Nome</Label>
            <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 min-h-[44px]" />
          </div>
          <div>
            <Label htmlFor="profile-email" className="text-[13px]">E-mail</Label>
            <Input id="profile-email" value={owner?.email || ""} disabled className="mt-1.5 bg-secondary/60" />
          </div>
          {!demo && (
            <button
              onClick={() => {
                onOpenChange(false);
                navigate({ to: "/forgot-password" });
              }}
              className="text-[13px] font-semibold text-accent hover:underline"
            >
              Alterar minha senha
            </button>
          )}
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="press min-h-[44px] rounded-xl border border-border bg-white px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={saving || !name.trim()}
            className="press min-h-[44px] rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}