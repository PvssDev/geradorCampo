import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Camera, Share2, Trash2, X } from "lucide-react-native";
import { GaleriaFotoEntity } from "../../../domain/entities/types";
import { ehUriFotoReal } from "../../../domain/rules/watermarkRules";
import { ARPE_COLORS, getGaleriaFotoTheme } from "../../theme/colors";
import { RADII, SPACING, TOUCH_TARGET_MIN } from "../../theme/tokens";
import {
  AnimatedScalePressable,
  FLUID_EASE,
  NATIVE_DRIVER,
} from "../common/MotionPrimitives";
import { ZoomablePhotoCanvas } from "./ZoomablePhotoCanvas";

export interface FullscreenPhotoSlide {
  readonly id: string;
  readonly badgeLabel: string;
  readonly badgeColor?: string;
  readonly nomeArquivo: string;
  readonly localUri?: string | null;
  readonly subtitle?: string;
  readonly fallbackInfo?: string;
  readonly fallbackBg?: string;
}

interface GaleriaFotoViewerModalProps {
  readonly fotos?: readonly GaleriaFotoEntity[];
  readonly initialFotoId?: string | null;
  readonly slides?: readonly FullscreenPhotoSlide[];
  readonly initialIndex?: number;
  readonly visible?: boolean;
  readonly onClose: () => void;
  readonly onShare?: (foto: GaleriaFotoEntity) => void;
  readonly onRequestDelete?: (foto: GaleriaFotoEntity) => void;
}

