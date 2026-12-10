import React, { useMemo, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { ChevronRight } from "lucide-react-native";
import { ARPE_COLORS } from "../../theme/colors";
import {
  SOCICAM_GRUPOS_PAIS,
  limparPrefixoNumericoSubgrupo,
} from "../../../domain/config/socicamNcsPadrao";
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

const TOLERANCIA_MESMA_LINHA_PX = 12;

export const SocicamSubgrupoSelector: React.FC<
  SocicamSubgrupoSelectorProps
> = ({ values, onToggle, accentColor }) => {
  const [grupoPaiAberto, setGrupoPaiAberto] = useState<string | null>(null);
  const [subgrupoAberto, setSubgrupoAberto] = useState<string | null>(null);
  const [chipYs, setChipYs] = useState<Readonly<Record<string, number>>>({});

  const grupoPaiSelecionado = grupoPaiAberto
    ? SOCICAM_GRUPOS_PAIS.find((g) => g.nome === grupoPaiAberto) || null
    : null;

  const subgrupoSelecionado =
    grupoPaiSelecionado && grupoPaiSelecionado.semSubgrupos
      ? grupoPaiSelecionado.subgrupos[0] || null
      : grupoPaiSelecionado && subgrupoAberto
        ? grupoPaiSelecionado.subgrupos.find(
            (s) => s.subgrupo === subgrupoAberto
          ) || null
        : null;

  const insertAfterGrupoPai = useMemo(() => {
    if (!grupoPaiSelecionado) return null;
    const yAlvo = chipYs[grupoPaiSelecionado.nome];
    if (yAlvo === undefined) return grupoPaiSelecionado.nome;

    let ultimoNaLinha = grupoPaiSelecionado.nome;
    for (const g of SOCICAM_GRUPOS_PAIS) {
      const yg = chipYs[g.nome];
      if (yg !== undefined && Math.abs(yg - yAlvo) <= TOLERANCIA_MESMA_LINHA_PX) {
        ultimoNaLinha = g.nome;
      }
    }
    return ultimoNaLinha;
  }, [grupoPaiSelecionado, chipYs]);

  const animarLayout = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        220,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.opacity
      )
    );
  };

  const handleToggleGrupoPai = (nomeGrupoPai: string) => {
    animarLayout();
    setSubgrupoAberto(null);
    setGrupoPaiAberto((prev) => (prev === nomeGrupoPai ? null : nomeGrupoPai));
  };

  const handleSelecionarSubgrupo = (subgrupo: string) => {
    animarLayout();
    setSubgrupoAberto(subgrupo);
  };

  const handleVoltarParaSubgrupos = () => {
    animarLayout();
    setSubgrupoAberto(null);
  };

  const handleChipLayout = (nomeGrupoPai: string, y: number) => {
    setChipYs((prev) => {
      const atual = prev[nomeGrupoPai];
      if (atual !== undefined && Math.abs(atual - y) < 2) return prev;
      return { ...prev, [nomeGrupoPai]: y };
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>IRREGULARIDADES DO TERMINAL (SOCICAM)</Text>

      <View style={styles.chipsWrap}>
        {SOCICAM_GRUPOS_PAIS.map((grupoPai) => {
          const aberto = grupoPaiAberto === grupoPai.nome;
          const totalNcs = grupoPai.subgrupos.reduce(
            (acc, sub) => acc + sub.ncs.length,
            0
          );
          const qtdSelecionadas = grupoPai.subgrupos.reduce(
            (acc, sub) =>
              acc + sub.ncs.filter((n) => values.includes(n.texto)).length,
            0
          );

          return (
            <React.Fragment key={grupoPai.nome}>
              <View
                onLayout={(e) =>
                  handleChipLayout(grupoPai.nome, e.nativeEvent.layout.y)
                }
              >
                <AnimatedScalePressable
                  onPress={() => handleToggleGrupoPai(grupoPai.nome)}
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
                    {grupoPai.nome}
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
                        ? `${qtdSelecionadas}/${totalNcs}`
                        : totalNcs}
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

              {grupoPaiSelecionado && insertAfterGrupoPai === grupoPai.nome && (
                <View style={styles.inlineDropdownWrap}>
                  <FadeSlideView
                    animKey={`${grupoPaiSelecionado.nome}-${subgrupoSelecionado?.subgrupo ?? "sub"}`}
                    duration={200}
                    distance={-6}
                  >
                    <View style={styles.dropdownBox}>
                      <View style={styles.breadcrumbRow}>
                        {subgrupoSelecionado &&
                        !grupoPaiSelecionado.semSubgrupos ? (
                          <>
                            <Pressable
                              onPress={handleVoltarParaSubgrupos}
                              hitSlop={6}
                            >
                              <Text
                                style={[
                                  styles.breadcrumbLink,
                                  { color: accentColor },
                                ]}
                              >
                                {grupoPaiSelecionado.nome}
                              </Text>
                            </Pressable>
                            <ChevronRight
                              size={12}
                              color={ARPE_COLORS.textMuted}
                            />
                            <Text
                              style={styles.breadcrumbCurrent}
                              numberOfLines={1}
                            >
                              {limparPrefixoNumericoSubgrupo(
                                subgrupoSelecionado.subgrupo
                              )}
                            </Text>
                          </>
                        ) : (
                          <Text style={styles.breadcrumbCurrent}>
                            {grupoPaiSelecionado.nome} ·{" "}
                            {grupoPaiSelecionado.semSubgrupos
                              ? "Não Conformidades Padrão"
                              : "Escolha o Subgrupo"}
                          </Text>
                        )}
                      </View>

                      <ScrollView
                        nestedScrollEnabled
                        style={styles.dropdownScroll}
                        contentContainerStyle={styles.dropdownContent}
                      >
                        {subgrupoSelecionado
                          ? subgrupoSelecionado.ncs.map((nc) => {
                              const selected = values.includes(nc.texto);
                              const meta = [
                                nc.criticidade,
                                nc.referencia ? `Ref. ${nc.referencia}` : "",
                              ]
                                .filter(Boolean)
                                .join(" · ");

                              return (
                                <AnimatedScalePressable
                                  key={`${subgrupoSelecionado.subgrupo}_${nc.texto}`}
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
                            })
                          : grupoPaiSelecionado.subgrupos.map((sub) => {
                              const qtdSub = sub.ncs.filter((n) =>
                                values.includes(n.texto)
                              ).length;

                              return (
                                <AnimatedScalePressable
                                  key={sub.subgrupo}
                                  onPress={() =>
                                    handleSelecionarSubgrupo(sub.subgrupo)
                                  }
                                  scaleTo={0.985}
                                  style={[
                                    styles.optionItem,
                                    qtdSub > 0 && {
                                      backgroundColor: `${accentColor}10`,
                                      borderColor: `${accentColor}33`,
                                    },
                                  ]}
                                >
                                  <View style={styles.optionTextWrap}>
                                    <Text
                                      style={[
                                        styles.subgrupoTitle,
                                        qtdSub > 0 && { color: accentColor },
                                      ]}
                                    >
                                      {limparPrefixoNumericoSubgrupo(
                                        sub.subgrupo
                                      )}
                                    </Text>
                                    <Text style={styles.optionSubtitle}>
                                      {qtdSub > 0
                                        ? `${qtdSub}/${sub.ncs.length} selecionada(s)`
                                        : `${sub.ncs.length} item(ns)`}
                                    </Text>
                                  </View>
                                  <ChevronRight
                                    size={16}
                                    color={
                                      qtdSub > 0
                                        ? accentColor
                                        : ARPE_COLORS.textMuted
                                    }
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
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 4,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: ARPE_COLORS.border,
  },
  breadcrumbLink: {
    fontSize: 10.5,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  breadcrumbCurrent: {
    flex: 1,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: ARPE_COLORS.textMuted,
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
  subgrupoTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: ARPE_COLORS.textPrimary,
    lineHeight: 16,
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
