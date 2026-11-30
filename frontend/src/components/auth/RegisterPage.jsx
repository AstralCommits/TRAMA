import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { api } from "@/api/client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeReturnTo } from "@/lib/authReturnTo";
import { authErrorMessage } from "@/lib/authErrors";

const SEGMENTS = ["Moda feminina", "Moda masculina", "Moda infantil", "Moda praia", "Jeans", "Malharia", "Acessórios", "Outros"];
const CITIES = ["Santa Cruz do Capibaribe", "Toritama", "Caruaru", "Recife", "Outra cidade"];

const STEPS = ["Empresa", "Responsável", "Acesso"];

function maskCnpj(value) {
  const digits = String(value).replace(/\D/g, "").slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function validCnpj(value) {
  const digits = String(value).replace(/\D/g, "");
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;
  const calc = (base) => {
    let sum = 0;
    let weight = base.length - 7;
    for (let i = 0; i < base.length; i += 1) {
      sum += Number(base[i]) * weight;
      weight -= 1;
      if (weight < 2) weight = 9;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const first = calc(digits.slice(0, 12));
  const second = calc(digits.slice(0, 13));
  return first === Number(digits[12]) && second === Number(digits[13]);
}

function passwordScore(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 3);
}

const STRENGTH = [
  { label: "Curta demais", tone: "bg-destructive", width: "w-1/4" },
  { label: "Fraca", tone: "bg-destructive", width: "w-1/3" },
  { label: "Boa", tone: "bg-gold", width: "w-2/3" },
  { label: "Forte", tone: "bg-success", width: "w-full" },
];

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [company, setCompany] = useState({ name: "", cnpj: "", city: CITIES[0], segment: SEGMENTS[0] });
  const [owner, setOwner] = useState({ name: "", phone: "", email: "" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const score = useMemo(() => passwordScore(password), [password]);
  const strength = STRENGTH[score];

  const goNext = () => {
    setError("");
    if (step === 0) {
      if (!company.name.trim()) return setError("Informe o nome da sua confecção.");
      if (!validCnpj(company.cnpj)) return setError("Confira o CNPJ: ele precisa ter 14 números válidos.");
    }
    if (step === 1) {
      if (!owner.name.trim()) return setError("Informe o nome do responsável.");
      if (owner.phone.replace(/\D/g, "").length < 10) return setError("Informe um telefone com DDD.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email)) return setError("Confira o e-mail informado.");
    }
    setStep((prev) => Math.min(prev + 1, 2));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    if (password !== confirm) return setError("As senhas não são iguais.");

    setBusy(true);
    try {
      await api.auth.register({ email: owner.email.trim(), password });
    } catch (err) {
      setError(authErrorMessage(err, "Não foi possível criar a conta. Tente novamente."));
      setBusy(false);
      return;
    }

    try {
      window.localStorage.setItem(
        "trama.signup.company",
        JSON.stringify({
          name: company.name.trim(),
          cnpj: company.cnpj,
          city: company.city,
          segment: company.segment,
          phone: owner.phone,
        })
      );
    } catch {
      /* armazenamento indisponível */
    }

    try {
      await api.auth.loginViaEmailPassword(owner.email.trim(), password);
      try {
        await api.auth.updateMe({ full_name: owner.name.trim() });
      } catch {
        /* o nome pode ser ajustado depois em Empresa */
      }
      window.location.href = returnTo && returnTo !== "/" ? returnTo : "/app";
    } catch {
      setDone(true);
      setBusy(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Conta criada" subtitle={`Tudo pronto para a ${company.name} começar.`}>
        <div className="flex flex-col items-center text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
            <Check className="h-6 w-6" />
          </span>
          <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">
            Sua conta foi criada com o e-mail <span className="font-semibold text-foreground">{owner.email}</span>. Entre para
            abrir a plataforma da sua confecção.
          </p>
          <AuthLink to="/login" returnTo="/app" className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-accent px-4 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90">
            Entrar na TRAMA
          </AuthLink>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Criar conta da confecção"
      subtitle="Três passos curtos. Depois você já entra com o nome da sua empresa na tela."
      footer={
        <span>
          Já tem conta?{" "}
          <AuthLink to="/login" returnTo={returnTo}>
            Entrar
          </AuthLink>
        </span>
      }
    >
      <div className="mb-5">
        <div className="flex items-center gap-1.5">
          {STEPS.map((label, index) => (
            <div key={label} className="flex-1">
              <div className={`h-1.5 rounded-full ${index <= step ? "bg-accent" : "bg-secondary"}`} />
              <p className={`mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${index <= step ? "text-accent" : "text-muted-foreground"}`}>
                {index + 1}. {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <AuthError>{error}</AuthError>

      <form onSubmit={submit} className="space-y-4">
        {step === 0 && (
          <>
            <div className="space-y-2">
              <Label htmlFor="company-name">Nome da confecção</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="company-name"
                  autoFocus
                  placeholder="Ex.: Confecção Boa Trama"
                  value={company.name}
                  onChange={(event) => setCompany((prev) => ({ ...prev, name: event.target.value }))}
                  className="h-12 pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-cnpj">CNPJ</Label>
              <Input
                id="company-cnpj"
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                value={company.cnpj}
                onChange={(event) => setCompany((prev) => ({ ...prev, cnpj: maskCnpj(event.target.value) }))}
                className="h-12"
              />
              {company.cnpj.replace(/\D/g, "").length === 14 && (
                <p className={`text-[12px] ${validCnpj(company.cnpj) ? "text-success" : "text-destructive"}`}>
                  {validCnpj(company.cnpj) ? "CNPJ válido." : "Esse CNPJ não parece válido."}
                </p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company-city">Cidade</Label>
                <select
                  id="company-city"
                  value={company.city}
                  onChange={(event) => setCompany((prev) => ({ ...prev, city: event.target.value }))}
                  className="h-12 w-full rounded-md border border-input bg-card px-3 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-segment">Segmento principal</Label>
                <select
                  id="company-segment"
                  value={company.segment}
                  onChange={(event) => setCompany((prev) => ({ ...prev, segment: event.target.value }))}
                  className="h-12 w-full rounded-md border border-input bg-card px-3 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {SEGMENTS.map((segment) => (
                    <option key={segment} value={segment}>
                      {segment}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="space-y-2">
              <Label htmlFor="owner-name">Responsável</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="owner-name"
                  autoFocus
                  placeholder="Seu nome completo"
                  value={owner.name}
                  onChange={(event) => setOwner((prev) => ({ ...prev, name: event.target.value }))}
                  className="h-12 pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="owner-phone">Telefone / WhatsApp</Label>
              <Input
                id="owner-phone"
                inputMode="tel"
                placeholder="(81) 99999-0000"
                value={owner.phone}
                onChange={(event) => setOwner((prev) => ({ ...prev, phone: event.target.value }))}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="owner-email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="owner-email"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@suaconfeccao.com.br"
                  value={owner.email}
                  onChange={(event) => setOwner((prev) => ({ ...prev, email: event.target.value }))}
                  className="h-12 pl-10"
                />
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  autoFocus
                  placeholder="Pelo menos 8 caracteres"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="pt-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div className={`h-full rounded-full ${strength.tone} ${strength.width}`} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">Força da senha: {strength.label}</p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-confirm">Confirmar senha</Label>
              <Input
                id="signup-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repita a senha"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="h-12"
              />
            </div>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              Ao criar a conta você entra direto na plataforma com o nome da sua confecção. Dados de exemplo ficam
              identificados.
            </p>
          </>
        )}

        <div className="flex gap-2 pt-1">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((prev) => prev - 1);
              }}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13.5px] font-semibold text-foreground hover:bg-secondary"
            >
              <ArrowLeft className="h-4 w-4" /> Voltar
            </button>
          )}
          {step < 2 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90"
            >
              Continuar <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <SubmitButton busy={busy} busyLabel="Criando sua conta...">
              Criar conta e entrar
            </SubmitButton>
          )}
        </div>
      </form>
    </AuthLayout>
  );
}