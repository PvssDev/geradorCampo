import * as FileSystem from "expo-file-system";
import { UserRole } from "../../domain/entities/authTypes";
import { FotoMidiaEntity, VistoriaSessionEntity } from "../../domain/entities/types";
import { ISyncEngine } from "../../domain/ports/repositories";
import {
  desserializarVistoriaDaNuvem,
  serializarVistoriaParaSyncPayload,
  WorkTreeVistoriaPayloadJson,
} from "../../domain/rules/syncPayloadRules";
import { ehUriFotoReal } from "../../domain/rules/watermarkRules";
import { authorizedFetch, carregarSessaoSalva } from "../auth/secureAuthService";
import { sqliteClient } from "../database/sqliteClient";
import { carregarCacheOcultoLocal } from "./hiddenCloudCacheService";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ?? "";
const UPLOAD_CONCURRENCY = 2;
const PROXY_BATCH_SIZE = 4;

export interface SyncRunResult {
  readonly ok: boolean;
  readonly enviadas: number;
  readonly idFiscalizacaoFinal?: string;
  readonly erro?: string;
}

export interface NuvemVistoriaItem {
  readonly id: string;
  readonly id_fiscalizacao: string;
  readonly autor_id: string;
  readonly autor_usuario: string;
  readonly autor_nome: string;
  readonly autor_role: UserRole;
  readonly concessao: "CRA" | "CRC" | "SOCICAM";
  readonly modalidade: "Fiscalização" | "Monitoramento";
  readonly status_handoff: string;
  readonly payload_json?: Partial<WorkTreeVistoriaPayloadJson>;
  readonly total_fotos: number;
  readonly atualizado_em: string;
}

function isApiSyncConfigured(): boolean {
  return API_BASE_URL.length > 0 && !API_BASE_URL.includes("sua-api-arpe");
}

async function solicitarPresignUpload(params: {
  readonly token: string;
  readonly vistoriaId: string;
  readonly foto: FotoMidiaEntity;
}): Promise<{ readonly storageKey: string; readonly uploadUrl: string }> {
  const tamanhoKb = Math.max(1, Math.min(500, Math.round(params.foto.tamanhoKb || 180)));
  const res = await authorizedFetch(
    `${API_BASE_URL}/api/sync/presign-upload`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vistoria_id: params.vistoriaId,
        nome_arquivo: params.foto.nomeArquivo,
        content_type: "image/jpeg",
        tamanho_kb: tamanhoKb,
      }),
    },
    params.token
  );

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(err?.detail ?? `Falha ao obter URL de upload (${res.status}).`);
  }

  const data = (await res.json()) as {
    storage_key?: string;
    upload_url?: string;
  };
  const storageKey = String(data.storage_key ?? "").trim();
  const uploadUrl = String(data.upload_url ?? "").trim();
  if (!storageKey) {
    throw new Error(
      `Servidor não retornou chave de armazenamento para "${params.foto.nomeArquivo}".`
    );
  }
  return { storageKey, uploadUrl };
}

