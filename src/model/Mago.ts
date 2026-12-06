import { JogadorDerrotadoError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
import type { ContextoHabilidade, Habilidade, ResultadoAcao } from './tipos.js';

/**
 * Mago: utiliza mana para magias. A mana é o recurso de energia
 * especializado desta classe, recuperável por método próprio e por habilidade.
 */
export class Mago extends Jogador {
  constructor(
    id: number,
    nome: string,
    vidaMaxima: number,
    forcaAtaque: number,
    mana = 100,
    manaMaxima = 100
  ) {
    super(id, nome, vidaMaxima, forcaAtaque, manaMaxima);
    this.definirEnergia(mana);
  }

  override get classe(): string {
    return 'Mago';
  }

  override get recursoNome(): string {
    return 'Mana';
  }

  get mana(): number {
    return this.energia;
  }

  set mana(novaMana: number) {
    this.definirEnergia(novaMana);
  }

  get manaMaxima(): number {
    return this.energiaMaxima;
  }

  override get habilidades(): Habilidade[] {
    return [
      {
        id: 'bola_de_fogo',
        nome: 'Bola de Fogo',
        descricao: 'Conjura uma esfera flamejante com dano mágico elevado.',
        custo: 25,
        alvo: 'inimigo'
      },
      {
        id: 'meditar',
        nome: 'Meditar',
        descricao: 'Canaliza energia arcana e recupera 35 de mana.',
        custo: 0,
        alvo: 'proprio'
      }
    ];
  }

  recuperarMana(quantidade: number): number {
    return this.recuperarEnergia(quantidade);
  }

  /** Ataque mágico original: consome 10 de mana e causa o dobro de dano. */
  override atacar(alvo: Jogador): ResultadoAcao {
    this.garantirVivo();

    if (!alvo.estaVivo()) {
      throw new JogadorDerrotadoError(alvo.nome);
    }

    if (this.mana >= 10) {
      this.consumirEnergia(10);
      const resultado = alvo.receberDano(this.forcaAtaque * 2);

      return {
        tipo: 'ataque',
        autorId: this.id,
        autor: this.nome,
        alvoId: alvo.id,
        alvo: alvo.nome,
        habilidade: 'Magia Arcana',
        dano: resultado.danoRecebido,
        danoAbsorvido: resultado.danoAbsorvido,
        vidaRestante: alvo.vida,
        recursoGasto: 10,
        critico: false
      };
    }

    return super.atacar(alvo);
  }

  override usarHabilidade(
    habilidadeId: string,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    if (habilidadeId === 'bola_de_fogo') {
      this.garantirVivo();
      const alvo = this.exigirAlvo(contexto);
      this.consumirEnergia(25);

      const resultado = alvo.receberDano(this.forcaAtaque * 2.4);

      return [
        {
          tipo: 'habilidade',
          autorId: this.id,
          autor: this.nome,
          alvoId: alvo.id,
          alvo: alvo.nome,
          habilidade: 'Bola de Fogo',
          dano: resultado.danoRecebido,
          danoAbsorvido: resultado.danoAbsorvido,
          vidaRestante: alvo.vida,
          recursoGasto: 25,
          critico: false
        }
      ];
    }

    if (habilidadeId === 'meditar') {
      this.garantirVivo();
      const recuperado = this.recuperarMana(35);

      return [
        {
          tipo: 'recurso',
          autorId: this.id,
          autor: this.nome,
          alvoId: this.id,
          alvo: this.nome,
          habilidade: 'Meditar',
          recursoRecuperado: recuperado,
          recursoNome: this.recursoNome,
          observacao: 'Canalização arcana'
        }
      ];
    }

    return super.usarHabilidade(habilidadeId, contexto);
  }

  override clonar(): Mago {
    const clone = new Mago(
      this.id,
      this.nome,
      this.vidaMaxima,
      this.forcaAtaque,
      this.mana,
      this.manaMaxima
    );
    clone.aplicarEstado(this.vida, this.energia);
    return clone;
  }
}
