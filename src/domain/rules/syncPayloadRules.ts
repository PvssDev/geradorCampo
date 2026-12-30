import {
  CategoriaRelatorio,
  FotoMidiaEntity,
  MonitoramentoBaseRef,
  OcorrenciaEntity,
  SituacaoNC,
  TipoRelatorio,
  VistoriaSessionEntity,
} from "../entities/types";

export type WorkTreeStateKey = `${TipoRelatorio}_${CategoriaRelatorio}`;

export interface WorkTreeFiscalizacaoPayload {
  readonly "ID da Fiscalização": string;
  readonly Data: string;
  readonly Hora: string;
  readonly Cidade: string;
  readonly Local: string;
  readonly "Pessoal Responsável": string;
  readonly Coordenador: string;
  readonly Contrato: string;
  readonly Período: string;
  readonly "Recomendações à SOCICAM"?: string;
  readonly "Relatório Gerado": boolean;
}

export interface WorkTreeRegistroNcPayload {
  readonly "ID da Fiscalização": string;
  readonly "Nº": number;
  readonly Terminal: string;
  readonly Pista: string;
  readonly Trecho: string;
  readonly "Não Conformidade": string;
  readonly "Ponto de Atenção": string;
  readonly Foto: string;
  readonly "Foto Anterior": string;
  readonly "Legenda Anterior": string;
  readonly "Constatação Anterior"?: string;
  readonly "Legenda da Foto"?: string;
  readonly nc_origem_id?: string;
  readonly foto_referencia_uri?: string;
  readonly Observações: string;
  readonly Identificação: string;
  readonly Codificação?: string;
  readonly "Direção (faixa)": string;
  readonly "Fundamento da infração": string;
  readonly Determinação: string;
  readonly Situação: SituacaoNC;
  readonly "Análise ARPE": string;
  readonly is_relacionado: boolean;
  readonly grupo_relacao?: string;
}

export interface WorkTreeOldPhotoMeta {
  readonly id_nc?: string;
  readonly old_photo_path?: string;
  readonly old_legend?: string;
  readonly constatacao_anterior?: string;
  readonly situacao_anterior?: string;
}

export interface WorkTreeDocumentoAnteriorMeta {
  readonly vistoria_fechada_origem_id?: string;
  readonly fiscalizacao_origem?: string;
  readonly ciclo?: number;
}

export interface WorkTreeVistoriaPayloadJson {
  readonly state_key: WorkTreeStateKey;
  readonly tipo_relatorio: TipoRelatorio;
  readonly categoria_relatorio: CategoriaRelatorio;
  readonly total_anterior_monitoramento: number;
  readonly fiscalizacao: WorkTreeFiscalizacaoPayload;
  readonly cabecalho?: Record<string, unknown>;
  readonly monitoramento_base?: MonitoramentoBaseRef;
  readonly vistoria_fechada_origem_id?: string;
  readonly fiscalizacao_origem?: string;
  readonly ciclo?: number;
  readonly documento_anterior_meta?: WorkTreeDocumentoAnteriorMeta;
  readonly old_photos_to_match?: readonly WorkTreeOldPhotoMeta[];
  readonly registros_nc: readonly WorkTreeRegistroNcPayload[];
}

export interface SyncFotoMetadataPayload {
  readonly id: string;
  readonly storage_key: string;
  readonly nome_arquivo: string;
  readonly tamanho_kb: number;
  readonly ocorrencia_numero: number | null;
}

export interface VistoriaSyncApiRequest {
  readonly id: string;
  readonly id_fiscalizacao: string;
  readonly concessao: TipoRelatorio;
  readonly modalidade: CategoriaRelatorio;
  readonly payload_json: WorkTreeVistoriaPayloadJson;
  readonly fotos: readonly SyncFotoMetadataPayload[];
}

