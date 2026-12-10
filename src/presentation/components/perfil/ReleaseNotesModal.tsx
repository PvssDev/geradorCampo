import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Sparkles, X } from "lucide-react-native";
import { APP_RELEASE_NOTES, APP_VERSION } from "../../../domain/config/appReleaseInfo";
import { ARPE_COLORS } from "../../theme/colors";
import { RADII, SPACING } from "../../theme/tokens";
import {
  AnimatedModalBox,
  AnimatedScalePressable,
} from "../common/MotionPrimitives";

interface ReleaseNotesModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

export const ReleaseNotesModal: React.FC<ReleaseNotesModalProps> = ({
  visible,
  onClose,
}) => {
  return (
    <AnimatedModalBox
      visible={visible}
      variant="sheet"
      cardStyle={styles.sheet}
      onClose={onClose}
    >
      <View style={styles.handle} />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.badge}>
            <Sparkles size={14} color={ARPE_COLORS.white} />
            <Text style={styles.badgeText}>v{APP_VERSION}</Text>
          </View>
          <View style={styles.titleWrap}>
            <Text style={styles.kicker}>HISTÓRICO DO APLICATIVO</Text>
            <Text style={styles.title}>Notas da Atualização</Text>
          </View>
        </View>
        <AnimatedScalePressable
          onPress={onClose}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Fechar notas da atualização"
        >
          <X size={18} color={ARPE_COLORS.textSecondary} />
        </AnimatedScalePressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {APP_RELEASE_NOTES.map((nota) => (
          <View key={nota.versao} style={styles.entryCard}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryVersion}>Versão {nota.versao}</Text>
              <Text style={styles.entryDate}>{nota.data}</Text>
            </View>

            <Text style={styles.summary}>{nota.resumo}</Text>

            {nota.adicionado.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: "#15803d" }]}>
                  Adicionado
                </Text>
                {nota.adicionado.map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <Text style={[styles.bulletDot, { color: "#15803d" }]}>
                      •
                    </Text>
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}

            {nota.modificado.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: ARPE_COLORS.navy }]}>
                  Modificado
                </Text>
                {nota.modificado.map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <Text style={[styles.bulletDot, { color: ARPE_COLORS.navy }]}>
                      •
                    </Text>
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}

            {nota.removido.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: "#b91c1c" }]}>
                  Removido
                </Text>
                {nota.removido.map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <Text style={[styles.bulletDot, { color: "#b91c1c" }]}>
                      •
                    </Text>
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </AnimatedModalBox>
  );
};

const styles = StyleSheet.create({
  sheet: {
    width: "100%",
    maxHeight: "86%",
    backgroundColor: ARPE_COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: ARPE_COLORS.borderStrong,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    flex: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: ARPE_COLORS.navy,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: ARPE_COLORS.white,
  },
  titleWrap: {
    flex: 1,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: ARPE_COLORS.textMuted,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: ARPE_COLORS.textPrimary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: ARPE_COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    maxHeight: 500,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  entryCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    backgroundColor: ARPE_COLORS.surfaceMuted,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  entryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  entryVersion: {
    fontSize: 15,
    fontWeight: "800",
    color: ARPE_COLORS.navy,
  },
  entryDate: {
    fontSize: 12,
    fontWeight: "600",
    color: ARPE_COLORS.textMuted,
  },
  summary: {
    fontSize: 13,
    lineHeight: 19,
    color: ARPE_COLORS.textSecondary,
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  bulletDot: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "800",
  },
  bulletText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: ARPE_COLORS.textPrimary,
  },
});
