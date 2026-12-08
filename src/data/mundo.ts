/**
 * Spawns de todas as entidades do mundo.
 *
 * Coordenadas em tiles. O mapa usa 32 pixels por tile no arquivo `mapa.ts`.
 * Para mover um NPC, baú ou inimigo, altere apenas a coordenada aqui.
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
  // ================================ VILA ================================
  { tipo: 'cristal', id: 'cristal_vila', mapa: 'mundo', x: 46, y: 48, nome: 'Cristal da Praça' },
  {
    tipo: 'npc',
    id: 'viajante',
    mapa: 'mundo',
    x: 48,
    y: 56,
    nome: 'Viajante Encourado',
    dialogo: 'viajante_prologo',
    dialogoRepeticao: 'viajante_apos',
    flagRepeticao: 'prologo_concluido',
    cor: '#8b6b4a',
    forma: 'viajante',
    retrato: 'viajante'
  },
  {
    tipo: 'npc',
    id: 'ancia_hulda',
    mapa: 'mundo',
    x: 54,
    y: 46,
    nome: 'Anciã Hulda',
    dialogo: 'ancia_vila',
    dialogoRepeticao: 'ancia_apos',
    flagRepeticao: 'prologo_concluido',
    cor: '#a08a74',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'ferreiro_torvald',
    mapa: 'mundo',
    x: 41,
    y: 48,
    nome: 'Ferreiro Torvald',
    dialogo: 'ferreiro_loja',
    cor: '#9a7148',
    forma: 'npc',
    retrato: 'npc',
    lojaId: 'loja_brumafria'
  },
  {
    tipo: 'npc',
    id: 'curandeira_mira',
    mapa: 'mundo',
    x: 44,
    y: 51,
    nome: 'Curandeira Mira',
    dialogo: 'curandeira_vila',
    cor: '#c7b06a',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'mestre_arena',
    mapa: 'mundo',
    x: 57,
    y: 50,
    nome: 'Mestre Brann',
    dialogo: 'arena_convite',
    cor: '#b06a42',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'recrutadora',
    mapa: 'mundo',
    x: 60,
    y: 47,
    nome: 'Recrutadora Vhal',
    dialogo: 'mercenarios_intro',
    cor: '#7b5a86',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'crianca_bruma',
    mapa: 'mundo',
    x: 52,
    y: 54,
    nome: 'Pequena Íris',
    dialogo: 'crianca_vila',
    cor: '#d0a17a',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'taberneiro',
    mapa: 'mundo',
    x: 36,
    y: 48,
    nome: 'Taberneiro Osgar',
    dialogo: 'taberneiro_vila',
    cor: '#9c7a50',
    forma: 'npc',
    retrato: 'npc'
  },
  {
    tipo: 'bau',
    id: 'bau_vila_praca',
    mapa: 'mundo',
    x: 58,
    y: 52,
    descricao: 'Um baú esquecido atrás da fonte.',
    itemId: 'pocao_menor',
    quantidade: 2
  },
  {
    tipo: 'bau',
    id: 'bau_vila_casa',
    mapa: 'mundo',
    x: 34,
    y: 39,
    descricao: 'Um baú antigo sob a janela.',
    ouro: 55
  },
  {
    tipo: 'braseiro',
    id: 'braseiro_vila',
    mapa: 'mundo',
    x: 45,
    y: 49,
    dialogoId: 'lore_vila'
  },
  {
    tipo: 'placa',
    id: 'placa_sul',
    mapa: 'mundo',
    x: 50,
    y: 62,
    texto: 'Estrada do Sul — Castelo de Heindar. As ruínas do primeiro juramento ficam além.'
  },
  {
    tipo: 'placa',
    id: 'placa_estrada',
    mapa: 'mundo',
    x: 30,
    y: 35,
    texto: 'Norte: Floresta dos Sussurros (oeste), Pântano dos Lamentos (centro), Fortaleza do Abismo (leste).'
  },
  {
    tipo: 'portao',
    id: 'portao_castelo',
    mapa: 'mundo',
    x: 48,
    y: 68,
    nome: 'Portão do Castelo de Heindar',
    dialogoBloqueado: 'portao_fechado',
    dialogoRevelacao: 'revelacao_rei',
    dialogoApos: 'portao_apos',
    requisitoFlags: ['guardiao_floresta', 'guardiao_pantano', 'guardiao_fortaleza'],
    flagRevelacao: 'rei_revelado'
  },
  {
    tipo: 'npc',
    id: 'guarda_castelo',
    mapa: 'mundo',
    x: 45,
    y: 66,
    nome: 'Guarda Real',
    dialogo: 'guarda_castelo',
    cor: '#6a7488',
    forma: 'npc',
    retrato: 'npc'
  },

  // ============================== FLORESTA ==============================
  { tipo: 'cristal', id: 'cristal_floresta', mapa: 'mundo', x: 18, y: 29, nome: 'Cristal da Floresta' },
  {
    tipo: 'npc',
    id: 'nara',
    mapa: 'mundo',
    x: 16,
    y: 29,
    nome: 'Nara, a Flecha Verde',
    dialogo: 'nara_encontro',
    dialogoRepeticao: 'nara_apos',
    flagRepeticao: 'recrutou_nara',
    cor: '#6a9b4f',
    forma: 'arqueiro',
    retrato: 'arqueiro'
  },
  {
    tipo: 'npc',
    id: 'espirito_floresta',
    mapa: 'mundo',
    x: 11,
    y: 21,
    nome: 'Espírito do Bosque',
    dialogo: 'espirito_floresta',
    cor: '#7fbf8a',
    forma: 'espirito',
    retrato: 'npc'
  },
  { tipo: 'bau', id: 'bau_floresta_1', mapa: 'mundo', x: 10, y: 22, descricao: 'Um baú coberto de raízes.', itemId: 'pocao_menor', quantidade: 2 },
  { tipo: 'bau', id: 'bau_floresta_2', mapa: 'mundo', x: 24, y: 19, descricao: 'Um baú escondido entre as árvores.', itemId: 'anel_sorte' },
  { tipo: 'bau', id: 'bau_floresta_3', mapa: 'mundo', x: 8, y: 12, descricao: 'Um baú de viajante perdido.', ouro: 120 },
  { tipo: 'braseiro', id: 'braseiro_floresta', mapa: 'mundo', x: 16, y: 15, dialogoId: 'lore_floresta' },
  { tipo: 'placa', id: 'placa_floresta', mapa: 'mundo', x: 14, y: 29, texto: 'Floresta dos Sussurros. As árvores falam com quem tem coragem de ouvir.' },
  { tipo: 'chefe', id: 'chefe_lenhador_entidade', mapa: 'mundo', x: 16, y: 6, encontroId: 'chefe_lenhador', entidadeId: 'chefe_lenhador' },
  { tipo: 'inimigo', id: 'inimigo_f1', mapa: 'mundo', x: 8, y: 25, encontroId: 'encontro_lobos' },
  { tipo: 'inimigo', id: 'inimigo_f2', mapa: 'mundo', x: 24, y: 25, encontroId: 'encontro_arvores' },
  { tipo: 'inimigo', id: 'inimigo_f3', mapa: 'mundo', x: 9, y: 17, encontroId: 'encontro_lobo_arvore' },
  { tipo: 'inimigo', id: 'inimigo_f4', mapa: 'mundo', x: 23, y: 12, encontroId: 'encontro_lobos' },
  { tipo: 'inimigo', id: 'inimigo_f5', mapa: 'mundo', x: 6, y: 8, encontroId: 'encontro_arvores' },
  { tipo: 'inimigo', id: 'inimigo_f6', mapa: 'mundo', x: 25, y: 7, encontroId: 'encontro_lobo_arvore' },

  // =============================== PÂNTANO ===============================
  { tipo: 'cristal', id: 'cristal_pantano', mapa: 'mundo', x: 50, y: 29, nome: 'Cristal do Pântano' },
  {
    tipo: 'npc',
    id: 'soren',
    mapa: 'mundo',
    x: 48,
    y: 29,
    nome: 'Soren, o Arcano',
    dialogo: 'soren_encontro',
    dialogoRepeticao: 'soren_apos',
    flagRepeticao: 'recrutou_soren',
    cor: '#5b7fd4',
    forma: 'mago',
    retrato: 'mago'
  },
  {
    tipo: 'npc',
    id: 'bruxa_aliada',
    mapa: 'mundo',
    x: 40,
    y: 22,
    nome: 'Bruxa Ysolde',
    dialogo: 'bruxa_pantano',
    cor: '#8b6a9a',
    forma: 'bruxa',
    retrato: 'npc'
  },
  { tipo: 'bau', id: 'bau_pantano_1', mapa: 'mundo', x: 41, y: 23, descricao: 'Um baú boiando na lama.', itemId: 'antidoto', quantidade: 2 },
  { tipo: 'bau', id: 'bau_pantano_2', mapa: 'mundo', x: 57, y: 18, descricao: 'Um baú preso entre tábuas podres.', itemId: 'talisma_vida' },
  { tipo: 'bau', id: 'bau_pantano_3', mapa: 'mundo', x: 36, y: 11, descricao: 'Um baú coberto de limo.', itemId: 'eter' },
  { tipo: 'braseiro', id: 'braseiro_pantano', mapa: 'mundo', x: 48, y: 18, dialogoId: 'lore_pantano' },
  { tipo: 'placa', id: 'placa_pantano', mapa: 'mundo', x: 46, y: 29, texto: 'Pântano dos Lamentos. Não beba da água. Ela se lembra de você.' },
  { tipo: 'chefe', id: 'chefe_dama_entidade', mapa: 'mundo', x: 48, y: 6, encontroId: 'chefe_dama', entidadeId: 'chefe_dama' },
  { tipo: 'inimigo', id: 'inimigo_p1', mapa: 'mundo', x: 38, y: 26, encontroId: 'encontro_serpentes' },
  { tipo: 'inimigo', id: 'inimigo_p2', mapa: 'mundo', x: 58, y: 26, encontroId: 'encontro_afogados' },
  { tipo: 'inimigo', id: 'inimigo_p3', mapa: 'mundo', x: 42, y: 15, encontroId: 'encontro_bruxa' },
  { tipo: 'inimigo', id: 'inimigo_p4', mapa: 'mundo', x: 55, y: 13, encontroId: 'encontro_serpentes' },
  { tipo: 'inimigo', id: 'inimigo_p5', mapa: 'mundo', x: 36, y: 6, encontroId: 'encontro_afogados' },
  { tipo: 'inimigo', id: 'inimigo_p6', mapa: 'mundo', x: 60, y: 8, encontroId: 'encontro_bruxa' },

  // ============================== FORTALEZA ==============================
  { tipo: 'cristal', id: 'cristal_fortaleza', mapa: 'mundo', x: 82, y: 29, nome: 'Cristal da Fortaleza' },
  {
    tipo: 'npc',
    id: 'darian',
    mapa: 'mundo',
    x: 80,
    y: 29,
    nome: 'Darian, o Escudo',
    dialogo: 'darian_encontro',
    dialogoRepeticao: 'darian_apos',
    flagRepeticao: 'recrutou_darian',
    cor: '#c9a227',
    forma: 'paladino',
    retrato: 'paladino'
  },
  {
    tipo: 'npc',
    id: 'cavaleiro_fantasma',
    mapa: 'mundo',
    x: 70,
    y: 24,
    nome: 'Cavaleiro sem Nome',
    dialogo: 'cavaleiro_fantasma',
    cor: '#7b8498',
    forma: 'cavaleiro',
    retrato: 'npc'
  },
  {
    tipo: 'npc',
    id: 'mercador_errante',
    mapa: 'mundo',
    x: 86,
    y: 28,
    nome: 'Mercador Errante',
    dialogo: 'mercador_errante',
    cor: '#8b7a4a',
    forma: 'npc',
    retrato: 'npc',
    lojaId: 'loja_errante'
  },
  { tipo: 'bau', id: 'bau_fortaleza_1', mapa: 'mundo', x: 70, y: 23, descricao: 'Um baú de guerra.', itemId: 'pocao_maior', quantidade: 2 },
  { tipo: 'bau', id: 'bau_fortaleza_2', mapa: 'mundo', x: 90, y: 20, descricao: 'Um baú trancado com ferro negro.', itemId: 'olho_corvo' },
  { tipo: 'bau', id: 'bau_fortaleza_3', mapa: 'mundo', x: 74, y: 12, descricao: 'Um baú no antigo posto de guarda.', ouro: 200 },
  { tipo: 'braseiro', id: 'braseiro_fortaleza', mapa: 'mundo', x: 80, y: 18, dialogoId: 'lore_fortaleza' },
  { tipo: 'placa', id: 'placa_fortaleza', mapa: 'mundo', x: 78, y: 29, texto: 'Fortaleza do Abismo. Os cavaleiros do rei ainda marcham — mas não respiram.' },
  { tipo: 'chefe', id: 'chefe_cavaleiro_entidade', mapa: 'mundo', x: 80, y: 6, encontroId: 'chefe_cavaleiro', entidadeId: 'chefe_cavaleiro' },
  { tipo: 'inimigo', id: 'inimigo_c1', mapa: 'mundo', x: 70, y: 26, encontroId: 'encontro_cavaleiros' },
  { tipo: 'inimigo', id: 'inimigo_c2', mapa: 'mundo', x: 90, y: 26, encontroId: 'encontro_gargulas' },
  { tipo: 'inimigo', id: 'inimigo_c3', mapa: 'mundo', x: 74, y: 15, encontroId: 'encontro_guardas' },
  { tipo: 'inimigo', id: 'inimigo_c4', mapa: 'mundo', x: 87, y: 12, encontroId: 'encontro_gargulas' },
  { tipo: 'inimigo', id: 'inimigo_c5', mapa: 'mundo', x: 68, y: 6, encontroId: 'encontro_cavaleiros' },
  { tipo: 'inimigo', id: 'inimigo_c6', mapa: 'mundo', x: 92, y: 7, encontroId: 'encontro_guardas' },

  // ================================ RUÍNAS ================================
  { tipo: 'bau', id: 'bau_ruina_1', mapa: 'mundo', x: 36, y: 96, descricao: 'Um baú dentro de um sarcófago.', itemId: 'essencia_alma' },
  { tipo: 'bau', id: 'bau_ruina_2', mapa: 'mundo', x: 60, y: 94, descricao: 'Um baú coberto de poeira real.', itemId: 'espada_prata' },
  { tipo: 'bau', id: 'bau_ruina_3', mapa: 'mundo', x: 42, y: 96, descricao: 'Um baú selado com o brasão antigo.', ouro: 260 },
  { tipo: 'braseiro', id: 'braseiro_ruinas', mapa: 'mundo', x: 48, y: 94, dialogoId: 'lore_ruinas' },
  { tipo: 'placa', id: 'placa_ruinas', mapa: 'mundo', x: 46, y: 88, texto: 'Ruínas do Primeiro Juramento. A escadaria desce para o santuário.' },
  { tipo: 'inimigo', id: 'inimigo_r1', mapa: 'mundo', x: 38, y: 94, encontroId: 'encontro_espectros' },
  { tipo: 'inimigo', id: 'inimigo_r2', mapa: 'mundo', x: 58, y: 94, encontroId: 'encontro_ossadas' },
  { tipo: 'inimigo', id: 'inimigo_r3', mapa: 'mundo', x: 36, y: 99, encontroId: 'encontro_guardioes_ruina' },
  { tipo: 'inimigo', id: 'inimigo_r4', mapa: 'mundo', x: 60, y: 99, encontroId: 'encontro_espectros' },
  { tipo: 'inimigo', id: 'inimigo_r5', mapa: 'mundo', x: 48, y: 97, encontroId: 'encontro_ossadas' },
  {
    tipo: 'portal',
    id: 'portal_santuario',
    mapa: 'mundo',
    x: 48,
    y: 101,
    destino: 'santuario',
    destinoX: 6,
    destinoY: 34,
    nome: 'Santuário do Primeiro Juramento',
    musica: 'santuario',
    rotulo: 'Descer ao santuário',
    condicaoFlag: 'santuario_aberto',
    dialogoBloqueado: 'santuario_bloqueado'
  },

  // ============================== SANTUÁRIO ==============================
  { tipo: 'cristal', id: 'cristal_santuario', mapa: 'santuario', x: 7, y: 34, nome: 'Cristal do Santuário' },
  {
    tipo: 'npc',
    id: 'malachar',
    mapa: 'santuario',
    x: 45,
    y: 12,
    nome: 'Malachar, o Primeiro',
    dialogo: 'malachar',
    cor: '#4b3d63',
    forma: 'lich',
    retrato: 'lich'
  },
  { tipo: 'bau', id: 'bau_santuario_1', mapa: 'santuario', x: 20, y: 30, descricao: 'Um baú esquecido na sala das estátuas.', itemId: 'pocao_maior', quantidade: 2 },
  { tipo: 'bau', id: 'bau_santuario_2', mapa: 'santuario', x: 33, y: 28, descricao: 'Um baú atrás de uma coluna.', itemId: 'elixir' },
  { tipo: 'braseiro', id: 'braseiro_santuario', mapa: 'santuario', x: 29, y: 13, dialogoId: 'lore_santuario' },
  { tipo: 'inimigo', id: 'inimigo_s1', mapa: 'santuario', x: 16, y: 33, encontroId: 'encontro_sombras' },
  { tipo: 'inimigo', id: 'inimigo_s2', mapa: 'santuario', x: 26, y: 29, encontroId: 'encontro_sombras' },
  { tipo: 'inimigo', id: 'inimigo_s3', mapa: 'santuario', x: 33, y: 12, encontroId: 'encontro_sombras' },
  { tipo: 'inimigo', id: 'inimigo_s4', mapa: 'santuario', x: 39, y: 12, encontroId: 'encontro_sombras' },
  {
    tipo: 'portal',
    id: 'portal_mundo',
    mapa: 'santuario',
    x: 5,
    y: 35,
    destino: 'mundo',
    destinoX: 48,
    destinoY: 100,
    nome: 'Ruínas do Castelo Antigo',
    musica: 'ruinas',
    rotulo: 'Subir para as ruínas'
  },
  { tipo: 'chefe', id: 'chefe_rei_entidade', mapa: 'santuario', x: 46, y: 8, encontroId: 'chefe_rei', entidadeId: 'chefe_rei' }
];

export function obterSpawns(mapaId: string): SpawnEntidade[] {
  return SPAWNS.filter((spawn) => spawn.mapa === mapaId);
}
