import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Guerreiro: dano físico consistente e presença de linha de frente. */
export class Guerreiro extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'guerreiro', ATRIBUTOS_BASE.guerreiro, CRESCIMENTO.guerreiro, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'golpe_brutal',
                nome: 'Golpe Brutal',
                descricao: 'Um golpe pesado com 160% do poder de ataque.',
                custo: 8,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 1.6,
                nivel: 1,
                icone: '⚔'
            },
            {
                id: 'grito_de_guerra',
                nome: 'Grito de Guerra',
                descricao: 'Aumenta o ataque de todos os aliados por 3 turnos.',
                custo: 10,
                tipo: 'suporte',
                alvo: 'todosAliados',
                poder: 0,
                nivel: 3,
                icone: '📢',
                efeitoGarantido: { id: 'ataque_up', duracao: 3, potencia: 0.3 }
            },
            {
                id: 'investida',
                nome: 'Investida',
                descricao: 'Avança contra o inimigo, causando 190% de dano e atordoando.',
                custo: 12,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 1.9,
                nivel: 6,
                icone: '💥',
                efeito: { id: 'congelamento', chance: 0.2, duracao: 1 }
            }
        ];
    }
    calcularDanoFisicoBruto(rng) {
        return super.calcularDanoFisicoBruto(rng) * 1.15;
    }
    clonar() {
        const clone = new Guerreiro(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
