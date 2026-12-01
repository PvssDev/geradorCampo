import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  Bell,
  CloudUpload,
  Download,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react-native";
import { useNotificationStore } from "../../../application/store/useNotificationStore";
import {
  AppNotification,
  formatarHorarioNotificacao,
  NotificationCategory,
} from "../../../domain/rules/notificationRules";
import { ARPE_COLORS } from "../../theme/colors";
import { RADII, SPACING, TOUCH_TARGET_MIN } from "../../theme/tokens";
import {
  AnimatedModalBox,
  AnimatedScalePressable,
} from "./MotionPrimitives";

interface NotificacoesModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

const ICON_MAP: Readonly<
  Record<NotificationCategory, { readonly icon: typeof Bell; readonly color: string }>
> = {
  vistoria: { icon: CloudUpload, color: "#1d4ed8" },
  atualizacao: { icon: Download, color: "#047857" },
  solicitacao: { icon: UserPlus, color: "#b45309" },
  online: { icon: UserCheck, color: "#0f766e" },
  usuario: { icon: Users, color: "#7c3aed" },
};

export const NotificacoesModal: React.FC<NotificacoesModalProps> = ({
  visible,
  onClose,
}) => {
  const itens = useNotificationStore((s) => s.itens);
  const carregando = useNotificationStore((s) => s.carregando);
  const sincronizarNotificacoes = useNotificationStore(
    (s) => s.sincronizarNotificacoes
  );

  return (
    <AnimatedModalBox
      visible={visible}
      variant="sheet"
      cardStyle={styles.sheet}
      onClose={onClose}
    >
      <View style={styles.handle} />
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Notificações</Text>
          <Text style={styles.subtitle}>
            Vistorias na nuvem, atualizações e alertas do seu perfil
          </Text>
        </View>
        <View style={styles.headerActions}>
          <AnimatedScalePressable
            onPress={() => void sincronizarNotificacoes()}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Atualizar notificações"
          >
            <RefreshCw size={16} color={ARPE_COLORS.navy} />
          </AnimatedScalePressable>
          <AnimatedScalePressable
            onPress={onClose}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Fechar notificações"
          >
            <X size={18} color={ARPE_COLORS.textSecondary} />
          </AnimatedScalePressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {itens.length === 0 ? (
          <View style={styles.emptyBox}>
            <Bell size={28} color={ARPE_COLORS.textMuted} />
            <Text style={styles.emptyTitle}>
              {carregando ? "Buscando notificações..." : "Nenhuma notificação ainda"}
            </Text>
            <Text style={styles.emptySub}>
              Novos envios na nuvem, solicitações e alertas aparecerão aqui.
            </Text>
          </View>
        ) : (
          itens.map((item: AppNotification) => {
            const cfg = ICON_MAP[item.tipo] ?? ICON_MAP.vistoria;
            const Icon = cfg.icon;
            return (
              <View key={item.id} style={styles.card}>
                <View style={[styles.iconBox, { backgroundColor: `${cfg.color}16` }]}>
                  <Icon size={18} color={cfg.color} />
                </View>
                <View style={styles.textWrap}>
                  <View style={styles.rowTop}>
                    <Text style={styles.cardTitle}>{item.titulo}</Text>
                    <Text style={styles.timeText}>
                      {formatarHorarioNotificacao(item.criadoEm)}
                    </Text>
                  </View>
                  <Text style={styles.cardSub}>{item.mensagem}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </AnimatedModalBox>
  );
};

const styles = StyleSheet.create({
  sheet: {
    width: "100%",
    maxHeight: "82%",
    backgroundColor: ARPE_COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 999,
    backgroundColor: ARPE_COLORS.borderStrong,
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
    gap: 10,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: ARPE_COLORS.navy,
  },
  subtitle: {
    fontSize: 12,
    color: ARPE_COLORS.textSecondary,
    marginTop: 2,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: ARPE_COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    maxHeight: 440,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 12,
  },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: ARPE_COLORS.navy,
  },
  emptySub: {
    fontSize: 12,
    color: ARPE_COLORS.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: ARPE_COLORS.surfaceMuted,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    minHeight: TOUCH_TARGET_MIN,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  textWrap: {
    flex: 1,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    color: ARPE_COLORS.navy,
  },
  timeText: {
    fontSize: 11,
    color: ARPE_COLORS.textMuted,
    fontWeight: "600",
  },
  cardSub: {
    fontSize: 12,
    color: ARPE_COLORS.textSecondary,
    marginTop: 3,
    lineHeight: 17,
  },
});
