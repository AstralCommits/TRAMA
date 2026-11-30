import { describe, expect, it } from "vitest";
import { areaFromPath } from "@/lib/access";
import { ACCESS_MATRIX } from "@/hooks/useWorkspace";

describe("areaFromPath", () => {
  it("lê a área a partir da URL do painel", () => {
    expect(areaFromPath("/app")).toBe("inicio");
    expect(areaFromPath("/app/")).toBe("inicio");
    expect(areaFromPath("/app/empresa")).toBe("empresa");
    expect(areaFromPath("/login")).toBeNull();
  });

  it("toda página do painel tem regra de acesso para os três perfis", () => {
    const pages = ["inicio", "indicadores", "tendencias", "catalogo", "vendas", "estoque", "clientes", "producao", "empresa", "comparar", "simular"];
    for (const profile of ["admin", "manager", "staff"]) {
      for (const page of pages) expect(ACCESS_MATRIX[profile][page], `${profile}/${page}`).toMatch(/^(edit|view|none)$/);
    }
  });

  it("funcionário não abre Empresa nem Indicadores", () => {
    expect(ACCESS_MATRIX.staff.empresa).toBe("none");
    expect(ACCESS_MATRIX.staff.indicadores).toBe("none");
    expect(ACCESS_MATRIX.admin.empresa).toBe("edit");
  });
});
