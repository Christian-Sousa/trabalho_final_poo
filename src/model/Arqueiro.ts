import { DadosInvalidosError, JogadorDerrotadoError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
import type { ContextoHabilidade, Habilidade, ResultadoAcao } from './tipos.js';

/**
 * Arqueiro: possui chance de acerto crítico no ataque comum e uma
 * habilidade que garante o crítico.
 */
export class Arqueiro extends Jogador {
  private _chanceCritico: number;
  private _multiplicadorCritico: number;

  constructor(
    id: number,
    nome: string,
    vidaMaxima: number,
    forcaAtaque: number,
    chanceCritico = 0.25,
    multiplicadorCritico = 1.75
  ) {
    super(id, nome, vidaMaxima, forcaAtaque);
    this._chanceCritico = Arqueiro.normalizarChance(chanceCritico);
    this._multiplicadorCritico =
      Number.isFinite(multiplicadorCritico) && multiplicadorCritico > 1
        ? multiplicadorCritico
        : 1.75;
  }

  override get classe(): string {
    return 'Arqueiro';
  }

  get chanceCritico(): number {
    return this._chanceCritico;
  }

  set chanceCritico(valor: number) {
    this._chanceCritico = Arqueiro.normalizarChance(valor);
  }

  get multiplicadorCritico(): number {
    return this._multiplicadorCritico;
  }

  override get habilidades(): Habilidade[] {
    return [
      {
        id: 'flecha_certeira',
        nome: 'Flecha Certeira',
        descricao: 'Dispara uma flecha que sempre causa dano crítico.',
        custo: 25,
        alvo: 'inimigo'
      }
    ];
  }

  override atacar(alvo: Jogador): ResultadoAcao {
    this.garantirVivo();

    if (!alvo.estaVivo()) {
      throw new JogadorDerrotadoError(alvo.nome);
    }

    if (Math.random() < this._chanceCritico) {
      return this.causarDanoCritico(alvo, this.forcaAtaque, 'Acerto crítico');
    }

    return super.atacar(alvo);
  }

  override usarHabilidade(
    habilidadeId: string,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    if (habilidadeId !== 'flecha_certeira') {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.garantirVivo();
    const alvo = this.exigirAlvo(contexto);
    this.consumirEnergia(25);

    const resultado = this.causarDanoCritico(alvo, this.forcaAtaque, 'Flecha Certeira');

    return [
      {
        ...resultado,
        tipo: 'habilidade',
        habilidade: 'Flecha Certeira',
        recursoGasto: 25
      }
    ];
  }

  override clonar(): Arqueiro {
    const clone = new Arqueiro(
      this.id,
      this.nome,
      this.vidaMaxima,
      this.forcaAtaque,
      this.chanceCritico,
      this.multiplicadorCritico
    );
    clone.aplicarEstado(this.vida, this.energia);
    return clone;
  }

  private causarDanoCritico(
    alvo: Jogador,
    danoBase: number,
    observacao: string
  ): ResultadoAcao {
    const dano = Math.round(danoBase * this._multiplicadorCritico);
    const resultado = alvo.receberDano(dano);

    return {
      tipo: 'ataque',
      autorId: this.id,
      autor: this.nome,
      alvoId: alvo.id,
      alvo: alvo.nome,
      dano: resultado.danoRecebido,
      danoAbsorvido: resultado.danoAbsorvido,
      vidaRestante: alvo.vida,
      critico: true,
      observacao
    };
  }

  private static normalizarChance(valor: number): number {
    if (!Number.isFinite(valor)) {
      throw new DadosInvalidosError('A chance de crítico deve ser um número entre 0 e 1.');
    }
    return Math.min(1, Math.max(0, valor));
  }
}

