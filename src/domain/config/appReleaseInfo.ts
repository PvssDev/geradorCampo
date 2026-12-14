export interface ReleaseNoteEntry {
  readonly versao: string;
  readonly data: string;
  readonly resumo: string;
  readonly adicionado: readonly string[];
  readonly modificado: readonly string[];
  readonly removido: readonly string[];
}

export const APP_VERSION = "1.2.2";

export const APP_RELEASE_NOTES: readonly ReleaseNoteEntry[] = [
  {
    versao: APP_VERSION,
    data: "14/12/2026",
    resumo:
      "Nesta atualização aprimoramos a entrega de notificações mesmo com o aplicativo fechado há bastante tempo e reforçamos o registro automático de alertas ao reconectar à internet.",
    adicionado: [
      "Suporte a aviso remoto de nova atualização disponível diretamente na barra de notificações, mesmo com o aplicativo fechado.",
    ],
    modificado: [
      "Envio de notificações com prioridade alta para evitar retenção pelo modo de economia de bateria do Android.",
      "Reenvio automático do registro de notificações quando o aparelho recupera a conexão ou retorna ao aplicativo.",
    ],
    removido: [],
  },
  {
    versao: "1.2.1",
    data: "10/12/2026",
    resumo:
      "Nesta atualização organizamos a seleção de irregularidades da SOCICAM por grupos pais, aprimoramos o monitoramento com base nas vistorias fechadas e tornamos a visualização de fotos mais fluida.",
    adicionado: [
      "Grupos pais na seleção da SOCICAM (Estrutura Física, Acessibilidade, Sistemas Técnicos, Saneamento, Segurança Operacional e Outros) para localizar ocorrências com mais agilidade.",
      "Seleção de vistorias fechadas como base para monitoramento em campo, com cache oculto automático e indicador de status.",
      "Exibição da versão atual do aplicativo na tela de login e no perfil, com acesso às notas de atualização.",
    ],
    modificado: [
      "Visualizador em tela cheia unificado ao padrão da galeria, permitindo deslizar entre a foto anterior e a foto atual.",
      "Exibição das irregularidades selecionadas na SOCICAM ajustada para mostrar apenas o texto da ocorrência sem duplicação.",
      "Identificação completa de todas as não conformidades da base de monitoramento, inclusive itens marcados como Sanada.",
    ],
    removido: [
      "Contadores numéricos ao lado das abas Local e Nuvem na tela de Finalizados.",
      "Avisos repetitivos de confirmação ao salvar ocorrências e rascunhos em campo.",
      "Botão de modo offline na aba Nuvem e campos redundantes (pista, trecho, direção e codificação) na comparação de monitoramento.",
    ],
  },
];
