import { useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";
import FormDialog from "./FormDialog";
import { useWorkspace } from "@/hooks/useWorkspace";
import { brl, dateBR, todayISO } from "@/lib/format";

// Aceita AAAA-MM-DD ou DD/MM/AAAA. Recusa datas que não existem (31/02) e datas futuras.
function parseDate(value) {
  const text = String(value || "").trim();
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const br = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const [year, month, day] = iso ? [iso[1], iso[2], iso[3]] : br ? [br[3], br[2], br[1]] : [];
  if (!year) return null;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
  const result = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return result <= todayISO() ? result : null;
}

function toNumber(value) {
  const text = String(value || "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3})/g, "").replace(",", ".");
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export default function ImportSalesDialog({ open, onOpenChange }) {
  const { products, addSales } = useWorkspace();
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);

  const readFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    setFileName(file.name);
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    const body = lines.slice(1);
    const parsed = body.map((line) => {
      // Planilha brasileira usa ";" e vírgula decimal; sem ";" na linha, o separador é a vírgula.
      const cells = line.split(line.includes(";") ? ";" : ",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
      const [productName, quantityText, priceText, dateText] = cells;
      const product = products.find(
        (item) => item.name.toLowerCase() === String(productName || "").toLowerCase()
      );
      const quantity = toNumber(quantityText);
      const unitPrice = toNumber(priceText);
      const date = parseDate(dateText);
      const problems = [];
      if (!product) problems.push("peça não cadastrada");
      if (!Number.isInteger(quantity) || quantity <= 0) problems.push("quantidade inválida");
      if (!Number.isFinite(unitPrice) || unitPrice < 0) problems.push("valor inválido");
      if (!date) problems.push("data inválida");
      return {
        productName: productName || "—",
        product,
        quantity,
        unitPrice,
        date,
        problems,
        total: Number.isFinite(quantity) && Number.isFinite(unitPrice) ? quantity * unitPrice : 0,
      };
    });
    setRows(parsed);
  };

  const valid = rows.filter((row) => row.problems.length === 0);

  const confirm = async () => {
    if (!valid.length) return;
    setImporting(true);
    try {
      await addSales(
        valid.map((row) => ({
          product_id: row.product.id,
          product_name: row.product.name,
          category: row.product.category || "",
          quantity: row.quantity,
          unit_price: row.unitPrice,
          date: row.date,
          total: Number(row.total.toFixed(2)),
          source: "planilha",
        }))
      );
      toast.success(`${valid.length} ${valid.length === 1 ? "linha importada" : "linhas importadas"}`);
      setRows([]);
      setFileName("");
      onOpenChange(false);
    } catch {
      toast.error("Não foi possível importar agora.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Importar vendas de uma planilha"
      description="Arraste um arquivo CSV com as colunas: peça, quantidade, valor e data."
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] text-muted-foreground">
            {rows.length > 0 ? `${valid.length} de ${rows.length} linhas prontas` : "Só as linhas certas serão importadas"}
          </p>
          <button
            onClick={confirm}
            disabled={!valid.length || importing}
            className="press min-h-[46px] rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
          >
            {importing ? "Importando..." : "Importar vendas"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            readFile(event.dataTransfer.files?.[0]);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center transition-colors hover:border-accent/50 hover:bg-accent-soft/30"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-muted-foreground">
            <Upload className="h-5 w-5" />
          </span>
          <span className="text-[13px] font-semibold text-foreground">
            {fileName || "Arraste o arquivo CSV aqui"}
          </span>
          <span className="text-[12px] text-muted-foreground">ou toque para escolher do celular</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(event) => readFile(event.target.files?.[0])}
          />
        </label>

        {rows.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="max-h-64 overflow-y-auto scroll-slim">
              <table className="w-full text-left text-[12px]">
                <thead className="sticky top-0 bg-secondary text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Peça</th>
                    <th className="px-3 py-2 font-semibold">Qtd.</th>
                    <th className="px-3 py-2 font-semibold">Total</th>
                    <th className="px-3 py-2 font-semibold">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={index} className={row.problems.length ? "bg-destructive/5" : ""}>
                      <td className="px-3 py-2">
                        <span className="block font-medium text-foreground">{row.productName}</span>
                        {row.problems.length > 0 && (
                          <span className="text-[11px] text-destructive">{row.problems.join(", ")}</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{row.quantity || "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{brl(row.total)}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.date ? dateBR(row.date) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl bg-secondary/60 px-3 py-2.5">
          <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            Exemplo: <span className="font-mono text-[11px]">Short Jeans Cintura Alta;3;89,90;05/11/2026</span> (ou com
            vírgulas e ponto decimal). Peças com nome diferente do catálogo não entram.
          </p>
        </div>
      </div>
    </FormDialog>
  );
}