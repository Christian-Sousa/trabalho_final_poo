import { DadosInvalidosError, ItemInsuficienteError } from '../errors/Erros.js';
import { obterItem } from '../data/itens.js';
/** Inventário compartilhado pelo grupo. */
export class Inventario {
    constructor(itens = []) {
        this._itens = new Map();
        for (const entrada of itens) {
            this.adicionar(entrada.id, entrada.quantidade);
        }
    }
    get tamanho() {
        return this._itens.size;
    }
    get vazio() {
        return this._itens.size === 0;
    }
    adicionar(itemId, quantidade = 1) {
        if (!Number.isInteger(quantidade) || quantidade <= 0) {
            throw new DadosInvalidosError('A quantidade de itens deve ser um inteiro positivo.');
        }
        obterItem(itemId);
        this._itens.set(itemId, (this._itens.get(itemId) ?? 0) + quantidade);
    }
    remover(itemId, quantidade = 1) {
        const atual = this._itens.get(itemId) ?? 0;
        if (atual < quantidade) {
            throw new ItemInsuficienteError(obterItem(itemId).nome);
        }
        if (atual === quantidade) {
            this._itens.delete(itemId);
        }
        else {
            this._itens.set(itemId, atual - quantidade);
        }
    }
    consumir(itemId, quantidade = 1) {
        this.remover(itemId, quantidade);
    }
    quantidade(itemId) {
        return this._itens.get(itemId) ?? 0;
    }
    tem(itemId, quantidade = 1) {
        return this.quantidade(itemId) >= quantidade;
    }
    listar(tipo) {
        const entradas = [];
        for (const [id, quantidade] of this._itens) {
            const item = obterItem(id);
            if (!tipo || item.tipo === tipo) {
                entradas.push({ item, quantidade });
            }
        }
        return entradas.sort((a, b) => {
            if (a.item.tipo !== b.item.tipo) {
                return a.item.tipo.localeCompare(b.item.tipo);
            }
            return a.item.nome.localeCompare(b.item.nome, 'pt-BR');
        });
    }
    paraDados() {
        return [...this._itens.entries()].map(([id, quantidade]) => ({ id, quantidade }));
    }
    static deDados(dados) {
        return new Inventario(dados.filter((entrada) => entrada.quantidade > 0));
    }
}
