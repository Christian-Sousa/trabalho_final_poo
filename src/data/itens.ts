import { DadosInvalidosError } from '../errors/Erros.js';
import type { ClasseId, DefinicaoItem, TipoItem } from '../model/tipos.js';

/**
 * Catálogo de itens do jogo.
 *
 * Para adicionar um item, basta registrá-lo aqui. A interface, o inventário,
 * as lojas e as batalhas consultam este catálogo por id.
 */
const ITENS: DefinicaoItem[] = [
  // ----------------------------- CONSUMÍVEIS -----------------------------
  {
    id: 'erva_curativa',
    nome: 'Erva Curativa',
    descricao: 'Uma erva amarga de Brumafria. Restaura 20 de PV.',
    tipo: 'consumivel',
    preco: 8,
    icone: '🌿',
    empilhavel: true,
    raridade: 'comum',
    efeito: { cura: 20, alvoDano: 'aliado' }
  },
  {
    id: 'pao_viagem',
    nome: 'Pão de Viagem',
    descricao: 'Pão escuro e denso. Restaura 35 de PV.',
    tipo: 'consumivel',
    preco: 14,
    icone: '🍞',
    empilhavel: true,
    raridade: 'comum',
    efeito: { cura: 35 }
  },
  {
    id: 'pocao_menor',
    nome: 'Poção Menor',
    descricao: 'Restaura 70 de PV de um aliado.',
    tipo: 'consumivel',
    preco: 28,
    icone: '🧪',
    empilhavel: true,
    raridade: 'comum',
    efeito: { cura: 70 }
  },
  {
    id: 'pocao_maior',
    nome: 'Poção Maior',
    descricao: 'Restaura 190 de PV de um aliado.',
    tipo: 'consumivel',
    preco: 85,
    icone: '⚗️',
    empilhavel: true,
    raridade: 'incomum',
    efeito: { cura: 190 }
  },
  {
    id: 'eter',
    nome: 'Éter',
    descricao: 'Restaura 45 de mana de um aliado.',
    tipo: 'consumivel',
    preco: 65,
    icone: '🔷',
    empilhavel: true,
    raridade: 'incomum',
    efeito: { mana: 45 }
  },
  {
    id: 'antidoto',
    nome: 'Antídoto',
    descricao: 'Remove veneno, queimadura e sangramento de um aliado.',
    tipo: 'consumivel',
    preco: 24,
    icone: '💧',
    empilhavel: true,
    raridade: 'comum',
    efeito: { limparNegativos: true }
  },
  {
    id: 'essencia_alma',
    nome: 'Essência de Alma',
    descricao: 'Revive um aliado caído com 50% dos PV.',
    tipo: 'consumivel',
    preco: 130,
    icone: '🕯️',
    empilhavel: true,
    raridade: 'raro',
    efeito: { reviver: 0.5 }
  },
  {
    id: 'elixir',
    nome: 'Elixir do Juramento',
    descricao: 'Restaura todos os PV e toda a mana de um aliado.',
    tipo: 'consumivel',
    preco: 320,
    icone: '🏺',
    empilhavel: true,
    raridade: 'lendario',
    efeito: { percentualCura: 1, mana: 999 }
  },
  {
    id: 'bomba',
    nome: 'Bomba de Pólvora',
    descricao: 'Causa 70 de dano a todos os inimigos.',
    tipo: 'consumivel',
    preco: 52,
    icone: '💣',
    empilhavel: true,
    raridade: 'incomum',
    efeito: { dano: 70, alvoDano: 'todosInimigos' }
  },
  {
    id: 'tonico_guerra',
    nome: 'Tônico de Guerra',
    descricao: 'Aumenta o ataque de um aliado por 3 turnos.',
    tipo: 'consumivel',
    preco: 48,
    icone: '🫙',
    empilhavel: true,
    raridade: 'incomum',
    efeito: { aplicar: { id: 'ataque_up', duracao: 3, potencia: 0.3 } }
  },
  {
    id: 'poeira_fuga',
    nome: 'Poeira Cegante',
    descricao: 'Reduz a velocidade de todos os inimigos por 2 turnos.',
    tipo: 'consumivel',
    preco: 44,
    icone: '✨',
    empilhavel: true,
    raridade: 'comum',
    efeito: {
      alvoDano: 'todosInimigos',
      aplicar: { id: 'velocidade_down', duracao: 2, potencia: 0.3 }
    }
  },

  // ------------------------------- ARMAS --------------------------------
  {
    id: 'espada_aprendiz',
    nome: 'Espada do Aprendiz',
    descricao: 'Uma lâmina simples, mas honesta. +6 de poder.',
    tipo: 'arma',
    preco: 0,
    icone: '🗡️',
    empilhavel: false,
    raridade: 'comum',
    equipamento: { slot: 'arma', poder: 6, bonus: { ataque: 2 } }
  },
  {
    id: 'espada_curta',
    nome: 'Espada Curta',
    descricao: 'Leve e equilibrada. +10 de poder e +4 de ataque.',
    tipo: 'arma',
    preco: 95,
    icone: '⚔️',
    empilhavel: false,
    raridade: 'comum',
    equipamento: { slot: 'arma', poder: 10, bonus: { ataque: 4 } }
  },
  {
    id: 'espada_prata',
    nome: 'Lâmina de Prata',
    descricao: 'Forjada para ferir criaturas corrompidas. +19 de poder.',
    tipo: 'arma',
    preco: 290,
    icone: '⚔️',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'arma', poder: 19, bonus: { ataque: 6 } }
  },
  {
    id: 'machado_guardiao',
    nome: 'Machado do Guardião',
    descricao: 'Pesado como o tronco de um século. +27 de poder.',
    tipo: 'arma',
    preco: 640,
    icone: '🪓',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'arma',
      poder: 27,
      bonus: { ataque: 8, velocidade: -2 }
    }
  },
  {
    id: 'cajado_carvalho',
    nome: 'Cajado de Carvalho',
    descricao: 'Canaliza a mana das raízes antigas. +9 de poder e +15 de mana.',
    tipo: 'arma',
    preco: 120,
    icone: '🪄',
    empilhavel: false,
    raridade: 'comum',
    equipamento: {
      slot: 'arma',
      poder: 9,
      bonus: { ataque: 3, manaMaximo: 15 }
    }
  },
  {
    id: 'cetro_arcano',
    nome: 'Cetro Arcano',
    descricao: 'Um cristal que pulsa com luz fria. +17 de poder.',
    tipo: 'arma',
    preco: 430,
    icone: '🔮',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'arma',
      poder: 17,
      bonus: { ataque: 8, manaMaximo: 30 }
    }
  },
  {
    id: 'arco_longo',
    nome: 'Arco Longo',
    descricao: 'Alcance e precisão. +12 de poder e +2 de velocidade.',
    tipo: 'arma',
    preco: 185,
    icone: '🏹',
    empilhavel: false,
    raridade: 'comum',
    equipamento: {
      slot: 'arma',
      poder: 12,
      bonus: { ataque: 4, velocidade: 2 }
    }
  },
  {
    id: 'adagas_gemeas',
    nome: 'Adagas Gêmeas',
    descricao: 'Duas lâminas rápidas. +11 de poder e +4 de velocidade.',
    tipo: 'arma',
    preco: 250,
    icone: '🗡️',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: {
      slot: 'arma',
      poder: 11,
      bonus: { ataque: 3, velocidade: 4, sorte: 4 }
    }
  },
  {
    id: 'lamina_sombria',
    nome: 'Lâmina Sombria',
    descricao: 'Corta a luz e a esperança. +23 de poder.',
    tipo: 'arma',
    preco: 540,
    icone: '🌑',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'arma',
      poder: 23,
      bonus: { ataque: 7, sorte: -2 }
    }
  },
  {
    id: 'cetro_ossos',
    nome: 'Cetro de Ossos',
    descricao: 'Sussurra nomes esquecidos. +20 de poder e +20 de mana.',
    tipo: 'arma',
    preco: 500,
    icone: '🦴',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'arma',
      poder: 20,
      bonus: { ataque: 9, manaMaximo: 20 }
    }
  },
  {
    id: 'martelo_abismo',
    nome: 'Martelo do Abismo',
    descricao: 'O peso de uma montanha. +31 de poder e +10 de ataque.',
    tipo: 'arma',
    preco: 820,
    icone: '🔨',
    empilhavel: false,
    raridade: 'lendario',
    equipamento: {
      slot: 'arma',
      poder: 31,
      bonus: { ataque: 10, velocidade: -3 }
    }
  },

  // ----------------------------- ARMADURAS ------------------------------
  {
    id: 'tunica_viagem',
    nome: 'Túnica de Viagem',
    descricao: 'Tecido grosso e remendado. +3 de defesa.',
    tipo: 'armadura',
    preco: 0,
    icone: '🧥',
    empilhavel: false,
    raridade: 'comum',
    equipamento: { slot: 'armadura', bonus: { defesa: 3 } }
  },
  {
    id: 'couro_batido',
    nome: 'Couro Batido',
    descricao: 'Proteção de viajante. +6 de defesa e +20 de PV.',
    tipo: 'armadura',
    preco: 125,
    icone: '🛡️',
    empilhavel: false,
    raridade: 'comum',
    equipamento: { slot: 'armadura', bonus: { defesa: 6, pvMaximo: 20 } }
  },
  {
    id: 'cota_malha',
    nome: 'Cota de Malha',
    descricao: 'Anéis de ferro entrelaçados. +10 de defesa e +40 de PV.',
    tipo: 'armadura',
    preco: 310,
    icone: '🛡️',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'armadura', bonus: { defesa: 10, pvMaximo: 40 } }
  },
  {
    id: 'armadura_guardiao',
    nome: 'Armadura do Guardião',
    descricao: 'Placas antigas que ainda protegem o bosque. +15 de defesa.',
    tipo: 'armadura',
    preco: 620,
    icone: '🛡️',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'armadura',
      bonus: { defesa: 15, pvMaximo: 60, velocidade: -2 }
    }
  },
  {
    id: 'manto_arcano',
    nome: 'Manto Arcano',
    descricao: 'Tecido estelar. +5 de defesa e +30 de mana.',
    tipo: 'armadura',
    preco: 230,
    icone: '🧙',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'armadura', bonus: { defesa: 5, manaMaximo: 30 } }
  },
  {
    id: 'egide_sagrada',
    nome: 'Égide Sagrada',
    descricao: 'O juramento dos antigos paladinos. +14 de defesa.',
    tipo: 'armadura',
    preco: 720,
    icone: '🛡️',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'armadura',
      bonus: { defesa: 14, pvMaximo: 40, sorte: 2 }
    }
  },
  {
    id: 'manto_sombrio',
    nome: 'Manto Sombrio',
    descricao: 'Quase não faz sombra. +8 de defesa e +3 de velocidade.',
    tipo: 'armadura',
    preco: 530,
    icone: '🥷',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'armadura',
      bonus: { defesa: 8, velocidade: 3, sorte: 3 }
    }
  },

  // ----------------------------- ACESSÓRIOS -----------------------------
  {
    id: 'anel_sorte',
    nome: 'Anel da Sorte',
    descricao: 'Uma pedra que parece sorrir. +7 de sorte.',
    tipo: 'acessorio',
    preco: 180,
    icone: '💍',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'acessorio', bonus: { sorte: 7 } }
  },
  {
    id: 'botas_leves',
    nome: 'Botas Leves',
    descricao: 'Passos que mal tocam o chão. +5 de velocidade.',
    tipo: 'acessorio',
    preco: 160,
    icone: '👢',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'acessorio', bonus: { velocidade: 5 } }
  },
  {
    id: 'amuleto_mana',
    nome: 'Amuleto de Mana',
    descricao: 'Um fragmento de cristal azul. +30 de mana.',
    tipo: 'acessorio',
    preco: 150,
    icone: '🔹',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'acessorio', bonus: { manaMaximo: 30 } }
  },
  {
    id: 'talisma_vida',
    nome: 'Talismã de Vida',
    descricao: 'Protege o coração do portador. +55 de PV.',
    tipo: 'acessorio',
    preco: 210,
    icone: '❤️',
    empilhavel: false,
    raridade: 'incomum',
    equipamento: { slot: 'acessorio', bonus: { pvMaximo: 55 } }
  },
  {
    id: 'olho_corvo',
    nome: 'Olho do Corvo',
    descricao: 'Vê o ponto fraco de cada criatura. +9 de sorte.',
    tipo: 'acessorio',
    preco: 360,
    icone: '👁️',
    empilhavel: false,
    raridade: 'raro',
    equipamento: {
      slot: 'acessorio',
      bonus: { sorte: 9, ataque: 2 },
      multiplicadorCritico: 0.15
    }
  },
  {
    id: 'coracao_guardiao',
    nome: 'Coração do Guardião',
    descricao: 'Ainda bate, mesmo depois de tanto tempo. +80 de PV.',
    tipo: 'acessorio',
    preco: 820,
    icone: '💚',
    empilhavel: false,
    raridade: 'lendario',
    equipamento: {
      slot: 'acessorio',
      bonus: { pvMaximo: 80, defesa: 4, manaMaximo: 15 }
    }
  },
  {
    id: 'sinete_real',
    nome: 'Sinete Real',
    descricao: 'O selo dos reis de Heindar. +3 em todos os atributos.',
    tipo: 'acessorio',
    preco: 950,
    icone: '👑',
    empilhavel: false,
    raridade: 'lendario',
    equipamento: {
      slot: 'acessorio',
      bonus: {
        pvMaximo: 30,
        ataque: 3,
        manaMaximo: 30,
        velocidade: 3,
        defesa: 3,
        sorte: 3
      }
    }
  },

  // ------------------------------ MATERIAIS -----------------------------
  {
    id: 'presa_lobo',
    nome: 'Presa de Lobo',
    descricao: 'Material de caça. Pode ser vendido em Brumafria.',
    tipo: 'material',
    preco: 18,
    icone: '🦷',
    empilhavel: true,
    raridade: 'comum'
  },
  {
    id: 'seiva_negra',
    nome: 'Seiva Negra',
    descricao: 'Uma substância pegajosa que parece se mover.',
    tipo: 'material',
    preco: 26,
    icone: '🫧',
    empilhavel: true,
    raridade: 'comum'
  },
  {
    id: 'escama_pantano',
    nome: 'Escama do Pântano',
    descricao: 'Escama fria, coberta de limo.',
    tipo: 'material',
    preco: 34,
    icone: '🐍',
    empilhavel: true,
    raridade: 'incomum'
  },
  {
    id: 'ferro_amaldicoado',
    nome: 'Ferro Amaldiçoado',
    descricao: 'Metal que sussurra quando é tocado.',
    tipo: 'material',
    preco: 55,
    icone: '⛓️',
    empilhavel: true,
    raridade: 'raro'
  },
  {
    id: 'osso_anciao',
    nome: 'Osso Ancestral',
    descricao: 'Restos de alguém que tentou deter o Abismo.',
    tipo: 'material',
    preco: 75,
    icone: '🦴',
    empilhavel: true,
    raridade: 'raro'
  },
  {
    id: 'fragmento_selo',
    nome: 'Fragmento do Selo',
    descricao: 'Um pedaço do primeiro juramento. Vibra perto do santuário.',
    tipo: 'material',
    preco: 120,
    icone: '🔱',
    empilhavel: true,
    raridade: 'lendario'
  }
];

