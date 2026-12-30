import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";
import {
  CloudMirrorNcItem,
  CloudMirrorVistoriaItem,
} from "../../domain/rules/monitoringRules";
import { TipoRelatorio } from "../../domain/entities/types";
import { authorizedFetch, carregarSessaoSalva } from "../auth/secureAuthService";
import { sqliteClient } from "../database/sqliteClient";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ?? "";
const WEB_CACHE_KEY = "arpe_hidden_cloud_cache_v1";

interface ServerAcervoNcDTO {
  readonly nc_origem_id: string;
  readonly numero: number;
  readonly identificacao: string;
  readonly situacao: string;
  readonly legenda_anterior: string;
  readonly constatacao_anterior: string;
  readonly posicionamento_anterior: string;
  readonly analise_anterior: string;
  readonly foto_id: string;
  readonly foto_nome: string;
  readonly download_url: string | null;
}

interface ServerAcervoVistoriaDTO {
  readonly id: string;
  readonly id_fiscalizacao: string;
  readonly concessao: TipoRelatorio;
  readonly modalidade: "Fiscalização" | "Monitoramento";
  readonly status_handoff: string;
  readonly ano: string;
  readonly numero_sequencial: string;
  readonly fiscalizacao_origem: string;
  readonly ciclo: number;
  readonly local: string;
  readonly data_vistoria: string;
  readonly autor_usuario: string;
  readonly autor_nome: string;
  readonly atualizado_em: string;
  readonly ncs: readonly ServerAcervoNcDTO[];
}

