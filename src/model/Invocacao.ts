import { Jogador } from './Jogador.js';
import type { Atributos, DefinicaoHabilidade } from './tipos.js';

const BASE_LOBO: Atributos = {
  pvMaximo: 90,
  ataque: 16,
  manaMaximo: 0,
  velocidade: 13,
  defesa: 8,
  sorte: 8
};

const CRESCIMENTO_LOBO: Atributos = {
  pvMaximo: 8,
  ataque: 2,
  manaMaximo: 0,
  velocidade: 0.8,
  defesa: 1,
  sorte: 0.5
};

/**
 * Invocação do Invocador. Não é controlada pelo jogador: a batalha
 * declara automaticamente um ataque para ela a cada rodada.
 */
export class LoboEspiritual extends Jogador {
  constructor(id: number, nome: string, nivel: number) {
    super(id, nome, 'invocador', BASE_LOBO, CRESCIMENTO_LOBO, Math.max(1, nivel));
    this.marcarComoInvocacao();
  }

  protected override get catalogoHabilidades(): DefinicaoHabilidade[] {
    return [
      {
        id: 'mordida_espectral',
        nome: 'Mordida Espectral',
        descricao: 'Uma mordida que atravessa armaduras.',
        custo: 0,
        tipo: 'ataque',
        alvo: 'inimigo',
        poder: 1.15,
        nivel: 1,
        icone: '🐺'
      }
    ];
  }

  override clonar(): LoboEspiritual {
    const clone = new LoboEspiritual(this.id, this.nome, this.nivel);
    clone.restaurarEstado(this.paraDados());
    return clone;
  }
}
