import React, { useMemo, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import {
  ArrowLeft,
  ClipboardList,
  History,
  RefreshCw,
} from "lucide-react-native";
import { useHiddenCacheStore } from "../../../application/store/useHiddenCacheStore";
import { NUVEM_EM_MANUTENCAO } from "../../../domain/config/appReleaseInfo";
import { toast } from "../../../application/store/useToastStore";
import { TipoRelatorio } from "../../../domain/entities/types";
import {
  CloudMirrorVistoriaItem,
  organizarGavetasPorConcessao,
} from "../../../domain/rules/monitoringRules";
import { ARPE_COLORS } from "../../theme/colors";
import { RADII, SPACING, TOUCH_TARGET_MIN } from "../../theme/tokens";
import {
  AnimatedChevron,
  AnimatedScalePressable,
} from "../common/MotionPrimitives";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface StepMonitoramentoBaseProps {
  readonly tipoRelatorio: TipoRelatorio;
  readonly accentColor: string;
  readonly accentSoft: string;
  readonly onVoltar: () => void;
  readonly onSelecionarBase: (item: CloudMirrorVistoriaItem) => void;
}

export const StepMonitoramentoBase: React.FC<StepMonitoramentoBaseProps> = ({
  tipoRelatorio,
  accentColor,
  accentSoft,
  onVoltar,
  onSelecionarBase,
}) => {
  const itens = useHiddenCacheStore((s) => s.itens);
  const atualizando = useHiddenCacheStore((s) => s.atualizando);
  const sincronizarCacheOculto = useHiddenCacheStore(
    (s) => s.sincronizarCacheOculto
  );

  const [gavetaFiscAberta, setGavetaFiscAberta] = useState(true);
  const [gavetaMonAberta, setGavetaMonAberta] = useState(true);

  const gavetas = useMemo(
    () => organizarGavetasPorConcessao(itens, tipoRelatorio),
    [itens, tipoRelatorio]
  );

  const animar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topActionsRow}>
        <AnimatedScalePressable onPress={onVoltar} style={styles.backBtn}>
          <ArrowLeft size={16} color={ARPE_COLORS.navy} />
          <Text style={styles.backText}>Voltar aos dados iniciais</Text>
        </AnimatedScalePressable>

        <AnimatedScalePressable
          onPress={() => {
            if (NUVEM_EM_MANUTENCAO) {
              toast.info(
                "Nuvem em manutenção",
                "Usando apenas dados salvos no dispositivo."
              );
              return;
            }
            void sincronizarCacheOculto();
          }}
          style={[styles.refreshBtn, { borderColor: accentColor }]}
        >
          <RefreshCw size={13} color={accentColor} />
          <Text style={[styles.refreshText, { color: accentColor }]}>
            {atualizando ? "Sincronizando..." : "Atualizar"}
          </Text>
        </AnimatedScalePressable>
      </View>

      <View style={styles.bannerCard}>
        <Text style={styles.kicker}>VISTORIAS FECHADAS · {tipoRelatorio}</Text>
        <Text style={styles.title}>Escolha a vistoria anterior</Text>
      </View>

      {/* Gaveta 1: Fiscalização -> Anos sempre abertos -> chips compactos 001, 002, 003 */}
      <View style={styles.drawerCard}>
        <AnimatedScalePressable
          onPress={() => {
            animar();
            setGavetaFiscAberta((v) => !v);
          }}
          style={styles.drawerHeader}
        >
          <View style={[styles.iconBox, { backgroundColor: accentSoft }]}>
            <ClipboardList size={18} color={accentColor} />
          </View>
          <Text style={styles.drawerTitle}>Fiscalização</Text>
          <AnimatedChevron open={gavetaFiscAberta} color={ARPE_COLORS.navy} />
        </AnimatedScalePressable>

        {gavetaFiscAberta && (
          <View style={styles.drawerBody}>
            {gavetas.anosFiscalizacao.length === 0 ? (
              <Text style={styles.emptyText}>
                Nenhuma fiscalização fechada de {tipoRelatorio} encontrada.
              </Text>
            ) : (
              gavetas.anosFiscalizacao.map((grupoAno) => (
                <View key={grupoAno.ano} style={styles.groupBlock}>
                  <Text style={styles.groupHeading}>{grupoAno.ano}</Text>
                  <View style={styles.chipsRow}>
                    {grupoAno.itens.map((v) => (
                      <AnimatedScalePressable
                        key={v.id}
                        onPress={() => onSelecionarBase(v)}
                        style={[
                          styles.numChip,
                          { backgroundColor: accentSoft, borderColor: `${accentColor}40` },
                        ]}
                      >
                        <Text style={[styles.numChipText, { color: accentColor }]}>
                          {v.numeroSequencial}
                        </Text>
                      </AnimatedScalePressable>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </View>

      {/* Gaveta 2: Monitoramento -> Origens sempre abertas -> chips lado a lado 1º Monitoramento, 2º... */}
      <View style={styles.drawerCard}>
        <AnimatedScalePressable
          onPress={() => {
            animar();
            setGavetaMonAberta((v) => !v);
          }}
          style={styles.drawerHeader}
        >
          <View style={[styles.iconBox, { backgroundColor: accentSoft }]}>
            <History size={18} color={accentColor} />
          </View>
          <Text style={styles.drawerTitle}>Monitoramento</Text>
          <AnimatedChevron open={gavetaMonAberta} color={ARPE_COLORS.navy} />
        </AnimatedScalePressable>

        {gavetaMonAberta && (
          <View style={styles.drawerBody}>
            {gavetas.origensMonitoramento.length === 0 ? (
              <Text style={styles.emptyText}>
                Nenhum monitoramento fechado de {tipoRelatorio} encontrado.
              </Text>
            ) : (
              gavetas.origensMonitoramento.map((origem) => (
                <View key={origem.fiscalizacaoOrigem} style={styles.groupBlock}>
                  <Text style={styles.groupHeading}>
                    {origem.fiscalizacaoOrigem}
                  </Text>
                  <View style={styles.chipsRow}>
                    {origem.ciclos.map((v) => (
                      <AnimatedScalePressable
                        key={v.id}
                        onPress={() => onSelecionarBase(v)}
                        style={[
                          styles.cicloChip,
                          { backgroundColor: accentSoft, borderColor: `${accentColor}40` },
                        ]}
                      >
                        <Text style={[styles.cicloChipText, { color: accentColor }]}>
                          {v.ciclo}º Monitoramento
                        </Text>
                      </AnimatedScalePressable>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 40 },
  topActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
  },
  backText: { fontSize: 13, fontWeight: "700", color: ARPE_COLORS.navy },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    backgroundColor: ARPE_COLORS.white,
  },
  refreshText: { fontSize: 11.5, fontWeight: "800" },
  bannerCard: {
    backgroundColor: ARPE_COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    gap: 2,
  },
  kicker: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: ARPE_COLORS.textMuted,
  },
  title: { fontSize: 18, fontWeight: "800", color: ARPE_COLORS.navy },
  drawerCard: {
    backgroundColor: ARPE_COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    overflow: "hidden",
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    padding: SPACING.md,
    minHeight: TOUCH_TARGET_MIN + 4,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: ARPE_COLORS.navy,
  },
  drawerBody: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    gap: 12,
  },
  emptyText: {
    fontSize: 12.5,
    color: ARPE_COLORS.textMuted,
    paddingVertical: 4,
  },
  groupBlock: {
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: ARPE_COLORS.border,
  },
  groupHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: ARPE_COLORS.textSecondary,
    letterSpacing: 0.4,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  numChip: {
    minWidth: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  numChipText: {
    fontSize: 13,
    fontWeight: "800",
  },
  cicloChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cicloChipText: {
    fontSize: 12.5,
    fontWeight: "800",
  },
});
