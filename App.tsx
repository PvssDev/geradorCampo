import React, { useEffect } from "react";
import { Alert, AppState } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuthStore } from "./src/application/store/useAuthStore";
import { useMobileStore } from "./src/application/store/useMobileStore";
import { useNotificationStore } from "./src/application/store/useNotificationStore";
import {
  reiniciarParaAplicarOta,
  verificarEBaixarAtualizacaoOta,
} from "./src/infrastructure/updates/otaUpdateService";
import { registrarPushTokenServidor } from "./src/infrastructure/notifications/notificationService";
import { RootNavigator } from "./src/presentation/navigation/RootNavigator";
import { LoginScreen } from "./src/presentation/screens/LoginScreen";
import { ArpeSplashOverlay } from "./src/presentation/components/common/ArpeSplashOverlay";
import { ToastViewport } from "./src/presentation/components/common/ToastViewport";

export default function App() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const session = useAuthStore((s) => s.session);
  const hidratarSessao = useAuthStore((s) => s.hidratarSessao);
  const hidratarBancoLocal = useMobileStore((s) => s.hidratarBancoLocal);
  const sincronizarNotificacoes = useNotificationStore(
    (s) => s.sincronizarNotificacoes
  );
  const registrarNotificacaoLocal = useNotificationStore(
    (s) => s.registrarNotificacaoLocal
  );
  const limparNotificacoes = useNotificationStore(
    (s) => s.limparNotificacoes
  );

  useEffect(() => {
    void hidratarSessao();
    void hidratarBancoLocal();
    void verificarEBaixarAtualizacaoOta().then((res) => {
      if (res.status === "atualizacao_pronta") {
        registrarNotificacaoLocal({
          id: `ota-${Date.now()}`,
          tipo: "atualizacao",
          titulo: "Nova atualização disponível",
          mensagem: "Uma nova versão do app foi baixada via Wi-Fi/4G e está pronta para aplicar.",
        });
        Alert.alert(
          "Atualização pronta",
          "Uma nova versão do ARPE Fiscalização foi baixada. Deseja reiniciar agora para aplicar?",
          [
            { text: "Depois", style: "cancel" },
            {
              text: "Atualizar agora",
              onPress: () => {
                void reiniciarParaAplicarOta();
              },
            },
          ]
        );
      }
    });
  }, [hidratarSessao, hidratarBancoLocal, registrarNotificacaoLocal]);

  useEffect(() => {
    if (!session) {
      limparNotificacoes();
      return;
    }
    void registrarPushTokenServidor();
    void sincronizarNotificacoes();
    const timer = setInterval(() => {
      void sincronizarNotificacoes();
    }, 10000);
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") {
        void sincronizarNotificacoes();
      }
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [session, sincronizarNotificacoes, limparNotificacoes]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#071d36" />
      {hydrated ? session ? <RootNavigator /> : <LoginScreen /> : null}
      <ArpeSplashOverlay />
      <ToastViewport />
    </SafeAreaProvider>
  );
}
