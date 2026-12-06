import { Jogador } from './Jogador.js';
/**
 * Guerreiro: possui bônus de ataque aplicado após o golpe comum.
 * A sobrescrita de atacar() reaproveita a implementação da classe base.
 */
export class Guerreiro extends Jogador {
    constructor(id, nome, vidaMaxima, forcaAtaque, ataqueBonus) {
        super(id, nome, vidaMaxima, forcaAtaque);
        this._ataqueBonus = Jogador.normalizarPositivo(ataqueBonus);
    }
    get classe() {
        return 'Guerreiro';
    }
    get ataqueBonus() {
        return this._ataqueBonus;
    }
    set ataqueBonus(valor) {
        this._ataqueBonus = Number.isFinite(valor) && valor >= 0 ? valor : 0;
    }
    get habilidades() {
        return [
            {
                id: 'golpe_brutal',
                nome: 'Golpe Brutal',
                descricao: 'Um golpe devastador que soma o bônus de ataque ao dano.',
                custo: 20,
                alvo: 'inimigo'
            }
        ];
    }
    atacar(alvo) {
        const ataquePrincipal = super.atacar(alvo);
        if (alvo.estaVivo() && this._ataqueBonus > 0) {
            const ataqueExtra = alvo.receberDano(this._ataqueBonus);
            return {
                ...ataquePrincipal,
                dano: (ataquePrincipal.dano ?? 0) + ataqueExtra.danoRecebido,
                danoAbsorvido: (ataquePrincipal.danoAbsorvido ?? 0) + ataqueExtra.danoAbsorvido,
                vidaRestante: alvo.vida,
                observacao: 'Golpe adicional do guerreiro'
            };
        }
        return ataquePrincipal;
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId !== 'golpe_brutal') {
            return super.usarHabilidade(habilidadeId, contexto);
        }
        this.garantirVivo();
        const alvo = this.exigirAlvo(contexto);
        this.consumirEnergia(20);
        const dano = Math.round(this.forcaAtaque * 1.8 + this.ataqueBonus);
        const resultado = alvo.receberDano(dano);
        return [
            {
                tipo: 'habilidade',
                autorId: this.id,
                autor: this.nome,
                alvoId: alvo.id,
                alvo: alvo.nome,
                habilidade: 'Golpe Brutal',
                dano: resultado.danoRecebido,
                danoAbsorvido: resultado.danoAbsorvido,
                vidaRestante: alvo.vida,
                recursoGasto: 20,
                critico: false
            }
        ];
    }
    clonar() {
        const clone = new Guerreiro(this.id, this.nome, this.vidaMaxima, this.forcaAtaque, this.ataqueBonus);
        clone.aplicarEstado(this.vida, this.energia);
        return clone;
    }
}
