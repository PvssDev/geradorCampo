import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Camera, CheckCircle2, Images, Trash2, X } from "lucide-react-native";
import {
  FotoMidiaEntity,
  OcorrenciaEntity,
  TipoRelatorio,
} from "../../../domain/entities/types";
import { CONCESSION_CONFIG } from "../../../domain/config/concessionConfig";
import { ARPE_COLORS } from "../../theme/colors";
import { RADII, SPACING, TOUCH_TARGET_MIN } from "../../theme/tokens";
import {
  AnimatedModalBox,
  AnimatedScalePressable,
} from "../common/MotionPrimitives";
import { SimulatedPhotoThumb } from "../common/SimulatedPhotoThumb";
import {
  FullscreenPhotoSlide,
  GaleriaFotoViewerModal,
} from "../galeria/GaleriaFotoViewerModal";

interface MonitoramentoNcDetalheModalProps {
  readonly visible: boolean;
  readonly ocorrencia: OcorrenciaEntity | null;
  readonly fotoAtual: FotoMidiaEntity | null;
  readonly tipoRelatorio: TipoRelatorio;
  readonly accentColor: string;
  readonly accentSoft: string;
  readonly onClose: () => void;
  readonly onRegistrarFoto: (ocorrenciaNumero: number) => void;
  readonly onEscolherFoto: (ocorrenciaNumero: number) => void;
  readonly onApagarComparacao: (ocorrenciaNumero: number) => void;
}

export const MonitoramentoNcDetalheModal: React.FC<
  MonitoramentoNcDetalheModalProps
> = ({
  visible,
  ocorrencia,
  fotoAtual,
  tipoRelatorio,
  accentColor,
  accentSoft,
  onClose,
  onRegistrarFoto,
  onEscolherFoto,
  onApagarComparacao,
}) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const slides = useMemo<FullscreenPhotoSlide[]>(() => {
    if (!ocorrencia) return [];
    const list: FullscreenPhotoSlide[] = [
      {
        id: `ant-${ocorrencia.numero}`,
        badgeLabel: "Foto Anterior",
        badgeColor: accentColor,
        nomeArquivo: ocorrencia.fotoAnteriorRef || "REF_ANTERIOR.jpg",
        localUri: ocorrencia.fotoReferenciaUri,
        subtitle: ocorrencia.identificacao,
      },
    ];
    if (ocorrencia.comparada && (fotoAtual?.localUri || ocorrencia.fotoAtualNome)) {
      list.push({
        id: `atual-${ocorrencia.numero}`,
        badgeLabel: "Foto Atual",
        badgeColor: ARPE_COLORS.statusSanada,
        nomeArquivo:
          fotoAtual?.nomeArquivo || ocorrencia.fotoAtualNome || "ATUAL.jpg",
        localUri: fotoAtual?.localUri,
        subtitle: ocorrencia.identificacao,
      });
    }
    return list;
  }, [ocorrencia, fotoAtual, accentColor]);

  if (!ocorrencia) return null;
  const cfg = CONCESSION_CONFIG[tipoRelatorio];
  const comparada = Boolean(ocorrencia.comparada);

  return (
    <AnimatedModalBox
      visible={visible}
      variant="sheet"
      cardStyle={styles.sheet}
      onClose={onClose}
    >
      <View style={styles.handle} />
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.kicker}>
            {comparada ? "COMPARAÇÃO REALIZADA" : "NC PARA COMPARAÇÃO"}
          </Text>
          <Text style={styles.title}>{ocorrencia.identificacao}</Text>
        </View>
        <AnimatedScalePressable onPress={onClose} style={styles.closeBtn}>
          <X size={18} color={ARPE_COLORS.textSecondary} />
        </AnimatedScalePressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.photosRow}>
          <AnimatedScalePressable
            onPress={() => setViewerIndex(0)}
            style={styles.photoCard}
          >
            <Text style={styles.photoLabel}>FOTO ANTERIOR (TOQUE P/ AMPLIAR)</Text>
            <SimulatedPhotoThumb
              nomeArquivo={ocorrencia.fotoAnteriorRef || "REF_ANTERIOR.jpg"}
              localUri={ocorrencia.fotoReferenciaUri}
              accentColor={accentColor}
              accentSoft={accentSoft}
              size={124}
            />
          </AnimatedScalePressable>

          {comparada && (
            <AnimatedScalePressable
              onPress={() => setViewerIndex(slides.length > 1 ? 1 : 0)}
              style={styles.photoCard}
            >
              <Text style={[styles.photoLabel, { color: "#15803d" }]}>
                FOTO ATUAL
              </Text>
              <SimulatedPhotoThumb
                nomeArquivo={
                  fotoAtual?.nomeArquivo ||
                  ocorrencia.fotoAtualNome ||
                  "ATUAL.jpg"
                }
                localUri={fotoAtual?.localUri}
                accentColor="#16a34a"
                accentSoft="#dcfce7"
                size={124}
              />
            </AnimatedScalePressable>
          )}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>LEGENDA ANTERIOR</Text>
          <Text style={styles.infoValue}>
            {ocorrencia.legendaAnterior?.trim() || "Sem legenda anterior registrada."}
          </Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>CONSTATAÇÃO ANTERIOR EM CAMPO</Text>
          <Text style={styles.infoValue}>
            {ocorrencia.constatacaoAnterior?.trim() ||
              ocorrencia.descricao ||
              "Sem constatação anterior registrada."}
          </Text>
        </View>

        {comparada && (
          <View style={[styles.infoBox, styles.comparedBox]}>
            <View style={styles.comparedHead}>
              <CheckCircle2 size={16} color="#15803d" />
              <Text style={styles.comparedTitle}>
                Situação: {ocorrencia.situacao}
              </Text>
            </View>
            {ocorrencia.determinacaoOuInfo ? (
              <Text style={styles.infoValue}>
                {cfg.labelPosicionamento}: {ocorrencia.determinacaoOuInfo}
              </Text>
            ) : null}
            {ocorrencia.constatacao ? (
              <Text style={styles.infoValue}>
                Constatação: {ocorrencia.constatacao}
              </Text>
            ) : null}
            {ocorrencia.analiseArpe ? (
              <Text style={styles.infoValue}>
                Análise ARPE: {ocorrencia.analiseArpe}
              </Text>
            ) : null}
          </View>
        )}
      </ScrollView>

      {!comparada ? (
        <View style={styles.actionsRow}>
          <AnimatedScalePressable
            onPress={() => onRegistrarFoto(ocorrencia.numero)}
            style={[styles.primaryBtn, { backgroundColor: accentColor }]}
          >
            <Camera size={17} color={ARPE_COLORS.white} />
            <Text style={styles.primaryBtnText}>Registrar foto</Text>
          </AnimatedScalePressable>

          <AnimatedScalePressable
            onPress={() => onEscolherFoto(ocorrencia.numero)}
            style={styles.secondaryBtn}
          >
            <Images size={17} color={ARPE_COLORS.navy} />
            <Text style={styles.secondaryBtnText}>Foto já tirada</Text>
          </AnimatedScalePressable>
        </View>
      ) : (
        <AnimatedScalePressable
          onPress={() => onApagarComparacao(ocorrencia.numero)}
          style={styles.dangerBtn}
        >
          <Trash2 size={16} color="#dc2626" />
          <Text style={styles.dangerBtnText}>
            Apagar comparação e refazer
          </Text>
        </AnimatedScalePressable>
      )}

      <GaleriaFotoViewerModal
        visible={viewerIndex !== null}
        slides={slides}
        initialIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
      />
    </AnimatedModalBox>
  );
};

