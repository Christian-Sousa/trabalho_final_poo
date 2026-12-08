import { tileDoMapa } from '../data/mapa.js';
import { tileSolido } from '../data/tiles.js';
import type { DefinicaoMapa, PontoMapa, TemaMapa } from './tipos.js';

export const TAMANHO_TILE = 32;

export interface Caixa {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

/**
 * Mapa de tiles com colisão em coordenadas de pixel.
 * Não conhece DOM: o renderizador consulta `tiles` e desenha.
 */
export class Mapa {
  private _definicao: DefinicaoMapa;

  constructor(definicao: DefinicaoMapa) {
    this._definicao = definicao;
  }

  get id(): string {
    return this._definicao.id;
  }

  get nome(): string {
    return this._definicao.nome;
  }

  get largura(): number {
    return this._definicao.largura;
  }

  get altura(): number {
    return this._definicao.altura;
  }

  get tema(): TemaMapa {
    return this._definicao.tema;
  }

  get musica(): string {
    return this._definicao.musica;
  }

  get larguraPixels(): number {
    return this._definicao.largura * TAMANHO_TILE;
  }

  get alturaPixels(): number {
    return this._definicao.altura * TAMANHO_TILE;
  }

  get tiles(): number[][] {
    return this._definicao.tiles;
  }

  get pontos(): Record<string, PontoMapa> {
    return this._definicao.pontos;
  }

  ponto(nome: string): PontoMapa {
    return this._definicao.pontos[nome] ?? this._definicao.pontos.inicio ?? { x: 1, y: 1 };
  }

  tileEm(tileX: number, tileY: number): number {
    return tileDoMapa(this._definicao, tileX, tileY);
  }

  tileEmPixel(x: number, y: number): number {
    return this.tileEm(Math.floor(x / TAMANHO_TILE), Math.floor(y / TAMANHO_TILE));
  }

  solidoEm(tileX: number, tileY: number): boolean {
    if (tileX < 0 || tileY < 0 || tileX >= this.largura || tileY >= this.altura) {
      return true;
    }
    return tileSolido(this.tileEm(tileX, tileY));
  }

  colideCaixa(caixa: Caixa): boolean {
    const x1 = Math.floor(caixa.x / TAMANHO_TILE);
    const y1 = Math.floor(caixa.y / TAMANHO_TILE);
    const x2 = Math.floor((caixa.x + caixa.largura - 1) / TAMANHO_TILE);
    const y2 = Math.floor((caixa.y + caixa.altura - 1) / TAMANHO_TILE);

    for (let y = y1; y <= y2; y += 1) {
      for (let x = x1; x <= x2; x += 1) {
        if (this.solidoEm(x, y)) {
          return true;
        }
      }
    }
    return false;
  }

  /** Converte uma posição de personagem (pés) em caixa de colisão. */
  caixaDosPes(x: number, y: number, largura = 18, altura = 12): Caixa {
    return {
      x: Math.round(x - largura / 2),
      y: Math.round(y - altura),
      largura,
      altura
    };
  }

  colidePes(x: number, y: number, largura = 18, altura = 12): boolean {
    return this.colideCaixa(this.caixaDosPes(x, y, largura, altura));
  }

  limitarPosicao(x: number, y: number): { x: number; y: number } {
    return {
      x: Math.max(16, Math.min(this.larguraPixels - 16, x)),
      y: Math.max(24, Math.min(this.alturaPixels - 8, y))
    };
  }
}
