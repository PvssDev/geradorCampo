import { create } from "zustand";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import {
  calcularEstadoRodaCache,
  CloudMirrorVistoriaItem,
  HiddenCacheWheelStatus,
} from "../../domain/rules/monitoringRules";
import { NUVEM_EM_MANUTENCAO } from "../../domain/config/appReleaseInfo";
import {
  carregarCacheOcultoLocal,
  sincronizarAcervoOcultoDaNuvem,
  verificarVersaoAcervoNuvem,
} from "../../infrastructure/sync/hiddenCloudCacheService";

const LAST_CACHE_SYNC_KEY = "arpe_last_hidden_cache_iso_v1";
const LAST_CACHE_SIG_KEY = "arpe_last_hidden_cache_sig_v1";

async function lerValorStore(key: string): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function salvarValorStore(key: string, val: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, val);
      }
      return;
    }
    await SecureStore.setItemAsync(key, val);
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
  readonly ultimaAssinatura: string | null;
  hidratarCacheOculto: () => Promise<void>;
  definirOnlineCache: (online: boolean) => void;
  sincronizarCacheOculto: () => Promise<void>;
  verificarEAtualizarCacheSeMudou: () => Promise<
    "atualizado" | "sem_mudanca" | "offline" | "ocupado"
  >;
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
  ultimaAssinatura: null,

  hidratarCacheOculto: async () => {
    const [locais, ultimaIso, ultimaSig] = await Promise.all([
      carregarCacheOcultoLocal(),
      lerValorStore(LAST_CACHE_SYNC_KEY),
      lerValorStore(LAST_CACHE_SIG_KEY),
    ]);
    set({
      itens: locais,
      totalNuvem: Math.max(get().totalNuvem, locais.length),
      hidratado: true,
      ultimaAtualizacaoIso: ultimaIso,
      ultimaAssinatura: ultimaSig,
    });
  },

  definirOnlineCache: (online) => {
    set({ online });
  },

  sincronizarCacheOculto: async () => {
    if (NUVEM_EM_MANUTENCAO) return;
    if (get().atualizando) return;
    if (!get().online) {
      await get().hidratarCacheOculto();
      return;
    }

    set({ atualizando: true });
    const [res, assinatura] = await Promise.all([
      sincronizarAcervoOcultoDaNuvem(({ totalNuvem, itensAtuais }) => {
        set({ totalNuvem, itens: itensAtuais });
      }),
      verificarVersaoAcervoNuvem(),
    ]);

    let novaData = get().ultimaAtualizacaoIso;
    let novaSig = get().ultimaAssinatura;
    if (res.ok) {
      novaData = new Date().toISOString();
      await salvarValorStore(LAST_CACHE_SYNC_KEY, novaData);
      if (assinatura) {
        novaSig = assinatura;
        await salvarValorStore(LAST_CACHE_SIG_KEY, assinatura);
      }
    }

    set({
      itens: res.itens,
      totalNuvem: res.totalNuvem,
      atualizando: false,
      hidratado: true,
      ultimaAtualizacaoIso: novaData,
      ultimaAssinatura: novaSig,
    });
  },

  verificarEAtualizarCacheSeMudou: async () => {
    if (NUVEM_EM_MANUTENCAO) return "offline";
    if (!get().online) return "offline";
    if (get().atualizando) return "ocupado";

    const assinaturaAntes = get()
      .itens.map((x) => `${x.id}:${x.atualizadoEm}`)
      .sort()
      .join("|");

    // Reconcilia diretamente com /api/sync/monitoramento/acervo para remover
    // do cache local vistorias fechadas antigas que não existem mais na nuvem.
    await get().sincronizarCacheOculto();

    const assinaturaDepois = get()
      .itens.map((x) => `${x.id}:${x.atualizadoEm}`)
      .sort()
      .join("|");

    return assinaturaAntes === assinaturaDepois ? "sem_mudanca" : "atualizado";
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
