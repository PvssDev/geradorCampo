import { create } from "zustand";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import {
  calcularEstadoRodaCache,
  CloudMirrorVistoriaItem,
  HiddenCacheWheelStatus,
} from "../../domain/rules/monitoringRules";
import {
  carregarCacheOcultoLocal,
  sincronizarAcervoOcultoDaNuvem,
} from "../../infrastructure/sync/hiddenCloudCacheService";

const LAST_CACHE_SYNC_KEY = "arpe_last_hidden_cache_iso_v1";

async function lerUltimaSyncCache(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(LAST_CACHE_SYNC_KEY)
        : null;
    }
    return await SecureStore.getItemAsync(LAST_CACHE_SYNC_KEY);
  } catch {
    return null;
  }
}

async function salvarUltimaSyncCache(iso: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(LAST_CACHE_SYNC_KEY, iso);
      }
      return;
    }
    await SecureStore.setItemAsync(LAST_CACHE_SYNC_KEY, iso);
  } catch {
    // silencioso
  }
}

interface HiddenCacheState {
  readonly itens: CloudMirrorVistoriaItem[];
  readonly totalNuvem: number;
  readonly atualizando: boolean;
  readonly online: boolean;
  readonly hidratado: boolean;
  readonly ultimaAtualizacaoIso: string | null;
  hidratarCacheOculto: () => Promise<void>;
  definirOnlineCache: (online: boolean) => void;
  sincronizarCacheOculto: () => Promise<void>;
  obterEstadoRoda: () => {
    readonly status: HiddenCacheWheelStatus;
    readonly progresso: number;
  };
}

export const useHiddenCacheStore = create<HiddenCacheState>((set, get) => ({
  itens: [],
  totalNuvem: 0,
  atualizando: false,
  online: true,
  hidratado: false,
  ultimaAtualizacaoIso: null,

  hidratarCacheOculto: async () => {
    const [locais, ultimaIso] = await Promise.all([
      carregarCacheOcultoLocal(),
      lerUltimaSyncCache(),
    ]);
    set({
      itens: locais,
      totalNuvem: Math.max(get().totalNuvem, locais.length),
      hidratado: true,
      ultimaAtualizacaoIso: ultimaIso,
    });
  },

  definirOnlineCache: (online) => {
    set({ online });
  },

  sincronizarCacheOculto: async () => {
    if (get().atualizando) return;
    if (!get().online) {
      await get().hidratarCacheOculto();
      return;
    }

    set({ atualizando: true });
    const res = await sincronizarAcervoOcultoDaNuvem(({ totalNuvem, itensAtuais }) => {
      set({ totalNuvem, itens: itensAtuais });
    });

    let novaData = get().ultimaAtualizacaoIso;
    if (res.ok) {
      novaData = new Date().toISOString();
      await salvarUltimaSyncCache(novaData);
    }

    set({
      itens: res.itens,
      totalNuvem: res.totalNuvem,
      atualizando: false,
      hidratado: true,
      ultimaAtualizacaoIso: novaData,
    });
  },

  obterEstadoRoda: () => {
    const { totalNuvem, itens, atualizando, online } = get();
    return calcularEstadoRodaCache({
      totalNuvem,
      totalCacheLocal: itens.length,
      atualizando,
      online,
    });
  },
}));