function construirRegistrosDeOcorrencia(
  vistoria: VistoriaSessionEntity,
  oc: OcorrenciaEntity,
  numeroBase: number,
  numeroRelacionado?: number
): WorkTreeRegistroNcPayload[] {
  const isSocicam = vistoria.tipoRelatorio === "SOCICAM";
  const temRelacao = Boolean(oc.relacionamento);
  const grupo = temRelacao
    ? `grp_${vistoria.fiscalizacao.idFiscalizacao}_${oc.numero}`
    : undefined;

  const principal: WorkTreeRegistroNcPayload = {
    "ID da Fiscalização": vistoria.fiscalizacao.idFiscalizacao,
    "Nº": numeroBase,
    Terminal: isSocicam ? oc.terminal || vistoria.fiscalizacao.local : "",
    Pista: isSocicam ? "" : oc.pista ?? "",
    Trecho: oc.trecho ?? "",
    "Não Conformidade": oc.tipoAchado === "NC" ? oc.constatacao || oc.descricao : "",
    "Ponto de Atenção": oc.tipoAchado === "PA" ? oc.constatacao || oc.descricao : "",
    Foto: oc.fotoAtualNome ?? "",
    "Foto Anterior": oc.fotoAnteriorRef ?? "",
    "Legenda Anterior": oc.legendaAnterior ?? "",
    "Constatação Anterior": oc.constatacaoAnterior ?? "",
    "Legenda da Foto": oc.descricao,
    nc_origem_id: oc.ncOrigemId,
    foto_referencia_uri: oc.fotoReferenciaUri,
    Observações: oc.descricao,
    Identificação: oc.identificacao,
    Codificação: oc.codificacao,
    "Direção (faixa)": isSocicam ? "" : oc.direcaoFaixa ?? "",
    "Fundamento da infração": oc.analiseArpe,
    Determinação: oc.determinacaoOuInfo,
    Situação: oc.situacao,
    "Análise ARPE": oc.analiseArpe,
    is_relacionado: false,
    grupo_relacao: grupo,
  };

  if (!oc.relacionamento || numeroRelacionado === undefined) {
    return [principal];
  }

  const rel = oc.relacionamento;
  const textoSiglas =
    rel.siglas && rel.siglas.length > 0 ? rel.siglas.join(", ") : oc.constatacao;

  const relacionada: WorkTreeRegistroNcPayload = {
    "ID da Fiscalização": vistoria.fiscalizacao.idFiscalizacao,
    "Nº": numeroRelacionado,
    Terminal: isSocicam
      ? rel.setorPredial || oc.terminal || vistoria.fiscalizacao.local
      : "",
    Pista: isSocicam ? "" : oc.pista ?? "",
    Trecho: oc.trecho ?? "",
    "Não Conformidade": rel.sigla === "NC" ? textoSiglas || oc.descricao : "",
    "Ponto de Atenção": rel.sigla === "PA" ? textoSiglas || oc.descricao : "",
    Foto: rel.fotoRelacionadaNome ?? "",
    "Foto Anterior": "",
    "Legenda Anterior": "",
    "Legenda da Foto": oc.descricao,
    Observações: oc.descricao,
    Identificação: oc.identificacao,
    Codificação: rel.codificacao ?? oc.codificacao,
    "Direção (faixa)": isSocicam ? "" : rel.faixa ?? oc.direcaoFaixa ?? "",
    "Fundamento da infração": oc.analiseArpe,
    Determinação: oc.determinacaoOuInfo,
    Situação: oc.situacao,
    "Análise ARPE": oc.analiseArpe,
    is_relacionado: true,
    grupo_relacao: grupo,
  };

  return [principal, relacionada];
}

/**
 * Serializa uma vistoria finalizada do Mobile para o contrato exato do Backend FastAPI + Web (workTree).
 */
