export const LOJAS = {
    loja_brumafria: {
        id: 'loja_brumafria',
        nome: 'Armazém de Torvald',
        descricao: 'O melhor de Brumafria para quem vai morrer longe de casa.',
        itens: [
            'erva_curativa',
            'pao_viagem',
            'pocao_menor',
            'antidoto',
            'eter',
            'bomba',
            'tonico_guerra',
            'espada_curta',
            'couro_batido',
            'cajado_carvalho',
            'arco_longo',
            'anel_sorte',
            'amuleto_mana',
            'botas_leves'
        ]
    },
    loja_errante: {
        id: 'loja_errante',
        nome: 'Carroça do Mercador Errante',
        descricao: 'Relíquias compradas de aventureiros que não voltaram.',
        itens: [
            'pocao_maior',
            'eter',
            'essencia_alma',
            'elixir',
            'espada_prata',
            'cota_malha',
            'manto_arcano',
            'manto_sombrio',
            'egide_sagrada',
            'talisma_vida',
            'olho_corvo',
            'coracao_guardiao',
            'sinete_real'
        ]
    }
};
export function obterLoja(id) {
    return LOJAS[id] ?? LOJAS.loja_brumafria;
}
