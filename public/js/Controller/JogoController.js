import { BatalhaInvalidaError, ErroDeJogo } from '../errors/Erros.js';
import { JogoView } from '../view/JogoView.js';
const NOMES_MODOS = {
    duelo: 'Duelo Lendário',
    contraBoss: 'Equipe contra o Boss',
    equipes: 'Equipe contra Equipe'
};
/**
 * Conecta a interface ao domínio.
 *
 * O Controller valida o fluxo da interface, chama o Model e solicita a
 * atualização da View. Toda exceção de domínio é convertida em mensagem
 * compreensível na tela.
 */
export class JogoController {
    constructor(jogo) {
        this._modoSelecionado = 'duelo';
        this._batalha = null;
        this._atorSelecionadoId = null;
        this._acaoSelecionadaId = null;
        this._alvoSelecionadoId = null;
        this._timerIA = null;
        this._jogo = jogo;
        this._view = new JogoView({
            aoIrParaInicio: () => this.irParaInicio(),
            aoAbrirPersonagens: () => this.abrirPersonagens(),
            aoAbrirBatalha: () => this.abrirConfiguracaoBatalha(),
            aoCriarPersonagem: (dados) => this.criarPersonagem(dados),
            aoExcluirPersonagem: (id) => this.excluirPersonagem(id),
            aoCriarEquipe: (nome, ids) => this.criarEquipe(nome, ids),
            aoExcluirEquipe: (id) => this.excluirEquipe(id),
            aoSelecionarModo: (modo) => this.selecionarModo(modo),
            aoIniciarBatalha: () => this.iniciarBatalha(),
            aoSelecionarAtacante: (id) => this.selecionarAtacante(id),
            aoSelecionarAcao: (id) => this.selecionarAcao(id),
            aoSelecionarAlvo: (id) => this.selecionarAlvo(id),
            aoExecutarAcao: () => this.executarAcao(),
            aoEncerrarTurno: () => this.encerrarTurno(),
            aoAbandonarBatalha: () => this.abandonarBatalha(),
            aoReiniciarBatalha: () => this.reiniciarBatalha(),
            aoVoltarAoMenu: () => this.voltarAoMenu()
        });
        this.atualizarDados();
        this._view.mostrarTela('inicio');
    }
    irParaInicio() {
        if (!this.confirmarSaidaDaBatalha()) {
            return;
        }
        this.cancelarTimerIA();
        this._batalha = null;
        this.atualizarDados();
        this._view.mostrarTela('inicio');
    }
    abrirPersonagens() {
        if (!this.confirmarSaidaDaBatalha()) {
            return;
        }
        this.cancelarTimerIA();
        this._batalha = null;
        this.atualizarDados();
        this._view.mostrarTela('personagens');
    }
    abrirConfiguracaoBatalha() {
        if (this._batalha?.ativa) {
            this._view.mostrarTela('batalha');
            this.atualizarTelaBatalha();
            this.agendarProximaAcaoIA();
            return;
        }
        this.cancelarTimerIA();
        this._batalha = null;
        this._view.renderizarConfiguracao(this._modoSelecionado, this._jogo.listarPersonagens(), this._jogo.listarEquipes());
        this._view.mostrarTela('configuracao');
    }
    criarPersonagem(dados) {
        try {
            const jogador = this._jogo.cadastrarPersonagem({
                nome: dados.nome,
                tipo: dados.tipo,
                vida: dados.vida,
                forcaAtaque: dados.forcaAtaque,
                ...(dados.tipo === 'Guerreiro' ? { ataqueBonus: dados.ataqueBonus } : {}),
                ...(dados.tipo === 'Mago' ? { mana: dados.mana } : {}),
                ...(dados.tipo === 'Arqueiro'
                    ? { chanceCritico: dados.chanceCriticoPercentual / 100 }
                    : {}),
                ...(dados.tipo === 'Curandeiro' ? { poderCura: dados.poderCura } : {}),
                ...(dados.tipo === 'Tanque'
                    ? { resistencia: dados.resistenciaPercentual / 100 }
                    : {})
            });
            this._view.limparFormularioPersonagem();
            this.atualizarDados();
            this._view.mostrarSucesso(`${jogador.nome} foi forjado e entrou para o salão dos heróis.`);
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    excluirPersonagem(id) {
        try {
            const jogador = this._jogo.consultarPersonagem(id);
            this._jogo.excluirPersonagem(id);
            this.atualizarDados();
            this._view.mostrarSucesso(`${jogador.nome} foi removido do salão.`);
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    criarEquipe(nome, idsIntegrantes) {
        try {
            const equipe = this._jogo.criarEquipe(nome, idsIntegrantes);
            this._view.limparFormularioEquipe();
            this.atualizarDados();
            this._view.mostrarSucesso(`A equipe ${equipe.nome} foi formada.`);
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    excluirEquipe(id) {
        try {
            const equipe = this._jogo.consultarEquipe(id);
            this._jogo.excluirEquipe(id);
            this.atualizarDados();
            this._view.mostrarSucesso(`A equipe ${equipe.nome} foi desfeita.`);
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    selecionarModo(modo) {
        this._modoSelecionado = modo;
        this._view.renderizarConfiguracao(modo, this._jogo.listarPersonagens(), this._jogo.listarEquipes());
    }
    iniciarBatalha() {
        try {
            const selecao = this._view.obterSelecaoModo(this._modoSelecionado);
            let batalha;
            switch (this._modoSelecionado) {
                case 'duelo': {
                    const [idA, idB] = selecao;
                    if (!idA || !idB) {
                        throw new BatalhaInvalidaError('Selecione os dois personagens do duelo.');
                    }
                    batalha = this._jogo.iniciarDuelo(idA, idB);
                    break;
                }
                case 'contraBoss': {
                    const [idEquipe] = selecao;
                    if (!idEquipe) {
                        throw new BatalhaInvalidaError('Selecione a equipe que enfrentará o Boss.');
                    }
                    batalha = this._jogo.iniciarBatalhaContraBoss(idEquipe);
                    break;
                }
                case 'equipes': {
                    const [idA, idB] = selecao;
                    if (!idA || !idB) {
                        throw new BatalhaInvalidaError('Selecione as duas equipes da batalha.');
                    }
                    batalha = this._jogo.iniciarBatalhaEntreEquipes(idA, idB);
                    break;
                }
            }
            this.cancelarTimerIA();
            this._batalha = batalha;
            this._atorSelecionadoId = null;
            this._acaoSelecionadaId = null;
            this._alvoSelecionadoId = null;
            this._view.mostrarTela('batalha');
            this.ajustarSelecao();
            this.atualizarTelaBatalha();
            this.agendarProximaAcaoIA();
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    selecionarAtacante(id) {
        if (!this._batalha?.turnoDoJogador) {
            return;
        }
        const equipe = this._batalha.equipeJogador;
        const ator = equipe.consultar(id);
        if (!ator || !ator.estaVivo()) {
            this._view.mostrarErro('Escolha um herói vivo da sua equipe.');
            return;
        }
        this._atorSelecionadoId = id;
        this._acaoSelecionadaId = null;
        this._alvoSelecionadoId = null;
        this.ajustarSelecao();
        this.atualizarTelaBatalha();
    }
    selecionarAcao(id) {
        if (!this._batalha?.turnoDoJogador || this._atorSelecionadoId === null) {
            return;
        }
        const acoes = this._batalha.acoesDisponiveis(this._atorSelecionadoId);
        if (!acoes.some((acao) => acao.id === id)) {
            this._view.mostrarErro('Essa ação não está disponível para o personagem.');
            return;
        }
        this._acaoSelecionadaId = id;
        this._alvoSelecionadoId = null;
        this.ajustarSelecao();
        this.atualizarTelaBatalha();
    }
    selecionarAlvo(id) {
        if (!this._batalha?.turnoDoJogador ||
            this._atorSelecionadoId === null ||
            this._acaoSelecionadaId === null) {
            return;
        }
        try {
            const alvos = this._batalha.obterAlvosDisponiveis(this._atorSelecionadoId, this._acaoSelecionadaId);
            if (!alvos.some((alvo) => alvo.id === id)) {
                this._view.mostrarErro('Esse alvo não é válido para a ação selecionada.');
                return;
            }
            this._alvoSelecionadoId = id;
            this.atualizarTelaBatalha();
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    executarAcao() {
        const batalha = this._batalha;
        if (!batalha || !batalha.ativa || !batalha.turnoDoJogador) {
            return;
        }
        if (this._atorSelecionadoId === null) {
            this._view.mostrarErro('Selecione o herói que realizará a ação.');
            return;
        }
        if (this._acaoSelecionadaId === null) {
            this._view.mostrarErro('Selecione uma ação.');
            return;
        }
        try {
            batalha.executarAcao(this._atorSelecionadoId, this._acaoSelecionadaId, this._alvoSelecionadoId ?? undefined);
            if (!batalha.ativa) {
                this.finalizarBatalha();
                return;
            }
            this.ajustarSelecao();
            this.atualizarTelaBatalha();
            this.agendarProximaAcaoIA();
        }
        catch (erro) {
            this.tratarErro(erro);
            this.ajustarSelecao();
            this.atualizarTelaBatalha();
        }
    }
    encerrarTurno() {
        const batalha = this._batalha;
        if (!batalha || !batalha.ativa || !batalha.turnoDoJogador) {
            return;
        }
        try {
            batalha.passarVez();
            this.ajustarSelecao();
            this.atualizarTelaBatalha();
            this.agendarProximaAcaoIA();
        }
        catch (erro) {
            this.tratarErro(erro);
        }
    }
    abandonarBatalha() {
        if (!this.confirmarSaidaDaBatalha()) {
            return;
        }
        this.cancelarTimerIA();
        this._batalha = null;
        this.atualizarDados();
        this._view.mostrarTela('inicio');
    }
    reiniciarBatalha() {
        this.cancelarTimerIA();
        this._batalha = null;
        this._atorSelecionadoId = null;
        this._acaoSelecionadaId = null;
        this._alvoSelecionadoId = null;
        this._view.renderizarConfiguracao(this._modoSelecionado, this._jogo.listarPersonagens(), this._jogo.listarEquipes());
        this._view.mostrarTela('configuracao');
    }
    voltarAoMenu() {
        this.cancelarTimerIA();
        this._batalha = null;
        this.atualizarDados();
        this._view.mostrarTela('inicio');
    }
    agendarProximaAcaoIA() {
        const batalha = this._batalha;
        if (!batalha || !batalha.ativa || !batalha.turnoDaIA || this._timerIA !== null) {
            return;
        }
        this._timerIA = window.setTimeout(() => {
            this._timerIA = null;
            this.processarAcaoIA();
        }, 750);
    }
    processarAcaoIA() {
        const batalha = this._batalha;
        if (!batalha || !batalha.ativa || !batalha.turnoDaIA) {
            this.atualizarTelaBatalha();
            return;
        }
        try {
            batalha.executarAcaoIA();
        }
        catch (erro) {
            this.tratarErro(erro);
        }
        if (!batalha.ativa) {
            this.finalizarBatalha();
            return;
        }
        this.ajustarSelecao();
        this.atualizarTelaBatalha();
        if (batalha.turnoDaIA) {
            this.agendarProximaAcaoIA();
        }
    }
    finalizarBatalha() {
        this.cancelarTimerIA();
        const batalha = this._batalha;
        const resultado = batalha?.resultado;
        if (!batalha || !resultado) {
            this._view.mostrarErro('A batalha foi encerrada sem um resultado válido.');
            return;
        }
        this._view.mostrarResultado({
            vitoria: batalha.vencedor === batalha.equipeJogador,
            vencedor: resultado.vencedor,
            derrotado: resultado.derrotado,
            rodadas: resultado.rodadas,
            modoNome: NOMES_MODOS[batalha.modo],
            historico: resultado.historico
        });
    }
    ajustarSelecao() {
        const batalha = this._batalha;
        if (!batalha || !batalha.ativa) {
            return;
        }
        const atores = batalha.equipeJogador.integrantesVivos();
        if (this._atorSelecionadoId === null ||
            !atores.some((ator) => ator.id === this._atorSelecionadoId)) {
            this._atorSelecionadoId = atores[0]?.id ?? null;
            this._acaoSelecionadaId = null;
            this._alvoSelecionadoId = null;
        }
        if (this._atorSelecionadoId === null) {
            this._acaoSelecionadaId = null;
            this._alvoSelecionadoId = null;
            return;
        }
        const acoes = batalha.acoesDisponiveis(this._atorSelecionadoId);
        if (this._acaoSelecionadaId === null ||
            !acoes.some((acao) => acao.id === this._acaoSelecionadaId)) {
            this._acaoSelecionadaId = acoes[0]?.id ?? null;
            this._alvoSelecionadoId = null;
        }
        if (this._acaoSelecionadaId === null) {
            this._alvoSelecionadoId = null;
            return;
        }
        const acao = acoes.find((candidata) => candidata.id === this._acaoSelecionadaId);
        if (!acao) {
            this._alvoSelecionadoId = null;
            return;
        }
        const alvoObrigatorio = acao.alvo !== 'proprio' && acao.alvo !== 'todosInimigos';
        if (!alvoObrigatorio) {
            this._alvoSelecionadoId = null;
            return;
        }
        try {
            const alvos = batalha.obterAlvosDisponiveis(this._atorSelecionadoId, this._acaoSelecionadaId);
            if (this._alvoSelecionadoId === null ||
                !alvos.some((alvo) => alvo.id === this._alvoSelecionadoId)) {
                this._alvoSelecionadoId = alvos[0]?.id ?? null;
            }
        }
        catch {
            this._alvoSelecionadoId = null;
        }
    }
    atualizarTelaBatalha() {
        const batalha = this._batalha;
        if (!batalha) {
            return;
        }
        if (batalha.ativa && batalha.turnoDoJogador) {
            this.ajustarSelecao();
        }
        const estado = this.criarEstadoBatalha(batalha);
        this._view.renderizarBatalha(estado);
    }
    criarEstadoBatalha(batalha) {
        const acoes = batalha.turnoDoJogador && this._atorSelecionadoId !== null
            ? batalha.acoesDisponiveis(this._atorSelecionadoId)
            : [];
        const acaoSelecionada = acoes.find((acao) => acao.id === this._acaoSelecionadaId) ?? null;
        let alvos = [];
        if (batalha.turnoDoJogador && this._atorSelecionadoId !== null && acaoSelecionada) {
            try {
                alvos = batalha.obterAlvosDisponiveis(this._atorSelecionadoId, acaoSelecionada.id);
            }
            catch {
                alvos = [];
            }
        }
        const alvoObrigatorio = acaoSelecionada
            ? acaoSelecionada.alvo !== 'proprio' && acaoSelecionada.alvo !== 'todosInimigos'
            : false;
        return {
            modoNome: NOMES_MODOS[batalha.modo],
            rodada: batalha.rodada,
            pontosAcao: batalha.ativa ? batalha.pontosAcaoRestantes : 0,
            pontosAcaoMaximos: batalha.pontosAcaoMaximos,
            equipeAtualNome: batalha.ativa ? batalha.equipeAtual.nome : 'Batalha encerrada',
            status: !batalha.ativa ? 'encerrada' : batalha.turnoDoJogador ? 'jogador' : 'ia',
            equipes: [
                this.criarEquipeView(batalha.equipeJogador, true),
                this.criarEquipeView(batalha.equipeAdversaria, false)
            ],
            historico: batalha.historico,
            atores: batalha.turnoDoJogador
                ? batalha.equipeJogador.integrantesVivos().map((ator) => ({
                    id: ator.id,
                    nome: ator.nome
                }))
                : [],
            acoes,
            alvos: alvos.map((alvo) => ({ id: alvo.id, nome: alvo.nome })),
            atorSelecionadoId: this._atorSelecionadoId,
            acaoSelecionadaId: this._acaoSelecionadaId,
            alvoSelecionadoId: this._alvoSelecionadoId,
            alvoObrigatorio,
            rotuloAlvo: this.rotuloAlvo(acaoSelecionada?.alvo)
        };
    }
    criarEquipeView(equipe, ehJogador) {
        const combatentes = equipe.integrantes.map((jogador) => ({
            id: jogador.id,
            nome: jogador.nome,
            classe: jogador.classe,
            vida: jogador.vida,
            vidaMaxima: jogador.vidaMaxima,
            recursoAtual: jogador.recursoAtual,
            recursoMaximo: jogador.recursoMaximo,
            recursoNome: jogador.recursoNome,
            forcaAtaque: jogador.forcaAtaque,
            habilidades: jogador.habilidades,
            vivo: jogador.estaVivo(),
            ehBoss: jogador.classe === 'Boss',
            selecionadoComoAtor: ehJogador && jogador.id === this._atorSelecionadoId,
            selecionadoComoAlvo: !ehJogador && jogador.id === this._alvoSelecionadoId
        }));
        return {
            nome: equipe.nome,
            ehJogador,
            derrotada: equipe.foiDerrotada(),
            combatentes
        };
    }
    rotuloAlvo(tipo) {
        switch (tipo) {
            case 'aliado':
                return 'Aliado';
            case 'proprio':
                return 'Automático';
            case 'todosInimigos':
                return 'Todos os inimigos';
            default:
                return 'Adversário';
        }
    }
    atualizarDados() {
        const personagens = this._jogo.listarPersonagens();
        const equipes = this._jogo.listarEquipes();
        this._view.atualizarInicio(personagens.length, equipes.length);
        this._view.renderizarPersonagens(personagens, equipes);
        this._view.renderizarConfiguracao(this._modoSelecionado, personagens, equipes);
    }
    confirmarSaidaDaBatalha() {
        if (!this._batalha?.ativa) {
            return true;
        }
        return this._view.confirmarAbandono();
    }
    cancelarTimerIA() {
        if (this._timerIA !== null) {
            window.clearTimeout(this._timerIA);
            this._timerIA = null;
        }
    }
    tratarErro(erro) {
        if (erro instanceof ErroDeJogo) {
            this._view.mostrarErro(erro.message);
            return;
        }
        this._view.mostrarErro('Não foi possível concluir a operação. Confira os dados informados e tente novamente.');
    }
}
