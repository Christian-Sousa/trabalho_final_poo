/**
 * Manifesto de assets externos.
 *
 * Todos os caminhos abaixo apontam para os arquivos reais de `public/assets`.
 * Se um arquivo opcional faltar, o jogo continua funcionando com desenho
 * procedural e áudio sintetizado.
 *
 * Personagens e monstros de mapa usam folhas RPG Maker MV (576×384):
 * 12 colunas × 8 linhas de quadros 48×48. Cada personagem ocupa um bloco
 * de 3 colunas × 4 linhas. Use `SpritesMapa` para dizer qual bloco usar.
 */

export interface SpriteMapa {
  arquivo: string;
  /** Bloco 0..7 dentro da folha (4 blocos por linha). */
  indice: number;
}

/**
 * Fundos pintados à mão para as batalhas, guardados na raiz de assets.
 * O castelo do rei usa a arte das ruínas porque o confronto final acontece
 * entre as pedras do Castelo Antigo.
 */
const FUNDOS_BATALHA: Record<string, string> = {
  floresta: 'Floresta.png',
  pantano: 'Pantano.png',
  fortaleza: 'Fortaleza.png',
  ruinas: 'Ruinas.png',
  castelo: 'Ruinas.png'
};

export const ASSETS = {
  spritesPersonagem: (arquivo: string) => `./assets/sprites/personagens/${arquivo}.png`,
  spritesInimigoMapa: (arquivo: string) => `./assets/sprites/inimigos/mapa/${arquivo}.png`,
  inimigoBatalha: (forma: string) => {
    const codigo = SPRITES_BATALHA[forma] ?? '022_1';
    return `./assets/sprites/inimigos/batalha/${codigo}.png`;
  },
  retrato: (id: string) => `./assets/retratos/${RETRATOS[id] ?? `${id}-1`}.png`,
  tileset: (tema: string) => `./assets/tilesets/${TILESETS[tema] ?? 'world'}.png`,
  /** Fundo pintado de batalha; cai no tileset quando a área não tem arte própria. */
  fundoBatalha: (tema: string) => {
    const arquivo = FUNDOS_BATALHA[tema];
    return arquivo
      ? `./assets/${arquivo}`
      : `./assets/tilesets/${TILESETS[tema] ?? 'world'}.png`;
  },
  ui: (nome: string) => `./assets/ui/${nome}.png`,
  musica: (tema: string) => {
    const nome = tema.startsWith('batalha_') ? tema : musicaDoTema(tema);
    return nome.startsWith('batalha_')
      ? `./assets/batalha/${nome}.ogg`
      : `./assets/audio/musicas/${nome}.ogg`;
  },
  efeito: (nome: string) => `./assets/audio/sfx/${ARQUIVOS_EFEITO[nome] ?? nome}.wav`
} as const;

/** Folha + bloco de cada personagem no mapa. */
export const SPRITES_MAPA: Record<string, SpriteMapa> = {
  sem_classe: { arquivo: 'People1', indice: 0 },
  guerreiro: { arquivo: 'Actor1', indice: 0 },
  mago: { arquivo: 'Actor2', indice: 0 },
  arqueiro: { arquivo: 'Actor1', indice: 4 },
  curandeiro: { arquivo: 'People1', indice: 1 },
  paladino: { arquivo: 'Actor1', indice: 2 },

  // NPCs e criaturas.
  npc: { arquivo: 'People1', indice: 4 },
  viajante: { arquivo: 'People2', indice: 1 },
  espirito: { arquivo: 'SF_People1', indice: 0 },
  bruxa: { arquivo: 'People4', indice: 7 },
  bruxa_ma: { arquivo: 'Evil', indice: 3 },
  cavaleiro: { arquivo: 'Evil', indice: 1 },
  cavaleiro_ma: { arquivo: 'Enemy', indice: 5 },
  cavaleiro_abismo_ma: { arquivo: 'Evil', indice: 5 },
  lich: { arquivo: 'Evil', indice: 3 },
  lia: { arquivo: 'People2', indice: 5 },
  nara: { arquivo: 'Actor1', indice: 4 },
  soren: { arquivo: 'Actor2', indice: 0 },
  darian: { arquivo: 'Actor1', indice: 2 },
  lenhador: { arquivo: 'Enemy', indice: 2 },
  dama: { arquivo: 'Nature', indice: 6 },
  cavaleiro_abismo: { arquivo: 'People3', indice: 7 },
  rei: { arquivo: 'People3', indice: 0 },
  lobo: { arquivo: 'Nature', indice: 0 },
  arvore: { arquivo: 'Treant', indice: 1 },
  serpente: { arquivo: 'Enemy', indice: 1 },
  afogado: { arquivo: 'SF_Monster', indice: 0 },
  gargula: { arquivo: 'Enemy', indice: 7 },
  espectro: { arquivo: 'Monster', indice: 6 },
  ossada: { arquivo: 'Monster', indice: 5 },
  sombra: { arquivo: 'Evil', indice: 3 },
  inimigo: { arquivo: 'Monster', indice: 0 },

  // Moradores de Brumafria e do castelo: cada um com um visual próprio.
  mestre_aldric: { arquivo: 'People4', indice: 6 },
  ancia_hulda: { arquivo: 'People1', indice: 7 },
  ferreiro_torvald: { arquivo: 'People3', indice: 4 },
  curandeira_mira: { arquivo: 'People2', indice: 2 },
  guarda_vila: { arquivo: 'People3', indice: 6 },
  guarda_castelo: { arquivo: 'People3', indice: 7 },
  bibliotecario: { arquivo: 'People3', indice: 5 }
};

