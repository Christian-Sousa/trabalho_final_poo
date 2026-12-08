import { DadosInvalidosError, ItemInsuficienteError } from '../errors/Erros.js';
import { obterItem } from '../data/itens.js';
import type { DadosItemSalvo, DefinicaoItem, TipoItem } from './tipos.js';

export interface EntradaInventario {
  item: DefinicaoItem;
  quantidade: number;
}

/** Inventário compartilhado pelo grupo. */
export class Inventario {
  private _itens = new Map<string, number>();

  constructor(itens: Array<{ id: string; quantidade: number }> = []) {
    for (const entrada of itens) {
      this.adicionar(entrada.id, entrada.quantidade);
    }
  }

  get tamanho(): number {
    return this._itens.size;
  }

  get vazio(): boolean {
    return this._itens.size === 0;
  }

  adicionar(itemId: string, quantidade = 1): void {
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new DadosInvalidosError('A quantidade de itens deve ser um inteiro positivo.');
    }
    obterItem(itemId);
    this._itens.set(itemId, (this._itens.get(itemId) ?? 0) + quantidade);
  }

  remover(itemId: string, quantidade = 1): void {
    const atual = this._itens.get(itemId) ?? 0;
    if (atual < quantidade) {
      throw new ItemInsuficienteError(obterItem(itemId).nome);
    }
    if (atual === quantidade) {
      this._itens.delete(itemId);
    } else {
      this._itens.set(itemId, atual - quantidade);
    }
  }

  consumir(itemId: string, quantidade = 1): void {
    this.remover(itemId, quantidade);
  }

  quantidade(itemId: string): number {
    return this._itens.get(itemId) ?? 0;
  }

  tem(itemId: string, quantidade = 1): boolean {
    return this.quantidade(itemId) >= quantidade;
  }

  listar(tipo?: TipoItem): EntradaInventario[] {
    const entradas: EntradaInventario[] = [];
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

  paraDados(): DadosItemSalvo[] {
    return [...this._itens.entries()].map(([id, quantidade]) => ({ id, quantidade }));
  }

  static deDados(dados: DadosItemSalvo[]): Inventario {
    return new Inventario(dados.filter((entrada) => entrada.quantidade > 0));
  }
}
