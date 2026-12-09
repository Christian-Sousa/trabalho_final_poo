import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Paladino: muralha do grupo, com defesa elevada e proteção sagrada. */
export class Paladino extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'paladino', ATRIBUTOS_BASE.paladino, CRESCIMENTO.paladino, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'escudo_sagrado',
                nome: 'Escudo Sagrado',
                descricao: 'Aumenta a defesa de um aliado por 3 turnos.',
                custo: 8,
                tipo: 'suporte',
                alvo: 'aliado',
                poder: 0,
                nivel: 1,
                icone: '🛡',
                efeitoGarantido: { id: 'defesa_up', duracao: 3, potencia: 0.35 }
            },
            {
                id: 'provocar',
                nome: 'Provocar',
                descricao: 'Atrai os ataques inimigos e reforça a própria defesa.',
                custo: 8,
                tipo: 'suporte',
                alvo: 'proprio',
                poder: 0,
                nivel: 3,
                icone: '📢',
                efeitoGarantido: { id: 'provocacao', duracao: 2, potencia: 0.3 }
            },
            {
                id: 'golpe_de_escudo',
                nome: 'Golpe de Escudo',
                descricao: 'Atinge o inimigo com o escudo e pode congelá-lo.',
                custo: 12,
                tipo: 'ataque',
                alvo: 'inimigo',
                poder: 1.35,
                nivel: 5,
                icone: '💢',
                efeito: { id: 'congelamento', chance: 0.25, duracao: 1 }
            },
            {
                id: 'julgamento',
                nome: 'Julgamento',
                descricao: 'Invoca a luz do juramento contra um inimigo.',
                custo: 20,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.7,
                nivel: 8,
                icone: '⚖'
            }
        ];
    }
    reduzirDanoRecebido(dano) {
        return super.reduzirDanoRecebido(dano) * 0.85;
    }
    receberDano(danoBruto, tipo = 'fisico', rng) {
        return super.receberDano(danoBruto, tipo, rng);
    }
    clonar() {
        const clone = new Paladino(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
