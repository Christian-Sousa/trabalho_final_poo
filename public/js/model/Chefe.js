import { Inimigo } from './Inimigo.js';
/**
 * Chefe: adversário com duas fases e padrões de ação próprios.
 * A fase é derivada dos PV restantes, sem estado duplicado.
 */
export class Chefe extends Inimigo {
    constructor(opcoes) {
        super(opcoes);
        this._habilidadesFase2 = [...(opcoes.habilidadesFase2 ?? [])];
        this._limiarFase = Math.min(0.9, Math.max(0.1, opcoes.limiarFase ?? 0.5));
        this._falaFase = opcoes.falaFase ?? 'O chefe libera seu verdadeiro poder!';
    }
    get ehChefe() {
        return true;
    }
    get limiarFase() {
        return this._limiarFase;
    }
    get falaFase() {
        return this._falaFase;
    }
    get fase() {
        return this.percentualVida <= this._limiarFase * 100 ? 2 : 1;
    }
    get habilidades() {
        const base = super.habilidades;
        if (this.fase < 2) {
            return base;
        }
        return [...base, ...this._habilidadesFase2.filter((habilidade) => habilidade.nivel <= this.nivel)];
    }
    decidirAcao(contexto) {
        if (this.fase >= 2 && contexto.rodada % 3 === 0) {
            const especial = this._habilidadesFase2.find((habilidade) => habilidade.alvo === 'todosInimigos' && habilidade.custo <= this.mana);
            if (especial) {
                return {
                    atorId: this.id,
                    tipo: 'habilidade',
                    habilidadeId: especial.id
                };
            }
        }
        return super.decidirAcao(contexto);
    }
    calcularDanoFisicoBruto(rng) {
        return super.calcularDanoFisicoBruto(rng) * 1.1;
    }
    clonar() {
        const clone = new Chefe({
            id: this.id,
            nome: this.nome,
            tipo: this.classe,
            classeVisual: this.classeId,
            nivel: this.nivel,
            atributos: {
                pvMaximo: this.pvMaximo,
                ataque: this.ataque,
                manaMaximo: this.manaMaximo,
                velocidade: this.velocidade,
                defesa: this.defesa,
                sorte: this.sorte
            },
            estrategia: this.estrategia,
            habilidades: super.habilidades,
            recompensa: this.recompensa,
            forma: this.forma,
            cor: this.cor,
            habilidadesFase2: this._habilidadesFase2,
            limiarFase: this._limiarFase,
            falaFase: this._falaFase
        });
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
