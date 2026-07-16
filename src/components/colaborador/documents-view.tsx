"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { toast } from "sonner";
import { FileText, Trash2, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadDocument, deleteDocument } from "@/lib/actions/document-actions";
import { formatDate } from "@/lib/utils";

export interface DocumentRow {
  id: string;
  name: string;
  url: string;
  category: string;
  uploadedAt: string;
}

export function DocumentsView({ documents }: { documents: DocumentRow[] }) {
  const [state, formAction, isPending] = useActionState(uploadDocument, undefined);
  const [isDeleting, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message);
      formRef.current?.reset();
    } else if (state?.success === false) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Documentos</h1>
        <p className="text-sm text-muted-foreground">Envie e acompanhe seus documentos pessoais.</p>
      </div>

      <Card>
        <CardContent>
          <form ref={formRef} action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="file">Arquivo</Label>
              <Input id="file" name="file" type="file" required />
            </div>
            <div className="flex flex-col gap-1.5 sm:w-48">
              <Label htmlFor="category">Categoria</Label>
              <Input id="category" name="category" placeholder="Ex: contrato" defaultValue="geral" />
            </div>
            <Button type="submit" disabled={isPending}>
              <UploadCloud /> {isPending ? "Enviando..." : "Enviar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <a href={doc.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">
                  {doc.name}
                </a>
                <p className="text-xs text-muted-foreground">
                  {doc.category} · {formatDate(doc.uploadedAt)}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                disabled={isDeleting}
                onClick={() => {
                  if (confirm(`Remover o documento ${doc.name}?`)) {
                    startTransition(async () => {
                      await deleteDocument(doc.id);
                      toast.success("Documento removido.");
                    });
                  }
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </CardContent>
          </Card>
        ))}
        {documents.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhum documento enviado ainda.</p>
        )}
      </div>
    </div>
  );
}