function getCacheOcultoDir(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}arpe_cache_oculto/`;
}

function mapDtoToItem(
  dto: ServerAcervoVistoriaDTO,
  ncsAtualizadas: CloudMirrorNcItem[]
): CloudMirrorVistoriaItem {
  return {
    id: dto.id,
    idFiscalizacao: dto.id_fiscalizacao,
    concessao: dto.concessao,
    modalidade: dto.modalidade,
    statusHandoff: dto.status_handoff,
    ano: dto.ano,
    numeroSequencial: dto.numero_sequencial,
    fiscalizacaoOrigem: dto.fiscalizacao_origem,
    ciclo: dto.ciclo,
    local: dto.local,
    dataVistoria: dto.data_vistoria,
    autorUsuario: dto.autor_usuario,
    autorNome: dto.autor_nome,
    atualizadoEm: dto.atualizado_em,
    ncs: ncsAtualizadas,
  };
}

async function baixarMiniaturaOculta(
  vistoriaId: string,
  nc: ServerAcervoNcDTO,
  existente?: CloudMirrorNcItem,
  accessToken?: string
): Promise<CloudMirrorNcItem> {
  let localRefUri = existente?.localRefUri;

  const downloadUrl = String(nc.download_url ?? "").trim();
  const temUrlDireta =
    downloadUrl.startsWith("https://") || downloadUrl.startsWith("http://");
  const temProxyDrive = !temUrlDireta && Boolean(nc.foto_id) && Boolean(accessToken);

  if (
    Platform.OS !== "web" &&
    (temUrlDireta || temProxyDrive) &&
    (!localRefUri || !localRefUri.startsWith("file://"))
  ) {
    const dir = getCacheOcultoDir();
    if (dir) {
      try {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
        const safeVid = vistoriaId.replace(/[^a-zA-Z0-9_-]/g, "_");
        const safeName = (nc.foto_nome || `nc_${nc.numero}.jpg`).replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );
        const dest = `${dir}${safeVid}_${nc.numero}_${safeName}`;
        const urlAlvo = temUrlDireta
          ? downloadUrl
          : `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}/fotos/${encodeURIComponent(nc.foto_id)}/conteudo?para_copia=true`;
        const dl = temUrlDireta
          ? await FileSystem.downloadAsync(urlAlvo, dest)
          : await FileSystem.downloadAsync(urlAlvo, dest, {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
        if (dl.status >= 200 && dl.status < 300) {
          localRefUri = dl.uri;
        }
      } catch {
        // Mantém fallback com downloadUrl se falhar download pontual
      }
    }
  } else if (Platform.OS === "web" && temUrlDireta) {
    localRefUri = downloadUrl;
  }

  return {
    ncOrigemId: nc.nc_origem_id,
    numero: nc.numero,
    identificacao: nc.identificacao,
    situacao: nc.situacao,
    legendaAnterior: nc.legenda_anterior,
    constatacaoAnterior: nc.constatacao_anterior,
    posicionamentoAnterior: nc.posicionamento_anterior,
    analiseAnterior: nc.analise_anterior,
    fotoId: nc.foto_id,
    fotoNome: nc.foto_nome,
    downloadUrl: nc.download_url,
    localRefUri,
  };
}

async function apagarArquivosVistoria(item: CloudMirrorVistoriaItem): Promise<void> {
  if (Platform.OS === "web") return;
  for (const nc of item.ncs) {
    if (nc.localRefUri && nc.localRefUri.startsWith("file://")) {
      await FileSystem.deleteAsync(nc.localRefUri, { idempotent: true }).catch(
        () => undefined
      );
    }
  }
}

export async function carregarCacheOcultoLocal(): Promise<CloudMirrorVistoriaItem[]> {
  if (Platform.OS === "web") {
    try {
      const raw =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(WEB_CACHE_KEY)
          : null;
      return raw ? (JSON.parse(raw) as CloudMirrorVistoriaItem[]) : [];
    } catch {
      return [];
    }
  }
  return sqliteClient.listarCacheOculto();
}

async function salvarWebCache(itens: readonly CloudMirrorVistoriaItem[]): Promise<void> {
  if (Platform.OS !== "web" || typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(WEB_CACHE_KEY, JSON.stringify(itens));
  } catch {
    // ignora quota web
  }
}

export async function sincronizarAcervoOcultoDaNuvem(
  onProgress?: (params: {
    readonly totalNuvem: number;
    readonly itensAtuais: CloudMirrorVistoriaItem[];
  }) => void
): Promise<{
  readonly ok: boolean;
  readonly totalNuvem: number;
  readonly itens: CloudMirrorVistoriaItem[];
  readonly erro?: string;
}> {
  const locaisAntes = await carregarCacheOcultoLocal();

  if (!API_BASE_URL || API_BASE_URL.includes("sua-api-arpe")) {
    return { ok: false, totalNuvem: locaisAntes.length, itens: locaisAntes, erro: "API não configurada." };
  }

  const session = await carregarSessaoSalva();
  if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
    return { ok: false, totalNuvem: locaisAntes.length, itens: locaisAntes, erro: "Login online necessário." };
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/monitoramento/acervo`,
      { method: "GET" },
      session.accessToken
    );
    if (!res.ok) {
      return {
        ok: false,
        totalNuvem: locaisAntes.length,
        itens: locaisAntes,
        erro: `Falha ao consultar acervo (${res.status}).`,
      };
    }

    const body = (await res.json()) as {
      vistorias?: ServerAcervoVistoriaDTO[];
    };
    const remotos = body.vistorias ?? [];
    const totalNuvem = remotos.length;
    const idsAtivos = remotos.map((r) => r.id);

    // 1. Remove do cache oculto tudo o que sumiu da nuvem
    if (Platform.OS === "web") {
      const ativosSet = new Set(idsAtivos);
      const filtrados = locaisAntes.filter((x) => ativosSet.has(x.id));
      await salvarWebCache(filtrados);
    } else {
      const removidos = await sqliteClient.removerCacheOcultoExceto(idsAtivos);
      for (const rem of removidos) {
        await apagarArquivosVistoria(rem);
      }
    }

    const mapaLocal = new Map(locaisAntes.map((x) => [x.id, x]));
    const mapaConsolidado = new Map<string, CloudMirrorVistoriaItem>();
    for (const id of idsAtivos) {
      const prev = mapaLocal.get(id);
      if (prev) mapaConsolidado.set(id, prev);
    }

    onProgress?.({
      totalNuvem,
      itensAtuais: Array.from(mapaConsolidado.values()),
    });

    // 2. Baixa novas ou atualizadas incrementalmente
    for (const dto of remotos) {
      const existente = mapaLocal.get(dto.id);
      const precisaBaixar =
        !existente ||
        existente.atualizadoEm !== dto.atualizado_em ||
        existente.ncs.length !== dto.ncs.length ||
        dto.ncs.some((nc, idx) => {
          const exNc = existente.ncs[idx];
          return (Boolean(nc.download_url) || Boolean(nc.foto_id)) && !exNc?.localRefUri;
        });

      if (!precisaBaixar && existente) {
        mapaConsolidado.set(dto.id, existente);
        continue;
      }

      const ncsBaixadas: CloudMirrorNcItem[] = [];
      for (let i = 0; i < dto.ncs.length; i += 1) {
        const nc = dto.ncs[i];
        const exNc = existente?.ncs.find(
          (x) => x.ncOrigemId === nc.nc_origem_id || x.numero === nc.numero
        );
        ncsBaixadas.push(
          await baixarMiniaturaOculta(dto.id, nc, exNc, session.accessToken)
        );
      }

      const itemAtualizado = mapDtoToItem(dto, ncsBaixadas);
      mapaConsolidado.set(dto.id, itemAtualizado);

      if (Platform.OS !== "web") {
        await sqliteClient.salvarItemCacheOculto(itemAtualizado);
      } else {
        await salvarWebCache(Array.from(mapaConsolidado.values()));
      }

      onProgress?.({
        totalNuvem,
        itensAtuais: Array.from(mapaConsolidado.values()),
      });
    }

    const finalLista = Array.from(mapaConsolidado.values());
    if (Platform.OS === "web") {
      await salvarWebCache(finalLista);
    }

    return { ok: true, totalNuvem, itens: finalLista };
  } catch {
    return {
      ok: false,
      totalNuvem: locaisAntes.length,
      itens: locaisAntes,
      erro: "Sem conexão para atualizar cache oculto.",
    };
  }
}

export async function verificarVersaoAcervoNuvem(): Promise<string | null> {
  if (!API_BASE_URL || API_BASE_URL.includes("sua-api-arpe")) return null;
  const session = await carregarSessaoSalva();
  if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
    return null;
  }
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias/versao`,
      { method: "GET" },
      session.accessToken
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { assinatura?: string };
    return typeof data.assinatura === "string" ? data.assinatura : null;
  } catch {
    return null;
  }
}