const POR_ID = new Map(ITENS.map((item) => [item.id, item]));

export function obterItem(id: string): DefinicaoItem {
  const item = POR_ID.get(id);
  if (!item) {
    throw new DadosInvalidosError(`O item "${id}" não existe no catálogo.`);
  }
  return item;
}

export function itemExiste(id: string): boolean {
  return POR_ID.has(id);
}

export function listarItens(tipo?: TipoItem): DefinicaoItem[] {
  return tipo ? ITENS.filter((item) => item.tipo === tipo) : [...ITENS];
}

export function itensIniciaisPorClasse(classe: ClasseId): {
  arma: string;
  armadura: string;
  acessorio?: string;
} {
  switch (classe) {
    case 'mago':
    case 'invocador':
    case 'necromante':
      return { arma: 'cajado_carvalho', armadura: 'manto_arcano' };
    case 'arqueiro':
    case 'ninja':
      return { arma: 'arco_longo', armadura: 'couro_batido' };
    case 'curandeiro':
    case 'alquimista':
      return { arma: 'cajado_carvalho', armadura: 'tunica_viagem' };
    case 'paladino':
      return { arma: 'espada_curta', armadura: 'egide_sagrada' };
    default:
      return { arma: 'espada_aprendiz', armadura: 'tunica_viagem' };
  }
}