/** Código visual de batalha (128×128) por tipo de criatura. */
export const SPRITES_BATALHA: Record<string, string> = {
  lobo: '026_3',
  arvore: '002_2',
  serpente: '009_1',
  afogado: '006_3',
  bruxa: '005_4',
  cavaleiro: '020_2',
  gargula: '027_3',
  espectro: '016_1',
  ossada: '021_3',
  sombra: '003_5',
  lenhador: '023_2',
  dama: '031_1',
  cavaleiro_abismo: '004_3',
  rei: '025_1',
  inimigo: '030_2'
};

/** Tileset usado por cada tema de área. */
const TILESETS: Record<string, string> = {
  vila: 'exterior',
  floresta: 'world',
  pantano: 'world',
  fortaleza: 'dungeon',
  castelo: 'interior',
  ruinas: 'dungeon',
  santuario: 'dungeon'
};

/** Retratos 229×226 por classe/personagem. */
const RETRATOS: Record<string, string> = {
  guerreiro: 'Actor1-1',
  mago: 'Actor2-1',
  arqueiro: 'Actor1-5',
  curandeiro: 'People1-1',
  paladino: 'Actor1-3',
  npc: 'People1-5',
  viajante: 'People2-2',
  rei: 'People3-1',
  lich: 'Evil-5',
  lia: 'People2-6',
  nara: 'Actor1-5',
  soren: 'Actor2-1',
  darian: 'Actor1-3',
  mestre_aldemar: 'People4-7',
  ancia_hulda: 'People1-8',
  ferreiro_torvald: 'People3-5',
  curandeira_mira: 'People2-3',
  guarda_vila: 'People3-7',
  guarda_castelo: 'People3-8',
  bibliotecario: 'People3-6',
  bruxa: 'People4-8',
  crianca: 'People1-4',
  taberneiro: 'People4-5',
  lamentadora: 'Nature-7',
  cavaleiro_abismo: 'Evil-6',
  cavaleiro_fantasma: 'Evil-2'
};

/** Retrato de quem fala, pelo nome exibido na caixa de diálogo. */
const RETRATO_POR_ORADOR: Record<string, string> = {
  '??????': 'mestre_aldemar',
  'Mestre Aldemar': 'mestre_aldemar',
  Lia: 'lia',
  'Anciã Hulda': 'ancia_hulda',
  'Ferreiro Torvald': 'ferreiro_torvald',
  'Curandeira Mira': 'curandeira_mira',
  'Guarda da Vila': 'guarda_vila',
  'Guarda do Castelo': 'guarda_castelo',
  'Bibliotecário Ordo': 'bibliotecario',
  'Bruxa Ysolde': 'bruxa',
  'Rei Aldric IV': 'rei',
  'Pequena Íris': 'crianca',
  'Taberneiro Osgar': 'taberneiro',
  '?????': 'soren',
  Soren: 'soren',
  'A Lamentadora': 'lamentadora',
  'O Cavaleiro do Abismo': 'cavaleiro_abismo',
  'Cavaleiro sem Nome': 'cavaleiro_fantasma'
};

export function retratoDoOrador(orador: string | undefined): string | undefined {
  return orador ? RETRATO_POR_ORADOR[orador] : undefined;
}

/** Nomes reais dos efeitos sonoros fornecidos. */
const ARQUIVOS_EFEITO: Record<string, string> = {
  ataque: 'efeito_ataquefisico',
  ataque_fisico: 'efeito_ataquefisico',
  ataque_magico: 'efeito_ataquemagico',
  ataque_arco: 'efeito_ataquearcoeflecha',
  magia: 'efeito_ataquemagico',
  critico: 'efeito_ataquefisico',
  bau: 'efeito_bauaberto',
  vitoria: 'efeito_vitoria',
  derrota: 'efeito_derrota',
  levelup: 'efeito_lvlup'
};

