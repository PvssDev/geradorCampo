import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { ArrowLeft, CheckCircle2, ChevronRight, Flag } from "lucide-react-native";
import {
  OcorrenciaEntity,
  VistoriaSessionEntity,
} from "../../../domain/entities/types";
import { ARPE_COLORS } from "../../theme/colors";
import { RADII, SPACING, TOUCH_TARGET_MIN } from "../../theme/tokens";
import { AnimatedScalePressable } from "../common/MotionPrimitives";
import { SimulatedPhotoThumb } from "../common/SimulatedPhotoThumb";

interface MonitoramentoComparacaoViewProps {
  readonly vistoria: VistoriaSessionEntity;
  readonly accentColor: string;
  readonly accentSoft: string;
  readonly onVoltar: () => void;
  readonly onSelecionarNc: (oc: OcorrenciaEntity) => void;
  readonly onFinalizar: () => void;
}

export const MonitoramentoComparacaoView: React.FC<
  MonitoramentoComparacaoViewProps
> = ({
  vistoria,
  accentColor,
  accentSoft,
  onVoltar,
  onSelecionarNc,
  onFinalizar,
}) => {
  const ativas = vistoria.ocorrencias.filter((o) => !o.somenteLeituraSanada);
  const sanadasAnteriores = vistoria.ocorrencias.filter(
    (o) => Boolean(o.somenteLeituraSanada)
  );
  const ocorrenciasOrdenadas = [...ativas, ...sanadasAnteriores];
  const comparadas = ativas.filter((o) => o.comparada).length;
  const total = ativas.length;

  return (
    <View style={styles.root}>
      <View style={styles.topRow}>
        <AnimatedScalePressable onPress={onVoltar} style={styles.backBtn}>
          <ArrowLeft size={16} color={ARPE_COLORS.navy} />
          <Text style={styles.backText}>Trocar base</Text>
        </AnimatedScalePressable>

        <AnimatedScalePressable
          onPress={onFinalizar}
          style={[styles.finishBtn, { backgroundColor: accentColor }]}
        >
          <Flag size={14} color={ARPE_COLORS.white} />
          <Text style={styles.finishText}>Finalizar</Text>
        </AnimatedScalePressable>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.kicker}>
          {vistoria.tipoRelatorio} · {vistoria.monitoramentoBase?.ciclo ?? 1}º MONITORAMENTO
        </Text>
        <Text style={styles.title}>{vistoria.fiscalizacao.idFiscalizacao}</Text>
        <Text style={styles.sub}>
          {comparadas} de {total} NC(s) comparadas · Toque em uma NC para comparar
        </Text>
      </View>

      <FlatList
        data={ocorrenciasOrdenadas}
        keyExtractor={(item) => `${item.numero}_${item.identificacao}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Esta vistoria base não possui NCs pendentes para comparar.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const sanadaAnterior = Boolean(item.somenteLeituraSanada);
          const feita = Boolean(item.comparada);
          return (
            <AnimatedScalePressable
              disabled={sanadaAnterior}
              onPress={() => {
                if (!sanadaAnterior) onSelecionarNc(item);
              }}
              style={[
                styles.card,
                feita && styles.cardDone,
                sanadaAnterior && styles.cardMuted,
              ]}
            >
              <SimulatedPhotoThumb
                nomeArquivo={item.fotoAnteriorRef || "REF.jpg"}
                localUri={item.fotoReferenciaUri}
                accentColor={sanadaAnterior ? "#94a3b8" : accentColor}
                accentSoft={sanadaAnterior ? "#e2e8f0" : accentSoft}
                size={68}
              />

              <View style={styles.cardInfo}>
                <Text
                  style={[styles.ncType, sanadaAnterior && styles.ncTypeMuted]}
                  numberOfLines={1}
                >
                  {item.identificacao}
                </Text>
                <Text
                  style={[styles.ncDesc, sanadaAnterior && styles.ncDescMuted]}
                  numberOfLines={2}
                >
                  {item.constatacaoAnterior || item.legendaAnterior || item.descricao}
                </Text>
                {sanadaAnterior ? (
                  <Text style={styles.statusMuted}>
                    Já sanada · apenas visualização
                  </Text>
                ) : feita ? (
                  <Text style={styles.statusDone}>{item.situacao}</Text>
                ) : null}
              </View>

              {sanadaAnterior ? (
                <View style={styles.checkWrap}>
                  <CheckCircle2 size={20} color="#94a3b8" />
                </View>
              ) : feita ? (
                <View style={styles.checkWrap}>
                  <CheckCircle2 size={22} color="#16a34a" />
                </View>
              ) : (
                <ChevronRight size={18} color={ARPE_COLORS.textMuted} />
              )}
            </AnimatedScalePressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, gap: 10 },
  topRow: {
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
  finishBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  finishText: { color: ARPE_COLORS.white, fontSize: 12.5, fontWeight: "800" },
  summaryCard: {
    backgroundColor: ARPE_COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    gap: 3,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: ARPE_COLORS.textMuted,
  },
  title: { fontSize: 16, fontWeight: "800", color: ARPE_COLORS.navy },
  sub: { fontSize: 12, color: ARPE_COLORS.textSecondary },
  listContent: { gap: 10, paddingBottom: 32 },
  emptyBox: {
    backgroundColor: ARPE_COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: ARPE_COLORS.textSecondary,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: ARPE_COLORS.white,
    borderRadius: RADII.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    minHeight: TOUCH_TARGET_MIN + 24,
  },
  cardDone: {
    borderColor: "#86efac",
    backgroundColor: "#f0fdf4",
  },
  cardMuted: {
    borderColor: "#cbd5e1",
    backgroundColor: "#f1f5f9",
    opacity: 0.52,
  },
  cardInfo: { flex: 1, gap: 3 },
  ncType: { fontSize: 13.5, fontWeight: "800", color: ARPE_COLORS.navy },
  ncTypeMuted: { color: "#64748b" },
  ncDesc: { fontSize: 12, color: ARPE_COLORS.textSecondary, lineHeight: 16 },
  ncDescMuted: { color: "#94a3b8" },
  statusDone: {
    fontSize: 11,
    fontWeight: "800",
    color: "#15803d",
    marginTop: 2,
  },
  statusMuted: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    marginTop: 2,
  },
  checkWrap: { paddingHorizontal: 4 },
});
