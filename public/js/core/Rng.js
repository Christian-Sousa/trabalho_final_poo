/**
 * Gerador determinístico (mulberry32).
 * A batalha recebe uma fonte aleatória injetável para permitir testes
 * previsíveis sem depender de Math.random.
 */
export class Rng {
    constructor(semente = Date.now()) {
        this._estado = semente >>> 0;
    }
    proximo() {
        this._estado = (this._estado + 0x6d2b79f5) >>> 0;
        let t = this._estado;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    entre(minimo, maximo) {
        return minimo + this.proximo() * (maximo - minimo);
    }
    inteiro(minimo, maximo) {
        return Math.floor(this.entre(minimo, maximo + 1));
    }
    chance(probabilidade) {
        return this.proximo() < Math.max(0, Math.min(1, probabilidade));
    }
    escolher(lista) {
        if (lista.length === 0) {
            return undefined;
        }
        return lista[Math.floor(this.proximo() * lista.length)];
    }
}
export const rngPadrao = new Rng();
export function comSemente(semente) {
    return new Rng(semente);
}
