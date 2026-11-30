import { describe, expect, it } from "vitest";
import { brl, brlShort, dateBR, initials, monthLabelOf, monthLongOf, pctLabel } from "@/lib/format";

describe("format", () => {
  it("formata reais no padrão brasileiro", () => {
    expect(brl(1436.4)).toBe("R$ 1.436,40");
    expect(brl("abc")).toBe("R$ 0,00");
    expect(brlShort(23214.6)).toBe("R$ 23,2 mil");
  });

  it("mostra o sinal da variação", () => {
    expect(pctLabel(34)).toBe("+34%");
    expect(pctLabel(-5.4)).toBe("−5%");
    expect(pctLabel(0)).toBe("0%");
  });

  it("converte datas e meses", () => {
    expect(dateBR("2026-11-30")).toBe("30/11/2026");
    expect(dateBR("")).toBe("");
    expect(monthLabelOf("2026-11")).toBe("nov/26");
    expect(monthLongOf("2026-03")).toBe("março de 2026");
  });

  it("gera as iniciais do nome", () => {
    expect(initials("Maria Souza Lima")).toBe("MS");
    expect(initials("")).toBe("TR");
  });
});
