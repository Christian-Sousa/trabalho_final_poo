export const MISSOES = [
    {
        id: 'prologo',
        titulo: 'O Primeiro Juramento',
        descricao: 'A noite não termina há três meses. Em Brumafria, um mestre espera alguém disposto a escolher uma classe e carregar o juramento.',
        objetivo: 'Fale com Mestre Aldric, escolha sua classe e convide Lia para o grupo.',
        recompensa: 'Classe do protagonista, Lia no grupo e passagem liberada pelos guardas.',
        principal: true,
        flagConcluida: 'recrutou_lia'
    },
    {
        id: 'guardioes',
        titulo: 'Os Três Guardiões',
        descricao: 'Três guardiões mantêm o selo: o Lenhador Oco na floresta, A Lamentadora no pântano e o Cavaleiro do Abismo na fortaleza. Cada um carrega um fragmento do juramento.',
        objetivo: 'Pegue o machado do Lenhador Oco, apague o incêndio com a Lágrima de Cristal e derrote os três guardiões.',
        recompensa: 'Três fragmentos do juramento e a nota do Cavaleiro.',
        principal: true,
        flagConcluida: 'guardioes_derrotados'
    },
    {
        id: 'castelo',
        titulo: 'A Chave da Biblioteca',
        descricao: 'A nota do Cavaleiro do Abismo revela que a chave do Castelo Antigo está na biblioteca do rei. O monarca sabe mais do que admite.',
        objetivo: 'Leve a nota ao Bibliotecário Ordo, pegue a Chave da Biblioteca e abra o portão do Castelo Antigo.',
        recompensa: 'Acesso aos tabletes do Castelo Antigo.',
        principal: true,
        flagConcluida: 'portao_ruinas_aberto'
    },
    {
        id: 'santuario',
        titulo: 'A Coroa Podre',
        descricao: 'Os tabletes revelam que o rei antigo selou o Devorador e que o rei atual tentou desfazer o selo. A quarta parte dorme no trono de Brumafria.',
        objetivo: 'Volte ao trono e enfrente Aldemar, o Rei Corrompido.',
        recompensa: 'O fim da noite eterna.',
        principal: true,
        flagConcluida: 'jogo_concluido'
    },
    {
        id: 'arena',
        titulo: 'A Arena de Brumafria',
        descricao: 'Mestre Brann procura alguém capaz de sobreviver a um duelo de verdade.',
        objetivo: 'Vença um duelo na arena da vila.',
        recompensa: 'Ouro e o respeito da vila.',
        principal: false,
        flagConcluida: 'arena_vitoria'
    },
    {
        id: 'mercado',
        titulo: 'Sangue Novo',
        descricao: 'A Recrutadora Vhal traz mercenários de terras distantes para reforçar o grupo.',
        objetivo: 'Contrate um mercenário na praça.',
        recompensa: 'Um novo herói na reserva.',
        principal: false,
        flagConcluida: 'mercenario_contratado'
    }
];
export function obterMissao(id) {
    return MISSOES.find((missao) => missao.id === id);
}
