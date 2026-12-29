export interface ReleaseNoteEntry {
  readonly versao: string;
  readonly data: string;
  readonly resumo: string;
  readonly adicionado: readonly string[];
  readonly modificado: readonly string[];
  readonly removido: readonly string[];
}

export const APP_VERSION = "1.2.5.4";
export const NUVEM_EM_MANUTENCAO = false;

export const APP_RELEASE_NOTES: readonly ReleaseNoteEntry[] = [
  {
    versao: APP_VERSION,
    data: "15/12/2026",
    resumo:
      "Agora a lista de responsáveis e coordenadores é sincronizada pela nuvem com o site, mantendo uma cópia offline no celular.",
    adicionado: [
      "Sincronização automática da lista de responsáveis e coordenadores com o sistema web.",
    ],
    modificado: [
      "Novos responsáveis cadastrados no site passam a aparecer no aplicativo ao conectar à internet.",
    ],
    removido: [],
  },
  {
    versao: "1.2.4",
    data: "14/12/2026",
    resumo:
      "Ajuste para evitar avisos repetidos de atualização ao abrir o aplicativo após já ter recebido a notificação no celular.",
    adicionado: [],
    modificado: [
      "Ao abrir o aplicativo com uma atualização pronta, aparece apenas o aviso para reiniciar e aplicar, sem duplicar a notificação.",
    ],
    removido: [],
  },
  {
    versao: "1.2.3",
    data: "14/12/2026",
    resumo:
      "Melhorias gerais na entrega de avisos e notas de atualização mais diretas para facilitar o uso em campo.",
    adicionado: [
      "Aviso automático quando houver uma nova atualização pronta para o aplicativo.",
    ],
    modificado: [
      "Entrega mais rápida dos alertas mesmo quando o aplicativo estiver fechado.",
      "Textos das novidades simplificados para leitura rápida.",
    ],
    removido: [],
  },
  {
    versao: "1.2.2",
    data: "14/12/2026",
    resumo:
      "Ajustes para manter os alertas funcionando corretamente após o aparelho ficar um tempo sem uso ou sem internet.",
    adicionado: [
      "Aviso de nova versão do aplicativo diretamente nas notificações do celular.",
    ],
    modificado: [
      "Reconexão automática dos alertas assim que o aparelho volta a ter sinal.",
    ],
    removido: [],
  },
  {
    versao: "1.2.1",
    data: "10/12/2026",
    resumo:
      "Organizamos as irregularidades da SOCICAM por categorias, ajustamos o monitoramento pelas vistorias fechadas e melhoramos a visualização das fotos.",
    adicionado: [
      "Categorias principais na seleção de irregularidades da SOCICAM para achar os itens mais rápido.",
      "Escolha de vistorias fechadas como base para realizar novos monitoramentos.",
      "Número da versão visível na tela de entrada e no perfil, com acesso às novidades.",
    ],
    modificado: [
      "Visualização de fotos em tela cheia com deslize entre a foto anterior e a foto atual.",
      "Correção na lista da SOCICAM para não repetir o nome da irregularidade selecionada.",
      "Exibição completa de todas as não conformidades da vistoria anterior no monitoramento.",
    ],
    removido: [
      "Números extras ao lado das abas Local e Nuvem em Finalizados.",
      "Avisos repetidos na tela toda vez que uma ocorrência é salva.",
      "Campos repetidos durante a comparação de fotos no monitoramento.",
    ],
  },
];
