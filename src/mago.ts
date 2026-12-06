import { Jogador } from "./jogador.js";

export class Mago extends Jogador {
    private _mana: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, mana: number) {
        super(id, nome, vida, forcaAtaque);
        this._mana = Jogador.normalizarLimite(mana);
    }

    get mana(): number {
        return this._mana;
    }

    set mana(novaMana: number) {
        this._mana = novaMana;
    }

    override atacar(alvo: Jogador): void {
        if (this.mana >= 10) {
            alvo.receberDano(this.forcaAtaque * 2);
            this._mana -= 10;
        } else {
            super.atacar(alvo);
        }
    }

    override resumo(): string {
        return `${super.resumo()} | Mana: ${this.mana}`;
    }
}