export function serializarVistoriaParaSyncPayload(
  vistoria: VistoriaSessionEntity,
  storageKeyPorFotoId: Readonly<Record<string, string>>
): VistoriaSyncApiRequest {
  const registrosNc: WorkTreeRegistroNcPayload[] = [];
  let seq = 1;

  for (const oc of vistoria.ocorrencias) {
    const temRel = Boolean(oc.relacionamento);
    const numBase = seq;
    const numRel = temRel ? seq + 1 : undefined;
    seq += temRel ? 2 : 1;
    registrosNc.push(...construirRegistrosDeOcorrencia(vistoria, oc, numBase, numRel));
  }

  const stateKey: WorkTreeStateKey = `${vistoria.tipoRelatorio}_${vistoria.categoriaRelatorio}`;
  const isSocicam = vistoria.tipoRelatorio === "SOCICAM";

  const fiscalizacao: WorkTreeFiscalizacaoPayload = {
    "ID da Fiscalização": vistoria.fiscalizacao.idFiscalizacao,
    Data: vistoria.fiscalizacao.data,
    Hora: vistoria.fiscalizacao.hora,
    Cidade: vistoria.fiscalizacao.cidade,
    Local: vistoria.fiscalizacao.local,
    "Pessoal Responsável": vistoria.fiscalizacao.pessoalResponsavel,
    Coordenador: vistoria.fiscalizacao.coordenador,
    Contrato: vistoria.fiscalizacao.contrato,
    Período: vistoria.fiscalizacao.periodo,
    ...(isSocicam && vistoria.fiscalizacao.recomendacoesSocicam
      ? { "Recomendações à SOCICAM": vistoria.fiscalizacao.recomendacoesSocicam }
      : {}),
    "Relatório Gerado": false,
  };

  const fotos: SyncFotoMetadataPayload[] = vistoria.fotos
    .filter((f) => Boolean(storageKeyPorFotoId[f.id]))
    .map((f) => ({
      id: f.id,
      storage_key: storageKeyPorFotoId[f.id],
      nome_arquivo: f.nomeArquivo,
      tamanho_kb: Math.max(1, Math.min(500, Math.round(f.tamanhoKb || 180))),
      ocorrencia_numero: f.ocorrenciaNumero ?? null,
    }));

  const cabecalhoWeb: Record<string, unknown> = {
    "ID da Fiscalização": vistoria.fiscalizacao.idFiscalizacao,
    Data: vistoria.fiscalizacao.data,
    "Data da Fiscalização": vistoria.fiscalizacao.data,
    Hora: vistoria.fiscalizacao.hora,
    "Hora da Fiscalização": vistoria.fiscalizacao.hora,
    Cidade: vistoria.fiscalizacao.cidade,
    Local: vistoria.fiscalizacao.local,
    "Pessoal Responsável": vistoria.fiscalizacao.pessoalResponsavel,
    "Responsável Técnico": vistoria.fiscalizacao.pessoalResponsavel,
    Coordenador: vistoria.fiscalizacao.coordenador,
    Contrato: vistoria.fiscalizacao.contrato,
    Período: vistoria.fiscalizacao.periodo,
    "Tipo de Fiscalização": vistoria.categoriaRelatorio,
    ...(isSocicam && vistoria.fiscalizacao.recomendacoesSocicam
      ? { "Recomendações à SOCICAM": vistoria.fiscalizacao.recomendacoesSocicam }
      : {}),
  };

  const oldPhotosMeta: WorkTreeOldPhotoMeta[] =
    vistoria.categoriaRelatorio === "Monitoramento"
      ? vistoria.ocorrencias
          .filter((oc) => Boolean(oc.fotoAnteriorRef || oc.legendaAnterior || oc.ncOrigemId))
          .map((oc) => ({
            id_nc: oc.ncOrigemId || oc.identificacao,
            old_photo_path: oc.fotoAnteriorRef || "",
            old_legend: oc.legendaAnterior || "",
            constatacao_anterior: oc.constatacaoAnterior || "",
            situacao_anterior: oc.situacao,
          }))
      : [];

  return {
    id: vistoria.id,
    id_fiscalizacao: vistoria.fiscalizacao.idFiscalizacao,
    concessao: vistoria.tipoRelatorio,
    modalidade: vistoria.categoriaRelatorio,
    payload_json: {
      state_key: stateKey,
      tipo_relatorio: vistoria.tipoRelatorio,
      categoria_relatorio: vistoria.categoriaRelatorio,
      total_anterior_monitoramento: vistoria.totalAnteriorMonitoramento,
      fiscalizacao,
      cabecalho: cabecalhoWeb,
      ...(vistoria.monitoramentoBase
        ? {
            monitoramento_base: vistoria.monitoramentoBase,
            vistoria_fechada_origem_id: vistoria.monitoramentoBase.baseVistoriaId,
            fiscalizacao_origem: vistoria.monitoramentoBase.fiscalizacaoOrigem,
            ciclo: vistoria.monitoramentoBase.ciclo,
            documento_anterior_meta: {
              vistoria_fechada_origem_id: vistoria.monitoramentoBase.baseVistoriaId,
              fiscalizacao_origem: vistoria.monitoramentoBase.fiscalizacaoOrigem,
              ciclo: vistoria.monitoramentoBase.ciclo,
            },
          }
        : {}),
      ...(oldPhotosMeta.length > 0 ? { old_photos_to_match: oldPhotosMeta } : {}),
      registros_nc: registrosNc,
    },
    fotos,
  };
}

