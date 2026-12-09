import { AlvoInvalidoError, BatalhaInvalidaError, ErroDeJogo, HabilidadeInvalidaError, JogadorDerrotadoError } from '../errors/Erros.js';
import { Rng } from '../core/Rng.js';
import { limitar } from '../core/Util.js';
import { COMBOS } from '../data/combos.js';
import { obterItem } from '../data/itens.js';
import { Chefe } from './Chefe.js';
import { Inventario } from './Inventario.js';
/**
 * Combate por turnos com declaração de ações e resolução por VELOCIDADE.
 *
 * Fluxo:
 *  1. O jogador declara a ação de cada herói, da esquerda para a direita.
 *  2. A IA declara as ações dos inimigos e das invocações.
 *  3. Combos assinatura detectados substituem duas ações por uma.
 *  4. A fila é ordenada por velocidade e resolvida uma ação por chamada.
 *
 * O método executarProximaAcao() resolve apenas uma entrada da fila,
 * permitindo que a interface anime e atualize a tela entre ações.
 */
export class Batalha {
    constructor(configuracao) {
        this._fase = 'selecao';
        this._rodada = 1;
        this._declaracoes = new Map();
        this._ordemDeclaracoes = [];
        this._fila = [];
        this._historico = [];
        this._resultado = null;
        this._fasesChefe = new Map();
        if (configuracao.aliados.length === 0) {
            throw new BatalhaInvalidaError('A equipe do jogador precisa ter pelo menos um integrante.');
        }
        if (configuracao.inimigos.length === 0) {
            throw new BatalhaInvalidaError('A batalha precisa ter pelo menos um adversário.');
        }
        if (configuracao.aliados.length > Batalha.LIMITE_GRUPO + 3) {
            throw new BatalhaInvalidaError('Há integrantes demais no lado do jogador.');
        }
        if (configuracao.modo === 'duelo' && (configuracao.aliados.length !== 1 || configuracao.inimigos.length !== 1)) {
            throw new BatalhaInvalidaError('Um duelo deve ter exatamente um personagem de cada lado.');
        }
        if (configuracao.modo === 'contraChefe' && configuracao.inimigos.length !== 1) {
            throw new BatalhaInvalidaError('O modo contra o chefe exige exatamente um adversário.');
        }
        this._modo = configuracao.modo;
        this._aliados = [...configuracao.aliados];
        this._inimigos = [...configuracao.inimigos];
        this._inventario = configuracao.inventario ?? new Inventario();
        this._rng = configuracao.rng ?? new Rng();
        this._podeFugir = configuracao.podeFugir ?? configuracao.modo === 'equipes';
        this._nomeLocal = configuracao.nomeLocal ?? 'Campo de batalha';
        for (const inimigo of this._inimigos) {
            if (inimigo.ehChefe) {
                this._fasesChefe.set(inimigo.id, inimigo.fase);
            }
        }
        this.registrarSistema(`A batalha em ${this._nomeLocal} começou.`);
    }
    // ------------------------------- GETTERS -------------------------------
    get modo() {
        return this._modo;
    }
    get fase() {
        return this._fase;
    }
    get rodada() {
        return this._rodada;
    }
    get nomeLocal() {
        return this._nomeLocal;
    }
    get podeFugir() {
        return this._podeFugir;
    }
    get inventario() {
        return this._inventario;
    }
    get aliados() {
        return [...this._aliados];
    }
    get inimigos() {
        return [...this._inimigos];
    }
    get historico() {
        return [...this._historico];
    }
    get resultado() {
        return this._resultado ? { ...this._resultado, itensGanhos: [...this._resultado.itensGanhos] } : null;
    }
    get ehBatalhaChefe() {
        return this._modo === 'contraChefe' || this._inimigos.some((inimigo) => inimigo.ehChefe);
    }
    get atoresSelecionaveis() {
        return this._aliados.filter((aliado) => aliado.estaVivo() && aliado.controlavel && !this._declaracoes.has(aliado.id));
    }
    get atorAtual() {
        return this.atoresSelecionaveis[0] ?? null;
    }
    get declaracoes() {
        return this._ordemDeclaracoes
            .map((id) => this._declaracoes.get(id))
            .filter((declaracao) => declaracao !== undefined);
    }
    get todosDeclararam() {
        return this._aliados
            .filter((aliado) => aliado.estaVivo() && aliado.controlavel)
            .every((aliado) => this._declaracoes.has(aliado.id));
    }
    get ordemRodada() {
        return this._fila.map((entrada) => {
            if (entrada.tipo === 'combo') {
                const nomes = entrada.declaracoes
                    .map((declaracao) => this.localizar(declaracao.atorId)?.nome)
                    .filter((nome) => Boolean(nome));
                return {
                    nomes,
                    velocidade: entrada.velocidade,
                    tipo: 'combo',
                    icone: entrada.definicao.icone
                };
            }
            const ator = this.localizar(entrada.declaracao.atorId);
            return {
                nomes: ator ? [ator.nome] : ['—'],
                velocidade: entrada.velocidade,
                tipo: 'normal',
                icone: this.iconeAcao(entrada.declaracao)
            };
        });
    }
    get itensDeBatalha() {
        return this._inventario
            .listar('consumivel')
            .filter((entrada) => entrada.item.efeito !== undefined && entrada.quantidade > 0);
    }
    // ---------------------------- CONSULTAS ----------------------------
    acoesDoAtor(atorId) {
        const ator = this.localizar(atorId);
        if (!ator) {
            return [];
        }
        const acoes = [
            {
                id: 'ataque',
                nome: 'Atacar',
                descricao: `Ataca com a arma equipada e causa dano físico.`,
                custo: 0,
                tipo: 'ataque',
                alvo: 'inimigo',
                disponivel: true,
                icone: '⚔'
            }
        ];
        for (const habilidade of ator.habilidades) {
            acoes.push({
                id: habilidade.id,
                nome: habilidade.nome,
                descricao: habilidade.descricao,
                custo: habilidade.custo,
                tipo: 'habilidade',
                alvo: habilidade.alvo,
                disponivel: ator.mana >= habilidade.custo && !ator.temEfeito('silencio'),
                icone: habilidade.icone
            });
        }
        acoes.push({
            id: 'defender',
            nome: 'Defender',
            descricao: 'Reduz o dano recebido em 50% até o próximo turno.',
            custo: 0,
            tipo: 'defender',
            alvo: 'proprio',
            disponivel: true,
            icone: '🔰'
        });
        return acoes;
    }
    alvosValidos(atorId, acaoId) {
        const ator = this.localizar(atorId);
        if (!ator) {
            return [];
        }
        if (acaoId === 'ataque') {
            return this.inimigosDoAtor(ator).filter((inimigo) => inimigo.estaVivo());
        }
        if (acaoId === 'defender') {
            return this._aliados.filter((aliado) => aliado.estaVivo());
        }
        const habilidade = ator.habilidades.find((candidata) => candidata.id === acaoId);
        if (!habilidade) {
            return [];
        }
        return this.alvosDaHabilidade(ator, habilidade.alvo);
    }
    alvosDoItem(itemId) {
        const item = obterItem(itemId);
        const efeito = item.efeito;
        if (!efeito) {
            return [];
        }
        if (efeito.reviver !== undefined) {
            return this._aliados.filter((aliado) => !aliado.estaVivo());
        }
        if (efeito.dano || efeito.alvoDano === 'todosInimigos') {
            return this._inimigos.filter((inimigo) => inimigo.estaVivo());
        }
        return this._aliados.filter((aliado) => aliado.estaVivo());
    }
    alvoObrigatorio(acao, atorId) {
        if (acao === 'ataque' || acao === 'defender') {
            return acao === 'ataque';
        }
        const ator = this.localizar(atorId);
        const habilidade = ator?.habilidades.find((candidata) => candidata.id === acao);
        if (!habilidade) {
            return false;
        }
        return habilidade.alvo === 'inimigo' || habilidade.alvo === 'aliado' || habilidade.alvo === 'aliadoCaido';
    }
    // ---------------------------- DECLARAÇÃO ----------------------------
    declarar(acao) {
        if (this._fase !== 'selecao') {
            throw new BatalhaInvalidaError('Não é possível declarar ações nesta fase.');
        }
        const ator = this.localizar(acao.atorId);
        const atual = this.atorAtual;
        if (!ator || !atual || ator.id !== atual.id) {
            throw new BatalhaInvalidaError('A ação deve ser declarada pelo herói atual, da esquerda para a direita.');
        }
        if (!ator.estaVivo()) {
            throw new JogadorDerrotadoError(ator.nome);
        }
        this.validarDeclaracao(ator, acao);
        this._declaracoes.set(ator.id, acao);
        this._ordemDeclaracoes.push(ator.id);
        if (this.todosDeclararam) {
            this.prepararRodada();
        }
    }
    declararAtaque(atorId, alvoId) {
        this.declarar({ atorId, tipo: 'ataque', alvoId });
    }
    declararHabilidade(atorId, habilidadeId, alvoId) {
        this.declarar({
            atorId,
            tipo: 'habilidade',
            habilidadeId,
            ...(alvoId !== undefined ? { alvoId } : {})
        });
    }
    declararItem(atorId, itemId, alvoId) {
        this.declarar({
            atorId,
            tipo: 'item',
            itemId,
            ...(alvoId !== undefined ? { alvoId } : {})
        });
    }
    declararDefesa(atorId, protegeId) {
        this.declarar({
            atorId,
            tipo: 'defender',
            ...(protegeId !== undefined ? { protegeId } : {})
        });
    }
    voltarDeclaracao() {
        if (this._fase !== 'selecao' || this._ordemDeclaracoes.length === 0) {
            return;
        }
        const id = this._ordemDeclaracoes.pop();
        if (id !== undefined) {
            this._declaracoes.delete(id);
        }
    }
    /** Preenche automaticamente a ação do herói atual (botão Auto). */
    declararAuto() {
        const ator = this.atorAtual;
        if (!ator) {
            return;
        }
        this.declarar(this.decidirAcaoAuto(ator));
    }
    preencherAcoesAuto() {
        let seguranca = 0;
        while (this._fase === 'selecao' && this.atorAtual && seguranca < 10) {
            const ator = this.atorAtual;
            if (!ator) {
                break;
            }
            this.declarar(this.decidirAcaoAuto(ator));
            seguranca += 1;
        }
    }
    tentarFugir() {
        if (this._fase !== 'selecao') {
            throw new BatalhaInvalidaError('Só é possível fugir antes da resolução da rodada.');
        }
        if (!this._podeFugir) {
            return { sucesso: false, mensagem: 'Não há como fugir deste confronto.' };
        }
        const mediaAliada = this.mediaVelocidade(this._aliados);
        const mediaInimiga = this.mediaVelocidade(this._inimigos);
        const chance = limitar(0.45 + (mediaAliada - mediaInimiga) * 0.012, 0.12, 0.92);
        if (this._rng.proximo() < chance) {
            this.finalizar(false, true);
            return { sucesso: true, mensagem: 'O grupo conseguiu escapar!' };
        }
        this.preencherAcoesAuto();
        return { sucesso: false, mensagem: 'A fuga falhou! O grupo precisa lutar.' };
    }
    // ---------------------------- RESOLUÇÃO ----------------------------
    /** Prepara inimigos, invocações, combos e a fila por velocidade. */
    prepararRodada() {
        if (this._fase !== 'selecao') {
            return;
        }
        // Garante que heróis controláveis que ficaram sem ação recebam defesa.
        for (const aliado of this._aliados) {
            if (aliado.estaVivo() &&
                aliado.controlavel &&
                !this._declaracoes.has(aliado.id)) {
                const acao = this.decidirAcaoAuto(aliado);
                this._declaracoes.set(aliado.id, acao);
                this._ordemDeclaracoes.push(aliado.id);
            }
        }
        // Invocações e aliados não controláveis agem automaticamente.
        for (const aliado of this._aliados) {
            if (aliado.estaVivo() && !aliado.controlavel && !this._declaracoes.has(aliado.id)) {
                const alvo = this.inimigosDoAtor(aliado).find((inimigo) => inimigo.estaVivo());
                this._declaracoes.set(aliado.id, {
                    atorId: aliado.id,
                    tipo: 'ataque',
                    ...(alvo ? { alvoId: alvo.id } : {})
                });
            }
        }
        // Inimigos decidem suas ações.
        for (const inimigo of this._inimigos) {
            if (!inimigo.estaVivo() || this._declaracoes.has(inimigo.id)) {
                continue;
            }
            try {
                const acao = this.decidirAcaoInimigo(inimigo);
                this._declaracoes.set(inimigo.id, acao);
            }
            catch {
                const alvo = this._aliados.find((aliado) => aliado.estaVivo());
                this._declaracoes.set(inimigo.id, {
                    atorId: inimigo.id,
                    tipo: 'ataque',
                    ...(alvo ? { alvoId: alvo.id } : {})
                });
            }
        }
        this._fila = this.montarFila();
        this._fase = 'resolucao';
        this.registrarSistema('As ações foram declaradas. A ordem é definida pela velocidade.');
    }
    /**
     * Executa apenas a próxima ação da fila.
     * Retorna os registros gerados (inclui efeitos de início de turno).
     */
    executarProximaAcao() {
        if (this._fase !== 'resolucao') {
            return [];
        }
        if (this._fila.length === 0) {
            this.finalizarRodada();
            return [];
        }
        const entrada = this._fila.shift();
        if (!entrada) {
            this.finalizarRodada();
            return [];
        }
        const resultados = [];
        if (entrada.tipo === 'combo') {
            this.executarCombo(entrada.definicao, entrada.declaracoes, resultados);
        }
        else {
            this.executarNormal(entrada.declaracao, resultados);
        }
        this.detectarTransicaoChefe(resultados);
        const registros = resultados.map((resultado) => ({
            ...resultado,
            rodada: this._rodada
        }));
        this._historico.push(...registros);
        if (this.verificarFim()) {
            return registros;
        }
        if (this._fila.length === 0) {
            this.finalizarRodada();
        }
        return registros;
    }
    /** Atalho de teste: preenche ações automáticas e resolve tudo. */
    resolverTudoAutomaticamente() {
        let seguranca = 0;
        while (this._fase !== 'finalizada' && seguranca < Batalha.LIMITE_ACOES_POR_RODADA) {
            seguranca += 1;
            if (this._fase === 'selecao') {
                this.preencherAcoesAuto();
                if (!this.todosDeclararam) {
                    this.prepararRodada();
                }
            }
            if (this._fase === 'resolucao') {
                this.executarProximaAcao();
            }
        }
        return this.historico;
    }
    // ---------------------------- INTERNOS ----------------------------
    validarDeclaracao(ator, acao) {
        if (!ator.estaVivo()) {
            throw new JogadorDerrotadoError(ator.nome);
        }
        if (acao.tipo === 'defender') {
            if (acao.protegeId !== undefined) {
                const protegido = this.localizar(acao.protegeId);
                if (!protegido || !protegido.estaVivo() || !this._aliados.includes(protegido)) {
                    throw new AlvoInvalidoError('Escolha um aliado vivo para proteger.');
                }
            }
            return;
        }
        if (acao.tipo === 'ataque') {
            if (acao.alvoId === undefined) {
                throw new AlvoInvalidoError('Selecione um inimigo para atacar.');
            }
            const alvo = this.localizar(acao.alvoId);
            if (!alvo || !alvo.estaVivo() || !this.inimigosDoAtor(ator).includes(alvo)) {
                throw new AlvoInvalidoError('O alvo do ataque deve ser um inimigo vivo.');
            }
            return;
        }
        if (acao.tipo === 'habilidade') {
            if (!acao.habilidadeId) {
                throw new HabilidadeInvalidaError('(vazia)');
            }
            const habilidade = ator.habilidades.find((candidata) => candidata.id === acao.habilidadeId);
            if (!habilidade) {
                throw new HabilidadeInvalidaError(acao.habilidadeId);
            }
            if (ator.mana < habilidade.custo) {
                throw new BatalhaInvalidaError(`${ator.nome} não tem mana suficiente para ${habilidade.nome}.`);
            }
            if (ator.temEfeito('silencio')) {
                throw new BatalhaInvalidaError(`${ator.nome} está silenciado e não pode usar habilidades.`);
            }
            this.validarAlvoHabilidade(ator, habilidade, acao.alvoId);
            return;
        }
        if (acao.tipo === 'item') {
            if (!acao.itemId) {
                throw new BatalhaInvalidaError('Selecione um item.');
            }
            const item = obterItem(acao.itemId);
            if (!this._inventario.tem(acao.itemId)) {
                throw new BatalhaInvalidaError(`Não há ${item.nome} no inventário.`);
            }
            const alvos = this.alvosDoItem(acao.itemId);
            if (acao.alvoId !== undefined) {
                const alvo = alvos.find((candidato) => candidato.id === acao.alvoId);
                if (!alvo) {
                    throw new AlvoInvalidoError('O alvo do item não é válido.');
                }
            }
            else if (alvos.length > 0 && item.efeito?.alvoDano !== 'todosInimigos' && item.efeito?.dano === undefined) {
                throw new AlvoInvalidoError('Selecione um aliado para usar este item.');
            }
        }
    }
    validarAlvoHabilidade(ator, habilidade, alvoId) {
        const alvos = this.alvosDaHabilidade(ator, habilidade.alvo);
        if (habilidade.alvo === 'proprio' || habilidade.alvo === 'todosAliados' || habilidade.alvo === 'todosInimigos') {
            if (alvos.length === 0) {
                throw new AlvoInvalidoError('Não há alvos válidos para essa habilidade.');
            }
            return;
        }
        if (alvoId === undefined) {
            throw new AlvoInvalidoError('Selecione um alvo para essa habilidade.');
        }
        if (!alvos.some((alvo) => alvo.id === alvoId)) {
            throw new AlvoInvalidoError('O alvo escolhido não é válido para essa habilidade.');
        }
    }
    alvosDaHabilidade(ator, alvo) {
        switch (alvo) {
            case 'inimigo':
            case 'todosInimigos':
                return this.inimigosDoAtor(ator).filter((inimigo) => inimigo.estaVivo());
            case 'aliado':
            case 'todosAliados':
                return this.aliadosDoAtor(ator).filter((aliado) => aliado.estaVivo());
            case 'proprio':
                return [ator];
            case 'aliadoCaido':
                return this.aliadosDoAtor(ator).filter((aliado) => !aliado.estaVivo());
        }
    }
    aliadosDoAtor(ator) {
        return this._aliados.includes(ator) ? this._aliados : this._inimigos;
    }
    inimigosDoAtor(ator) {
        return this._aliados.includes(ator) ? this._inimigos : this._aliados;
    }
    mediaVelocidade(jogadores) {
        const vivos = jogadores.filter((jogador) => jogador.estaVivo());
        if (vivos.length === 0) {
            return 0;
        }
        return vivos.reduce((total, jogador) => total + jogador.velocidade, 0) / vivos.length;
    }
    decidirAcaoInimigo(inimigo) {
        if (typeof inimigo.decidirAcao === 'function') {
            return inimigo.decidirAcao({
                aliados: this._inimigos,
                inimigos: this._aliados,
                rodada: this._rodada,
                rng: this._rng
            });
        }
        const alvo = this._aliados.find((aliado) => aliado.estaVivo());
        return {
            atorId: inimigo.id,
            tipo: 'ataque',
            ...(alvo ? { alvoId: alvo.id } : {})
        };
    }
    decidirAcaoAuto(ator) {
        const aliados = this.aliadosDoAtor(ator);
        const inimigos = this.inimigosDoAtor(ator).filter((inimigo) => inimigo.estaVivo());
        const habilidades = ator.habilidades.filter((habilidade) => habilidade.custo <= ator.mana);
        const cura = habilidades.find((habilidade) => habilidade.tipo === 'cura' &&
            habilidade.alvo === 'aliado' &&
            aliados.some((aliado) => aliado.estaVivo() && aliado.percentualVida < 55));
        if (cura) {
            const ferido = [...aliados]
                .filter((aliado) => aliado.estaVivo() && aliado.percentualVida < 100)
                .sort((a, b) => a.percentualVida - b.percentualVida)[0];
            if (ferido) {
                return {
                    atorId: ator.id,
                    tipo: 'habilidade',
                    habilidadeId: cura.id,
                    alvoId: ferido.id
                };
            }
        }
        const ofensivas = habilidades.filter((habilidade) => habilidade.tipo === 'ataque' || habilidade.tipo === 'magia');
        if (ofensivas.length > 0 && inimigos.length > 0) {
            const area = ofensivas
                .filter((habilidade) => habilidade.alvo === 'todosInimigos')
                .sort((a, b) => b.poder - a.poder)[0];
            const escolhida = area && inimigos.length >= 3
                ? area
                : [...ofensivas].sort((a, b) => b.poder - a.poder)[0];
            if (escolhida) {
                const alvo = [...inimigos].sort((a, b) => a.pv - b.pv)[0];
                return {
                    atorId: ator.id,
                    tipo: 'habilidade',
                    habilidadeId: escolhida.id,
                    ...(escolhida.alvo === 'inimigo' && alvo ? { alvoId: alvo.id } : {})
                };
            }
        }
        const alvo = [...inimigos].sort((a, b) => a.pv - b.pv)[0];
        if (!alvo) {
            return { atorId: ator.id, tipo: 'defender' };
        }
        return { atorId: ator.id, tipo: 'ataque', alvoId: alvo.id };
    }
    montarFila() {
        const fila = [];
        const consumidas = new Set();
        const todas = [...this._declaracoes.values()];
        for (const definicao of COMBOS) {
            const [requisitoA, requisitoB] = definicao.requisitos;
            const orientacoes = [
                [requisitoA, requisitoB],
                [requisitoB, requisitoA]
            ];
            for (const [req1, req2] of orientacoes) {
                const primeira = todas.find((declaracao) => !consumidas.has(declaracao.atorId) &&
                    declaracao.tipo === 'habilidade' &&
                    this.localizar(declaracao.atorId)?.classeId === req1.classe &&
                    declaracao.habilidadeId === req1.habilidadeId);
                const segunda = todas.find((declaracao) => !consumidas.has(declaracao.atorId) &&
                    declaracao.atorId !== primeira?.atorId &&
                    declaracao.tipo === 'habilidade' &&
                    this.localizar(declaracao.atorId)?.classeId === req2.classe &&
                    declaracao.habilidadeId === req2.habilidadeId);
                if (!primeira || !segunda) {
                    continue;
                }
                const ator1 = this.localizar(primeira.atorId);
                const ator2 = this.localizar(segunda.atorId);
                if (!ator1 || !ator2 || !ator1.estaVivo() || !ator2.estaVivo()) {
                    continue;
                }
                consumidas.add(primeira.atorId);
                consumidas.add(segunda.atorId);
                fila.push({
                    tipo: 'combo',
                    definicao,
                    declaracoes: [primeira, segunda],
                    velocidade: Math.max(ator1.velocidade, ator2.velocidade) + 0.5 + this._rng.proximo() * 0.01
                });
                break;
            }
        }
        for (const declaracao of todas) {
            if (consumidas.has(declaracao.atorId)) {
                continue;
            }
            const ator = this.localizar(declaracao.atorId);
            if (!ator || !ator.estaVivo()) {
                continue;
            }
            fila.push({
                tipo: 'normal',
                declaracao,
                velocidade: ator.velocidade + this._rng.proximo() * 0.01
            });
        }
        return fila.sort((a, b) => b.velocidade - a.velocidade);
    }
    executarNormal(declaracao, resultados) {
        const ator = this.localizar(declaracao.atorId);
        if (!ator || !ator.estaVivo()) {
            return;
        }
        const inicio = ator.processarInicioTurno();
        resultados.push(...inicio);
        if (!ator.estaVivo() || ator.estaAtordoado) {
            ator.processarFimTurno();
            return;
        }
        try {
            switch (declaracao.tipo) {
                case 'ataque': {
                    const alvo = this.escolherAlvoFallback(ator, declaracao.alvoId);
                    if (!alvo) {
                        resultados.push(this.resultadoSistema(ator, 'Não há inimigos vivos.'));
                        break;
                    }
                    resultados.push(ator.atacar(alvo, this.contexto(ator, alvo, resultados)));
                    break;
                }
                case 'habilidade': {
                    if (!declaracao.habilidadeId) {
                        break;
                    }
                    const habilidade = ator.habilidades.find((candidata) => candidata.id === declaracao.habilidadeId);
                    if (!habilidade) {
                        break;
                    }
                    const alvo = this.escolherAlvoFallback(ator, declaracao.alvoId);
                    const contexto = this.contexto(ator, alvo ?? undefined, resultados);
                    if (habilidade.alvo === 'inimigo' || habilidade.alvo === 'aliado' || habilidade.alvo === 'aliadoCaido') {
                        if (!alvo) {
                            resultados.push(this.resultadoSistema(ator, 'O alvo original caiu. A habilidade foi perdida.'));
                            break;
                        }
                        contexto.alvo = alvo;
                    }
                    resultados.push(...ator.usarHabilidade(habilidade.id, contexto));
                    break;
                }
                case 'item': {
                    if (!declaracao.itemId) {
                        break;
                    }
                    const alvo = this.escolherAlvoFallback(ator, declaracao.alvoId);
                    this._inventario.consumir(declaracao.itemId);
                    resultados.push(...ator.usarItem(declaracao.itemId, alvo ?? undefined, this.contexto(ator, alvo ?? undefined, resultados)));
                    break;
                }
                case 'defender': {
                    const protegido = declaracao.protegeId !== undefined
                        ? this._aliados.find((aliado) => aliado.id === declaracao.protegeId)
                        : undefined;
                    resultados.push(ator.defender(protegido));
                    break;
                }
            }
        }
        catch (erro) {
            if (erro instanceof ErroDeJogo) {
                resultados.push(this.resultadoSistema(ator, erro.message));
            }
            else {
                throw erro;
            }
        }
        ator.processarFimTurno();
    }
    executarCombo(definicao, declaracoes, resultados) {
        const ator1 = this.localizar(declaracoes[0].atorId);
        const ator2 = this.localizar(declaracoes[1].atorId);
        if (!ator1 || !ator2 || !ator1.estaVivo() || !ator2.estaVivo()) {
            return;
        }
        const inicio1 = ator1.processarInicioTurno();
        const inicio2 = ator2.processarInicioTurno();
        resultados.push(...inicio1, ...inicio2);
        if (!ator1.estaVivo() || !ator2.estaVivo()) {
            ator1.processarFimTurno();
            ator2.processarFimTurno();
            return;
        }
        const habilidades = [ator1, ator2].map((ator, indice) => {
            const id = declaracoes[indice]?.habilidadeId;
            return ator.habilidades.find((habilidade) => habilidade.id === id);
        });
        const custo1 = habilidades[0]?.custo ?? 0;
        const custo2 = habilidades[1]?.custo ?? 0;
        try {
            ator1.gastarMana(custo1);
            ator2.gastarMana(custo2);
        }
        catch (erro) {
            if (erro instanceof ErroDeJogo) {
                resultados.push(this.resultadoSistema(ator1, `${definicao.nome} falhou: mana insuficiente.`));
                ator1.processarFimTurno();
                ator2.processarFimTurno();
                return;
            }
            throw erro;
        }
        const aliados = this._aliados.filter((aliado) => aliado.estaVivo());
        const inimigos = this._inimigos.filter((inimigo) => inimigo.estaVivo());
        if (definicao.tipo === 'curaTodos') {
            const curaBase = Math.round(((ator1.ataque + ator2.ataque) * 0.9 + 30) * definicao.multiplicador);
            for (const aliado of aliados) {
                const curado = aliado.recuperarVida(curaBase);
                resultados.push({
                    tipo: 'combo',
                    autorId: ator1.id,
                    autor: `${ator1.nome} & ${ator2.nome}`,
                    alvoId: aliado.id,
                    alvo: aliado.nome,
                    habilidade: definicao.nome,
                    cura: curado,
                    vidaRestante: Math.floor(aliado.pv),
                    mensagem: `COMBO ${definicao.nome}: ${aliado.nome} recupera ${curado} de PV.`
                });
            }
            ator1.processarFimTurno();
            ator2.processarFimTurno();
            return;
        }
        const alvos = definicao.tipo === 'danoTodos'
            ? inimigos
            : (() => {
                const alvoId = declaracoes[0].alvoId ?? declaracoes[1].alvoId;
                const alvo = alvoId !== undefined ? this.localizar(alvoId) : undefined;
                return alvo && alvo.estaVivo() && inimigos.includes(alvo)
                    ? [alvo]
                    : inimigos.slice(0, 1);
            })();
        let danoTotal = 0;
        for (const alvo of alvos) {
            const potencia = ((ator1.poderArma + ator1.ataque) + (ator2.poderArma + ator2.ataque)) *
                definicao.multiplicador;
            const dano = alvo.receberDano(potencia, 'verdadeiro', this._rng);
            danoTotal += dano.danoRecebido;
            let efeitoAplicado;
            if (definicao.efeito && alvo.estaVivo() && this._rng.proximo() < definicao.efeito.chance) {
                const efeito = alvo.aplicarEfeito(definicao.efeito.id, definicao.efeito.duracao, definicao.efeito.potencia ?? 0.3, ator1.id);
                efeitoAplicado = efeito.nome;
            }
            resultados.push({
                tipo: 'combo',
                autorId: ator1.id,
                autor: `${ator1.nome} & ${ator2.nome}`,
                alvoId: alvo.id,
                alvo: alvo.nome,
                habilidade: definicao.nome,
                dano: dano.danoRecebido,
                vidaRestante: Math.floor(alvo.pv),
                ...(efeitoAplicado ? { efeitoAplicado } : {}),
                mensagem: `COMBO ${definicao.nome}: ${alvo.nome} sofre ${dano.danoRecebido} de dano.` +
                    (efeitoAplicado ? ` ${efeitoAplicado}!` : '')
            });
        }
        if (definicao.tipo === 'danoECura' && danoTotal > 0) {
            const cura = Math.max(1, Math.round(danoTotal * 0.25));
            for (const aliado of aliados) {
                const curado = aliado.recuperarVida(cura);
                resultados.push({
                    tipo: 'cura',
                    autorId: ator1.id,
                    autor: `${ator1.nome} & ${ator2.nome}`,
                    alvoId: aliado.id,
                    alvo: aliado.nome,
                    habilidade: definicao.nome,
                    cura: curado,
                    vidaRestante: Math.floor(aliado.pv),
                    mensagem: `${definicao.nome} divide ${curado} de PV com ${aliado.nome}.`
                });
            }
        }
        ator1.processarFimTurno();
        ator2.processarFimTurno();
    }
    contexto(ator, alvo, resultados) {
        const aliados = this.aliadosDoAtor(ator);
        const inimigos = this.inimigosDoAtor(ator);
        const contexto = {
            aliados: aliados.filter((aliado) => aliado.estaVivo()),
            inimigos: inimigos.filter((inimigo) => inimigo.estaVivo()),
            aliadosCaidos: aliados.filter((aliado) => !aliado.estaVivo()),
            rng: this._rng,
            invocar: (invocacao) => {
                aliados.push(invocacao);
                resultados.push({
                    tipo: 'invocacao',
                    autorId: ator.id,
                    autor: ator.nome,
                    alvoId: invocacao.id,
                    alvo: invocacao.nome,
                    habilidade: 'Invocação',
                    mensagem: `${invocacao.nome} entrou no campo de batalha.`
                });
            }
        };
        if (alvo) {
            contexto.alvo = alvo;
        }
        return contexto;
    }
    escolherAlvoFallback(ator, alvoId) {
        if (alvoId !== undefined) {
            const alvo = this.localizar(alvoId);
            if (alvo && alvo.estaVivo()) {
                return alvo;
            }
        }
        return this.inimigosDoAtor(ator).find((inimigo) => inimigo.estaVivo()) ?? null;
    }
    localizar(id) {
        return (this._aliados.find((jogador) => jogador.id === id) ??
            this._inimigos.find((jogador) => jogador.id === id) ??
            null);
    }
    iconeAcao(declaracao) {
        switch (declaracao.tipo) {
            case 'ataque':
                return '⚔';
            case 'defender':
                return '🔰';
            case 'item':
                return '🎒';
            case 'habilidade': {
                const ator = this.localizar(declaracao.atorId);
                return ator?.habilidades.find((habilidade) => habilidade.id === declaracao.habilidadeId)?.icone ?? '✦';
            }
        }
    }
    detectarTransicaoChefe(resultados) {
        for (const inimigo of this._inimigos) {
            if (!(inimigo instanceof Chefe) || !inimigo.estaVivo()) {
                continue;
            }
            const anterior = this._fasesChefe.get(inimigo.id) ?? 1;
            if (inimigo.fase > anterior) {
                this._fasesChefe.set(inimigo.id, inimigo.fase);
                resultados.push({
                    tipo: 'sistema',
                    autorId: inimigo.id,
                    autor: inimigo.nome,
                    mensagem: `${inimigo.nome} mudou de fase! ${inimigo.falaFase}`
                });
            }
        }
    }
    verificarFim() {
        if (this._fase === 'finalizada') {
            return true;
        }
        const aliadosVivos = this._aliados.some((aliado) => aliado.estaVivo());
        const inimigosVivos = this._inimigos.some((inimigo) => inimigo.estaVivo());
        if (!inimigosVivos) {
            this.finalizar(true, false);
            return true;
        }
        if (!aliadosVivos) {
            this.finalizar(false, false);
            return true;
        }
        return false;
    }
    finalizarRodada() {
        if (this._fase !== 'resolucao') {
            return;
        }
        if (this.verificarFim()) {
            return;
        }
        this._aliados = this._aliados.filter((aliado) => !(aliado.ehInvocacao && !aliado.estaVivo()));
        this._declaracoes.clear();
        this._ordemDeclaracoes = [];
        this._fila = [];
        this._rodada += 1;
        this._fase = 'selecao';
    }
    finalizar(vitoria, fugiu) {
        if (this._fase === 'finalizada') {
            return;
        }
        this._fase = 'finalizada';
        this._fila = [];
        let xpGanho = 0;
        let ouroGanho = 0;
        const itensGanhos = [];
        if (vitoria) {
            for (const inimigo of this._inimigos) {
                const recompensa = inimigo.recompensa;
                if (!recompensa) {
                    continue;
                }
                xpGanho += recompensa.xp;
                ouroGanho += recompensa.ouro;
                for (const drop of recompensa.drops ?? []) {
                    if (this._rng.proximo() < drop.chance) {
                        const quantidade = drop.quantidade ?? 1;
                        const existente = itensGanhos.find((item) => item.itemId === drop.itemId);
                        if (existente) {
                            existente.quantidade += quantidade;
                        }
                        else {
                            itensGanhos.push({ itemId: drop.itemId, quantidade });
                        }
                    }
                }
            }
        }
        this._resultado = {
            vitoria,
            fugiu,
            modo: this._modo,
            rodadaFinal: this._rodada,
            xpGanho,
            ouroGanho,
            itensGanhos,
            derrotados: this._inimigos.filter((inimigo) => !inimigo.estaVivo()).map((inimigo) => inimigo.nome),
            nomeLocal: this._nomeLocal
        };
        this.registrarSistema(fugiu
            ? 'O grupo escapou da batalha.'
            : vitoria
                ? 'Vitória! O caminho está livre.'
                : 'O grupo foi derrotado...');
    }
    registrarSistema(mensagem) {
        this._historico.push({
            tipo: 'sistema',
            autorId: 0,
            autor: 'Sistema',
            mensagem,
            rodada: this._rodada
        });
    }
    resultadoSistema(ator, mensagem) {
        return {
            tipo: 'sistema',
            autorId: ator.id,
            autor: ator.nome,
            mensagem
        };
    }
}
Batalha.LIMITE_GRUPO = 5;
Batalha.LIMITE_ACOES_POR_RODADA = 200;
