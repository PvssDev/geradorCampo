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
import { ARPE_COLORS } from "../../theme/colors";
import { SOCICAM_SUBGRUPOS_NCS } from "../../../domain/config/socicamNcsPadrao";
import {
  AnimatedCheckBadge,
  AnimatedChevron,
  AnimatedScalePressable,
  FadeSlideView,
} from "../common/MotionPrimitives";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface SocicamSubgrupoSelectorProps {
  values: readonly string[];
  onToggle: (textoNc: string) => void;
  accentColor: string;
}

const LIMITE_INICIAL_SUBGRUPOS = 6;
const TOLERANCIA_MESMA_LINHA_PX = 12;

export const SocicamSubgrupoSelector: React.FC<
  SocicamSubgrupoSelectorProps
> = ({ values, onToggle, accentColor }) => {
  const [subgrupoAberto, setSubgrupoAberto] = useState<string | null>(null);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [chipYs, setChipYs] = useState<Readonly<Record<string, number>>>({});

  const subgruposVisiveis = mostrarTodos
    ? SOCICAM_SUBGRUPOS_NCS
    : SOCICAM_SUBGRUPOS_NCS.slice(0, LIMITE_INICIAL_SUBGRUPOS);

  const grupoSelecionado = subgrupoAberto
    ? subgruposVisiveis.find((g) => g.subgrupo === subgrupoAberto) || null
    : null;

  const restantes = SOCICAM_SUBGRUPOS_NCS.length - LIMITE_INICIAL_SUBGRUPOS;

  const insertAfterSubgrupo = useMemo(() => {
    if (!grupoSelecionado) return null;
    const yAlvo = chipYs[grupoSelecionado.subgrupo];
    if (yAlvo === undefined) return grupoSelecionado.subgrupo;

    let ultimoNaLinha = grupoSelecionado.subgrupo;
    for (const g of subgruposVisiveis) {
      const yg = chipYs[g.subgrupo];
      if (yg !== undefined && Math.abs(yg - yAlvo) <= TOLERANCIA_MESMA_LINHA_PX) {
        ultimoNaLinha = g.subgrupo;
      }
    }
    return ultimoNaLinha;
  }, [grupoSelecionado, chipYs, subgruposVisiveis]);

  const animarLayout = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        220,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.opacity
      )
    );
  };

  const handleToggleGrupo = (subgrupo: string) => {
    animarLayout();
    setSubgrupoAberto((prev) => (prev === subgrupo ? null : subgrupo));
  };

  const handleToggleMostrarTodos = () => {
    animarLayout();
    setMostrarTodos((prev) => !prev);
  };

  const handleChipLayout = (subgrupo: string, y: number) => {
    setChipYs((prev) => {
      const atual = prev[subgrupo];
      if (atual !== undefined && Math.abs(atual - y) < 2) return prev;
      return { ...prev, [subgrupo]: y };
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>IRREGULARIDADES DO TERMINAL (SOCICAM) *</Text>

      {/* Chips de Subgrupos resumidos — dropdown abre logo abaixo da linha do grupo tocado */}
      <View style={styles.chipsWrap}>
        {subgruposVisiveis.map((grupo) => {
          const aberto = subgrupoAberto === grupo.subgrupo;
          const qtdSelecionadas = grupo.ncs.filter((n) =>
            values.includes(n.texto)
          ).length;

          return (
            <React.Fragment key={grupo.subgrupo}>
              <View
                onLayout={(e) =>
                  handleChipLayout(grupo.subgrupo, e.nativeEvent.layout.y)
                }
              >
                <AnimatedScalePressable
                  onPress={() => handleToggleGrupo(grupo.subgrupo)}
                  scaleTo={0.96}
                  style={[
                    styles.chip,
                    aberto && {
                      backgroundColor: accentColor,
                      borderColor: accentColor,
                    },
                    !aberto &&
                      qtdSelecionadas > 0 && {
                        borderColor: accentColor,
                        backgroundColor: `${accentColor}12`,
                      },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      aberto && styles.chipTextActive,
                      !aberto && qtdSelecionadas > 0 && { color: accentColor },
                    ]}
                  >
                    {grupo.labelCurto}
                  </Text>
                  <View
                    style={[
                      styles.countPill,
                      aberto && styles.countPillActive,
                      !aberto &&
                        qtdSelecionadas > 0 && { backgroundColor: accentColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.countText,
                        (aberto || qtdSelecionadas > 0) &&
                          styles.countTextActive,
                      ]}
                    >
                      {qtdSelecionadas > 0
                        ? `${qtdSelecionadas}/${grupo.ncs.length}`
                        : grupo.ncs.length}
                    </Text>
                  </View>
                  <AnimatedChevron
                    open={aberto}
                    color={
                      aberto
                        ? ARPE_COLORS.white
                        : qtdSelecionadas > 0
                        ? accentColor
                        : ARPE_COLORS.textMuted
                    }
                  />
                </AnimatedScalePressable>
              </View>

              {grupoSelecionado && insertAfterSubgrupo === grupo.subgrupo && (
                <View style={styles.inlineDropdownWrap}>
                  <FadeSlideView
                    animKey={grupoSelecionado.subgrupo}
                    duration={220}
                    distance={-6}
                  >
                    <View style={styles.dropdownBox}>
                      <Text style={styles.dropdownHeader}>
                        {grupoSelecionado.subgrupo} · Não Conformidades Padrão
                      </Text>
                      <ScrollView
                        nestedScrollEnabled
                        style={styles.dropdownScroll}
                        contentContainerStyle={styles.dropdownContent}
                      >
                        {grupoSelecionado.ncs.map((nc) => {
                          const selected = values.includes(nc.texto);
                          const meta = [
                            nc.criticidade,
                            nc.referencia ? `Ref. ${nc.referencia}` : "",
                          ]
                            .filter(Boolean)
                            .join(" · ");

                          return (
                            <AnimatedScalePressable
                              key={nc.texto}
                              onPress={() => onToggle(nc.texto)}
                              scaleTo={0.985}
                              style={[
                                styles.optionItem,
                                selected && {
                                  backgroundColor: `${accentColor}14`,
                                  borderColor: `${accentColor}40`,
                                },
                              ]}
                            >
                              <View style={styles.optionTextWrap}>
                                <Text
                                  style={[
                                    styles.optionTitle,
                                    selected && { color: accentColor },
                                  ]}
                                >
                                  {nc.texto}
                                </Text>
                                {meta !== "" && (
                                  <Text style={styles.optionSubtitle}>
                                    {meta}
                                  </Text>
                                )}
                              </View>
                              <AnimatedCheckBadge
                                visible={selected}
                                color={accentColor}
                                size={18}
                              />
                            </AnimatedScalePressable>
                          );
                        })}
                      </ScrollView>
                    </View>
                  </FadeSlideView>
                </View>
              )}
            </React.Fragment>
          );
        })}
      </View>

      {restantes > 0 && (
        <AnimatedScalePressable
          onPress={handleToggleMostrarTodos}
          scaleTo={0.96}
          style={styles.moreBtn}
        >
          <Text style={[styles.moreText, { color: accentColor }]}>
            {mostrarTodos ? "Ver menos subgrupos" : `+ Mais (${restantes})`}
          </Text>
          <AnimatedChevron open={mostrarTodos} color={accentColor} />
        </AnimatedScalePressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: ARPE_COLORS.textSecondary,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    backgroundColor: ARPE_COLORS.white,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: ARPE_COLORS.textPrimary,
  },
  chipTextActive: {
    color: ARPE_COLORS.white,
  },
  countPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 99,
    backgroundColor: ARPE_COLORS.surfaceMuted,
  },
  countPillActive: {
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  countText: {
    fontSize: 10,
    fontWeight: "800",
    color: ARPE_COLORS.textSecondary,
  },
  countTextActive: {
    color: ARPE_COLORS.white,
  },
  moreBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingVertical: 2,
  },
  moreText: {
    fontSize: 11,
    fontWeight: "800",
  },
  inlineDropdownWrap: {
    width: "100%",
    marginTop: 2,
    marginBottom: 4,
  },
  dropdownBox: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ARPE_COLORS.border,
    backgroundColor: ARPE_COLORS.white,
    padding: 8,
    gap: 6,
    shadowColor: "#071d36",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  dropdownHeader: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: ARPE_COLORS.textMuted,
    paddingHorizontal: 4,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: ARPE_COLORS.border,
  },
  dropdownScroll: {
    maxHeight: 220,
  },
  dropdownContent: {
    gap: 5,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: "#f8fafc",
  },
  optionTextWrap: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: ARPE_COLORS.textPrimary,
    lineHeight: 16,
  },
  optionSubtitle: {
    fontSize: 10,
    fontWeight: "600",
    color: ARPE_COLORS.textMuted,
  },
});
