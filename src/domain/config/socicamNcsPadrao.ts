export interface SocicamNcPadraoItem {
  readonly texto: string;
  readonly referencia: string;
  readonly criticidade: string;
}

export interface SocicamSubgrupoNcs {
  readonly subgrupo: string;
  readonly labelCurto: string;
  readonly ncs: readonly SocicamNcPadraoItem[];
}

export const SOCICAM_SUBGRUPOS_NCS: readonly SocicamSubgrupoNcs[] = [
  {
    "subgrupo": "1.1 Rede Contra Incêndio",
    "labelCurto": "Rede Incêndio",
    "ncs": [
      {
        "texto": "Ausência de Auto de Vistoria do Corpo de Bombeiros (AVCB) válido.",
        "referencia": "1.A.11",
        "criticidade": "Grave"
      },
      {
        "texto": "Hidrantes externos ou internos sem pressão.",
        "referencia": "1.A.10",
        "criticidade": "Grave"
      },
      {
        "texto": "Hidrante com mangueira danificada, incompleta ou sem esguicho.",
        "referencia": "1.A.11",
        "criticidade": "Grave"
      },
      {
        "texto": "Extintores vencidos ou ausentes.",
        "referencia": "1.A.11",
        "criticidade": "Crítico"
      },
      {
        "texto": "Extintores com tipo inadequado para o risco.",
        "referencia": "1.A.11.2",
        "criticidade": "Crítico"
      },
      {
        "texto": "Instalação de extintores de incêndio em desacordo com as normas da ABNT.",
        "referencia": "1.B.4.6.2",
        "criticidade": "Crítico"
      },
      {
        "texto": "Sistema de alarme contra incêndio (sonoro/visual) com falhas.",
        "referencia": "1.A.11.1",
        "criticidade": "Grave"
      },
      {
        "texto": "Ausência de detectores de fumaça em áreas críticas.",
        "referencia": "1.A.11",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.1 Coberturas e teto",
    "labelCurto": "Coberturas",
    "ncs": [
      {
        "texto": "Corrosão em estruturas metálicas.",
        "referencia": "1.A.1.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Telha estrutura com trinca ou quebrada.",
        "referencia": "1.A.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Cobertura com desgaste (buracos, fissuras, etc).",
        "referencia": "1.A.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Cobertura com peças soltas ou risco de desprendimento.",
        "referencia": "1.A.1",
        "criticidade": "Grave"
      },
      {
        "texto": "Infiltrações no teto.",
        "referencia": "1.B.1.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Rachaduras ou trincas no teto.",
        "referencia": "1.B.1.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Pintura desgastada no teto (interior dos edfícios)",
        "referencia": "1.B.1.2",
        "criticidade": "Leve"
      }
    ]
  },
  {
    "subgrupo": "3.4 Sistema de controle e informações ao usuário",
    "labelCurto": "Info. Usuário",
    "ncs": [
      {
        "texto": "Placas de informação ao usuário desatualizadas (ilegível, desgastada).",
        "referencia": "1.B.5",
        "criticidade": "Moderada"
      },
      {
        "texto": "Painéis eletrônicos quebrados ou com falhas.",
        "referencia": "1.B.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Informações de horários de ônibus ausentes ou inconsistentes.",
        "referencia": "1.B.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Numeração de plataformas apagada, confusa ou ausente.",
        "referencia": "1.B.5.2",
        "criticidade": "Grave"
      },
      {
        "texto": "Sinalização horizontal e vertical insuficiente ou inexistente.",
        "referencia": "1.B.5.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Acúmulo de veículos impedindo circulação.",
        "referencia": "1.B.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Falta de controle de acesso a plataformas.",
        "referencia": "1.B.5",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "4.2 Instalações elétricas normal e de emergência",
    "labelCurto": "Elétrica/Emerg.",
    "ncs": [
      {
        "texto": "Iluminação de emergência insuficiente ou inoperante.",
        "referencia": "1.B.4.2",
        "criticidade": "Grave"
      },
      {
        "texto": "Painéis elétricos sem proteção ou com fiação exposta.",
        "referencia": "1.B.4.2",
        "criticidade": "Grave"
      },
      {
        "texto": "Painéis elétricos abertos ou sem identificação.",
        "referencia": "1.B.4.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Fiação exposta, improvisada ou danificada.",
        "referencia": "1.B.4.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Iluminação insuficiente nas plataformas, salas de embarque e acessos.",
        "referencia": "1.B.4.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Luminárias inoperantes em áreas críticas (banheiro, rampa, escada).",
        "referencia": "1.B.4.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Falta de iluminação de emergência em locais obrigatórios.",
        "referencia": "1.B.4.2",
        "criticidade": "Moderada"
      }
    ]
  },
  {
    "subgrupo": "3.2 Acessos e Circulação (área externa)",
    "labelCurto": "Acessos Ext.",
    "ncs": [
      {
        "texto": "Desníveis (meio-fio) com pintura desgastada ou sem sinalização.",
        "referencia": "1.A.5",
        "criticidade": "Moderada"
      },
      {
        "texto": "Ausência de faixa de pedestre, lombadas ou sinalização.",
        "referencia": "1.A.5.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Estacionamento sem marcação ou fora do padrão.",
        "referencia": "1.A.5",
        "criticidade": "Moderada"
      },
      {
        "texto": "Rampas fora da inclinação normativa (NBR 9050).",
        "referencia": "1.A.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Falta de manutenção (ou ausência) de sinalização tátil (NBR 9050) e visual.",
        "referencia": "1.A.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Falta de vagas reservadas para PCD ou vaga sem dimensão regulamentar no estacionamento (NBR 9050).",
        "referencia": "1.A.5",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "4.4 Comunicação, planta telefônica, monitoração e CFTV",
    "labelCurto": "Comunicação/CFTV",
    "ncs": [
      {
        "texto": "Falta de áudio/vídeo nos painéis de informação.",
        "referencia": "1.B.4.4",
        "criticidade": "Grave"
      },
      {
        "texto": "Painéis de informação inoperantes.",
        "referencia": "1.B.4.4",
        "criticidade": "Crítico"
      },
      {
        "texto": "Áreas criticas sem cobertura de câmeras de vigilância.",
        "referencia": "1.B.4.4",
        "criticidade": "Grave"
      },
      {
        "texto": "Monitoramento por CFTV insuficiente (Câmeras com ângulo ruim, inoperantes ou sem gravação).",
        "referencia": "1.B.4.4",
        "criticidade": "Grave"
      },
      {
        "texto": "Roteadores expostos ou sem proteção.",
        "referencia": "1.B.4.4",
        "criticidade": "Grave"
      },
      {
        "texto": "Sistema de som inoperante ou inaudível.",
        "referencia": "1.B.4.4",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "3.1 Instalações sanitárias",
    "labelCurto": "Inst. Sanitárias",
    "ncs": [
      {
        "texto": "Sanitários danificados ou sem manutenção",
        "referencia": "1.B.4.1",
        "criticidade": "Grave"
      },
      {
        "texto": "Sanitários sujos ou sem abastecimento de água.",
        "referencia": "1.B.4.1",
        "criticidade": "Crítico"
      },
      {
        "texto": "Banheiro acessível fora das normas da ABNT 9040 (sem barras, espaço de giro insuficiente ou louças inadequadas).",
        "referencia": "1.B.4.1",
        "criticidade": "Crítico"
      },
      {
        "texto": "Sanitários sujos ou sem materiais (sabonete, papel, etc.).",
        "referencia": "1.B.4.1.3",
        "criticidade": "Crítico"
      },
      {
        "texto": "Espelho Oxidado",
        "referencia": "1.B.4.1.3",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.2 Fachadas e Muros",
    "labelCurto": "Fachadas/Muros",
    "ncs": [
      {
        "texto": "Fachada ou muro com revestimento ou pintura desgastados",
        "referencia": "1.A.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Vidraça de Fachada suja, quebrada ou ausente",
        "referencia": "1.A.2",
        "criticidade": "Leve"
      },
      {
        "texto": "Infiltrações nas colunas ou revestimentos (fachada).",
        "referencia": "1.A.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Pintura desgastada de muros (interior dos edfícios)",
        "referencia": "1.B.2.2",
        "criticidade": "Leve"
      }
    ]
  },
  {
    "subgrupo": "2.3 Pavimento/Piso",
    "labelCurto": "Pavimento/Piso",
    "ncs": [
      {
        "texto": "Desgaste ou má conservação de pisos.",
        "referencia": "1.B.3",
        "criticidade": "Grave"
      },
      {
        "texto": "Pavimento com buracos ou irregularidades.",
        "referencia": "1.A.3.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Desgaste do pavimento e/ou afundamentos e/ou pavimento desagregando",
        "referencia": "1.A.3.2",
        "criticidade": "Moderada"
      },
      {
        "texto": "Piso/pavimento da plataforma com trincas e fissuras.",
        "referencia": "1.A.3",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.10 Coleta de Resíduos",
    "labelCurto": "Resíduos",
    "ncs": [
      {
        "texto": "Presença de entulho ou resto de obra",
        "referencia": "1.A.13",
        "criticidade": "Grave"
      },
      {
        "texto": "Acúmulo de lixo ou ausência de coleta regular.",
        "referencia": "1.A.13.1",
        "criticidade": "Moderada"
      },
      {
        "texto": "Abrigo de resíduos inadequado, sem piso ou tampa.",
        "referencia": "1.A.13.1",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.5 Revestimento",
    "labelCurto": "Revestimento",
    "ncs": [
      {
        "texto": "Deslocamento de revestimentos.",
        "referencia": "1.B.2.4",
        "criticidade": "Moderada"
      },
      {
        "texto": "Desgaste do Revestimento. (Pilares, Vigas, Paredes, etc.)",
        "referencia": "1.B.2.4",
        "criticidade": "Moderada"
      },
      {
        "texto": "Revestimento deteriorado com ferragem com exposta.",
        "referencia": "1.B.2.4",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.6 Acessos e circulação interna",
    "labelCurto": "Acessos Int.",
    "ncs": [
      {
        "texto": "Oxidação dos corrimãos e gradis",
        "referencia": "1.B.2.4",
        "criticidade": "Grave"
      },
      {
        "texto": "Vidraças precisando de limpeza",
        "referencia": "1.B.2.5",
        "criticidade": "Grave"
      },
      {
        "texto": "Portas, janelas e/ou grades internas danificadas.",
        "referencia": "1.B.2.5",
        "criticidade": "Leve"
      }
    ]
  },
  {
    "subgrupo": "4.3 Instalações Sanitárias Exteriores (Esgoto)",
    "labelCurto": "Esgoto Ext.",
    "ncs": [
      {
        "texto": "Falta de manutenção da rede de esgoto.",
        "referencia": "1.A.8.2",
        "criticidade": "Grave"
      },
      {
        "texto": "Mau cheiro em instalações sanitárias.",
        "referencia": "1.A.8.2",
        "criticidade": "Grave"
      },
      {
        "texto": "Descarga irregular de esgoto ou efluentes.",
        "referencia": "1.A.8.2",
        "criticidade": "Crítico"
      }
    ]
  },
  {
    "subgrupo": "6.1 Gestão do Terminal Concedido",
    "labelCurto": "Gestão Terminal",
    "ncs": [
      {
        "texto": "Ausência de responsávelou encarregado da Concessionária no Terminal.",
        "referencia": "Anexo VI",
        "criticidade": "Grave"
      },
      {
        "texto": "Falta de registro de manutenção preventiva no Terminal.",
        "referencia": "Anexo VI",
        "criticidade": "Grave"
      },
      {
        "texto": "Indicadores operacionais não monitorados pela Concessionária.",
        "referencia": "Anexo VI",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "1.2 Sistema de controle e informações ao usuário",
    "labelCurto": "Sist. Controle",
    "ncs": [
      {
        "texto": "Sinalização de rotas de fuga inadequada ou ausente.",
        "referencia": "1.B.4.6",
        "criticidade": "Moderada"
      },
      {
        "texto": "Sinalização de segurança não atende aos padrões da ABNT (NBR 13434).",
        "referencia": "1.B.4.6",
        "criticidade": "Moderada"
      }
    ]
  },
  {
    "subgrupo": "2.4 Manutenção de jardins",
    "labelCurto": "Jardins",
    "ncs": [
      {
        "texto": "Presença de pragas (baratas, pombos, roedores).",
        "referencia": "1.A.4.6",
        "criticidade": "Grave"
      },
      {
        "texto": "Áreas externas com vegetação mato alto.",
        "referencia": "1.A.4.1",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "2.9 Águas chuva e de superfície",
    "labelCurto": "Águas Chuva",
    "ncs": [
      {
        "texto": "Poças de água acumulada.",
        "referencia": "1.A.12",
        "criticidade": "Grave"
      },
      {
        "texto": "Bueiros (canaletas, câmaras, valetas, etc.) obstruídos.",
        "referencia": "1.A.12",
        "criticidade": "Grave"
      }
    ]
  },
  {
    "subgrupo": "3.3 Instalação de climatização/exaustores",
    "labelCurto": "Climatização",
    "ncs": [
      {
        "texto": "Salas de espera sem climatização ou ventilação inadequada.",
        "referencia": "1.B.4.3",
        "criticidade": "Moderada"
      },
      {
        "texto": "Ar-condicionado com filtro sem manutenção.",
        "referencia": "1.B.4.3",
        "criticidade": "Leve"
      }
    ]
  },
  {
    "subgrupo": "Outros",
    "labelCurto": "Outros",
    "ncs": [
      {
        "texto": "Ausência de laudo para sistema de proteção contra descargas elétricas (SPDA)",
        "referencia": "1.A.9",
        "criticidade": "Crítico"
      },
      {
        "texto": "Iluminação externa deficitária.",
        "referencia": "1.A.6",
        "criticidade": "Grave"
      },
      {
        "texto": "Mobiliário danificado (bancos, cadeiras, balcões, Portas).",
        "referencia": "1.B.6",
        "criticidade": "Grave"
      },
      {
        "texto": "Gradis sujos e/ou apresentando desgastes",
        "referencia": "1.A.7",
        "criticidade": ""
      },
      {
        "texto": "Aterramento inadequado ou inexistente.",
        "referencia": "1.A.9",
        "criticidade": "Moderada"
      },
      {
        "texto": "Elevadores, especialmente para PCD, e plataformas inoperantes ou sem manutenção.",
        "referencia": "1.B.4.5",
        "criticidade": "Moderada"
      },
      {
        "texto": "Caixa d’água sem limpeza ou tampa.",
        "referencia": "1.A.8.1",
        "criticidade": "Grave"
      },
      {
        "texto": "Ausência de guarda-volumes ou funcionamento irregular.",
        "referencia": "art. 67 a  72",
        "criticidade": "Moderada"
      },
      {
        "texto": "Falta de serviço de achados e perdidos.",
        "referencia": "art. 98 a 101",
        "criticidade": "Moderada"
      },
      {
        "texto": "Bebedouros ausentes ou quebrados.",
        "referencia": "art. 17",
        "criticidade": "Moderada"
      },
      {
        "texto": "Área de alimentação desorganizada ou não regularizada.",
        "referencia": "art. 17",
        "criticidade": "Moderada"
      },
      {
        "texto": "Falta de espaço adequado para idosos, gestantes e PCD.",
        "referencia": "art. 53",
        "criticidade": "Moderada"
      }
    ]
  }
];

export interface SocicamGrupoPaiNcs {
  readonly nome: string;
  readonly semSubgrupos?: boolean;
  readonly subgrupos: readonly SocicamSubgrupoNcs[];
}

export function limparPrefixoNumericoSubgrupo(nome: string): string {
  return nome.replace(/^\d+(?:\.\d+)*\s+/, "").trim();
}

const SUBGRUPOS_POR_NOME = new Map<string, SocicamSubgrupoNcs>(
  SOCICAM_SUBGRUPOS_NCS.map((s) => [s.subgrupo, s])
);

const coletarSubgrupos = (nomes: readonly string[]): SocicamSubgrupoNcs[] =>
  nomes
    .map((n) => SUBGRUPOS_POR_NOME.get(n))
    .filter((s): s is SocicamSubgrupoNcs => Boolean(s));

export const SOCICAM_GRUPOS_PAIS: readonly SocicamGrupoPaiNcs[] = [
  {
    nome: "Estrutura Física",
    subgrupos: coletarSubgrupos([
      "2.1 Coberturas e teto",
      "2.2 Fachadas e Muros",
      "2.3 Pavimento/Piso",
      "2.5 Revestimento",
      "2.4 Manutenção de jardins",
    ]),
  },
  {
    nome: "Acessibilidade",
    subgrupos: coletarSubgrupos([
      "2.6 Acessos e circulação interna",
      "3.2 Acessos e Circulação (área externa)",
    ]),
  },
  {
    nome: "Sistemas Técnicos",
    subgrupos: coletarSubgrupos([
      "4.2 Instalações elétricas normal e de emergência",
      "3.3 Instalação de climatização/exaustores",
      "4.4 Comunicação, planta telefônica, monitoração e CFTV",
      "1.2 Sistema de controle e informações ao usuário",
      "3.4 Sistema de controle e informações ao usuário",
    ]),
  },
  {
    nome: "Saneamento",
    subgrupos: coletarSubgrupos([
      "3.1 Instalações sanitárias",
      "4.3 Instalações Sanitárias Exteriores (Esgoto)",
      "2.9 Águas chuva e de superfície",
      "2.10 Coleta de Resíduos",
    ]),
  },
  {
    nome: "Segurança Operacional",
    subgrupos: coletarSubgrupos([
      "1.1 Rede Contra Incêndio",
      "6.1 Gestão do Terminal Concedido",
    ]),
  },
  {
    nome: "Outros",
    semSubgrupos: true,
    subgrupos: coletarSubgrupos(["Outros"]),
  },
];

export const TODOS_TEXTOS_NCS_SOCICAM: ReadonlySet<string> = new Set(
  SOCICAM_SUBGRUPOS_NCS.flatMap((g) => g.ncs.map((n) => n.texto))
);
