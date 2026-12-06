export class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _forcaAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        this._id = id;
        this._nome = nome;
        this._vida = Jogador.normalizarLimite(vida);
        this._forcaAtaque = Jogador.normalizarPositivo(forcaAtaque);
    }

    get id(): number {
        return this._id;
    }

    get nome(): string {
        return this._nome;
    }

    set nome(novoNome: string) {
        this._nome = novoNome;
    }

    get vida(): number {
        return this._vida;
    }

    get forcaAtaque(): number {
        return this._forcaAtaque;
    }

    atacar(adversario: Jogador): void {
        adversario.receberDano(this.forcaAtaque);
    }

    receberDano(dano: number): void {
        if (dano <= 0) return;
        this._vida = Jogador.normalizarLimite(this._vida - dano);
    }

    estaVivo(): boolean {
        return this.vida > 0;
    }

    recuperarVida(quantidade: number): void {
        if (quantidade <= 0) return;
        this._vida = Jogador.normalizarLimite(this._vida + quantidade);
    }

    atualizarForcaAtaque(novaForca: number): void {
        this._forcaAtaque = Jogador.normalizarPositivo(novaForca);
    }

    static normalizarLimite(valor: number): number {
        if (Number.isNaN(valor)) return 0;
        return Math.min(100, Math.max(0, valor));
    }

    static normalizarPositivo(valor: number): number {
        if (Number.isNaN(valor) || valor <= 0) return 1;
        return valor;
    }

    resumo(): string {
        return `ID: ${this.id} | Nome: ${this.nome} | Vida: ${this.vida} | Ataque: ${this.forcaAtaque}`;
    }
}