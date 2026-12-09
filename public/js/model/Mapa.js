import { tileDoMapa } from '../data/mapa.js';
import { tileSolido } from '../data/tiles.js';
export const TAMANHO_TILE = 32;
/**
 * Mapa de tiles com colisão em coordenadas de pixel.
 * Não conhece DOM: o renderizador consulta `tiles` e desenha.
 */
export class Mapa {
    constructor(definicao) {
        this._definicao = definicao;
    }
    get id() {
        return this._definicao.id;
    }
    get nome() {
        return this._definicao.nome;
    }
    get largura() {
        return this._definicao.largura;
    }
    get altura() {
        return this._definicao.altura;
    }
    get tema() {
        return this._definicao.tema;
    }
    get musica() {
        return this._definicao.musica;
    }
    get larguraPixels() {
        return this._definicao.largura * TAMANHO_TILE;
    }
    get alturaPixels() {
        return this._definicao.altura * TAMANHO_TILE;
    }
    get tiles() {
        return this._definicao.tiles;
    }
    get pontos() {
        return this._definicao.pontos;
    }
    ponto(nome) {
        return this._definicao.pontos[nome] ?? this._definicao.pontos.inicio ?? { x: 1, y: 1 };
    }
    tileEm(tileX, tileY) {
        return tileDoMapa(this._definicao, tileX, tileY);
    }
    tileEmPixel(x, y) {
        return this.tileEm(Math.floor(x / TAMANHO_TILE), Math.floor(y / TAMANHO_TILE));
    }
    solidoEm(tileX, tileY) {
        if (tileX < 0 || tileY < 0 || tileX >= this.largura || tileY >= this.altura) {
            return true;
        }
        return tileSolido(this.tileEm(tileX, tileY));
    }
    colideCaixa(caixa) {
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
    caixaDosPes(x, y, largura = 18, altura = 12) {
        return {
            x: Math.round(x - largura / 2),
            y: Math.round(y - altura),
            largura,
            altura
        };
    }
    colidePes(x, y, largura = 18, altura = 12) {
        return this.colideCaixa(this.caixaDosPes(x, y, largura, altura));
    }
    limitarPosicao(x, y) {
        return {
            x: Math.max(16, Math.min(this.larguraPixels - 16, x)),
            y: Math.max(24, Math.min(this.alturaPixels - 8, y))
        };
    }
}
