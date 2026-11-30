import { beforeAll, describe, expect, it } from "vitest";
import { sanitizeReturnTo } from "@/lib/authReturnTo";

describe("sanitizeReturnTo", () => {
  beforeAll(() => {
    globalThis.window ??= {};
    globalThis.window.location = { origin: "https://trama.exemplo", search: "" };
  });

  it("aceita caminhos do próprio site", () => {
    expect(sanitizeReturnTo("/app/vendas")).toBe("/app/vendas");
  });

  it("recusa outros sites e páginas de login", () => {
    expect(sanitizeReturnTo("https://malicioso.com/app")).toBe("/");
    expect(sanitizeReturnTo("/\\malicioso.com")).toBe("/");
    expect(sanitizeReturnTo("/login")).toBe("/");
  });
});
