import { DadosInvalidosError } from '../errors/Erros.js';
/**
 * Catálogo de itens do jogo.
 *
 * Para adicionar um item, basta registrá-lo aqui. A interface, o inventário,
 * as lojas e as batalhas consultam este catálogo por id.
 */
const ITENS = [
    // ----------------------------- CONSUMÍVEIS -----------------------------
    {
        id: 'erva_curativa',
        nome: 'Erva Curativa',
        descricao: 'Uma erva amarga de Brumafria. Restaura 20 de PV.',
        tipo: 'consumivel',
        preco: 8,
        icone: '@i:15,11',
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
        icone: '@i:13,14',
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
        icone: '@i:4,9',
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
        icone: '@i:8,9',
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
        icone: '@i:5,9',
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
        icone: '@i:2,9',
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
        icone: '@i:9,9',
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
        icone: '@i:11,9',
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
        icone: '@i:12,10',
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
        icone: '@i:12,9',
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
        icone: '@i:12,20',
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
        icone: '@i:0,5',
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
        icone: '@i:4,5',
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
        icone: '@i:1,5',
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
        icone: '@i:11,5',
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
        icone: '@i:7,6',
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
        icone: '@i:8,6',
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
        icone: '@i:4,6',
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
        icone: '@i:6,5',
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
        icone: '@i:7,5',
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
        icone: '@i:10,6',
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
        icone: '@i:4,10',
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
        icone: '@i:9,7',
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
        icone: '@i:6,7',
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
        icone: '@i:4,7',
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
        icone: '@i:7,7',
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
        icone: '@i:8,7',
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
        icone: '@i:2,6',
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
        icone: '@i:14,7',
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
        icone: '@i:4,8',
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
        icone: '@i:2,8',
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
        icone: '@i:6,8',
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
        icone: '@i:7,8',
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
        icone: '@i:8,8',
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
        icone: '@i:15,12',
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
        icone: '@i:5,8',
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
        icone: '@i:9,17',
        empilhavel: true,
        raridade: 'comum'
    },
    {
        id: 'seiva_negra',
        nome: 'Seiva Negra',
        descricao: 'Uma substância pegajosa que parece se mover.',
        tipo: 'material',
        preco: 26,
        icone: '@i:5,18',
        empilhavel: true,
        raridade: 'comum'
    },
    {
        id: 'escama_pantano',
        nome: 'Escama do Pântano',
        descricao: 'Escama fria, coberta de limo.',
        tipo: 'material',
        preco: 34,
        icone: '@i:3,16',
        empilhavel: true,
        raridade: 'incomum'
    },
    {
        id: 'ferro_amaldicoado',
        nome: 'Ferro Amaldiçoado',
        descricao: 'Metal que sussurra quando é tocado.',
        tipo: 'material',
        preco: 55,
        icone: '@i:2,11',
        empilhavel: true,
        raridade: 'raro'
    },
    {
        id: 'osso_anciao',
        nome: 'Osso Ancestral',
        descricao: 'Restos de alguém que tentou deter o Abismo.',
        tipo: 'material',
        preco: 75,
        icone: '@i:0,0',
        empilhavel: true,
        raridade: 'raro'
    },
    {
        id: 'fragmento_selo',
        nome: 'Fragmento do Selo',
        descricao: 'Um pedaço do primeiro juramento. Vibra perto do castelo antigo.',
        tipo: 'material',
        preco: 120,
        icone: '@i:4,17',
        empilhavel: true,
        raridade: 'lendario'
    },
    // ----------------------------- ITENS-CHAVE -----------------------------
    {
        id: 'machado_lenhador',
        nome: 'Machado do Lenhador Oco',
        descricao: 'A lâmina que guardava a floresta. Derruba a árvore caída que sela o Pântano dos Lamentos.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:1,10',
        empilhavel: false,
        raridade: 'lendario'
    },
    {
        id: 'lagrima_cristal',
        nome: 'Lágrima de Cristal',
        descricao: 'A última lágrima de A Lamentadora. Apaga o incêndio eterno na entrada da Fortaleza do Abismo.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:14,12',
        empilhavel: false,
        raridade: 'lendario'
    },
    {
        id: 'nota_cavaleiro',
        nome: 'Nota do Cavaleiro do Abismo',
        descricao: '“A chave que abre o Castelo Antigo dorme na biblioteca do rei. O muro é alto, mas a palavra é mais.”',
        tipo: 'chave',
        preco: 0,
        icone: '@i:11,13',
        empilhavel: false,
        raridade: 'raro'
    },
    {
        id: 'chave_biblioteca',
        nome: 'Chave da Biblioteca',
        descricao: 'Uma chave de ferro frio, guardada entre livros que ninguém lê. Abre o portão do Castelo Antigo.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:10,11',
        empilhavel: false,
        raridade: 'lendario'
    },
    {
        id: 'fragmento_floresta',
        nome: 'Fragmento do Juramento — Floresta',
        descricao: 'A primeira das três partes confiadas aos guardiões. Pulso verde, cheiro de chuva.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:2,18',
        empilhavel: false,
        raridade: 'lendario'
    },
    {
        id: 'fragmento_pantano',
        nome: 'Fragmento do Juramento — Pântano',
        descricao: 'A segunda parte do selo. Fria como água funda, pesada como um nome esquecido.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:1,18',
        empilhavel: false,
        raridade: 'lendario'
    },
    {
        id: 'fragmento_fortaleza',
        nome: 'Fragmento do Juramento — Fortaleza',
        descricao: 'A terceira parte do selo. Ainda vibra com o ferro do Cavaleiro do Abismo.',
        tipo: 'chave',
        preco: 0,
        icone: '@i:0,18',
        empilhavel: false,
        raridade: 'lendario'
    }
];
const POR_ID = new Map(ITENS.map((item) => [item.id, item]));
export function obterItem(id) {
    const item = POR_ID.get(id);
    if (!item) {
        throw new DadosInvalidosError(`O item "${id}" não existe no catálogo.`);
    }
    return item;
}
export function itemExiste(id) {
    return POR_ID.has(id);
}
export function listarItens(tipo) {
    return tipo ? ITENS.filter((item) => item.tipo === tipo) : [...ITENS];
}
export function itensIniciaisPorClasse(classe) {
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
