export const LEAD_STAGE_ORDER = [
  "CONTATO_REALIZADO",
  "INTERACAO",
  "COTACAO",
  "NEGOCIACAO",
  "FECHAMENTO",
  "PENDENCIA",
  "VISTORIA",
  "ATIVO",
] as const;

export type LeadStageValue = (typeof LEAD_STAGE_ORDER)[number];

export const LEAD_STAGE_LABELS: Record<string, string> = {
  CONTATO_REALIZADO: "Contato Realizado",
  INTERACAO: "Interação",
  COTACAO: "Cotação",
  NEGOCIACAO: "Negociação",
  FECHAMENTO: "Fechamento",
  PENDENCIA: "Pendência",
  VISTORIA: "Vistoria",
  ATIVO: "Ativo",
};

export const LEAD_STAGE_COLORS: Record<string, string> = {
  CONTATO_REALIZADO: "var(--color-chart-2)",
  INTERACAO: "var(--color-chart-2)",
  COTACAO: "var(--color-chart-1)",
  NEGOCIACAO: "var(--color-chart-4)",
  FECHAMENTO: "var(--color-chart-4)",
  PENDENCIA: "var(--color-chart-5)",
  VISTORIA: "var(--color-chart-4)",
  ATIVO: "var(--color-chart-3)",
};

export const LEAD_STAGE_TEXT_COLOR: Record<string, string> = {
  CONTATO_REALIZADO: "text-muted-foreground",
  INTERACAO: "text-foreground",
  COTACAO: "text-primary",
  NEGOCIACAO: "text-warning",
  FECHAMENTO: "text-warning",
  PENDENCIA: "text-destructive",
  VISTORIA: "text-warning",
  ATIVO: "text-success",
};

export const LEAD_STAGE_OPTIONS = LEAD_STAGE_ORDER.map((value) => ({
  value,
  label: LEAD_STAGE_LABELS[value],
}));
