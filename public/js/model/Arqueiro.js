import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Arqueiro: alta velocidade, críticos frequentes e ataques múltiplos. */
export class Arqueiro extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'arqueiro', ATRIBUTOS_BASE.arqueiro, CRESCIMENTO.arqueiro, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'flecha_certeira',
                nome: 'Flecha Certeira',
                descricao: 'Uma flecha que sempre causa dano crítico.',
                custo: 10,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 1.65,
                nivel: 1,
                icone: '🏹',
                sempreCritico: true
            },
            {
                id: 'tiro_duplo',
                nome: 'Tiro Duplo',
                descricao: 'Dispara duas flechas e pode provocar sangramento.',
                custo: 9,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 0.85,
                golpes: 2,
                nivel: 3,
                icone: '🎯',
                efeito: { id: 'sangramento', chance: 0.35, duracao: 3 }
            },
            {
                id: 'chuva_de_flechas',
                nome: 'Chuva de Flechas',
                descricao: 'Uma saraivada atinge todos os inimigos.',
                custo: 16,
                tipo: 'ataque',
                alvo: 'todosInimigos',
                poder: 1.05,
                nivel: 5,
                icone: '☄',
                efeito: { id: 'sangramento', chance: 0.2, duracao: 2 }
            }
        ];
    }
    calcularChanceCritico() {
        return Math.min(0.75, super.calcularChanceCritico() + 0.15);
    }
    clonar() {
        const clone = new Arqueiro(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
