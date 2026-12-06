import { Jogador } from './Jogador.js';
import type { ContextoHabilidade, Habilidade, ResultadoAcao } from './tipos.js';

/**
 * Adversário especial controlado pelo sistema no modo Equipe contra Boss.
 * Possui atributos superiores e uma habilidade que atinge todos os inimigos.
 */
export class Boss extends Jogador {
  constructor(
    id = 9001,
    nome = 'Ignis, o Dragão Ancião',
    vidaMaxima = 320,
    forcaAtaque = 28,
    energiaMaxima = 160
  ) {
    super(id, nome, vidaMaxima, forcaAtaque, energiaMaxima);
  }

  override get classe(): string {
    return 'Boss';
  }

  override get habilidades(): Habilidade[] {
    return [
      {
        id: 'sopro_do_dragao',
        nome: 'Sopro do Dragão',
        descricao: 'Uma torrente de fogo atinge todos os inimigos vivos.',
        custo: 35,
        alvo: 'todosInimigos'
      }
    ];
  }

  override usarHabilidade(
    habilidadeId: string,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    if (habilidadeId !== 'sopro_do_dragao') {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.garantirVivo();
    const inimigos = contexto.inimigos.filter((inimigo) => inimigo.estaVivo());

    if (inimigos.length === 0) {
      return [];
    }

    this.consumirEnergia(35);

    return inimigos.map((inimigo) => {
      const resultado = inimigo.receberDano(this.forcaAtaque * 1.35);

      return {
        tipo: 'habilidade',
        autorId: this.id,
        autor: this.nome,
        alvoId: inimigo.id,
        alvo: inimigo.nome,
        habilidade: 'Sopro do Dragão',
        dano: resultado.danoRecebido,
        danoAbsorvido: resultado.danoAbsorvido,
        vidaRestante: inimigo.vida,
        recursoGasto: 35,
        critico: false
      } satisfies ResultadoAcao;
    });
  }

  override clonar(): Boss {
    const clone = new Boss(
      this.id,
      this.nome,
      this.vidaMaxima,
      this.forcaAtaque,
      this.energiaMaxima
    );
    clone.aplicarEstado(this.vida, this.energia);
    return clone;
  }

  static criarParaBatalha(): Boss {
    return new Boss();
  }
}
