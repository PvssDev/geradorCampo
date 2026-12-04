import { create } from "zustand";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import {
  AppNotification,
  mapearNotificacaoServidor,
} from "../../domain/rules/notificationRules";
import {
  buscarNotificacoesServidor,
  configurarCanalNotificacoes,
  dispararNotificacaoLocalNativa,
} from "../../infrastructure/notifications/notificationService";
import { toast } from "./useToastStore";

const LAST_NOTIF_TS_KEY = "arpe_last_notif_iso_v1";

async function lerUltimoTimestampVisto(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(LAST_NOTIF_TS_KEY)
        : null;
    }
    return await SecureStore.getItemAsync(LAST_NOTIF_TS_KEY);
  } catch {
    return null;
  }
}

async function salvarUltimoTimestampVisto(iso: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(LAST_NOTIF_TS_KEY, iso);
      }
      return;
    }
    await SecureStore.setItemAsync(LAST_NOTIF_TS_KEY, iso);
  } catch {
    // silencioso
  }
}

interface NotificationStoreState {
  readonly idsNotificados: ReadonlySet<string>;
  readonly carregando: boolean;
  readonly ultimaConsultaIso: string | null;
  sincronizarNotificacoes: () => Promise<void>;
  registrarNotificacaoLocal: (params: {
    readonly id: string;
    readonly tipo: AppNotification["tipo"];
    readonly titulo: string;
    readonly mensagem: string;
  }) => void;
  limparNotificacoes: () => void;
}

export const useNotificationStore = create<NotificationStoreState>(
  (set, get) => ({
    idsNotificados: new Set<string>(),
    carregando: false,
    ultimaConsultaIso: null,

    sincronizarNotificacoes: async () => {
      if (get().carregando) return;
      set({ carregando: true });
      await configurarCanalNotificacoes();

      let desde = get().ultimaConsultaIso;
      let primeiraVezNoAparelho = false;
      if (!desde) {
        const salvo = await lerUltimoTimestampVisto();
        if (salvo) {
          desde = salvo;
        } else {
          // Primeira execução no aparelho: define marco inicial agora para não disparar histórico antigo
          desde = new Date().toISOString();
          primeiraVezNoAparelho = true;
          await salvarUltimoTimestampVisto(desde);
        }
      }

      if (primeiraVezNoAparelho) {
        set({ carregando: false, ultimaConsultaIso: desde });
        return;
      }

      const dtos = await buscarNotificacoesServidor(desde);
      const recebidas = dtos.map(mapearNotificacaoServidor);
      const jaVistos = get().idsNotificados;
      const novas = recebidas.filter((n) => !jaVistos.has(n.id));

      const novoSet = new Set(jaVistos);
      for (const n of novas) {
        novoSet.add(n.id);
      }

      const maisRecente = novas[0]?.criadoEm ?? desde;
      if (novas.length > 0 && maisRecente) {
        await salvarUltimoTimestampVisto(maisRecente);
      }

      set({
        idsNotificados: novoSet,
        carregando: false,
        ultimaConsultaIso: maisRecente,
      });

      if (novas.length > 0) {
        for (const notif of novas.slice(0, 3)) {
          void dispararNotificacaoLocalNativa(notif.titulo, notif.mensagem);
        }
        const primeira = novas[0];
        toast.info(
          novas.length > 1
            ? `${novas.length} novos alertas`
            : primeira.titulo,
          primeira.mensagem
        );
      }
    },

    registrarNotificacaoLocal: ({ id, titulo, mensagem }) => {
      const jaVistos = get().idsNotificados;
      if (jaVistos.has(id)) return;
      const novoSet = new Set(jaVistos);
      novoSet.add(id);
      set({ idsNotificados: novoSet });
      void dispararNotificacaoLocalNativa(titulo, mensagem);
      toast.info(titulo, mensagem);
    },

    limparNotificacoes: () => {
      set({ idsNotificados: new Set<string>(), ultimaConsultaIso: null });
    },
  })
);
