import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Mago: conjura magias elementais e pode canalizar mana. */
export class Mago extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'mago', ATRIBUTOS_BASE.mago, CRESCIMENTO.mago, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'bola_de_fogo',
                nome: 'Bola de Fogo',
                descricao: 'Uma esfera flamejante que causa dano mágico e pode queimar.',
                custo: 12,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.65,
                nivel: 1,
                icone: '🔥',
                efeito: { id: 'queimadura', chance: 0.35, duracao: 2 }
            },
            {
                id: 'lanca_de_gelo',
                nome: 'Lança de Gelo',
                descricao: 'Perfura o alvo com gelo e pode congelá-lo por um turno.',
                custo: 14,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.5,
                nivel: 3,
                icone: '❄',
                efeito: { id: 'congelamento', chance: 0.25, duracao: 1 }
            },
            {
                id: 'meditar',
                nome: 'Meditar',
                descricao: 'Canaliza energia arcana e recupera 40 de mana.',
                custo: 0,
                tipo: 'suporte',
                alvo: 'proprio',
                poder: 0,
                nivel: 4,
                icone: '🔷',
                recuperaMana: 40
            },
            {
                id: 'tempestade_arcana',
                nome: 'Tempestade Arcana',
                descricao: 'Uma tempestade de energia atinge todos os inimigos.',
                custo: 28,
                tipo: 'magia',
                alvo: 'todosInimigos',
                poder: 1.35,
                nivel: 7,
                icone: '⚡',
                efeito: { id: 'queimadura', chance: 0.2, duracao: 2 }
            }
        ];
    }
    calcularDanoHabilidade(habilidade, rng) {
        const dano = super.calcularDanoHabilidade(habilidade, rng);
        return habilidade.tipo === 'magia' ? dano * 1.15 : dano;
    }
    clonar() {
        const clone = new Mago(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