async function enviarLoteFotosViaProxy(params: {
  readonly token: string;
  readonly vistoriaId: string;
  readonly idFiscalizacao?: string;
  readonly fotos: readonly FotoMidiaEntity[];
}): Promise<Record<string, string>> {
  const tempsParaLimpar: string[] = [];
  const formData = new FormData();
  if (params.idFiscalizacao?.trim()) {
    formData.append("id_fiscalizacao", params.idFiscalizacao.trim());
  }

  try {
    for (const foto of params.fotos) {
      const { uri, tempParaLimpar } = await garantirArquivoLocalParaUpload(
        foto.localUri,
        foto.nomeArquivo
      );
      if (tempParaLimpar) {
        tempsParaLimpar.push(tempParaLimpar);
      }
      formData.append("files", {
        uri,
        name: foto.nomeArquivo,
        type: "image/jpeg",
      } as unknown as Blob);
    }

    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(params.vistoriaId)}/fotos-lote`,
      {
        method: "POST",
        body: formData,
      },
      params.token
    );

    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { detail?: string } | null;
      throw new Error(
        err?.detail ?? `Falha no envio das fotos via servidor (${res.status}).`
      );
    }

    const data = (await res.json()) as {
      itens?: Array<{ nome_arquivo?: string; storage_key?: string }>;
    };
    const itens = data.itens ?? [];
    const resultado: Record<string, string> = {};

    params.fotos.forEach((foto, idx) => {
      const itemPorIndice = itens[idx];
      const itemCorrespondente =
        itemPorIndice && itemPorIndice.storage_key
          ? itemPorIndice
          : itens.find(
            (it) =>
              it.storage_key &&
              it.nome_arquivo === foto.nomeArquivo &&
              !Object.values(resultado).includes(it.storage_key)
          );
      const storageKey = String(itemCorrespondente?.storage_key ?? "").trim();
      if (!storageKey) {
        throw new Error(
          `Servidor não confirmou o armazenamento de "${foto.nomeArquivo}".`
        );
      }
      resultado[foto.id] = storageKey;
    });

    return resultado;
  } finally {
    await Promise.all(
      tempsParaLimpar.map((tmp) =>
        FileSystem.deleteAsync(tmp, { idempotent: true }).catch(() => undefined)
      )
    );
  }
}

async function garantirArquivoLocalParaUpload(
  localUri: string,
  nomeArquivo: string
): Promise<{ uri: string; tempParaLimpar?: string }> {
  const uriLimpa = String(localUri ?? "").trim();
  if (!uriLimpa) {
    throw new Error(`Foto "${nomeArquivo}" sem caminho local válido para envio.`);
  }
  if (uriLimpa.startsWith("http://") || uriLimpa.startsWith("https://")) {
    const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
    if (!baseDir) {
      throw new Error(`Diretório temporário indisponível para baixar "${nomeArquivo}".`);
    }
    const safeName = nomeArquivo.replace(/[^a-zA-Z0-9._-]/g, "_");
    const dest = `${baseDir}up_${Date.now()}_${safeName}`;
    const dl = await FileSystem.downloadAsync(uriLimpa, dest);
    if (dl.status < 200 || dl.status >= 300) {
      throw new Error(`Falha ao preparar foto "${nomeArquivo}" para envio.`);
    }
    return { uri: dl.uri, tempParaLimpar: dl.uri };
  }

  if (uriLimpa.startsWith("file://")) {
    const info = await FileSystem.getInfoAsync(uriLimpa);
    if (!info.exists) {
      throw new Error(
        `Foto "${nomeArquivo}" não encontrada no armazenamento local do aparelho.`
      );
    }
  }

  return { uri: uriLimpa };
}

async function enviarArquivoViaFetch(
  uploadUrl: string,
  sourceUri: string
): Promise<void> {
  if (!uploadUrl.trim() || !sourceUri.trim()) {
    throw new Error("URL de destino ou arquivo de origem vazio para upload.");
  }
  const localResp = await fetch(sourceUri);
  const blob = await localResp.blob();
  const putResp = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: blob,
  });
  if (!putResp.ok) {
    throw new Error(`Falha no upload da imagem (HTTP ${putResp.status}).`);
  }
}

async function enviarArquivoParaPresignedUrl(
  uploadUrl: string,
  localUri: string,
  nomeArquivo: string
): Promise<void> {
  const { uri, tempParaLimpar } = await garantirArquivoLocalParaUpload(
    localUri,
    nomeArquivo
  );
  try {
    if (uri.startsWith("file://")) {
      try {
        const result = await FileSystem.uploadAsync(uploadUrl, uri, {
          httpMethod: "PUT",
          uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
          headers: {
            "Content-Type": "image/jpeg",
          },
        });
        if (result.status >= 200 && result.status < 300) {
          return;
        }
        throw new Error(`Falha no upload da imagem (HTTP ${result.status}).`);
      } catch {
        await enviarArquivoViaFetch(uploadUrl, uri);
        return;
      }
    }
    await enviarArquivoViaFetch(uploadUrl, uri);
  } finally {
    if (tempParaLimpar) {
      await FileSystem.deleteAsync(tempParaLimpar, { idempotent: true }).catch(
        () => undefined
      );
    }
  }
}

export class CloudSyncEngine implements ISyncEngine {
  async sincronizarVistoria(): Promise<{ ok: boolean; enviadas: number }> {
    return { ok: false, enviadas: 0 };
  }

  /**
   * Executa upload incremental de 2 fotos por vez com retomada idempotente via SQLite
   * e envia o estado completo da vistoria (6 estados workTree) para /api/sync/vistorias.
   */
  async sincronizarVistoriaCompleta(
    vistoria: VistoriaSessionEntity,
    onProgress?: (enviadas: number, total: number, fotoIdSincronizada?: string) => void
  ): Promise<SyncRunResult> {
    if (!isApiSyncConfigured()) {
      return {
        ok: false,
        enviadas: vistoria.fotosEnviadas,
        erro: "API de sincronização não configurada no ambiente.",
      };
    }

    const session = await carregarSessaoSalva();
    if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
      return {
        ok: false,
        enviadas: vistoria.fotosEnviadas,
        erro: "Faça login online com usuário corporativo para sincronizar na nuvem.",
      };
    }

    const storageKeys = await sqliteClient.obterStorageKeysSincronizados(vistoria.id);
    const fotosReais = vistoria.fotos.filter((f) => ehUriFotoReal(f.localUri));
    const total = fotosReais.length;

    const pendentes = fotosReais.filter(
      (f) => f.syncStatus !== "synced" && !storageKeys[f.id]
    );
    let enviadas = total - pendentes.length;
    onProgress?.(enviadas, total);

    let erroCapturado: string | undefined;

    if (pendentes.length > 0) {
      try {
        const primeiraFoto = pendentes[0];
        const primeiroPresign = await solicitarPresignUpload({
          token: session.accessToken,
          vistoriaId: vistoria.id,
          foto: primeiraFoto,
        });

        if (!primeiroPresign.uploadUrl) {
          // Modo Google Drive proxy: backend retorna upload_url vazia e recebe via /fotos-lote
          for (let i = 0; i < pendentes.length; i += PROXY_BATCH_SIZE) {
            const lote = pendentes.slice(i, i + PROXY_BATCH_SIZE);
            const chavesLote = await enviarLoteFotosViaProxy({
              token: session.accessToken,
              vistoriaId: vistoria.id,
              idFiscalizacao: vistoria.fiscalizacao.idFiscalizacao,
              fotos: lote,
            });
            for (const foto of lote) {
              const sk = chavesLote[foto.id];
              storageKeys[foto.id] = sk;
              await sqliteClient.marcarFotoSincronizada(vistoria.id, foto.id, sk);
              enviadas += 1;
              onProgress?.(enviadas, total, foto.id);
            }
          }
        } else {
          await enviarArquivoParaPresignedUrl(
            primeiroPresign.uploadUrl,
            primeiraFoto.localUri,
            primeiraFoto.nomeArquivo
          );
          storageKeys[primeiraFoto.id] = primeiroPresign.storageKey;
          await sqliteClient.marcarFotoSincronizada(
            vistoria.id,
            primeiraFoto.id,
            primeiroPresign.storageKey
          );
          enviadas += 1;
          onProgress?.(enviadas, total, primeiraFoto.id);

          const restantes = pendentes.slice(1);
          let cursor = 0;
          const worker = async () => {
            while (cursor < restantes.length && !erroCapturado) {
              const idx = cursor;
              cursor += 1;
              const foto = restantes[idx];

              try {
                const { storageKey, uploadUrl } = await solicitarPresignUpload({
                  token: session.accessToken,
                  vistoriaId: vistoria.id,
                  foto,
                });
                if (!uploadUrl) {
                  const chavesLote = await enviarLoteFotosViaProxy({
                    token: session.accessToken,
                    vistoriaId: vistoria.id,
                    idFiscalizacao: vistoria.fiscalizacao.idFiscalizacao,
                    fotos: [foto],
                  });
                  const skProxy = chavesLote[foto.id];
                  storageKeys[foto.id] = skProxy;
                  await sqliteClient.marcarFotoSincronizada(
                    vistoria.id,
                    foto.id,
                    skProxy
                  );
                } else {
                  await enviarArquivoParaPresignedUrl(
                    uploadUrl,
                    foto.localUri,
                    foto.nomeArquivo
                  );
                  storageKeys[foto.id] = storageKey;
                  await sqliteClient.marcarFotoSincronizada(
                    vistoria.id,
                    foto.id,
                    storageKey
                  );
                }
                enviadas += 1;
                onProgress?.(enviadas, total, foto.id);
              } catch (err) {
                erroCapturado =
                  err instanceof Error ? err.message : "Falha de rede durante upload.";
              }
            }
          };

          if (restantes.length > 0) {
            const workersCount = Math.min(UPLOAD_CONCURRENCY, restantes.length);
            await Promise.all(Array.from({ length: workersCount }, () => worker()));
          }
        }
      } catch (err) {
        erroCapturado =
          err instanceof Error ? err.message : "Falha de rede durante upload.";
      }
    }

    if (erroCapturado) {
      return {
        ok: false,
        enviadas,
        erro: erroCapturado,
      };
    }

    const payloadSync = serializarVistoriaParaSyncPayload(vistoria, storageKeys);
    const syncRes = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadSync),
      },
      session.accessToken
    );

    if (!syncRes.ok) {
      const err = (await syncRes.json().catch(() => null)) as { detail?: string } | null;
      return {
        ok: false,
        enviadas,
        erro: err?.detail ?? `Erro ao registrar vistoria na nuvem (${syncRes.status}).`,
      };
    }

    const syncData = (await syncRes.json().catch(() => null)) as {
      id_fiscalizacao?: string;
    } | null;

    return {
      ok: true,
      enviadas: vistoria.fotos.length,
      idFiscalizacaoFinal: syncData?.id_fiscalizacao,
    };
  }

  async listarVistoriasNuvem(): Promise<{
    readonly ok: boolean;
    readonly vistorias: NuvemVistoriaItem[];
    readonly erro?: string;
  }> {
    if (!isApiSyncConfigured()) {
      return { ok: false, vistorias: [], erro: "API não configurada." };
    }
    const session = await carregarSessaoSalva();
    if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
      return {
        ok: false,
        vistorias: [],
        erro: "Faça login online para visualizar as vistorias na nuvem.",
      };
    }

    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias`,
      {},
      session.accessToken
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { detail?: string } | null;
      return {
        ok: false,
        vistorias: [],
        erro: err?.detail ?? `Erro ao listar nuvem (${res.status}).`,
      };
    }
    const data = (await res.json()) as { vistorias?: NuvemVistoriaItem[] };
    return { ok: true, vistorias: data.vistorias ?? [] };
  }

  async removerVistoriaDaNuvem(
    vistoriaId: string
  ): Promise<{ readonly ok: boolean; readonly erro?: string }> {
    if (!isApiSyncConfigured()) return { ok: true };
    const session = await carregarSessaoSalva();
    if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
      return {
        ok: false,
        erro: "Conecte-se com login online para remover esta vistoria da nuvem.",
      };
    }

    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}`,
      { method: "DELETE" },
      session.accessToken
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { detail?: string } | null;
      return {
        ok: false,
        erro: err?.detail ?? `Erro ao remover vistoria da nuvem (${res.status}).`,
      };
    }
    return { ok: true };
  }

  async puxarVistoriaDaNuvem(vistoriaId: string): Promise<{
    readonly ok: boolean;
    readonly vistoria?: VistoriaSessionEntity;
    readonly erro?: string;
  }> {
    if (!isApiSyncConfigured()) {
      return { ok: false, erro: "API não configurada." };
    }
    const session = await carregarSessaoSalva();
    if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
      return { ok: false, erro: "Faça login online para puxar vistorias." };
    }

    const dirPrivado = FileSystem.documentDirectory
      ? `${FileSystem.documentDirectory}arpe_galeria/`
      : null;
    if (dirPrivado) {
      await FileSystem.makeDirectoryAsync(dirPrivado, { intermediates: true });
    }

    // No modo Google Drive proxy, download_url vem vazia após /puxar; baixamos antes via /conteudo
    const baixadasViaProxy = new Map<string, string>();
    if (dirPrivado) {
      try {
        const urlsRes = await authorizedFetch(
          `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}/fotos-urls`,
          { method: "GET" },
          session.accessToken
        );
        if (urlsRes.ok) {
          const urlsData = (await urlsRes.json()) as {
            fotos?: Array<{ id: string; nome_arquivo: string; download_url?: string }>;
          };
          for (const f of urlsData.fotos ?? []) {
            const url = String(f.download_url ?? "").trim();
            if (!url) {
              try {
                const dest = `${dirPrivado}${Date.now()}_${f.nome_arquivo.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
                const conteudoUrl = `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}/fotos/${encodeURIComponent(f.id)}/conteudo`;
                const dl = await FileSystem.downloadAsync(conteudoUrl, dest, {
                  headers: { Authorization: `Bearer ${session.accessToken}` },
                });
                if (dl.status >= 200 && dl.status < 300) {
                  baixadasViaProxy.set(f.id, dl.uri);
                }
              } catch {
                // Segue para o fluxo normal sem bloquear o puxar
              }
            }
          }
        }
      } catch {
        // Segue para o /puxar normalmente
      }
    }

    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}/puxar`,
      { method: "POST" },
      session.accessToken
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { detail?: string } | null;
      return { ok: false, erro: err?.detail ?? `Erro ao puxar vistoria (${res.status}).` };
    }

    const data = (await res.json()) as {
      vistoria: NuvemVistoriaItem;
      fotos: Array<{
        id: string;
        nome_arquivo: string;
        ocorrencia_numero?: number | null;
        tamanho_kb: number;
        download_url: string;
      }>;
    };

    const fotosLocais: FotoMidiaEntity[] = [];
    const hora = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    for (const f of data.fotos ?? []) {
      let localUri =
        baixadasViaProxy.get(f.id) ??
        `sandbox://vistorias/${vistoriaId}/${f.nome_arquivo}`;
      const downloadUrl = String(f.download_url ?? "").trim();
      if (
        !baixadasViaProxy.has(f.id) &&
        dirPrivado &&
        (downloadUrl.startsWith("https://") || downloadUrl.startsWith("http://"))
      ) {
        try {
          const dest = `${dirPrivado}${Date.now()}_${f.nome_arquivo.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
          const dl = await FileSystem.downloadAsync(downloadUrl, dest);
          if (dl.status >= 200 && dl.status < 300) {
            localUri = dl.uri;
          }
        } catch {
          // Mantém referência local sem abortar o restante do puxar
        }
      }
      fotosLocais.push({
        id: f.id,
        nomeArquivo: f.nome_arquivo,
        localUri,
        tamanhoKb: f.tamanho_kb,
        capturadaEm: hora,
        syncStatus: "pending",
        ocorrenciaNumero: f.ocorrencia_numero ?? undefined,
      });
    }

    const vistoriaLocal = desserializarVistoriaDaNuvem({
      id: data.vistoria.id,
      id_fiscalizacao: data.vistoria.id_fiscalizacao,
      concessao: data.vistoria.concessao,
      modalidade: data.vistoria.modalidade,
      autorId: session.perfil.id,
      autorUsuario: session.perfil.usuario,
      autorNome: session.perfil.nomeCompleto,
      payload_json: data.vistoria.payload_json ?? {},
      fotosLocais,
    });

    if (vistoriaLocal.categoriaRelatorio === "Monitoramento") {
      const cacheOculto = await carregarCacheOcultoLocal();
      const todasNcsCache = cacheOculto.flatMap((v) => v.ncs);
      const ocorrenciasRecuperadas = vistoriaLocal.ocorrencias.map((oc) => {
        if (oc.fotoReferenciaUri) return oc;
        const ncMatch = todasNcsCache.find(
          (nc) =>
            (oc.ncOrigemId && nc.ncOrigemId === oc.ncOrigemId) ||
            (oc.fotoAnteriorRef && nc.fotoNome === oc.fotoAnteriorRef)
        );
        if (!ncMatch) return oc;
        return {
          ...oc,
          fotoReferenciaUri: ncMatch.localRefUri || ncMatch.downloadUrl || undefined,
          legendaAnterior: oc.legendaAnterior || ncMatch.legendaAnterior || undefined,
          constatacaoAnterior:
            oc.constatacaoAnterior || ncMatch.constatacaoAnterior || undefined,
        };
      });
      return {
        ok: true,
        vistoria: { ...vistoriaLocal, ocorrencias: ocorrenciasRecuperadas },
      };
    }

    return { ok: true, vistoria: vistoriaLocal };
  }

  async redirecionarVistoriaNuvem(
    vistoriaId: string,
    novoAutorId: string
  ): Promise<{ readonly ok: boolean; readonly erro?: string }> {
    if (!isApiSyncConfigured()) return { ok: false, erro: "API não configurada." };
    const session = await carregarSessaoSalva();
    if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
      return { ok: false, erro: "Faça login online como ADM para redirecionar." };
    }

    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/vistorias/${encodeURIComponent(vistoriaId)}/atribuir`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ novo_autor_id: novoAutorId }),
      },
      session.accessToken
    );
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { detail?: string } | null;
      return { ok: false, erro: err?.detail ?? `Erro ao redirecionar (${res.status}).` };
    }
    return { ok: true };
  }
}

export const syncEngine = new CloudSyncEngine();
