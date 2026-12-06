import { DadosInvalidosError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
import type {
  ContextoHabilidade,
  Habilidade,
  ResultadoAcao,
  ResultadoDano
} from './tipos.js';

/**
 * Tanque: reduz o dano recebido por meio de uma resistência percentual.
 * A sobrescrita de receberDano() demonstra polimorfismo no combate.
 */
export class Tanque extends Jogador {
  private _resistencia: number;

  constructor(
    id: number,
    nome: string,
    vidaMaxima: number,
    forcaAtaque: number,
    resistencia = 0.35
  ) {
    super(id, nome, vidaMaxima, forcaAtaque);
    this._resistencia = Tanque.normalizarResistencia(resistencia);
  }

  override get classe(): string {
    return 'Tanque';
  }

  get resistencia(): number {
    return this._resistencia;
  }

  set resistencia(valor: number) {
    this._resistencia = Tanque.normalizarResistencia(valor);
  }

  override get habilidades(): Habilidade[] {
    return [
      {
        id: 'golpe_de_escudo',
        nome: 'Golpe de Escudo',
        descricao: 'Avança com o escudo e causa dano adicional.',
        custo: 20,
        alvo: 'inimigo'
      }
    ];
  }

  override receberDano(dano: number): ResultadoDano {
    if (!Number.isFinite(dano) || dano <= 0) {
      return { danoRecebido: 0, danoAbsorvido: 0 };
    }

    const danoEfetivo = Math.max(1, Math.round(dano * (1 - this._resistencia)));
    const absorvido = Math.max(0, Math.round(dano) - danoEfetivo);
    const resultado = super.receberDano(danoEfetivo);

    return {
      danoRecebido: resultado.danoRecebido,
      danoAbsorvido: absorvido + resultado.danoAbsorvido
    };
  }

  override usarHabilidade(
    habilidadeId: string,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    if (habilidadeId !== 'golpe_de_escudo') {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.garantirVivo();
    const alvo = this.exigirAlvo(contexto);
    this.consumirEnergia(20);

    const resultado = alvo.receberDano(this.forcaAtaque * 1.5);

    return [
      {
        tipo: 'habilidade',
        autorId: this.id,
        autor: this.nome,
        alvoId: alvo.id,
        alvo: alvo.nome,
        habilidade: 'Golpe de Escudo',
        dano: resultado.danoRecebido,
        danoAbsorvido: resultado.danoAbsorvido,
        vidaRestante: alvo.vida,
        recursoGasto: 20,
        critico: false
      }
    ];
  }

  override clonar(): Tanque {
    const clone = new Tanque(
      this.id,
      this.nome,
      this.vidaMaxima,
      this.forcaAtaque,
      this.resistencia
    );
    clone.aplicarEstado(this.vida, this.energia);
    return clone;
  }

  private static normalizarResistencia(valor: number): number {
    if (!Number.isFinite(valor)) {
      throw new DadosInvalidosError('A resistência deve ser um número entre 0 e 0,8.');
    }
    return Math.min(0.8, Math.max(0, valor));
  }
}
