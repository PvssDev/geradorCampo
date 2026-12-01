export type NotificationCategory =
  | "vistoria"
  | "atualizacao"
  | "solicitacao"
  | "online"
  | "usuario";

export interface ServerNotificationDTO {
  readonly id: string;
  readonly tipo: NotificationCategory;
  readonly titulo: string;
  readonly mensagem: string;
  readonly criado_em: string;
}

export interface AppNotification {
  readonly id: string;
  readonly tipo: NotificationCategory;
  readonly titulo: string;
  readonly mensagem: string;
  readonly criadoEm: string;
  readonly lida: boolean;
}

const MAX_NOTIFICACOES_MANTIDAS = 50;

export function mapearNotificacaoServidor(
  dto: ServerNotificationDTO
): AppNotification {
  return {
    id: dto.id,
    tipo: dto.tipo,
    titulo: dto.titulo,
    mensagem: dto.mensagem,
    criadoEm: dto.criado_em || new Date().toISOString(),
    lida: false,
  };
}

export function mesclarNotificacoes(
  existentes: readonly AppNotification[],
  recebidas: readonly AppNotification[]
): {
  readonly lista: AppNotification[];
  readonly novasNaoLidas: AppNotification[];
} {
  const mapaExistentes = new Map<string, AppNotification>();
  for (const item of existentes) {
    mapaExistentes.set(item.id, item);
  }

  const novasNaoLidas: AppNotification[] = [];
  for (const item of recebidas) {
    if (!mapaExistentes.has(item.id)) {
      novasNaoLidas.push(item);
      mapaExistentes.set(item.id, item);
    }
  }

  const ordenadas = Array.from(mapaExistentes.values())
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
    .slice(0, MAX_NOTIFICACOES_MANTIDAS);

  return { lista: ordenadas, novasNaoLidas };
}

export function contarNotificacoesNaoLidas(
  lista: readonly AppNotification[]
): number {
  let count = 0;
  for (const item of lista) {
    if (!item.lida) count += 1;
  }
  return count;
}

export function formatarHorarioNotificacao(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
