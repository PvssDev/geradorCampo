import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import {
  COORDENADORES_OFICIAIS,
  PessoaCatalogo,
  RESPONSAVEIS_OFICIAIS,
} from "../../domain/config/concessionConfig";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ?? "";
const STORAGE_KEY = "arpe_staff_catalogo_v1";

export interface StaffCatalogoCache {
  readonly responsaveis: readonly PessoaCatalogo[];
  readonly coordenadores: readonly PessoaCatalogo[];
}

function normalizarLista(raw: unknown): PessoaCatalogo[] {
  if (!Array.isArray(raw)) return [];
  const out: PessoaCatalogo[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const nome = String(obj.nome ?? "").trim();
    const funcao = String(obj.funcao ?? "").trim();
    if (nome) {
      out.push({ nome, funcao: funcao || "Especialista em Regulação" });
    }
  }
  return out;
}

async function lerCacheLocal(): Promise<StaffCatalogoCache | null> {
  try {
    let raw: string | null = null;
    if (Platform.OS === "web" && typeof localStorage !== "undefined") {
      raw = localStorage.getItem(STORAGE_KEY);
    } else {
      raw = await SecureStore.getItemAsync(STORAGE_KEY);
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StaffCatalogoCache>;
    const resp = normalizarLista(parsed.responsaveis);
    const coord = normalizarLista(parsed.coordenadores);
    if (resp.length === 0 && coord.length === 0) return null;
    return {
      responsaveis: resp.length > 0 ? resp : RESPONSAVEIS_OFICIAIS,
      coordenadores: coord.length > 0 ? coord : COORDENADORES_OFICIAIS,
    };
  } catch {
    return null;
  }
}

async function salvarCacheLocal(cache: StaffCatalogoCache): Promise<void> {
  try {
    const serialized = JSON.stringify(cache);
    if (Platform.OS === "web" && typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      await SecureStore.setItemAsync(STORAGE_KEY, serialized);
    }
  } catch {
    // Ignora falha de gravação local
  }
}

export async function obterStaffCatalogoOffline(): Promise<StaffCatalogoCache> {
  const cached = await lerCacheLocal();
  return (
    cached ?? {
      responsaveis: RESPONSAVEIS_OFICIAIS,
      coordenadores: COORDENADORES_OFICIAIS,
    }
  );
}

export async function sincronizarStaffCatalogoNuvem(): Promise<StaffCatalogoCache> {
  const fallback = await obterStaffCatalogoOffline();
  if (!API_BASE_URL || API_BASE_URL.includes("sua-api-arpe")) {
    return fallback;
  }
  try {
    const res = await fetch(`${API_BASE_URL}/api/config/bootstrap`, {
      method: "GET",
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      responsaveis?: unknown;
      coordenadores?: unknown;
    };
    const resp = normalizarLista(data.responsaveis);
    const coord = normalizarLista(data.coordenadores);
    if (resp.length === 0 && coord.length === 0) return fallback;
    const next: StaffCatalogoCache = {
      responsaveis: resp.length > 0 ? resp : fallback.responsaveis,
      coordenadores: coord.length > 0 ? coord : fallback.coordenadores,
    };
    await salvarCacheLocal(next);
    return next;
  } catch {
    return fallback;
  }
}
