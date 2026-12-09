/**
 * Spawns de todas as entidades do mundo.
 *
 * Coordenadas em tiles. Cada área é um mapa próprio e os portais ligam a
 * progressão linear: Brumafria → Floresta → Pântano → Fortaleza → Ruínas.
 */

export interface SpawnBase {
  id: string;
  mapa: string;
  x: number;
  y: number;
  largura?: number;
  altura?: number;
}

export interface SpawnNpc extends SpawnBase {
  tipo: 'npc';
  nome: string;
  dialogo: string;
  dialogoRepeticao?: string;
  flagRepeticao?: string;
  /** Some do mapa quando esta flag existir (ex.: recrutável já no grupo). */
  desapareceFlag?: string;
  /** Só aparece quando esta flag existir (ex.: rei nas ruínas). */
  apareceFlag?: string;
  cor: string;
  forma: string;
  retrato?: string;
  solido?: boolean;
  lojaId?: string;
}

export interface SpawnBau extends SpawnBase {
  tipo: 'bau';
  itemId?: string;
  quantidade?: number;
  ouro?: number;
  descricao: string;
}

export interface SpawnCristal extends SpawnBase {
  tipo: 'cristal';
  nome: string;
}

export interface SpawnInimigo extends SpawnBase {
  tipo: 'inimigo';
  encontroId: string;
  raio?: number;
}

export interface SpawnChefe extends SpawnBase {
  tipo: 'chefe';
  encontroId: string;
  entidadeId: string;
}

export interface SpawnPortal extends SpawnBase {
  tipo: 'portal';
  destino: string;
  destinoX: number;
  destinoY: number;
  nome: string;
  musica: string;
  rotulo: string;
  condicaoFlag?: string;
  dialogoBloqueado?: string;
}

export interface SpawnPlaca extends SpawnBase {
  tipo: 'placa';
  texto: string;
}

export interface SpawnBraseiro extends SpawnBase {
  tipo: 'braseiro';
  dialogoId: string;
}

export interface SpawnPortao extends SpawnBase {
  tipo: 'portao';
  nome: string;
  dialogoBloqueado: string;
  dialogoRevelacao: string;
  dialogoApos: string;
  requisitoFlags: string[];
  flagRevelacao: string;
}

export type SpawnEntidade =
  | SpawnNpc
  | SpawnBau
  | SpawnCristal
  | SpawnInimigo
  | SpawnChefe
  | SpawnPortal
  | SpawnPlaca
  | SpawnBraseiro
  | SpawnPortao;

