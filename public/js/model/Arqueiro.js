import { DadosInvalidosError, JogadorDerrotadoError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
/**
 * Arqueiro: possui chance de acerto crítico no ataque comum e uma
 * habilidade que garante o crítico.
 */
export class Arqueiro extends Jogador {
    constructor(id, nome, vidaMaxima, forcaAtaque, chanceCritico = 0.25, multiplicadorCritico = 1.75) {
        super(id, nome, vidaMaxima, forcaAtaque);
        this._chanceCritico = Arqueiro.normalizarChance(chanceCritico);
        this._multiplicadorCritico =
            Number.isFinite(multiplicadorCritico) && multiplicadorCritico > 1
                ? multiplicadorCritico
                : 1.75;
    }
    get classe() {
        return 'Arqueiro';
    }
    get chanceCritico() {
        return this._chanceCritico;
    }
    set chanceCritico(valor) {
        this._chanceCritico = Arqueiro.normalizarChance(valor);
    }
    get multiplicadorCritico() {
        return this._multiplicadorCritico;
    }
    get habilidades() {
        return [
            {
                id: 'flecha_certeira',
                nome: 'Flecha Certeira',
                descricao: 'Dispara uma flecha que sempre causa dano crítico.',
                custo: 25,
                alvo: 'inimigo'
            }
        ];
    }
    atacar(alvo) {
        this.garantirVivo();
        if (!alvo.estaVivo()) {
            throw new JogadorDerrotadoError(alvo.nome);
        }
        if (Math.random() < this._chanceCritico) {
            return this.causarDanoCritico(alvo, this.forcaAtaque, 'Acerto crítico');
        }
        return super.atacar(alvo);
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId !== 'flecha_certeira') {
            return super.usarHabilidade(habilidadeId, contexto);
        }
        this.garantirVivo();
        const alvo = this.exigirAlvo(contexto);
        this.consumirEnergia(25);
        const resultado = this.causarDanoCritico(alvo, this.forcaAtaque, 'Flecha Certeira');
        return [
            {
                ...resultado,
                tipo: 'habilidade',
                habilidade: 'Flecha Certeira',
                recursoGasto: 25
            }
        ];
    }
    clonar() {
        const clone = new Arqueiro(this.id, this.nome, this.vidaMaxima, this.forcaAtaque, this.chanceCritico, this.multiplicadorCritico);
        clone.aplicarEstado(this.vida, this.energia);
        return clone;
    }
    causarDanoCritico(alvo, danoBase, observacao) {
        const dano = Math.round(danoBase * this._multiplicadorCritico);
        const resultado = alvo.receberDano(dano);
        return {
            tipo: 'ataque',
            autorId: this.id,
            autor: this.nome,
            alvoId: alvo.id,
            alvo: alvo.nome,
            dano: resultado.danoRecebido,
            danoAbsorvido: resultado.danoAbsorvido,
            vidaRestante: alvo.vida,
            critico: true,
            observacao
        };
    }
    static normalizarChance(valor) {
        if (!Number.isFinite(valor)) {
            throw new DadosInvalidosError('A chance de crítico deve ser um número entre 0 e 1.');
        }
        return Math.min(1, Math.max(0, valor));
    }
}
