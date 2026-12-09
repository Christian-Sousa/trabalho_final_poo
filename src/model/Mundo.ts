import { MAPAS } from '../data/mapa.js';
import { obterSpawns } from '../data/mundo.js';
import type { Campanha } from './Campanha.js';
import {
  ChefeMundo,
  criarEntidade,
  EntidadeMundo,
  InimigoMundo,
  type ContextoMundo
} from './Entidade.js';
import { Mapa, type Caixa } from './Mapa.js';

/**
 * Conjunto de mapas e entidades. Mantém a simulação do mundo fora da View.
 */
export class Mundo {
  private _mapas = new Map<string, Mapa>();
  private _entidades = new Map<string, EntidadeMundo[]>();
  private _mapaAtualId: string;

  constructor(mapaInicial = 'brumafria') {
    for (const [id, definicao] of Object.entries(MAPAS)) {
      this._mapas.set(id, new Mapa(definicao));
      this._entidades.set(
        id,
        obterSpawns(id).map((spawn) => criarEntidade(spawn))
      );
    }
    this._mapaAtualId = this._mapas.has(mapaInicial) ? mapaInicial : 'brumafria';
  }

  get mapaAtualId(): string {
    return this._mapaAtualId;
  }

  get mapaAtual(): Mapa {
    return this.mapa(this._mapaAtualId);
  }

  mapa(id: string): Mapa {
    return this._mapas.get(id) ?? this.mapa('brumafria');
  }

  get entidadesDoMapaAtual(): EntidadeMundo[] {
    return [...(this._entidades.get(this._mapaAtualId) ?? [])];
  }

  entidadesDoMapa(id: string): EntidadeMundo[] {
    return [...(this._entidades.get(id) ?? [])];
  }

  entidade(id: string): EntidadeMundo | null {
    for (const lista of this._entidades.values()) {
      const encontrada = lista.find((entidade) => entidade.id === id);
      if (encontrada) {
        return encontrada;
      }
    }
    return null;
  }

  mudarMapa(id: string): boolean {
    if (!this._mapas.has(id)) {
      return false;
    }
    this._mapaAtualId = id;
    return true;
  }

  sincronizar(campanha: Campanha): void {
    for (const lista of this._entidades.values()) {
      for (const entidade of lista) {
        entidade.sincronizar(campanha);
      }
    }
  }

  atualizar(dt: number, campanha: Campanha): void {
    const mapa = this.mapaAtual;
    const contexto: ContextoMundo = {
      jogadorX: campanha.posicaoX,
      jogadorY: campanha.posicaoY,
      mapa
    };
    for (const entidade of this.entidadesDoMapaAtual) {
      entidade.atualizar(dt, contexto);
    }
  }

  entidadeInteragivel(x: number, y: number, raio = 58): EntidadeMundo | null {
    const candidatas = this.entidadesDoMapaAtual
      .filter((entidade) => entidade.visivel && entidade.tipo !== 'inimigo')
      .map((entidade) => ({ entidade, distancia: entidade.distanciaAte(x, y) }))
      .filter(({ distancia }) => distancia <= raio)
      .sort((a, b) => a.distancia - b.distancia);

    return candidatas[0]?.entidade ?? null;
  }

  inimigoEmContato(caixaJogador: Caixa): InimigoMundo | null {
    for (const entidade of this.entidadesDoMapaAtual) {
      if (
        entidade instanceof InimigoMundo &&
        !(entidade instanceof ChefeMundo) &&
        entidade.visivel &&
        entidade.podeIniciarCombate &&
        entidade.colideComCaixa(caixaJogador)
      ) {
        return entidade;
      }
    }
    return null;
  }

  colideComEntidades(caixaJogador: Caixa): boolean {
    for (const entidade of this.entidadesDoMapaAtual) {
      if (entidade.visivel && entidade.solido && entidade.colideComCaixa(caixaJogador)) {
        return true;
      }
    }
    return false;
  }

  marcarInimigoDerrotado(id: string): void {
    const entidade = this.entidade(id);
    if (entidade instanceof InimigoMundo) {
      entidade.marcarDerrotado();
    }
  }

  armarCooldownInimigo(id: string, segundos = 2.5): void {
    const entidade = this.entidade(id);
    if (entidade instanceof InimigoMundo) {
      entidade.armarCooldown(segundos);
    }
  }

  inimigosDerrotadosNoMapa(): string[] {
    return this.entidadesDoMapaAtual
      .filter(
        (entidade) =>
          entidade instanceof InimigoMundo &&
          !(entidade instanceof ChefeMundo) &&
          entidade.derrotado
      )
      .map((entidade) => entidade.id);
  }
}