const styles = StyleSheet.create({
  sheet: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: ARPE_COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: 12,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 99,
    backgroundColor: ARPE_COLORS.borderStrong,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerText: { flex: 1 },
  kicker: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: ARPE_COLORS.textMuted,
  },
  title: { fontSize: 18, fontWeight: "800", color: ARPE_COLORS.navy },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    backgroundColor: ARPE_COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { maxHeight: 420 },
  scrollContent: { gap: 10, paddingBottom: 8 },
  photosRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
  },
  photoCard: {
    alignItems: "center",
    gap: 6,
  },
  photoLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    color: ARPE_COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  infoBox: {
    backgroundColor: ARPE_COLORS.surfaceMuted,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    gap: 4,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: ARPE_COLORS.textMuted,
    letterSpacing: 0.6,
  },
  infoValue: {
    fontSize: 13,
    color: ARPE_COLORS.textPrimary,
    lineHeight: 18,
  },
  comparedBox: {
    backgroundColor: "#f0fdf4",
    borderColor: "#bbf7d0",
  },
  comparedHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  comparedTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#15803d",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
  },
  primaryBtnText: {
    color: ARPE_COLORS.white,
    fontWeight: "800",
    fontSize: 13,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADII.md,
    borderWidth: 1.2,
    borderColor: ARPE_COLORS.borderStrong,
    backgroundColor: ARPE_COLORS.white,
    paddingHorizontal: 12,
  },
  secondaryBtnText: {
    color: ARPE_COLORS.navy,
    fontWeight: "800",
    fontSize: 13,
  },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  dangerBtnText: {
    color: "#dc2626",
    fontWeight: "800",
    fontSize: 13.5,
  },
});
