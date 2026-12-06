import { DadosInvalidosError, JogadorDuplicadoError, JogadorNaoEncontradoError } from '../errors/Erros.js';
/**
 * Representa um grupo de personagens.
 * A equipe não conhece DOM nem regras de combate: apenas gerencia integrantes.
 */
export class Equipe {
    constructor(id, nome, integrantes = []) {
        this._integrantes = [];
        if (!Number.isFinite(id) || id < 0) {
            throw new DadosInvalidosError('O ID da equipe deve ser um número não negativo.');
        }
        const nomeNormalizado = nome.trim();
        if (nomeNormalizado.length < 2) {
            throw new DadosInvalidosError('O nome da equipe deve ter pelo menos 2 caracteres.');
        }
        this._id = Math.floor(id);
        this._nome = nomeNormalizado;
        for (const integrante of integrantes) {
            this.adicionar(integrante);
        }
    }
    get id() {
        return this._id;
    }
    get nome() {
        return this._nome;
    }
    get tamanho() {
        return this._integrantes.length;
    }
    get integrantes() {
        return [...this._integrantes];
    }
    adicionar(jogador) {
        if (this._integrantes.some((integrante) => integrante.id === jogador.id)) {
            throw new JogadorDuplicadoError(jogador.nome);
        }
        this._integrantes.push(jogador);
    }
    remover(id) {
        const indice = this._integrantes.findIndex((integrante) => integrante.id === id);
        const removido = this._integrantes[indice];
        if (indice < 0 || !removido) {
            throw new JogadorNaoEncontradoError(id);
        }
        this._integrantes.splice(indice, 1);
        return removido;
    }
    consultar(id) {
        return this._integrantes.find((integrante) => integrante.id === id) ?? null;
    }
    contem(id) {
        return this._integrantes.some((integrante) => integrante.id === id);
    }
    integrantesVivos() {
        return this._integrantes.filter((integrante) => integrante.estaVivo());
    }
    estaVazia() {
        return this._integrantes.length === 0;
    }
    foiDerrotada() {
        return this.integrantesVivos().length === 0;
    }
    clonar(novoNome = this._nome) {
        return new Equipe(this._id, novoNome, this._integrantes.map((integrante) => integrante.clonar()));
    }
    resumo() {
        const nomes = this._integrantes.map((integrante) => integrante.nome).join(', ');
        return `${this._nome} (${this._integrantes.length}): ${nomes || 'sem integrantes'}`;
    }
}