export const SPAWNS: SpawnEntidade[] = [
  // =============================== BRUMAFRIA ===============================
  { tipo: 'cristal', id: 'cristal_brumafria', mapa: 'brumafria', x: 19, y: 18, nome: 'Cristal da Praça' },
  {
    tipo: 'npc',
    id: 'mestre_aldric',
    mapa: 'brumafria',
    x: 20,
    y: 13,
    nome: 'Mestre Aldric',
    dialogo: 'mestre_juramento',
    dialogoRepeticao: 'mestre_apos',
    flagRepeticao: 'classe_escolhida',
    cor: '#b08b5a',
    forma: 'mestre_aldric',
    retrato: 'mestre_aldric',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'lia',
    mapa: 'brumafria',
    x: 24,
    y: 21,
    nome: 'Lia',
    dialogo: 'lia_encontro',
    dialogoRepeticao: 'lia_apos',
    flagRepeticao: 'recrutou_lia',
    desapareceFlag: 'recrutou_lia',
    cor: '#d9b85d',
    forma: 'lia',
    retrato: 'lia',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'ancia_hulda',
    mapa: 'brumafria',
    x: 25,
    y: 19,
    nome: 'Anciã Hulda',
    dialogo: 'ancia_vila',
    cor: '#a08a74',
    forma: 'ancia_hulda',
    retrato: 'ancia_hulda'
  },
  {
    tipo: 'npc',
    id: 'ferreiro_torvald',
    mapa: 'brumafria',
    x: 16,
    y: 20,
    nome: 'Ferreiro Torvald',
    dialogo: 'ferreiro_loja',
    cor: '#9a7148',
    forma: 'ferreiro_torvald',
    retrato: 'ferreiro_torvald',
    lojaId: 'loja_brumafria',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'curandeira_mira',
    mapa: 'brumafria',
    x: 27,
    y: 20,
    nome: 'Curandeira Mira',
    dialogo: 'curandeira_vila',
    cor: '#c7b06a',
    forma: 'curandeira_mira',
    retrato: 'curandeira_mira'
  },
  {
    tipo: 'npc',
    id: 'guarda_floresta',
    mapa: 'brumafria',
    x: 5,
    y: 16,
    nome: 'Guarda da Vila',
    dialogo: 'guarda_floresta',
    dialogoRepeticao: 'guarda_floresta_apos',
    flagRepeticao: 'recrutou_lia',
    cor: '#7d8795',
    forma: 'guarda_vila',
    retrato: 'guarda_vila',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'guarda_castelo',
    mapa: 'brumafria',
    x: 40,
    y: 16,
    nome: 'Guarda do Castelo',
    dialogo: 'guarda_castelo_bloqueio',
    dialogoRepeticao: 'guarda_castelo_apos',
    flagRepeticao: 'recrutou_lia',
    cor: '#7d8795',
    forma: 'guarda_castelo',
    retrato: 'guarda_castelo',
    solido: true
  },
  {
    tipo: 'bau',
    id: 'bau_brumafria',
    mapa: 'brumafria',
    x: 32,
    y: 29,
    descricao: 'Um baú esquecido atrás das casas.',
    itemId: 'pocao_menor',
    quantidade: 2
  },
  {
    tipo: 'portal',
    id: 'portal_floresta',
    mapa: 'brumafria',
    x: 3,
    y: 16,
    destino: 'floresta',
    destinoX: 5,
    destinoY: 32,
    nome: 'Trilha da Floresta',
    musica: 'area_floresta',
    rotulo: 'Seguir para a Floresta dos Sussurros',
    condicaoFlag: 'recrutou_lia',
    dialogoBloqueado: 'guarda_floresta'
  },
  {
    tipo: 'portal',
    id: 'portal_castelo_rei',
    mapa: 'brumafria',
    x: 42,
    y: 16,
    destino: 'castelo_rei',
    destinoX: 18,
    destinoY: 22,
    nome: 'Castelo de Brumafria',
    musica: 'area_castelo',
    rotulo: 'Entrar no castelo do rei',
    condicaoFlag: 'recrutou_lia',
    dialogoBloqueado: 'guarda_castelo_bloqueio'
  },

  // ================================ FLORESTA ================================
  { tipo: 'cristal', id: 'cristal_floresta', mapa: 'floresta', x: 8, y: 30, nome: 'Cristal da Clareira' },
  {
    tipo: 'npc',
    id: 'nara_ferida',
    mapa: 'floresta',
    x: 17,
    y: 22,
    nome: 'Nara',
    dialogo: 'nara_encontro',
    desapareceFlag: 'recrutou_nara',
    cor: '#b06a42',
    forma: 'nara',
    retrato: 'nara',
    solido: true
  },  {
    tipo: 'npc',
    id: 'espirito_floresta',
    mapa: 'floresta',
    x: 29,
    y: 13,
    nome: 'Espírito da Mata',
    dialogo: 'espirito_floresta',
    cor: '#79c6a8',
    forma: 'espirito'
  },
  {
    tipo: 'bau',
    id: 'bau_floresta_1',
    mapa: 'floresta',
    x: 12,
    y: 18,
    descricao: 'Um baú coberto de musgo.',
    itemId: 'erva_curativa',
    quantidade: 3
  },
  {
    tipo: 'bau',
    id: 'bau_floresta_2',
    mapa: 'floresta',
    x: 41,
    y: 9,
    descricao: 'Alguém deixou provisões antes de fugir.',
    itemId: 'couro_batido',
    quantidade: 1
  },
  {
    tipo: 'portal',
    id: 'portal_vila',
    mapa: 'floresta',
    x: 3,
    y: 33,
    destino: 'brumafria',
    destinoX: 4,
    destinoY: 16,
    nome: 'Brumafria',
    musica: 'area_brumafria',
    rotulo: 'Voltar para Brumafria'
  },
  {
    tipo: 'portal',
    id: 'portal_pantano',
    mapa: 'floresta',
    x: 44,
    y: 33,
    destino: 'pantano',
    destinoX: 4,
    destinoY: 18,
    nome: 'Pântano dos Lamentos',
    musica: 'area_pantano',
    rotulo: 'Atravessar a árvore caída',
    condicaoFlag: 'machado_lenhador',
    dialogoBloqueado: 'arvore_caida'
  },
  {
    tipo: 'chefe',
    id: 'chefe_floresta_mundo',
    mapa: 'floresta',
    x: 39,
    y: 7,
    encontroId: 'chefe_lenhador',
    entidadeId: 'chefe_lenhador'
  },
  { tipo: 'inimigo', id: 'inimigo_floresta_1', mapa: 'floresta', x: 12, y: 27, encontroId: 'encontro_lobos' },
  { tipo: 'inimigo', id: 'inimigo_floresta_2', mapa: 'floresta', x: 18, y: 14, encontroId: 'encontro_arvores' },
  { tipo: 'inimigo', id: 'inimigo_floresta_3', mapa: 'floresta', x: 29, y: 15, encontroId: 'encontro_lobo_arvore' },
  { tipo: 'inimigo', id: 'inimigo_floresta_4', mapa: 'floresta', x: 38, y: 22, encontroId: 'encontro_lobos' },
  { tipo: 'inimigo', id: 'inimigo_floresta_5', mapa: 'floresta', x: 41, y: 29, encontroId: 'encontro_arvores' },

  // ================================= PÂNTANO =================================
  { tipo: 'cristal', id: 'cristal_pantano', mapa: 'pantano', x: 8, y: 21, nome: 'Cristal do Lodo' },
  {
    tipo: 'npc',
    id: 'soren_afogando',
    mapa: 'pantano',
    x: 33,
    y: 23,
    nome: 'Homem na lama',
    dialogo: 'soren_encontro',
    desapareceFlag: 'recrutou_soren',
    cor: '#6f8fbd',
    forma: 'soren',
    retrato: 'soren',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'bruxa_pantano',
    mapa: 'pantano',
    x: 15,
    y: 27,
    nome: 'Bruxa do Lodo',
    dialogo: 'bruxa_pantano',
    cor: '#7b5a86',
    forma: 'bruxa',
    retrato: 'bruxa'
  },
  {
    tipo: 'bau',
    id: 'bau_pantano_1',
    mapa: 'pantano',
    x: 10,
    y: 24,
    descricao: 'Um baú meio afundado na lama.',
    itemId: 'eter',
    quantidade: 2
  },
  {
    tipo: 'bau',
    id: 'bau_pantano_2',
    mapa: 'pantano',
    x: 40,
    y: 27,
    descricao: 'Restos de um viajante.',
    itemId: 'pocao_maior',
    quantidade: 1
  },
  {
    tipo: 'portal',
    id: 'portal_floresta',
    mapa: 'pantano',
    x: 2,
    y: 18,
    destino: 'floresta',
    destinoX: 43,
    destinoY: 33,
    nome: 'Floresta dos Sussurros',
    musica: 'area_floresta',
    rotulo: 'Voltar para a floresta'
  },
  {
    tipo: 'portal',
    id: 'portal_fortaleza',
    mapa: 'pantano',
    x: 47,
    y: 18,
    destino: 'fortaleza',
    destinoX: 4,
    destinoY: 18,
    nome: 'Fortaleza do Abismo',
    musica: 'area_fortaleza',
    rotulo: 'Atravessar o incêndio',
    condicaoFlag: 'fogo_apagado',
    dialogoBloqueado: 'fogo_fortaleza'
  },
  {
    tipo: 'chefe',
    id: 'chefe_pantano_mundo',
    mapa: 'pantano',
    x: 24,
    y: 6,
    encontroId: 'chefe_dama',
    entidadeId: 'chefe_dama'
  },
  { tipo: 'inimigo', id: 'inimigo_pantano_1', mapa: 'pantano', x: 14, y: 15, encontroId: 'encontro_serpentes' },
  { tipo: 'inimigo', id: 'inimigo_pantano_2', mapa: 'pantano', x: 20, y: 25, encontroId: 'encontro_afogados' },
  { tipo: 'inimigo', id: 'inimigo_pantano_3', mapa: 'pantano', x: 33, y: 13, encontroId: 'encontro_bruxa' },
  { tipo: 'inimigo', id: 'inimigo_pantano_4', mapa: 'pantano', x: 38, y: 23, encontroId: 'encontro_serpentes' },
  { tipo: 'inimigo', id: 'inimigo_pantano_5', mapa: 'pantano', x: 42, y: 28, encontroId: 'encontro_afogados' },

  // ================================ FORTALEZA ================================
  { tipo: 'cristal', id: 'cristal_fortaleza', mapa: 'fortaleza', x: 8, y: 15, nome: 'Cristal da Fortaleza' },
  {
    tipo: 'npc',
    id: 'darian_fogo',
    mapa: 'fortaleza',
    x: 18,
    y: 26,
    nome: 'Darian',
    dialogo: 'darian_encontro',
    desapareceFlag: 'recrutou_darian',
    cor: '#b5a36a',
    forma: 'darian',
    retrato: 'darian',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'cavaleiro_fantasma',
    mapa: 'fortaleza',
    x: 31,
    y: 25,
    nome: 'Cavaleiro Fantasma',
    dialogo: 'cavaleiro_fantasma',
    cor: '#8aa0b8',
    forma: 'cavaleiro_abismo',
    retrato: 'cavaleiro_fantasma'
  },
  {
    tipo: 'bau',
    id: 'bau_fortaleza_1',
    mapa: 'fortaleza',
    x: 13,
    y: 16,
    descricao: 'Um baú de guerra trancado.',
    itemId: 'cota_malha',
    quantidade: 1
  },
  {
    tipo: 'portal',
    id: 'portal_pantano',
    mapa: 'fortaleza',
    x: 2,
    y: 18,
    destino: 'pantano',
    destinoX: 45,
    destinoY: 18,
    nome: 'Pântano dos Lamentos',
    musica: 'area_pantano',
    rotulo: 'Voltar para o pântano'
  },
  {
    tipo: 'portal',
    id: 'portal_ruinas',
    mapa: 'fortaleza',
    x: 47,
    y: 18,
    destino: 'ruinas',
    destinoX: 23,
    destinoY: 31,
    nome: 'Castelo Antigo',
    musica: 'area_ruinas',
    rotulo: 'Abrir o portão do castelo antigo',
    condicaoFlag: 'portao_ruinas_aberto',
    dialogoBloqueado: 'portao_castelo_antigo'
  },
  {
    tipo: 'chefe',
    id: 'chefe_fortaleza_mundo',
    mapa: 'fortaleza',
    x: 24,
    y: 6,
    encontroId: 'chefe_cavaleiro',
    entidadeId: 'chefe_cavaleiro'
  },
  { tipo: 'inimigo', id: 'inimigo_fortaleza_1', mapa: 'fortaleza', x: 12, y: 12, encontroId: 'encontro_cavaleiros' },
  { tipo: 'inimigo', id: 'inimigo_fortaleza_2', mapa: 'fortaleza', x: 22, y: 16, encontroId: 'encontro_gargulas' },
  { tipo: 'inimigo', id: 'inimigo_fortaleza_3', mapa: 'fortaleza', x: 31, y: 15, encontroId: 'encontro_guardas' },
  { tipo: 'inimigo', id: 'inimigo_fortaleza_4', mapa: 'fortaleza', x: 37, y: 24, encontroId: 'encontro_gargulas' },
  { tipo: 'inimigo', id: 'inimigo_fortaleza_5', mapa: 'fortaleza', x: 33, y: 30, encontroId: 'encontro_cavaleiros' },

  // ============================== CASTELO DO REI ==============================
  { tipo: 'cristal', id: 'cristal_castelo', mapa: 'castelo_rei', x: 7, y: 20, nome: 'Cristal do Castelo' },
  {
    tipo: 'npc',
    id: 'rei',
    mapa: 'castelo_rei',
    x: 18,
    y: 10,
    nome: 'Rei Aldemar',
    dialogo: 'rei_audiencia',
    dialogoRepeticao: 'rei_apos',
    flagRepeticao: 'guardioes_derrotados',
    desapareceFlag: 'tabletes_lidos',
    cor: '#c9b26a',
    forma: 'rei',
    retrato: 'rei',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'rei_corrompido',
    mapa: 'castelo_rei',
    x: 18,
    y: 8,
    nome: 'Rei Aldemar',
    dialogo: 'revelacao_rei',
    apareceFlag: 'tabletes_lidos',
    cor: '#8c3b44',
    forma: 'rei',
    retrato: 'rei',
    solido: true
  },
  {
    tipo: 'npc',
    id: 'bibliotecario',
    mapa: 'castelo_rei',
    x: 30,
    y: 10,
    nome: 'Bibliotecário Ordo',
    dialogo: 'bibliotecario',
    dialogoRepeticao: 'bibliotecario_apos',
    flagRepeticao: 'chave_biblioteca',
    cor: '#8b8f9a',
    forma: 'bibliotecario',
    retrato: 'bibliotecario',
    solido: true
  },
  {
    tipo: 'portal',
    id: 'portal_saida_castelo',
    mapa: 'castelo_rei',
    x: 18,
    y: 23,
    destino: 'brumafria',
    // Um tile ao lado do portal de entrada (42,16); o guarda fica em 40,16.
    destinoX: 41,
    destinoY: 16,
    nome: 'Brumafria',
    musica: 'area_brumafria',
    rotulo: 'Sair para Brumafria'
  },

  // ================================= RUÍNAS =================================
  { tipo: 'cristal', id: 'cristal_ruinas', mapa: 'ruinas', x: 6, y: 29, nome: 'Cristal das Ruínas' },
  {
    tipo: 'placa',
    id: 'tablete_1',
    mapa: 'ruinas',
    x: 15,
    y: 17,
    texto:
      'PRIMEIRO TABLETE — “O rei de cabelos de cinza selou o Devorador sob esta pedra. Quatro partes guardam o juramento: três confiadas aos guardiões, uma perdida com o próprio rei.”'
  },
  {
    tipo: 'placa',
    id: 'tablete_2',
    mapa: 'ruinas',
    x: 31,
    y: 17,
    texto:
      'SEGUNDO TABLETE — “Se o selo for tocado por mão real, o voto se inverte. O rei atual jurou desfazê-lo; por isso a noite não termina. A quarta parte dorme no trono de Brumafria.”'
  },
  {
    tipo: 'portal',
    id: 'portal_fortaleza',
    mapa: 'ruinas',
    x: 22,
    y: 32,
    destino: 'fortaleza',
    destinoX: 45,
    destinoY: 18,
    nome: 'Fortaleza do Abismo',
    musica: 'area_fortaleza',
    rotulo: 'Voltar para a fortaleza'
  },
  { tipo: 'inimigo', id: 'inimigo_ruinas_1', mapa: 'ruinas', x: 12, y: 24, encontroId: 'encontro_espectros' },
  { tipo: 'inimigo', id: 'inimigo_ruinas_2', mapa: 'ruinas', x: 34, y: 24, encontroId: 'encontro_ossadas' },
  { tipo: 'inimigo', id: 'inimigo_ruinas_3', mapa: 'ruinas', x: 9, y: 12, encontroId: 'encontro_guardioes_ruina' },
  { tipo: 'inimigo', id: 'inimigo_ruinas_4', mapa: 'ruinas', x: 37, y: 12, encontroId: 'encontro_espectros' }
];

export function obterSpawns(mapaId: string): SpawnEntidade[] {
  return SPAWNS.filter((spawn) => spawn.mapa === mapaId);
}
