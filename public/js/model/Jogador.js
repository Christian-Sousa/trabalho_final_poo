import { AlvoInvalidoError, DadosInvalidosError, EnergiaInsuficienteError, HabilidadeInvalidaError, JogadorDerrotadoError } from '../errors/Erros.js';
/**
 * Classe base de todos os personagens.
 *
 * Concentra atributos e comportamentos comuns, mantendo os atributos
 * encapsulados e expondo apenas o necessário por getters/setters.
 */
export class Jogador {
    constructor(id, nome, vidaMaxima, forcaAtaque, energiaMaxima = 100) {
        this._id = Jogador.normalizarId(id);
        this._nome = Jogador.normalizarNome(nome);
        this._vidaMaxima = Jogador.normalizarVidaMaxima(vidaMaxima);
        this._vida = this._vidaMaxima;
        this._forcaAtaque = Jogador.normalizarPositivo(forcaAtaque);
        this._energiaMaxima = Jogador.normalizarEnergiaMaxima(energiaMaxima);
        this._energia = this._energiaMaxima;
    }
    get id() {
        return this._id;
    }
    get nome() {
        return this._nome;
    }
    set nome(novoNome) {
        this._nome = Jogador.normalizarNome(novoNome);
    }
    get vida() {
        return this._vida;
    }
    get vidaMaxima() {
        return this._vidaMaxima;
    }
    get forcaAtaque() {
        return this._forcaAtaque;
    }
    get energia() {
        return this._energia;
    }
    get energiaMaxima() {
        return this._energiaMaxima;
    }
    /** Nome exibido para o recurso de habilidade (Mago sobrescreve para "Mana"). */
    get recursoNome() {
        return 'Energia';
    }
    get recursoAtual() {
        return this._energia;
    }
    get recursoMaximo() {
        return this._energiaMaxima;
    }
    get percentualVida() {
        return this._vidaMaxima === 0 ? 0 : (this._vida / this._vidaMaxima) * 100;
    }
    get percentualRecurso() {
        return this._energiaMaxima === 0 ? 0 : (this._energia / this._energiaMaxima) * 100;
    }
    get classe() {
        return 'Jogador';
    }
    get habilidades() {
        return [];
    }
    estaVivo() {
        return this._vida > 0;
    }
    atacar(alvo) {
        this.garantirVivo();
        if (!alvo.estaVivo()) {
            throw new JogadorDerrotadoError(alvo.nome);
        }
        const dano = alvo.receberDano(this._forcaAtaque);
        return {
            tipo: 'ataque',
            autorId: this.id,
            autor: this.nome,
            alvoId: alvo.id,
            alvo: alvo.nome,
            dano: dano.danoRecebido,
            danoAbsorvido: dano.danoAbsorvido,
            vidaRestante: alvo.vida,
            critico: false
        };
    }
    /**
     * Aplica dano respeitando o limite mínimo de vida (zero).
     * Subclasses como Tanque sobrescrevem para reduzir o dano recebido.
     */
    receberDano(dano) {
        if (!Number.isFinite(dano) || dano <= 0) {
            return { danoRecebido: 0, danoAbsorvido: 0 };
        }
        const danoAplicado = Math.min(this._vida, dano);
        this._vida -= danoAplicado;
        return { danoRecebido: danoAplicado, danoAbsorvido: 0 };
    }
    recuperarVida(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade <= 0 || !this.estaVivo()) {
            return 0;
        }
        const vidaAnterior = this._vida;
        this._vida = Math.min(this._vidaMaxima, this._vida + quantidade);
        return this._vida - vidaAnterior;
    }
    recuperarEnergia(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            return 0;
        }
        const energiaAnterior = this._energia;
        this._energia = Math.min(this._energiaMaxima, this._energia + quantidade);
        return this._energia - energiaAnterior;
    }
    atualizarForcaAtaque(novaForca) {
        this._forcaAtaque = Jogador.normalizarPositivo(novaForca);
    }
    /**
     * Ponto de extensão polimórfico. Cada subclasse implementa as próprias
     * habilidades e consome o recurso correspondente.
     */
    usarHabilidade(habilidadeId, _contexto) {
        throw new HabilidadeInvalidaError(habilidadeId);
    }
    clonar() {
        const clone = new Jogador(this._id, this._nome, this._vidaMaxima, this._forcaAtaque, this._energiaMaxima);
        clone.aplicarEstado(this._vida, this._energia);
        return clone;
    }
    resumo() {
        return `ID: ${this.id} | Nome: ${this.nome} | Classe: ${this.classe} | Vida: ${this.vida}/${this.vidaMaxima} | Ataque: ${this.forcaAtaque}`;
    }
    static normalizarId(valor) {
        if (!Number.isFinite(valor) || valor <= 0) {
            throw new DadosInvalidosError('O ID do personagem deve ser um número positivo.');
        }
        return Math.floor(valor);
    }
    static normalizarNome(valor) {
        const nome = valor.trim();
        if (nome.length < 2) {
            throw new DadosInvalidosError('O nome do personagem deve ter pelo menos 2 caracteres.');
        }
        return nome;
    }
    static normalizarVidaMaxima(valor) {
        if (!Number.isFinite(valor) || valor <= 0) {
            throw new DadosInvalidosError('A vida máxima deve ser maior que zero.');
        }
        return Math.round(valor);
    }
    static normalizarEnergiaMaxima(valor) {
        if (!Number.isFinite(valor) || valor <= 0) {
            throw new DadosInvalidosError('A energia máxima deve ser maior que zero.');
        }
        return Math.round(valor);
    }
    /** Mantém o comportamento original: vida limitada entre 0 e 100. */
    static normalizarLimite(valor) {
        if (!Number.isFinite(valor)) {
            return 0;
        }
        return Math.min(100, Math.max(0, valor));
    }
    /** Mantém o comportamento original: força de ataque sempre positiva. */
    static normalizarPositivo(valor) {
        if (!Number.isFinite(valor) || valor <= 0) {
            return 1;
        }
        return Math.round(valor * 100) / 100;
    }
    definirEnergia(valor) {
        if (!Number.isFinite(valor)) {
            return;
        }
        this._energia = Math.min(this._energiaMaxima, Math.max(0, Math.round(valor)));
    }
    aplicarEstado(vida, energia) {
        this._vida = Math.min(this._vidaMaxima, Math.max(0, vida));
        this.definirEnergia(energia);
    }
    consumirEnergia(custo) {
        if (custo <= 0) {
            return;
        }
        if (this._energia < custo) {
            throw new EnergiaInsuficienteError(this.nome, this.recursoNome, custo, this._energia);
        }
        this._energia -= custo;
    }
    exigirAlvo(contexto) {
        const alvo = contexto.alvo;
        if (!alvo) {
            throw new AlvoInvalidoError('Selecione um alvo para utilizar esta habilidade.');
        }
        if (!alvo.estaVivo()) {
            throw new JogadorDerrotadoError(alvo.nome);
        }
        return alvo;
    }
    garantirVivo() {
        if (!this.estaVivo()) {
            throw new JogadorDerrotadoError(this.nome);
        }
    }
}
