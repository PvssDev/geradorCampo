import {
  calcularEstadoRodaCache,
  CloudMirrorVistoriaItem,
  organizarGavetasPorConcessao,
} from "../../src/domain/rules/monitoringRules";

const BASE_ITEM: CloudMirrorVistoriaItem = {
  id: "v1",
  idFiscalizacao: "CRA-2025-002",
  concessao: "CRA",
  modalidade: "Fiscalização",
  statusHandoff: "aguardando_web",
  ano: "2025",
  numeroSequencial: "002",
  fiscalizacaoOrigem: "2025-002",
  ciclo: 0,
  local: "PE-009",
  dataVistoria: "2025-05-01",
  autorUsuario: "ana",
  autorNome: "Ana",
  atualizadoEm: "2025-05-01T10:00:00Z",
  ncs: [],
};

describe("monitoringRules — Gavetas e Roda de Cache Oculto", () => {
  it("organiza gavetas apenas da concessão selecionada por Ano/001 e Origem/Ciclo", () => {
    const itens: CloudMirrorVistoriaItem[] = [
      BASE_ITEM,
      { ...BASE_ITEM, id: "v2", idFiscalizacao: "CRA-2025-001", numeroSequencial: "001" },
      { ...BASE_ITEM, id: "v3", concessao: "CRC", idFiscalizacao: "CRC-2025-001" },
      {
        ...BASE_ITEM,
        id: "m2",
        idFiscalizacao: "CRA-2024-001-MON-2",
        modalidade: "Monitoramento",
        ano: "2024",
        fiscalizacaoOrigem: "2024-001",
        ciclo: 2,
      },
      {
        ...BASE_ITEM,
        id: "m1",
        idFiscalizacao: "CRA-2024-001-MON-1",
        modalidade: "Monitoramento",
        ano: "2024",
        fiscalizacaoOrigem: "2024-001",
        ciclo: 1,
      },
    ];

    const gavetas = organizarGavetasPorConcessao(itens, "CRA");
    expect(gavetas.anosFiscalizacao).toHaveLength(1);
    expect(gavetas.anosFiscalizacao[0].ano).toBe("2025");
    expect(gavetas.anosFiscalizacao[0].itens.map((x) => x.numeroSequencial)).toEqual([
      "001",
      "002",
    ]);
    expect(gavetas.origensMonitoramento).toHaveLength(1);
    expect(gavetas.origensMonitoramento[0].ciclos.map((c) => c.ciclo)).toEqual([1, 2]);
  });

  it("calcula todos os 5 estados da roda de cache oculto", () => {
    expect(
      calcularEstadoRodaCache({ totalNuvem: 5, totalCacheLocal: 0, atualizando: false, online: true }).status
    ).toBe("zerada");
    expect(
      calcularEstadoRodaCache({ totalNuvem: 5, totalCacheLocal: 2, atualizando: true, online: true }).status
    ).toBe("atualizando");
    expect(
      calcularEstadoRodaCache({ totalNuvem: 5, totalCacheLocal: 2, atualizando: false, online: true }).status
    ).toBe("incompleta");
    expect(
      calcularEstadoRodaCache({ totalNuvem: 5, totalCacheLocal: 2, atualizando: false, online: false }).status
    ).toBe("nao_atualizando");
    expect(
      calcularEstadoRodaCache({ totalNuvem: 5, totalCacheLocal: 5, atualizando: false, online: true }).status
    ).toBe("completa");
  });
});