/** Nomes de efeitos que realmente têm arquivo em `public/assets/audio/sfx`. */
export const EFEITOS_COM_ARQUIVO = new Set(Object.keys(ARQUIVOS_EFEITO));

/** Forma visual de um inimigo no mapa (chave de `SPRITES_MAPA`). */
const FORMA_POR_CHEFE: Record<string, string> = {
  lenhador_oco: 'lenhador',
  dama_lamento: 'dama',
  cavaleiro_abismo: 'cavaleiro_abismo_ma',
  rei_corrompido: 'rei'
};

const FORMA_POR_GRUPO: Record<string, string> = {
  lobos_floresta: 'lobo',
  arvores_vivas: 'arvore',
  lobo_arvore: 'lobo',
  serpentes_lodo: 'serpente',
  afogados: 'afogado',
  bruxa_serpente: 'bruxa_ma',
  cavaleiros_caidos: 'cavaleiro_ma',
  gargulas: 'gargula',
  guardas_abismo: 'cavaleiro_ma',
  espectros: 'espectro',
  ossadas: 'ossada',
  guardioes_ruina: 'ossada',
  sombras_santuario: 'sombra',
  arena_duelo: 'cavaleiro_ma',
  arena_equipe: 'lobo'
};

export function formaDeInimigo(chefeId: string | undefined, grupos: string[]): string {
  if (chefeId) {
    return FORMA_POR_CHEFE[chefeId] ?? 'inimigo';
  }
  return FORMA_POR_GRUPO[grupos[0] ?? ''] ?? 'inimigo';
}

export const MUSICAS = [
  'menu_inicial',
  'area_brumafria',
  'area_floresta',
  'area_pantano',
  'area_fortaleza',
  'area_castelo',
  'area_ruinas',
  'area_santuario',
  'batalha_inimigo',
  'batalha_floresta',
  'batalha_pantano',
  'batalha_fortaleza',
  'batalha_final'
] as const;

export type NomeMusica = (typeof MUSICAS)[number];

export const EFEITOS_SONOROS = [
  'confirmar',
  'cancelar',
  'ataque',
  'ataque_fisico',
  'ataque_magico',
  'ataque_arco',
  'critico',
  'cura',
  'magia',
  'item',
  'erro',
  'passo',
  'vitoria',
  'derrota',
  'levelup',
  'salvar',
  'bau',
  'dialogo'
] as const;

export type NomeEfeitoSonoro = (typeof EFEITOS_SONOROS)[number];

export function musicaDoTema(tema: string): NomeMusica {
  const conhecidas: Record<string, NomeMusica> = {
    brumafria: 'area_brumafria',
    vila: 'area_brumafria',
    mundo: 'area_brumafria',
    area_brumafria: 'area_brumafria',
    floresta: 'area_floresta',
    area_floresta: 'area_floresta',
    pantano: 'area_pantano',
    area_pantano: 'area_pantano',
    fortaleza: 'area_fortaleza',
    area_fortaleza: 'area_fortaleza',
    castelo: 'area_castelo',
    area_castelo: 'area_castelo',
    ruinas: 'area_ruinas',
    area_ruinas: 'area_ruinas',
    santuario: 'area_santuario',
    area_santuario: 'area_santuario',
    titulo: 'menu_inicial',
    menu: 'menu_inicial',
    menu_inicial: 'menu_inicial',
    batalha: 'batalha_inimigo',
    batalha_inimigo: 'batalha_inimigo',
    chefe: 'batalha_floresta',
    final: 'batalha_final',
    batalha_final: 'batalha_final'
  };
  return conhecidas[tema] ?? 'area_brumafria';
}

/** Escolhe a trilha de combate pela área e pelo tipo de encontro. */
export function musicaDeBatalha(tema: string, chefe: boolean): NomeMusica {
  if (chefe) {
    if (tema === 'floresta') return 'batalha_floresta';
    if (tema === 'pantano') return 'batalha_pantano';
    if (tema === 'fortaleza') return 'batalha_fortaleza';
    return 'batalha_final';
  }
  const porArea: Record<string, NomeMusica> = {
    floresta: 'batalha_floresta',
    pantano: 'batalha_pantano',
    fortaleza: 'batalha_fortaleza'
  };
  return porArea[tema] ?? 'batalha_inimigo';
}
