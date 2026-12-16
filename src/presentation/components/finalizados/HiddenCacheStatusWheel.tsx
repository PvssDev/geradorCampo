import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Check } from "lucide-react-native";
import { useHiddenCacheStore } from "../../../application/store/useHiddenCacheStore";
import { toast } from "../../../application/store/useToastStore";
import { NUVEM_EM_MANUTENCAO } from "../../../domain/config/appReleaseInfo";
import { HiddenCacheWheelStatus } from "../../../domain/rules/monitoringRules";
import { AnimatedScalePressable, NATIVE_DRIVER } from "../common/MotionPrimitives";

const SIZE = 24;
const STROKE = 2.2;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const STATUS_LABEL: Readonly<Record<HiddenCacheWheelStatus, string>> = {
  zerada: "Nenhuma vistoria em cache oculto",
  atualizando: "Atualizando cache oculto...",
  incompleta: "Cache oculto incompleto",
  nao_atualizando: "Sem acesso à internet",
  completa: "Cache oculto 100% atualizado",
};

function formatarUltimaAtualizacao(iso: string | null): string {
  if (!iso) return "nenhuma atualização registrada ainda";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "data indisponível";
  const data = dt.toLocaleDateString("pt-BR");
  const hora = dt.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${data} às ${hora}`;
}

export const HiddenCacheStatusWheel: React.FC = () => {
  const itens = useHiddenCacheStore((s) => s.itens);
  const atualizando = useHiddenCacheStore((s) => s.atualizando);
  const online = useHiddenCacheStore((s) => s.online);
  const ultimaAtualizacaoIso = useHiddenCacheStore((s) => s.ultimaAtualizacaoIso);
  const obterEstadoRoda = useHiddenCacheStore((s) => s.obterEstadoRoda);
  const verificarEAtualizarCacheSeMudou = useHiddenCacheStore(
    (s) => s.verificarEAtualizarCacheSeMudou
  );

  const { status, progresso } = obterEstadoRoda();
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status !== "atualizando") {
      spinAnim.stopAnimation();
      spinAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: NATIVE_DRIVER,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [status, spinAnim]);

  const rotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const strokeColor =
    status === "completa"
      ? "#16a34a"
      : status === "atualizando"
      ? "#2563eb"
      : status === "incompleta" || status === "nao_atualizando"
      ? "#d97706"
      : "#94a3b8";

  const strokeDashoffset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progresso)));

  const handlePress = async () => {
    if (NUVEM_EM_MANUTENCAO) {
      toast.info(
        "Nuvem em manutenção",
        "Nenhuma requisição está sendo feita no momento."
      );
      return;
    }
    if (!online || status === "nao_atualizando") {
      toast.info(
        "Sem acesso à internet",
        `Última atualização do cache: ${formatarUltimaAtualizacao(ultimaAtualizacaoIso)}.`
      );
      return;
    }
    if (atualizando) return;
    const resultado = await verificarEAtualizarCacheSeMudou();
    if (resultado === "sem_mudanca") {
      toast.info(
        "Cache já atualizado",
        `Nenhuma mudança na nuvem · ${itens.length} vistorias em cache.`
      );
    } else if (resultado === "atualizado") {
      const totalAtual = useHiddenCacheStore.getState().itens.length;
      toast.success(
        "Cache atualizado",
        `${totalAtual} vistorias fechadas disponíveis offline.`
      );
    }
  };

  return (
    <AnimatedScalePressable
      onPress={handlePress}
      style={styles.wrap}
      accessibilityRole="button"
      accessibilityLabel={STATUS_LABEL[status]}
    >
      <View style={styles.wheelBox}>
        <Animated.View
          style={status === "atualizando" ? { transform: [{ rotate }] } : undefined}
        >
          <Svg width={SIZE} height={SIZE}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={status === "nao_atualizando" ? "#fde68a" : "#e2e8f0"}
              strokeWidth={STROKE}
              fill="transparent"
            />
            {status !== "zerada" && (
              <Circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={strokeColor}
                strokeWidth={STROKE}
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={
                  status === "atualizando"
                    ? CIRCUMFERENCE * 0.35
                    : status === "nao_atualizando"
                    ? 0
                    : strokeDashoffset
                }
                strokeLinecap="round"
                rotation="-90"
                origin={`${SIZE / 2}, ${SIZE / 2}`}
                fill="transparent"
              />
            )}
          </Svg>
        </Animated.View>

        <View style={styles.centerOverlay} pointerEvents="none">
          {status === "completa" ? (
            <Check size={12} color="#16a34a" strokeWidth={2.8} />
          ) : status === "nao_atualizando" ? (
            <Text style={styles.alertBang}>!</Text>
          ) : null}
        </View>
      </View>
    </AnimatedScalePressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  wheelBox: {
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  centerOverlay: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  alertBang: {
    fontSize: 13,
    fontWeight: "900",
    color: "#d97706",
    lineHeight: 14,
  },
});
