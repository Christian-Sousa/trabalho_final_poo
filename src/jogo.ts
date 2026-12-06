import { Jogador } from "./jogador.js";
import { Mago } from "./mago.js";

export class Jogo {
    private _jogadores: Jogador[] = [];

    incluir(jogador: Jogador): boolean {
        if (this.consultar(jogador.id) === null) {
            this._jogadores.push(jogador);
            return true;
        }
        return false;
    }

    consultar(id: number): Jogador | null {
        for (let j of this._jogadores) {
            if (j.id === id) {
                return j;
            }
        }
        return null;
    }

    excluir(id: number): boolean {
        const jogador = this.consultar(id);
        if (jogador === null) {
            return false;
        }

        const indice = this._jogadores.indexOf(jogador);
        this._jogadores.splice(indice, 1);
        return true;
    }

    batalhar(idAtacante: number, idAdversario: number): void {
        if (idAtacante === idAdversario) return;

        const jogadorAtacante = this.consultar(idAtacante);
        const jogadorAdversario = this.consultar(idAdversario);

        if (!jogadorAtacante || !jogadorAdversario) return;

        if (jogadorAtacante.estaVivo() && jogadorAdversario.estaVivo()) {
            jogadorAtacante.atacar(jogadorAdversario);
        }
    }

    recuperarMana(id: number, valor: number): void {
        if (valor <= 0) return;
        const jogadorConsultado = this.consultar(id);
        if (!jogadorConsultado) return;
        if (jogadorConsultado instanceof Mago) {
            jogadorConsultado.mana = Jogador.normalizarLimite(jogadorConsultado.mana + valor);
        }
    }

    contarJogadoresVivos(): number {
        let counter: number = 0;
        for (let j of this._jogadores) {
            if (j.estaVivo()) {
                counter++;
            }
        }
        return counter;
    }

    listarJogadoresVivos(): Jogador[] {
        let jogadoresVivos: Jogador[] = [];
        for (let j of this._jogadores) {
            if (j.estaVivo()) {
                jogadoresVivos.push(j);
            }
        }
        return jogadoresVivos;
    }

    consultarMaisForte(): Jogador | null {
        const vivos: Jogador[] = this.listarJogadoresVivos();
        if (vivos.length === 0) return null;

        const primeiroVivo = vivos[0];
        if (!primeiroVivo) return null;

        let maisForte: Jogador = primeiroVivo;

        for (let i = 1; i < vivos.length; i++) {
            const candidato = vivos[i];
            if (candidato && candidato.forcaAtaque > maisForte.forcaAtaque) {
                maisForte = candidato;
            }
        }
        return maisForte;
    }
}