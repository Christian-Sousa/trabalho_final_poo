import { DadosInvalidosError } from '../errors/Erros.js';
import type { EncontroBatalha } from '../model/tipos.js';

/**
 * Encontros do mundo.
 *
 * Inimigos comuns usam o modo "equipes"; guardiões e o rei usam
 * "contraChefe"; a arena da vila usa "duelo" e "equipes".
 */
export const ENCONTROS: Record<string, EncontroBatalha> = {
  // ------------------------------ FLORESTA ------------------------------
  encontro_lobos: {
    id: 'encontro_lobos',
    modo: 'equipes',
    nomeLocal: 'Floresta dos Sussurros',
    grupos: ['lobos_floresta'],
    nivel: 3
  },
  encontro_arvores: {
    id: 'encontro_arvores',
    modo: 'equipes',
    nomeLocal: 'Clareira Viva',
    grupos: ['arvores_vivas'],
    nivel: 4
  },
  encontro_lobo_arvore: {
    id: 'encontro_lobo_arvore',
    modo: 'equipes',
    nomeLocal: 'Bosque Profundo',
    grupos: ['lobo_arvore'],
    nivel: 5
  },
  chefe_lenhador: {
    id: 'chefe_lenhador',
    modo: 'contraChefe',
    nomeLocal: 'Coração da Floresta',
    grupos: [],
    nivel: 6,
    chefeId: 'lenhador_oco',
    dialogoAntes: 'chefe_lenhador_antes',
    dialogoDepois: 'chefe_lenhador_depois',
    flagVitoria: 'guardiao_floresta',
    ouroBonus: 120,
    musica: 'chefe'
  },

  // ------------------------------- PÂNTANO -------------------------------
  encontro_serpentes: {
    id: 'encontro_serpentes',
    modo: 'equipes',
    nomeLocal: 'Pântano dos Lamentos',
    grupos: ['serpentes_lodo'],
    nivel: 6
  },
  encontro_afogados: {
    id: 'encontro_afogados',
    modo: 'equipes',
    nomeLocal: 'Vila Submersa',
    grupos: ['afogados'],
    nivel: 7
  },
  encontro_bruxa: {
    id: 'encontro_bruxa',
    modo: 'equipes',
    nomeLocal: 'Cabana da Bruxa',
    grupos: ['bruxa_serpente'],
    nivel: 8
  },
  chefe_dama: {
    id: 'chefe_dama',
    modo: 'contraChefe',
    nomeLocal: 'Trono Submerso',
    grupos: [],
    nivel: 9,
    chefeId: 'dama_lamento',
    dialogoAntes: 'chefe_dama_antes',
    dialogoDepois: 'chefe_dama_depois',
    flagVitoria: 'guardiao_pantano',
    ouroBonus: 180,
    musica: 'chefe'
  },

  // ------------------------------ FORTALEZA ------------------------------
  encontro_cavaleiros: {
    id: 'encontro_cavaleiros',
    modo: 'equipes',
    nomeLocal: 'Pátio da Fortaleza',
    grupos: ['cavaleiros_caidos'],
    nivel: 9
  },
  encontro_gargulas: {
    id: 'encontro_gargulas',
    modo: 'equipes',
    nomeLocal: 'Torre das Gárgulas',
    grupos: ['gargulas'],
    nivel: 10
  },
  encontro_guardas: {
    id: 'encontro_guardas',
    modo: 'equipes',
    nomeLocal: 'Portão do Abismo',
    grupos: ['guardas_abismo'],
    nivel: 11
  },
  chefe_cavaleiro: {
    id: 'chefe_cavaleiro',
    modo: 'contraChefe',
    nomeLocal: 'Salão do Guardião',
    grupos: [],
    nivel: 12,
    chefeId: 'cavaleiro_abismo',
    dialogoAntes: 'chefe_cavaleiro_antes',
    dialogoDepois: 'chefe_cavaleiro_depois',
    flagVitoria: 'guardiao_fortaleza',
    ouroBonus: 260,
    musica: 'chefe'
  },

  // -------------------------------- RUÍNAS --------------------------------
  encontro_espectros: {
    id: 'encontro_espectros',
    modo: 'equipes',
    nomeLocal: 'Ruínas do Castelo Antigo',
    grupos: ['espectros'],
    nivel: 12
  },
  encontro_ossadas: {
    id: 'encontro_ossadas',
    modo: 'equipes',
    nomeLocal: 'Cripta das Ruínas',
    grupos: ['ossadas'],
    nivel: 13
  },
  encontro_guardioes_ruina: {
    id: 'encontro_guardioes_ruina',
    modo: 'equipes',
    nomeLocal: 'Câmara Selada',
    grupos: ['guardioes_ruina'],
    nivel: 13
  },

  // ------------------------------ SANTUÁRIO ------------------------------
  encontro_sombras: {
    id: 'encontro_sombras',
    modo: 'equipes',
    nomeLocal: 'Santuário do Primeiro Juramento',
    grupos: ['sombras_santuario'],
    nivel: 14
  },
  chefe_rei: {
    id: 'chefe_rei',
    modo: 'contraChefe',
    nomeLocal: 'Câmara do Juramento',
    grupos: [],
    nivel: 16,
    chefeId: 'rei_corrompido',
    dialogoAntes: 'chefe_rei_antes',
    dialogoDepois: 'final_epilogo',
    flagVitoria: 'jogo_concluido',
    ouroBonus: 500,
    musica: 'final'
  },

  // --------------------------------- ARENA ---------------------------------
  arena_duelo: {
    id: 'arena_duelo',
    modo: 'duelo',
    nomeLocal: 'Arena de Brumafria',
    grupos: ['arena_duelo'],
    nivel: 6,
    ouroBonus: 90,
    musica: 'batalha'
  },
  arena_equipe: {
    id: 'arena_equipe',
    modo: 'equipes',
    nomeLocal: 'Arena de Brumafria',
    grupos: ['arena_equipe'],
    nivel: 8,
    ouroBonus: 180,
    musica: 'batalha'
  }
};

export function obterEncontro(id: string): EncontroBatalha {
  const encontro = ENCONTROS[id];
  if (!encontro) {
    throw new DadosInvalidosError(`Encontro desconhecido: ${id}.`);
  }
  return encontro;
}
