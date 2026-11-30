import { ArrowLeft, KeyRound } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthLink } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";

// A página /forgot-password. Nesta versão as contas ficam só no navegador (src/api/client.js),
// então não há e-mail de recuperação: a página explica o que fazer.
export function ForgotPasswordPage() {
  const returnTo = safeReturnTo();

  return (
    <AuthLayout icon={KeyRound} title="Recuperar senha" subtitle="Nesta versão, a conta fica guardada só neste navegador.">
      <div className="space-y-3 text-[14px] leading-relaxed text-foreground">
        <p>Ainda não enviamos e-mail de recuperação. Se você esqueceu a senha, crie a conta de novo com outro e-mail.</p>
        <p className="text-muted-foreground">Quando a TRAMA estiver ligada ao servidor, a recuperação por e-mail passa a funcionar aqui.</p>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <AuthLink to="/login" returnTo={returnTo}>
          <ArrowLeft className="mr-1 inline h-3 w-3" aria-hidden="true" />
          Voltar para o login
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
