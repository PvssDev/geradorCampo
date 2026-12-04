import {
  AppNotification,
  contarNotificacoesNaoLidas,
  mesclarNotificacoes,
} from "../../src/domain/rules/notificationRules";

describe("notificationRules", () => {
  it("deduplica por id, ordena mais recentes primeiro e identifica apenas as novas", () => {
    const existentes: AppNotification[] = [
      {
        id: "n1",
        tipo: "vistoria",
        titulo: "Nova vistoria",
        mensagem: "@ana enviou CRA",
        criadoEm: "2026-12-01T10:00:00Z",
        lida: true,
      },
    ];
    const recebidas: AppNotification[] = [
      {
        id: "n1",
        tipo: "vistoria",
        titulo: "Nova vistoria",
        mensagem: "@ana enviou CRA",
        criadoEm: "2026-12-01T10:00:00Z",
        lida: false,
      },
      {
        id: "n2",
        tipo: "solicitacao",
        titulo: "Nova conta",
        mensagem: "@joao pediu acesso",
        criadoEm: "2026-12-01T11:00:00Z",
        lida: false,
      },
    ];

    const res = mesclarNotificacoes(existentes, recebidas);
    expect(res.novasNaoLidas.map((n) => n.id)).toEqual(["n2"]);
    expect(res.lista.map((n) => n.id)).toEqual(["n2", "n1"]);
    expect(res.lista[1].lida).toBe(true);
    expect(contarNotificacoesNaoLidas(res.lista)).toBe(1);
  });
});
