import { JogadorDerrotadoError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
import type { ContextoHabilidade, Habilidade, ResultadoAcao } from './tipos.js';

/**
 * Curandeiro: especialista em suporte. A cura respeita a vida máxima
 * do aliado e não pode ser aplicada em personagens derrotados.
 */
export class Curandeiro extends Jogador {
  private _poderCura: number;

  constructor(
    id: number,
    nome: string,
    vidaMaxima: number,
    forcaAtaque: number,
    poderCura = 35
  ) {
    super(id, nome, vidaMaxima, forcaAtaque);
    this._poderCura = Jogador.normalizarPositivo(poderCura);
  }

  override get classe(): string {
    return 'Curandeiro';
  }

  get poderCura(): number {
    return this._poderCura;
  }

  set poderCura(valor: number) {
    this._poderCura = Jogador.normalizarPositivo(valor);
  }

  override get habilidades(): Habilidade[] {
    return [
      {
        id: 'cura_sagrada',
        nome: 'Cura Sagrada',
        descricao: `Restaura até ${this._poderCura} de vida de um aliado.`,
        custo: 30,
        alvo: 'aliado'
      }
    ];
  }

  /** Recupera vida de um aliado, respeitando o limite máximo. */
  curar(aliado: Jogador): number {
    if (!aliado.estaVivo()) {
      throw new JogadorDerrotadoError(aliado.nome);
    }
    return aliado.recuperarVida(this._poderCura);
  }

  override usarHabilidade(
    habilidadeId: string,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    if (habilidadeId !== 'cura_sagrada') {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.garantirVivo();
    const alvo = this.exigirAlvo(contexto);
    this.consumirEnergia(30);
    const quantidadeCurada = this.curar(alvo);

    return [
      {
        tipo: 'cura',
        autorId: this.id,
        autor: this.nome,
        alvoId: alvo.id,
        alvo: alvo.nome,
        habilidade: 'Cura Sagrada',
        cura: quantidadeCurada,
        vidaRestante: alvo.vida,
        recursoGasto: 30
      }
    ];
  }

  override clonar(): Curandeiro {
    const clone = new Curandeiro(
      this.id,
      this.nome,
      this.vidaMaxima,
      this.forcaAtaque,
      this.poderCura
    );
    clone.aplicarEstado(this.vida, this.energia);
    return clone;
  }
}
