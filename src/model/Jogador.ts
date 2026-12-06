import {
  AlvoInvalidoError,
  DadosInvalidosError,
  EnergiaInsuficienteError,
  HabilidadeInvalidaError,
  JogadorDerrotadoError
} from '../errors/Erros.js';
import type {
  ContextoHabilidade,
  Habilidade,
  ResultadoAcao,
  ResultadoDano
} from './tipos.js';

/**
 * Classe base de todos os personagens.
 *
 * Concentra atributos e comportamentos comuns, mantendo os atributos
 * encapsulados e expondo apenas o necessário por getters/setters.
 */
export class Jogador {
  private _id: number;
  private _nome: string;
  private _vidaMaxima: number;
  private _vida: number;
  private _forcaAtaque: number;
  private _energiaMaxima: number;
  private _energia: number;

  constructor(
    id: number,
    nome: string,
    vidaMaxima: number,
    forcaAtaque: number,
    energiaMaxima = 100
  ) {
    this._id = Jogador.normalizarId(id);
    this._nome = Jogador.normalizarNome(nome);
    this._vidaMaxima = Jogador.normalizarVidaMaxima(vidaMaxima);
    this._vida = this._vidaMaxima;
    this._forcaAtaque = Jogador.normalizarPositivo(forcaAtaque);
    this._energiaMaxima = Jogador.normalizarEnergiaMaxima(energiaMaxima);
    this._energia = this._energiaMaxima;
  }

  get id(): number {
    return this._id;
  }

  get nome(): string {
    return this._nome;
  }

  set nome(novoNome: string) {
    this._nome = Jogador.normalizarNome(novoNome);
  }

  get vida(): number {
    return this._vida;
  }

  get vidaMaxima(): number {
    return this._vidaMaxima;
  }

  get forcaAtaque(): number {
    return this._forcaAtaque;
  }

  get energia(): number {
    return this._energia;
  }

  get energiaMaxima(): number {
    return this._energiaMaxima;
  }

  /** Nome exibido para o recurso de habilidade (Mago sobrescreve para "Mana"). */
  get recursoNome(): string {
    return 'Energia';
  }

  get recursoAtual(): number {
    return this._energia;
  }

  get recursoMaximo(): number {
    return this._energiaMaxima;
  }

  get percentualVida(): number {
    return this._vidaMaxima === 0 ? 0 : (this._vida / this._vidaMaxima) * 100;
  }

  get percentualRecurso(): number {
    return this._energiaMaxima === 0 ? 0 : (this._energia / this._energiaMaxima) * 100;
  }

  get classe(): string {
    return 'Jogador';
  }

  get habilidades(): Habilidade[] {
    return [];
  }

  estaVivo(): boolean {
    return this._vida > 0;
  }

  atacar(alvo: Jogador): ResultadoAcao {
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
  receberDano(dano: number): ResultadoDano {
    if (!Number.isFinite(dano) || dano <= 0) {
      return { danoRecebido: 0, danoAbsorvido: 0 };
    }

    const danoAplicado = Math.min(this._vida, dano);
    this._vida -= danoAplicado;

    return { danoRecebido: danoAplicado, danoAbsorvido: 0 };
  }

  recuperarVida(quantidade: number): number {
    if (!Number.isFinite(quantidade) || quantidade <= 0 || !this.estaVivo()) {
      return 0;
    }

    const vidaAnterior = this._vida;
    this._vida = Math.min(this._vidaMaxima, this._vida + quantidade);
    return this._vida - vidaAnterior;
  }

  recuperarEnergia(quantidade: number): number {
    if (!Number.isFinite(quantidade) || quantidade <= 0) {
      return 0;
    }

    const energiaAnterior = this._energia;
    this._energia = Math.min(this._energiaMaxima, this._energia + quantidade);
    return this._energia - energiaAnterior;
  }

  atualizarForcaAtaque(novaForca: number): void {
    this._forcaAtaque = Jogador.normalizarPositivo(novaForca);
  }

  /**
   * Ponto de extensão polimórfico. Cada subclasse implementa as próprias
   * habilidades e consome o recurso correspondente.
   */
  usarHabilidade(habilidadeId: string, _contexto: ContextoHabilidade): ResultadoAcao[] {
    throw new HabilidadeInvalidaError(habilidadeId);
  }

  clonar(): Jogador {
    const clone = new Jogador(
      this._id,
      this._nome,
      this._vidaMaxima,
      this._forcaAtaque,
      this._energiaMaxima
    );
    clone.aplicarEstado(this._vida, this._energia);
    return clone;
  }

  resumo(): string {
    return `ID: ${this.id} | Nome: ${this.nome} | Classe: ${this.classe} | Vida: ${this.vida}/${this.vidaMaxima} | Ataque: ${this.forcaAtaque}`;
  }

  static normalizarId(valor: number): number {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new DadosInvalidosError('O ID do personagem deve ser um número positivo.');
    }
    return Math.floor(valor);
  }

  static normalizarNome(valor: string): string {
    const nome = valor.trim();
    if (nome.length < 2) {
      throw new DadosInvalidosError('O nome do personagem deve ter pelo menos 2 caracteres.');
    }
    return nome;
  }

  static normalizarVidaMaxima(valor: number): number {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new DadosInvalidosError('A vida máxima deve ser maior que zero.');
    }
    return Math.round(valor);
  }

  static normalizarEnergiaMaxima(valor: number): number {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new DadosInvalidosError('A energia máxima deve ser maior que zero.');
    }
    return Math.round(valor);
  }

  /** Mantém o comportamento original: vida limitada entre 0 e 100. */
  static normalizarLimite(valor: number): number {
    if (!Number.isFinite(valor)) {
      return 0;
    }
    return Math.min(100, Math.max(0, valor));
  }

  /** Mantém o comportamento original: força de ataque sempre positiva. */
  static normalizarPositivo(valor: number): number {
    if (!Number.isFinite(valor) || valor <= 0) {
      return 1;
    }
    return Math.round(valor * 100) / 100;
  }

  protected definirEnergia(valor: number): void {
    if (!Number.isFinite(valor)) {
      return;
    }
    this._energia = Math.min(this._energiaMaxima, Math.max(0, Math.round(valor)));
  }

  protected aplicarEstado(vida: number, energia: number): void {
    this._vida = Math.min(this._vidaMaxima, Math.max(0, vida));
    this.definirEnergia(energia);
  }

  protected consumirEnergia(custo: number): void {
    if (custo <= 0) {
      return;
    }

    if (this._energia < custo) {
      throw new EnergiaInsuficienteError(
        this.nome,
        this.recursoNome,
        custo,
        this._energia
      );
    }

    this._energia -= custo;
  }

  protected exigirAlvo(contexto: ContextoHabilidade): Jogador {
    const alvo = contexto.alvo;

    if (!alvo) {
      throw new AlvoInvalidoError('Selecione um alvo para utilizar esta habilidade.');
    }

    if (!alvo.estaVivo()) {
      throw new JogadorDerrotadoError(alvo.nome);
    }

    return alvo;
  }

  protected garantirVivo(): void {
    if (!this.estaVivo()) {
      throw new JogadorDerrotadoError(this.nome);
    }
  }
}
