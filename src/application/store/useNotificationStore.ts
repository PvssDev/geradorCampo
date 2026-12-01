import { create } from "zustand";
import {
  AppNotification,
  mapearNotificacaoServidor,
  mesclarNotificacoes,
} from "../../domain/rules/notificationRules";
import {
  buscarNotificacoesServidor,
  configurarCanalNotificacoes,
  dispararNotificacaoLocalNativa,
} from "../../infrastructure/notifications/notificationService";
import { toast } from "./useToastStore";

interface NotificationStoreState {
  readonly itens: AppNotification[];
  readonly carregando: boolean;
  readonly cargaInicialConcluida: boolean;
  readonly ultimaConsultaIso: string | null;
  sincronizarNotificacoes: () => Promise<void>;
  registrarNotificacaoLocal: (params: {
    readonly id: string;
    readonly tipo: AppNotification["tipo"];
    readonly titulo: string;
    readonly mensagem: string;
  }) => void;
  marcarTodasComoLidas: () => void;
  limparNotificacoes: () => void;
}

export const useNotificationStore = create<NotificationStoreState>(
  (set, get) => ({
    itens: [],
    carregando: false,
    cargaInicialConcluida: false,
    ultimaConsultaIso: null,

    sincronizarNotificacoes: async () => {
      if (get().carregando) return;
      set({ carregando: true });
      await configurarCanalNotificacoes();

      const desde = get().cargaInicialConcluida
        ? get().ultimaConsultaIso
        : null;
      const dtos = await buscarNotificacoesServidor(desde);
      const recebidas = dtos.map(mapearNotificacaoServidor);
      const { lista, novasNaoLidas } = mesclarNotificacoes(
        get().itens,
        recebidas
      );

      const estavaInicializado = get().cargaInicialConcluida;
      const novaMarca =
        lista[0]?.criadoEm ?? get().ultimaConsultaIso ?? new Date().toISOString();

      set({
        itens: lista,
        carregando: false,
        cargaInicialConcluida: true,
        ultimaConsultaIso: novaMarca,
      });

      if (estavaInicializado && novasNaoLidas.length > 0) {
        const recentes = novasNaoLidas.slice(0, 3);
        for (const notif of recentes) {
          void dispararNotificacaoLocalNativa(notif.titulo, notif.mensagem);
        }
        const primeira = novasNaoLidas[0];
        toast.info(
          novasNaoLidas.length > 1
            ? `${novasNaoLidas.length} novas notificações`
            : primeira.titulo,
          primeira.mensagem
        );
      }
    },

    registrarNotificacaoLocal: ({ id, tipo, titulo, mensagem }) => {
      const nova: AppNotification = {
        id,
        tipo,
        titulo,
        mensagem,
        criadoEm: new Date().toISOString(),
        lida: false,
      };
      const { lista, novasNaoLidas } = mesclarNotificacoes(get().itens, [nova]);
      set({ itens: lista });
      if (novasNaoLidas.length > 0) {
        void dispararNotificacaoLocalNativa(titulo, mensagem);
      }
    },

    marcarTodasComoLidas: () => {
      set((state) => ({
        itens: state.itens.map((item) =>
          item.lida ? item : { ...item, lida: true }
        ),
      }));
    },

    limparNotificacoes: () => {
      set({ itens: [], cargaInicialConcluida: false, ultimaConsultaIso: null });
    },
  })
);
