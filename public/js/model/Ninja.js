import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Ninja: velocidade extrema, esquiva e golpes múltiplos. */
export class Ninja extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'ninja', ATRIBUTOS_BASE.ninja, CRESCIMENTO.ninja, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'corte_sombrio',
                nome: 'Corte Sombrio',
                descricao: 'Um corte rápido que pode provocar sangramento.',
                custo: 8,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 1.45,
                nivel: 1,
                icone: '🌑',
                efeito: { id: 'sangramento', chance: 0.4, duracao: 2 }
            },
            {
                id: 'lamina_dupla',
                nome: 'Lâmina Dupla',
                descricao: 'Dois cortes em sequência.',
                custo: 9,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 0.8,
                golpes: 2,
                nivel: 3,
                icone: '⚔'
            },
            {
                id: 'esquiva_sombria',
                nome: 'Esquiva Sombria',
                descricao: 'Aumenta a esquiva e a velocidade por 2 turnos.',
                custo: 10,
                tipo: 'suporte',
                alvo: 'proprio',
                poder: 0,
                nivel: 5,
                icone: '💨',
                efeitoGarantido: { id: 'esquiva', duracao: 2, potencia: 0.2 }
            }
        ];
    }
    chanceEsquiva() {
        return 0.18;
    }
    clonar() {
        const clone = new Ninja(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