/**
 * Reconstrói uma VistoriaSessionEntity local a partir do payload JSON da nuvem
 * (aceitando tanto o formato Mobile quanto o formato Web cabecalho/fiscalizacoes).
 */
export function desserializarVistoriaDaNuvem(params: {
  readonly id: string;
  readonly id_fiscalizacao: string;
  readonly concessao: TipoRelatorio;
  readonly modalidade: CategoriaRelatorio;
  readonly autorId: string;
  readonly autorUsuario: string;
  readonly autorNome: string;
  readonly payload_json: Partial<WorkTreeVistoriaPayloadJson> & {
    readonly cabecalho?: Record<string, unknown>;
    readonly fiscalizacoes?: ReadonlyArray<Record<string, unknown>>;
  };
  readonly fotosLocais: readonly FotoMidiaEntity[];
}): VistoriaSessionEntity {
  const fiscMobile = params.payload_json.fiscalizacao;
  const cabWeb =
    params.payload_json.cabecalho ?? params.payload_json.fiscalizacoes?.[0] ?? {};
  const strWeb = (k: string): string => String(cabWeb[k] ?? "").trim();
  const registros = params.payload_json.registros_nc ?? [];
  const oldPhotos = params.payload_json.old_photos_to_match ?? [];

  const ocorrencias: OcorrenciaEntity[] = [];
  const gruposVistos = new Map<string, number>();

  for (let regIdx = 0; regIdx < registros.length; regIdx += 1) {
    const reg = registros[regIdx];
    if (reg.is_relacionado && reg.grupo_relacao && gruposVistos.has(reg.grupo_relacao)) {
      const idxBase = gruposVistos.get(reg.grupo_relacao)!;
      const base = ocorrencias[idxBase];
      const isNc = Boolean(reg["Não Conformidade"]);
      ocorrencias[idxBase] = {
        ...base,
        relacionamento: {
          sigla: isNc ? "NC" : "PA",
          siglas: (reg["Não Conformidade"] || reg["Ponto de Atenção"] || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          faixa: params.concessao === "CRA" ? reg["Direção (faixa)"] || undefined : undefined,
          setorPredial: params.concessao === "SOCICAM" ? reg.Terminal || undefined : undefined,
          codificacao: reg.Codificação,
          fotoRelacionadaNome: reg.Foto || undefined,
          criadoEm: fiscMobile?.Hora || strWeb("Hora da Fiscalização") || "",
        },
      };
      continue;
    }

    const numero = ocorrencias.length + 1;
    const isNc = Boolean(reg["Não Conformidade"]);
    if (reg.grupo_relacao) {
      gruposVistos.set(reg.grupo_relacao, ocorrencias.length);
    }

    const oldMatch =
      oldPhotos.find(
        (op) =>
          (reg["Foto Anterior"] && op.old_photo_path === reg["Foto Anterior"]) ||
          (reg.nc_origem_id && op.id_nc === reg.nc_origem_id) ||
          (reg.Identificação && op.id_nc === reg.Identificação)
      ) ?? oldPhotos[regIdx];

    ocorrencias.push({
      numero,
      idFiscalizacao: params.id_fiscalizacao,
      ncOrigemId: reg.nc_origem_id || oldMatch?.id_nc || undefined,
      tipoAchado: isNc ? "NC" : "PA",
      identificacao: reg.Identificação || "",
      codificacao: reg.Codificação,
      descricao: reg.Observações || reg["Legenda da Foto"] || "",
      terminal: params.concessao === "SOCICAM" ? reg.Terminal || undefined : undefined,
      pista: params.concessao !== "SOCICAM" ? reg.Pista || undefined : undefined,
      trecho: reg.Trecho || undefined,
      direcaoFaixa:
        params.concessao !== "SOCICAM" ? reg["Direção (faixa)"] || undefined : undefined,
      determinacaoOuInfo: reg.Determinação || "",
      constatacao: reg["Não Conformidade"] || reg["Ponto de Atenção"] || "",
      analiseArpe: reg["Análise ARPE"] || reg["Fundamento da infração"] || "",
      situacao: reg.Situação || "Pendente",
      fotoAtualNome: reg.Foto || undefined,
      fotoAnteriorRef: reg["Foto Anterior"] || oldMatch?.old_photo_path || undefined,
      fotoReferenciaUri: reg.foto_referencia_uri || undefined,
      legendaAnterior: reg["Legenda Anterior"] || oldMatch?.old_legend || undefined,
      constatacaoAnterior:
        reg["Constatação Anterior"] || oldMatch?.constatacao_anterior || undefined,
      comparada:
        params.modalidade === "Monitoramento" ? Boolean(reg.Foto) : undefined,
    });
  }

  const fotosVinculadas: FotoMidiaEntity[] = params.fotosLocais.map((f) => {
    if (f.ocorrenciaNumero !== undefined) return f;
    const occMatch = ocorrencias.find(
      (o) =>
        o.fotoAtualNome === f.nomeArquivo ||
        o.relacionamento?.fotoRelacionadaNome === f.nomeArquivo
    );
    return occMatch ? { ...f, ocorrenciaNumero: occMatch.numero } : f;
  });

  const metaAnt = params.payload_json.documento_anterior_meta;
  const monitoramentoBaseResolvido: MonitoramentoBaseRef | undefined =
    params.modalidade === "Monitoramento"
      ? params.payload_json.monitoramento_base ?? {
          baseVistoriaId:
            params.payload_json.vistoria_fechada_origem_id ||
            metaAnt?.vistoria_fechada_origem_id ||
            params.id,
          fiscalizacaoOrigem:
            params.payload_json.fiscalizacao_origem ||
            metaAnt?.fiscalizacao_origem ||
            params.id_fiscalizacao,
          ciclo: params.payload_json.ciclo ?? metaAnt?.ciclo ?? 1,
        }
      : params.payload_json.monitoramento_base;

  return {
    id: params.id,
    autorId: params.autorId,
    autorUsuario: params.autorUsuario,
    autorNome: params.autorNome,
    tipoRelatorio: params.concessao,
    categoriaRelatorio: params.modalidade,
    lifecycleStatus: "finalizada",
    syncStandby: true,
    fiscalizacao: {
      idFiscalizacao: params.id_fiscalizacao,
      data: fiscMobile?.Data || strWeb("Data") || strWeb("Data da Fiscalização") || "",
      hora: fiscMobile?.Hora || strWeb("Hora") || strWeb("Hora da Fiscalização") || "",
      cidade: fiscMobile?.Cidade || strWeb("Cidade") || "",
      local: fiscMobile?.Local || strWeb("Local") || strWeb("Trecho") || "",
      pessoalResponsavel:
        fiscMobile?.["Pessoal Responsável"] ||
        strWeb("Pessoal Responsável") ||
        strWeb("Responsável Técnico") ||
        "",
      coordenador: fiscMobile?.Coordenador || strWeb("Coordenador") || "",
      contrato: fiscMobile?.Contrato || strWeb("Contrato") || "",
      periodo: fiscMobile?.Período || strWeb("Período") || "",
      recomendacoesSocicam:
        fiscMobile?.["Recomendações à SOCICAM"] ||
        (strWeb("Recomendações à SOCICAM") || undefined),
    },
    monitoramentoBase: monitoramentoBaseResolvido,
    ocorrencias,
    fotos: fotosVinculadas,
    totalAnteriorMonitoramento:
      params.payload_json.total_anterior_monitoramento ?? 0,
    syncStatus: "pending",
    fotosEnviadas: 0,
    atualizadaEm: "Puxada para local",
  };
}
