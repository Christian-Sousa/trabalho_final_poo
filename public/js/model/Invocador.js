import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { HabilidadeInvalidaError } from '../errors/Erros.js';
import { LoboEspiritual } from './Invocacao.js';
import { Jogador } from './Jogador.js';
/** Invocador: traz criaturas espirituais para lutar ao seu lado. */
export class Invocador extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'invocador', ATRIBUTOS_BASE.invocador, CRESCIMENTO.invocador, nivel, xp);
        this._invocacoes = 0;
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'invocar_lobo',
                nome: 'Invocar Lobo Espectral',
                descricao: 'Invoca um lobo espiritual que luta ao seu lado.',
                custo: 20,
                tipo: 'invocacao',
                alvo: 'proprio',
                poder: 0,
                nivel: 1,
                icone: '🐺'
            },
            {
                id: 'presa_arcana',
                nome: 'Presa Arcana',
                descricao: 'Uma mandíbula de energia morde o inimigo.',
                custo: 12,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.5,
                nivel: 3,
                icone: '🔮'
            },
            {
                id: 'vinculo_espiritual',
                nome: 'Vínculo Espiritual',
                descricao: 'Reforça a defesa de todos os aliados por 3 turnos.',
                custo: 16,
                tipo: 'suporte',
                alvo: 'todosAliados',
                poder: 0,
                nivel: 5,
                icone: '🔗',
                efeitoGarantido: { id: 'defesa_up', duracao: 3, potencia: 0.3 }
            },
            {
                id: 'invasao_espectral',
                nome: 'Invasão Espectral',
                descricao: 'Espíritos atacam todos os inimigos.',
                custo: 26,
                tipo: 'magia',
                alvo: 'todosInimigos',
                poder: 1.25,
                nivel: 8,
                icone: '👻'
            }
        ];
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId !== 'invocar_lobo') {
            return super.usarHabilidade(habilidadeId, contexto);
        }
        this.garantirVivo();
        const habilidade = this.habilidades.find((candidata) => candidata.id === 'invocar_lobo');
        if (!habilidade) {
            throw new HabilidadeInvalidaError(habilidadeId);
        }
        this.gastarMana(habilidade.custo);
        this._invocacoes += 1;
        const lobo = new LoboEspiritual(900000 + this.id * 10 + this._invocacoes, `Lobo de ${this.nome}`, this.nivel);
        contexto.invocar?.(lobo);
        return [
            {
                tipo: 'invocacao',
                autorId: this.id,
                autor: this.nome,
                alvoId: lobo.id,
                alvo: lobo.nome,
                habilidade: 'Invocar Lobo Espectral',
                recursoGasto: habilidade.custo,
                mensagem: `${this.nome} invoca ${lobo.nome}!`
            }
        ];
    }
    clonar() {
        const clone = new Invocador(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
