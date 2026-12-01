import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Bell } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNotificationStore } from "../../../application/store/useNotificationStore";
import { contarNotificacoesNaoLidas } from "../../../domain/rules/notificationRules";
import { ARPE_COLORS } from "../../theme/colors";
import { AnimatedScalePressable } from "./MotionPrimitives";
import { NotificacoesModal } from "./NotificacoesModal";

export const NotificacoesBellButton: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [modalOpen, setModalOpen] = useState(false);
  const itens = useNotificationStore((s) => s.itens);
  const marcarTodasComoLidas = useNotificationStore(
    (s) => s.marcarTodasComoLidas
  );
  const naoLidas = contarNotificacoesNaoLidas(itens);

  const handleOpen = () => {
    setModalOpen(true);
    marcarTodasComoLidas();
  };

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.floatingWrap, { top: Math.max(insets.top, 12) + 8 }]}
      >
        <AnimatedScalePressable
          onPress={handleOpen}
          style={styles.bellBtn}
          accessibilityRole="button"
          accessibilityLabel="Abrir central de notificações"
        >
          <Bell size={18} color={ARPE_COLORS.navy} />
          {naoLidas > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {naoLidas > 9 ? "9+" : naoLidas}
              </Text>
            </View>
          )}
        </AnimatedScalePressable>
      </View>

      <NotificacoesModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  floatingWrap: {
    position: "absolute",
    right: 14,
    zIndex: 40,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderWidth: 1,
    borderColor: ARPE_COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: ARPE_COLORS.white,
  },
  badgeText: {
    color: ARPE_COLORS.white,
    fontSize: 10,
    fontWeight: "800",
  },
});
