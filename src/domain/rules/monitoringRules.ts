import { OcorrenciaEntity, TipoRelatorio } from "../entities/types";

export type HiddenCacheWheelStatus =
  | "zerada"
  | "atualizando"
  | "incompleta"
  | "nao_atualizando"
  | "completa";

export interface CloudMirrorNcItem {
  readonly ncOrigemId: string;
  readonly numero: number;
  readonly identificacao: string;
  readonly situacao: string;
  readonly legendaAnterior: string;
  readonly constatacaoAnterior: string;
  readonly posicionamentoAnterior: string;
  readonly analiseAnterior: string;
  readonly fotoId: string;
  readonly fotoNome: string;
  readonly downloadUrl: string | null;
  readonly localRefUri?: string;
}

export interface CloudMirrorVistoriaItem {
  readonly id: string;
  readonly idFiscalizacao: string;
  readonly concessao: TipoRelatorio;
  readonly modalidade: "Fiscalização" | "Monitoramento";
  readonly statusHandoff: string;
  readonly ano: string;
  readonly numeroSequencial: string;
  readonly fiscalizacaoOrigem: string;
  readonly ciclo: number;
  readonly local: string;
  readonly dataVistoria: string;
  readonly autorUsuario: string;
  readonly autorNome: string;
  readonly atualizadoEm: string;
  readonly ncs: readonly CloudMirrorNcItem[];
}

export interface GavetaFiscalizacaoAno {
  readonly ano: string;
  readonly itens: readonly CloudMirrorVistoriaItem[];
}

export interface GavetaMonitoramentoOrigem {
  readonly fiscalizacaoOrigem: string;
  readonly ciclos: readonly CloudMirrorVistoriaItem[];
}

export interface GavetasMonitoramentoAgrupadas {
  readonly anosFiscalizacao: readonly GavetaFiscalizacaoAno[];
  readonly origensMonitoramento: readonly GavetaMonitoramentoOrigem[];
}

export function organizarGavetasPorConcessao(
  vistorias: readonly CloudMirrorVistoriaItem[],
  concessao: TipoRelatorio
): GavetasMonitoramentoAgrupadas {
  const filtradas = vistorias.filter((v) => v.concessao === concessao);

  const mapaAnos = new Map<string, CloudMirrorVistoriaItem[]>();
  const mapaOrigens = new Map<string, CloudMirrorVistoriaItem[]>();

  for (const item of filtradas) {
    if (item.modalidade === "Fiscalização") {
      const ano = item.ano || "2026";
      const arr = mapaAnos.get(ano) ?? [];
      arr.push(item);
      mapaAnos.set(ano, arr);
    } else {
      const origem = item.fiscalizacaoOrigem || `${item.ano}-${item.numeroSequencial}`;
      const arr = mapaOrigens.get(origem) ?? [];
      arr.push(item);
      mapaOrigens.set(origem, arr);
    }
  }

  const anosFiscalizacao: GavetaFiscalizacaoAno[] = Array.from(mapaAnos.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([ano, itens]) => ({
      ano,
      itens: [...itens].sort((x, y) =>
        x.numeroSequencial.localeCompare(y.numeroSequencial)
      ),
    }));

  const origensMonitoramento: GavetaMonitoramentoOrigem[] = Array.from(
    mapaOrigens.entries()
  )
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([fiscalizacaoOrigem, ciclos]) => ({
      fiscalizacaoOrigem,
      ciclos: [...ciclos].sort((x, y) => x.ciclo - y.ciclo),
    }));

  return { anosFiscalizacao, origensMonitoramento };
}

export function calcularEstadoRodaCache(params: {
  readonly totalNuvem: number;
  readonly totalCacheLocal: number;
  readonly atualizando: boolean;
  readonly online: boolean;
}): {
  readonly status: HiddenCacheWheelStatus;
  readonly progresso: number;
} {
  const { totalNuvem, totalCacheLocal, atualizando, online } = params;

  if (atualizando) {
    const prog =
      totalNuvem > 0 ? Math.min(1, Math.max(0.08, totalCacheLocal / totalNuvem)) : 0.35;
    return { status: "atualizando", progresso: prog };
  }

  if (totalCacheLocal <= 0) {
    if (!online) {
      return { status: "nao_atualizando", progresso: 0 };
    }
    return { status: "zerada", progresso: 0 };
  }

  if (!online && (totalNuvem === 0 || totalCacheLocal < totalNuvem)) {
    const prog = totalNuvem > 0 ? Math.min(0.99, totalCacheLocal / totalNuvem) : 0.5;
    return { status: "nao_atualizando", progresso: prog };
  }

  if (totalNuvem > 0 && totalCacheLocal >= totalNuvem) {
    return { status: "completa", progresso: 1 };
  }

  const prog = totalNuvem > 0 ? Math.min(0.99, totalCacheLocal / totalNuvem) : 0.5;
  return { status: "incompleta", progresso: prog };
}

export function converterNcsBaseParaOcorrencias(
  base: CloudMirrorVistoriaItem
): OcorrenciaEntity[] {
  return base.ncs.map((nc, idx) => {
    const sitNorm = (nc.situacao || "").trim().toLowerCase();
    const ehSanadaAnterior =
      sitNorm === "sanada" ||
      sitNorm === "saneada" ||
      sitNorm === "resolvida" ||
      sitNorm === "concluida" ||
      sitNorm === "concluída";
    return {
      numero: nc.numero || idx + 1,
      idFiscalizacao: base.idFiscalizacao,
      ncOrigemId: nc.ncOrigemId,
      tipoAchado: "NC",
      identificacao: nc.identificacao,
      codificacao: nc.identificacao,
      descricao: nc.constatacaoAnterior || nc.legendaAnterior || nc.identificacao,
      determinacaoOuInfo: nc.posicionamentoAnterior || "",
      constatacao: "",
      analiseArpe: "",
      situacao: ehSanadaAnterior
        ? "Sanada"
        : nc.situacao === "Parcialmente Sanada"
          ? "Parcialmente Sanada"
          : "Pendente",
      fotoAnteriorRef: nc.fotoNome || undefined,
      fotoReferenciaUri: nc.localRefUri || nc.downloadUrl || undefined,
      legendaAnterior: nc.legendaAnterior || "",
      constatacaoAnterior: nc.constatacaoAnterior || "",
      comparada: false,
      somenteLeituraSanada: ehSanadaAnterior,
    };
  });
}
