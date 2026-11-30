// Traduz as mensagens do serviço de acesso para o português simples da TRAMA.
export function authErrorMessage(error, fallback = "Não foi possível concluir agora. Tente novamente.") {
  const raw = String(error?.message || "").trim();
  if (!raw) return fallback;
  if (/invalid email or password|invalid credentials|wrong password|incorrect password/i.test(raw)) {
    return "E-mail ou senha incorretos.";
  }
  if (/not found|no user|user does not exist/i.test(raw)) {
    return "Não encontramos uma conta com esse e-mail.";
  }
  if (/too many|rate limit|try again later/i.test(raw)) {
    return "Muitas tentativas. Espere um pouco e tente de novo.";
  }
  if (/verif/i.test(raw)) {
    return "Confirme seu e-mail antes de entrar.";
  }
  if (/already|exist/i.test(raw)) {
    return "Já existe uma conta com esse e-mail. Tente entrar.";
  }
  return fallback;
}