import { DadosInvalidosError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
/**
 * Tanque: reduz o dano recebido por meio de uma resistência percentual.
 * A sobrescrita de receberDano() demonstra polimorfismo no combate.
 */
export class Tanque extends Jogador {
    constructor(id, nome, vidaMaxima, forcaAtaque, resistencia = 0.35) {
        super(id, nome, vidaMaxima, forcaAtaque);
        this._resistencia = Tanque.normalizarResistencia(resistencia);
    }
    get classe() {
        return 'Tanque';
    }
    get resistencia() {
        return this._resistencia;
    }
    set resistencia(valor) {
        this._resistencia = Tanque.normalizarResistencia(valor);
    }
    get habilidades() {
        return [
            {
                id: 'golpe_de_escudo',
                nome: 'Golpe de Escudo',
                descricao: 'Avança com o escudo e causa dano adicional.',
                custo: 20,
                alvo: 'inimigo'
            }
        ];
    }
    receberDano(dano) {
        if (!Number.isFinite(dano) || dano <= 0) {
            return { danoRecebido: 0, danoAbsorvido: 0 };
        }
        const danoEfetivo = Math.max(1, Math.round(dano * (1 - this._resistencia)));
        const absorvido = Math.max(0, Math.round(dano) - danoEfetivo);
        const resultado = super.receberDano(danoEfetivo);
        return {
            danoRecebido: resultado.danoRecebido,
            danoAbsorvido: absorvido + resultado.danoAbsorvido
        };
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId !== 'golpe_de_escudo') {
            return super.usarHabilidade(habilidadeId, contexto);
        }
        this.garantirVivo();
        const alvo = this.exigirAlvo(contexto);
        this.consumirEnergia(20);
        const resultado = alvo.receberDano(this.forcaAtaque * 1.5);
        return [
            {
                tipo: 'habilidade',
                autorId: this.id,
                autor: this.nome,
                alvoId: alvo.id,
                alvo: alvo.nome,
                habilidade: 'Golpe de Escudo',
                dano: resultado.danoRecebido,
                danoAbsorvido: resultado.danoAbsorvido,
                vidaRestante: alvo.vida,
                recursoGasto: 20,
                critico: false
            }
        ];
    }
    clonar() {
        const clone = new Tanque(this.id, this.nome, this.vidaMaxima, this.forcaAtaque, this.resistencia);
        clone.aplicarEstado(this.vida, this.energia);
        return clone;
    }
    static normalizarResistencia(valor) {
        if (!Number.isFinite(valor)) {
            throw new DadosInvalidosError('A resistência deve ser um número entre 0 e 0,8.');
        }
        return Math.min(0.8, Math.max(0, valor));
    }
}
