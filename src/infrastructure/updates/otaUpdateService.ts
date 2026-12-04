import NetInfo from "@react-native-community/netinfo";
import { Platform } from "react-native";
import * as Updates from "expo-updates";

export type OtaUpdateResult =
  | { readonly status: "atualizacao_pronta" }
  | { readonly status: "atualizado" }
  | { readonly status: "offline" }
  | { readonly status: "indisponivel"; readonly motivo: string }
  | { readonly status: "erro"; readonly mensagem: string };

/**
 * Verifica e baixa atualizações OTA via Wi-Fi/4G sem bloquear o uso offline.
 */
export async function verificarEBaixarAtualizacaoOta(): Promise<OtaUpdateResult> {
  if (__DEV__ || Platform.OS === "web") {
    return {
      status: "indisponivel",
      motivo: "Atualização remota disponível apenas no APK instalado no celular.",
    };
  }

  if (!Updates.isEnabled) {
    return {
      status: "indisponivel",
      motivo:
        "Atualização remota ainda não vinculada ao projeto EAS (rode eas update:configure antes de gerar o APK).",
    };
  }

  try {
    const net = await NetInfo.fetch();
    if (!net.isConnected) {
      return { status: "offline" };
    }

    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) {
      return { status: "atualizado" };
    }

    const fetched = await Updates.fetchUpdateAsync();
    if (fetched.isNew) {
      return { status: "atualizacao_pronta" };
    }
    return { status: "atualizado" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Falha ao consultar atualização remota.";
    return { status: "erro", mensagem: msg };
  }
}

export async function reiniciarParaAplicarOta(): Promise<void> {
  if (__DEV__ || Platform.OS === "web" || !Updates.isEnabled) return;
  await Updates.reloadAsync();
}
