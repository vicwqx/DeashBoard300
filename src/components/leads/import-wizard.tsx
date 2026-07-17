"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { FileSpreadsheet, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bulkImportLeads } from "@/lib/actions/import-actions";

const NONE = "__none__";

const FIELD_DEFS = [
  { key: "clientName", label: "Nome do cliente", required: true, hints: ["nome", "cliente"] },
  { key: "clientPhone", label: "Telefone", required: false, hints: ["telefone", "fone", "whatsapp", "celular"] },
  { key: "vehicleModel", label: "Veículo", required: true, hints: ["veiculo", "veículo", "modelo", "carro"] },
  { key: "plate", label: "Placa", required: false, hints: ["placa"] },
  { key: "amount", label: "Valor do plano", required: false, hints: ["valor", "preco", "preço", "plano"] },
] as const;

type FieldKey = (typeof FIELD_DEFS)[number]["key"];

function normalize(text: string) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function ImportWizard({ members }: { members: { id: string; name: string }[] }) {
  const [rows, setRows] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<FieldKey, string>>({
    clientName: NONE,
    clientPhone: NONE,
    vehicleModel: NONE,
    plate: NONE,
    amount: NONE,
  });
  const [targetUserId, setTargetUserId] = useState(members[0]?.id ?? "");
  const [fileName, setFileName] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleFile(file: File) {
    const XLSX = await import("xlsx");
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, blankrows: false, defval: "" });

    if (data.length < 2) {
      toast.error("A planilha parece estar vazia.");
      return;
    }

    const headerRow = data[0].map((h) => String(h ?? ""));
    const bodyRows = data.slice(1).map((row) => row.map((cell) => String(cell ?? "")));

    setHeaders(headerRow);
    setRows(bodyRows);
    setFileName(file.name);

    const autoMapping: Record<FieldKey, string> = {
      clientName: NONE,
      clientPhone: NONE,
      vehicleModel: NONE,
      plate: NONE,
      amount: NONE,
    };
    for (const field of FIELD_DEFS) {
      const idx = headerRow.findIndex((h) => field.hints.some((hint) => normalize(h).includes(hint)));
      if (idx >= 0) autoMapping[field.key] = String(idx);
    }
    setMapping(autoMapping);
  }

  const mappedPreview = useMemo(() => {
    return rows.slice(0, 5).map((row) => ({
      clientName: mapping.clientName !== NONE ? row[Number(mapping.clientName)] ?? "" : "",
      clientPhone: mapping.clientPhone !== NONE ? row[Number(mapping.clientPhone)] ?? "" : "",
      vehicleModel: mapping.vehicleModel !== NONE ? row[Number(mapping.vehicleModel)] ?? "" : "",
      plate: mapping.plate !== NONE ? row[Number(mapping.plate)] ?? "" : "",
      amount: mapping.amount !== NONE ? row[Number(mapping.amount)] ?? "" : "",
    }));
  }, [rows, mapping]);

  const canImport = rows.length > 0 && mapping.clientName !== NONE && mapping.vehicleModel !== NONE && targetUserId;

  function handleImport() {
    const parsedRows = rows.map((row) => ({
      clientName: mapping.clientName !== NONE ? row[Number(mapping.clientName)] ?? "" : "",
      clientPhone: mapping.clientPhone !== NONE ? row[Number(mapping.clientPhone)] ?? "" : "",
      vehicleModel: mapping.vehicleModel !== NONE ? row[Number(mapping.vehicleModel)] ?? "" : "",
      plate: mapping.plate !== NONE ? row[Number(mapping.plate)] ?? "" : "",
      amount: mapping.amount !== NONE ? (row[Number(mapping.amount)] ?? "0").replace(/[^\d.,]/g, "").replace(",", ".") : "0",
    }));

    startTransition(async () => {
      const result = await bulkImportLeads(parsedRows, targetUserId);
      if (result.success) {
        toast.success(result.message);
        setRows([]);
        setHeaders([]);
        setFileName("");
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>1. Envie a planilha</CardTitle>
          <CardDescription>Formatos aceitos: .xlsx, .xls ou .csv.</CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-border/70 px-6 py-10 text-center transition-colors hover:bg-white/[0.02]">
            <UploadCloud className="size-8 text-muted-foreground" />
            <span className="text-sm font-medium">{fileName || "Clique para escolher um arquivo"}</span>
            <span className="text-xs text-muted-foreground">ou arraste e solte aqui</span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
          </label>
        </CardContent>
      </Card>

      {rows.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>2. Mapeie as colunas</CardTitle>
              <CardDescription>{rows.length} linha(s) encontrada(s). Selecione a coluna correspondente a cada campo.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {FIELD_DEFS.map((field) => (
                <div key={field.key} className="flex flex-col gap-1.5">
                  <Label>
                    {field.label} {field.required && <span className="text-destructive">*</span>}
                  </Label>
                  <Select
                    value={mapping[field.key]}
                    onValueChange={(value) => setMapping((prev) => ({ ...prev, [field.key]: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Não mapear" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Não mapear</SelectItem>
                      {headers.map((header, idx) => (
                        <SelectItem key={idx} value={String(idx)}>
                          {header || `Coluna ${idx + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
              <div className="flex flex-col gap-1.5">
                <Label>Atribuir ao vendedor</Label>
                <Select value={targetUserId} onValueChange={setTargetUserId}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="py-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <FileSpreadsheet className="size-4" /> Pré-visualização (5 primeiras linhas)
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Veículo</TableHead>
                  <TableHead>Placa</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mappedPreview.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-sm">{row.clientName || "—"}</TableCell>
                    <TableCell className="text-sm">{row.clientPhone || "—"}</TableCell>
                    <TableCell className="text-sm">{row.vehicleModel || "—"}</TableCell>
                    <TableCell className="text-sm">{row.plate || "—"}</TableCell>
                    <TableCell className="text-sm">{row.amount || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Button onClick={handleImport} disabled={!canImport || isPending} className="w-fit">
            <UploadCloud /> {isPending ? "Importando..." : `Importar ${rows.length} lead(s)`}
          </Button>
        </>
      )}
    </div>
  );
}
