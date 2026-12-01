import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import {
  ServerNotificationDTO,
} from "../../domain/rules/notificationRules";
import { authorizedFetch, carregarSessaoSalva } from "../auth/secureAuthService";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "") ?? "";

let _canalConfigurado = false;

try {
  if (Platform.OS !== "web") {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch {
  // Ambiente de teste ou runtime sem módulo nativo
}

export async function configurarCanalNotificacoes(): Promise<void> {
  if (Platform.OS !== "android" || _canalConfigurado) return;
  try {
    await Notifications.setNotificationChannelAsync("arpe_alertas", {
      name: "Alertas ARPE",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      vibrationPattern: [0, 200, 120, 200],
    });
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") {
      await Notifications.requestPermissionsAsync();
    }
    _canalConfigurado = true;
  } catch {
    // Silencioso em ambientes sem suporte nativo
  }
}

export async function dispararNotificacaoLocalNativa(
  titulo: string,
  mensagem: string
): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await configurarCanalNotificacoes();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: titulo,
        body: mensagem,
        sound: "default",
      },
      trigger: null,
    });
  } catch {
    // Fallback já ocorre via Toast in-app
  }
}

export async function buscarNotificacoesServidor(
  desdeIso?: string | null
): Promise<ServerNotificationDTO[]> {
  if (!API_BASE_URL || API_BASE_URL.includes("sua-api-arpe")) return [];
  const session = await carregarSessaoSalva();
  if (!session?.accessToken || session.accessToken.startsWith("local-dev-")) {
    return [];
  }

  const query = desdeIso
    ? `?desde=${encodeURIComponent(desdeIso)}&limit=35`
    : "?limit=25";
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/api/sync/notificacoes${query}`,
      { method: "GET" },
      session.accessToken
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { notificacoes?: ServerNotificationDTO[] };
    return data.notificacoes ?? [];
  } catch {
    return [];
  }
}
