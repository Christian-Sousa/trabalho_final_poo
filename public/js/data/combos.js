/**
 * Combos assinatura: quando dois personagens declaram as habilidades
 * indicadas na mesma rodada, as duas ações se fundem em um golpe único.
 *
 * O jogador descobre os combos no Códice do menu.
 */
export const COMBOS = [
    {
        id: 'chama_do_aco',
        nome: 'Chama do Aço',
        descricao: 'Golpe Brutal + Bola de Fogo. O aço incandescente atravessa a guarda inimiga.',
        requisitos: [
            { classe: 'guerreiro', habilidadeId: 'golpe_brutal' },
            { classe: 'mago', habilidadeId: 'bola_de_fogo' }
        ],
        tipo: 'danoUnico',
        multiplicador: 1.6,
        efeito: { id: 'queimadura', chance: 0.7, duracao: 2 },
        icone: '🔥⚔'
    },
    {
        id: 'presa_partida',
        nome: 'Presa Partida',
        descricao: 'Flecha Certeira + Investida. O inimigo é cravado no chão antes de perceber.',
        requisitos: [
            { classe: 'arqueiro', habilidadeId: 'flecha_certeira' },
            { classe: 'guerreiro', habilidadeId: 'investida' }
        ],
        tipo: 'danoUnico',
        multiplicador: 1.9,
        efeito: { id: 'sangramento', chance: 1, duracao: 3 },
        icone: '🏹💥'
    },
    {
        id: 'tempestade_de_vidro',
        nome: 'Tempestade de Vidro',
        descricao: 'Chuva de Flechas + Lança de Gelo. Uma saraivada de estilhaços atinge o campo todo.',
        requisitos: [
            { classe: 'arqueiro', habilidadeId: 'chuva_de_flechas' },
            { classe: 'mago', habilidadeId: 'lanca_de_gelo' }
        ],
        tipo: 'danoTodos',
        multiplicador: 1.35,
        efeito: { id: 'congelamento', chance: 0.45, duracao: 1 },
        icone: '❄➶'
    },
    {
        id: 'bencao_do_juramento',
        nome: 'Bênção do Juramento',
        descricao: 'Cura Sagrada + Escudo Sagrado. A luz do juramento restaura e protege todo o grupo.',
        requisitos: [
            { classe: 'curandeiro', habilidadeId: 'cura_sagrada' },
            { classe: 'paladino', habilidadeId: 'escudo_sagrado' }
        ],
        tipo: 'curaTodos',
        multiplicador: 1.6,
        icone: '✨🛡'
    },
    {
        id: 'pacto_de_sangue',
        nome: 'Pacto de Sangue',
        descricao: 'Drenar Vida + Toque da Morte. Os dois magos roubam a alma do alvo e a dividem com o grupo.',
        requisitos: [
            { classe: 'vampiro', habilidadeId: 'drenar_vida' },
            { classe: 'necromante', habilidadeId: 'toque_da_morte' }
        ],
        tipo: 'danoECura',
        multiplicador: 1.5,
        efeito: { id: 'maldicao', chance: 1, duracao: 3 },
        icone: '🩸💀'
    },
    {
        id: 'danca_das_sombras',
        nome: 'Dança das Sombras',
        descricao: 'Corte Sombrio + Machado Giratório. Lâminas surgem de todas as direções.',
        requisitos: [
            { classe: 'ninja', habilidadeId: 'corte_sombrio' },
            { classe: 'barbaro', habilidadeId: 'machado_giratorio' }
        ],
        tipo: 'danoTodos',
        multiplicador: 1.3,
        efeito: { id: 'sangramento', chance: 0.6, duracao: 2 },
        icone: '🌑🪓'
    },
    {
        id: 'frasco_espectral',
        nome: 'Frasco Espectral',
        descricao: 'Bomba Ácida + Invasão Espectral. A alquimia abre uma fenda para o plano dos espíritos.',
        requisitos: [
            { classe: 'alquimista', habilidadeId: 'bomba_acida' },
            { classe: 'invocador', habilidadeId: 'invasao_espectral' }
        ],
        tipo: 'danoTodos',
        multiplicador: 1.25,
        efeito: { id: 'veneno', chance: 0.6, duracao: 3 },
        icone: '⚗👻'
    }
];
export function comboPorId(id) {
    return COMBOS.find((combo) => combo.id === id);
}
export function combosDaClasse(classe) {
    return COMBOS.filter((combo) => combo.requisitos.some((requisito) => requisito.classe === classe));
}
