import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Bárbaro: fica mais perigoso conforme perde vida. */
export class Barbaro extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'barbaro', ATRIBUTOS_BASE.barbaro, CRESCIMENTO.barbaro, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'furia',
                nome: 'Fúria',
                descricao: 'Aumenta o próprio ataque por 4 turnos.',
                custo: 6,
                tipo: 'suporte',
                alvo: 'proprio',
                poder: 0,
                nivel: 1,
                icone: '😤',
                efeitoGarantido: { id: 'ataque_up', duracao: 4, potencia: 0.4 }
            },
            {
                id: 'machado_giratorio',
                nome: 'Machado Giratório',
                descricao: 'Gira o machado e atinge todos os inimigos.',
                custo: 14,
                tipo: 'ataque',
                alvo: 'todosInimigos',
                poder: 1.2,
                nivel: 4,
                icone: '🪓'
            },
            {
                id: 'grito_selvagem',
                nome: 'Grito Selvagem',
                descricao: 'Amedronta todos os inimigos, reduzindo ataque e defesa.',
                custo: 12,
                tipo: 'suporte',
                alvo: 'todosInimigos',
                poder: 0,
                nivel: 6,
                icone: '📣',
                efeitoGarantido: { id: 'defesa_down', duracao: 3, potencia: 0.3 }
            }
        ];
    }
    calcularDanoFisicoBruto(rng) {
        const base = super.calcularDanoFisicoBruto(rng);
        const perda = 1 - this.pv / this.pvMaximo;
        return base * (1 + perda * 0.65);
    }
    clonar() {
        const clone = new Barbaro(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
