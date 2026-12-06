import { Jogador } from "./jogador.js";

export class Guerreiro extends Jogador {
    private _ataqueBonus: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, ataqueBonus: number) {
        super(id, nome, vida, forcaAtaque);
        this._ataqueBonus = Jogador.normalizarPositivo(ataqueBonus);
    }

    get ataqueBonus(): number {
        return this._ataqueBonus;
    }

    set ataqueBonus(valor: number) {
        if (valor < 0) return;
        this._ataqueBonus = valor;
    }

    override atacar(alvo: Jogador): void {
        super.atacar(alvo);
        if (alvo.vida > 0) {
            alvo.receberDano(this._ataqueBonus);
        }
    }

    override resumo(): string {
        return `${super.resumo()} | Bônus: +${this.ataqueBonus}`;
    }
}