export const GaleriaFotoViewerModal: React.FC<GaleriaFotoViewerModalProps> = ({
  fotos = [],
  initialFotoId = null,
  slides: slidesProp,
  initialIndex: initialIndexProp = 0,
  visible: visibleProp,
  onClose,
  onShare,
  onRequestDelete,
}) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  const slides = useMemo<readonly FullscreenPhotoSlide[]>(() => {
    if (slidesProp) return slidesProp;
    return fotos.map((foto) => {
      const isOrphan = foto.vistoriaId === null;
      const theme = getGaleriaFotoTheme(foto);
      return {
        id: foto.id,
        badgeLabel: isOrphan
          ? "Sem vistoria"
          : `${foto.tipoRelatorio} · ${foto.categoriaRelatorio}`,
        badgeColor: theme.primary,
        nomeArquivo: foto.nomeArquivo,
        localUri: foto.localUri,
        subtitle: isOrphan
          ? "Foto sem vistoria vinculada"
          : `${foto.idFiscalizacao} · ${foto.local}`,
        fallbackInfo: `${foto.tamanhoKb} KB · ${foto.capturadaEm} · Pasta privada`,
        fallbackBg: theme.primarySoft,
      };
    });
  }, [slidesProp, fotos]);

  const visible =
    slidesProp !== undefined
      ? Boolean(visibleProp && slides.length > 0)
      : initialFotoId !== null && slides.length > 0;

  const computedInitialIndex = useMemo(() => {
    if (slidesProp !== undefined) {
      return Math.max(0, Math.min(slides.length - 1, initialIndexProp));
    }
    return Math.max(0, fotos.findIndex((f) => f.id === initialFotoId));
  }, [slidesProp, slides.length, initialIndexProp, fotos, initialFotoId]);

  const [rendered, setRendered] = useState(visible);
  const [currentIndex, setCurrentIndex] = useState(computedInitialIndex);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);

  const openAnim = useRef(new Animated.Value(0)).current;
  const chromeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      setCurrentIndex(computedInitialIndex);
      setChromeVisible(true);
      setIsZoomed(false);
      chromeAnim.setValue(1);
      setRendered(true);
      openAnim.setValue(0);
      Animated.timing(openAnim, {
        toValue: 1,
        duration: 240,
        easing: FLUID_EASE,
        useNativeDriver: NATIVE_DRIVER,
      }).start();
      return;
    }

    if (rendered) {
      Animated.timing(openAnim, {
        toValue: 0,
        duration: 175,
        easing: FLUID_EASE,
        useNativeDriver: NATIVE_DRIVER,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [visible, computedInitialIndex, rendered, openAnim, chromeAnim]);

  useEffect(() => {
    Animated.timing(chromeAnim, {
      toValue: chromeVisible ? 1 : 0,
      duration: 220,
      easing: FLUID_EASE,
      useNativeDriver: NATIVE_DRIVER,
    }).start();
  }, [chromeVisible, chromeAnim]);

  if (!rendered || slides.length === 0) return null;

  const safeIndex = Math.min(currentIndex, slides.length - 1);
  const slideAtual = slides[safeIndex];
  const fotoAtual = slidesProp === undefined ? fotos[safeIndex] : undefined;

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIdx = Math.round(e.nativeEvent.contentOffset.x / winWidth);
    if (nextIdx >= 0 && nextIdx < slides.length && nextIdx !== currentIndex) {
      setCurrentIndex(nextIdx);
    }
  };

  const canvasScale = openAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1],
  });
  const topBarY = chromeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-28, 0],
  });
  const bottomBarY = chromeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0],
  });

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: openAnim }]}>
        {/* Carrossel horizontal edge-to-edge (100% largura lateral) */}
        <Animated.View
          style={[styles.carouselWrap, { transform: [{ scale: canvasScale }] }]}
        >
          <FlatList
            data={slides}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            bounces={false}
            overScrollMode="never"
            scrollEnabled={!isZoomed}
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={safeIndex}
            getItemLayout={(_, index) => ({
              length: winWidth,
              offset: winWidth * index,
              index,
            })}
            onMomentumScrollEnd={handleScrollEnd}
            renderItem={({ item }) => {
              const temFotoReal = ehUriFotoReal(item.localUri);
              if (temFotoReal && item.localUri) {
                return (
                  <ZoomablePhotoCanvas
                    uri={item.localUri}
                    width={winWidth}
                    height={winHeight}
                    resetKey={item.id}
                    onSingleTap={() => setChromeVisible((prev) => !prev)}
                    onZoomStateChange={setIsZoomed}
                  />
                );
              }
              return (
                <Pressable
                  onPress={() => setChromeVisible((prev) => !prev)}
                  style={[styles.slide, { width: winWidth, height: winHeight }]}
                  accessibilityRole="button"
                  accessibilityLabel="Alternar modo apenas foto"
                >
                  <View
                    style={[
                      styles.edgeCanvas,
                      {
                        width: winWidth,
                        height: Math.round(winHeight * 0.68),
                        backgroundColor: item.fallbackBg ?? ARPE_COLORS.surfaceMuted,
                      },
                    ]}
                  >
                    <Camera
                      size={72}
                      color={item.badgeColor ?? ARPE_COLORS.navy}
                      strokeWidth={1.5}
                    />
                    <Text
                      style={[
                        styles.canvasFile,
                        { color: item.badgeColor ?? ARPE_COLORS.navy },
                      ]}
                    >
                      {item.nomeArquivo}
                    </Text>
                    <Text style={styles.canvasInfo}>
                      {item.fallbackInfo ?? "Imagem não disponível localmente."}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
          />
        </Animated.View>

        {/* Barra superior flutuante (some suavemente no modo apenas foto) */}
        <Animated.View
          pointerEvents={chromeVisible ? "box-none" : "none"}
          style={[
            styles.topOverlay,
            { opacity: chromeAnim, transform: [{ translateY: topBarY }] },
          ]}
        >
          <SafeAreaView edges={["top"]} style={styles.topBar}>
            <View style={styles.topMeta}>
              <View style={styles.topBadgeRow}>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: slideAtual.badgeColor ?? ARPE_COLORS.navy },
                  ]}
                >
                  <Text style={styles.badgeText}>{slideAtual.badgeLabel}</Text>
                </View>
                <Text style={styles.counterText}>
                  {safeIndex + 1} / {slides.length}
                </Text>
              </View>
              <Text style={styles.fileName} numberOfLines={1}>
                {slideAtual.nomeArquivo}
              </Text>
            </View>

            <AnimatedScalePressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Fechar visualização em tela inteira"
            >
              <X size={20} color={ARPE_COLORS.white} />
            </AnimatedScalePressable>
          </SafeAreaView>
        </Animated.View>

        {/* Barra inferior flutuante (some suavemente no modo apenas foto) */}
        {(slideAtual.subtitle || (fotoAtual && (onShare || onRequestDelete))) && (
          <Animated.View
            pointerEvents={chromeVisible ? "box-none" : "none"}
            style={[
              styles.bottomOverlay,
              { opacity: chromeAnim, transform: [{ translateY: bottomBarY }] },
            ]}
          >
            <SafeAreaView edges={["bottom"]} style={styles.bottomBar}>
              {slideAtual.subtitle ? (
                <Text style={styles.bottomMeta} numberOfLines={1}>
                  {slideAtual.subtitle}
                </Text>
              ) : null}

              {fotoAtual && (onShare || onRequestDelete) && (
                <View style={styles.actionsRow}>
                  {onShare && (
                    <AnimatedScalePressable
                      onPress={() => onShare(fotoAtual)}
                      style={styles.iconBtn}
                      accessibilityRole="button"
                      accessibilityLabel="Compartilhar foto"
                    >
                      <Share2 size={22} color={ARPE_COLORS.white} />
                    </AnimatedScalePressable>
                  )}

                  {onRequestDelete && (
                    <AnimatedScalePressable
                      onPress={() => onRequestDelete(fotoAtual)}
                      style={styles.iconBtn}
                      accessibilityRole="button"
                      accessibilityLabel="Apagar foto"
                    >
                      <Trash2 size={22} color={ARPE_COLORS.white} />
                    </AnimatedScalePressable>
                  )}
                </View>
              )}
            </SafeAreaView>
          </Animated.View>
        )}
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "#000000" },
  carouselWrap: { flex: 1 },
  slide: { alignItems: "center", justifyContent: "center" },
  edgeCanvas: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  canvasFile: { fontSize: 16, fontWeight: "800", textAlign: "center" },
  canvasInfo: {
    fontSize: 12.5,
    color: ARPE_COLORS.textSecondary,
    textAlign: "center",
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.58)",
  },
  topBar: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  topMeta: { flex: 1, gap: 4 },
  topBadgeRow: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: ARPE_COLORS.white },
  counterText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "rgba(255,255,255,0.75)",
  },
  fileName: { fontSize: 13.5, fontWeight: "700", color: ARPE_COLORS.white },
  closeBtn: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    borderRadius: RADII.pill,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.58)",
  },
  bottomBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: SPACING.xs,
  },
  bottomMeta: {
    fontSize: 12,
    color: "rgba(255,255,255,0.78)",
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xxl,
  },
  iconBtn: {
    width: TOUCH_TARGET_MIN + 4,
    height: TOUCH_TARGET_MIN + 4,
    alignItems: "center",
    justifyContent: "center",
  },
});
