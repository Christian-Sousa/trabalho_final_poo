import { Rng } from '../core/Rng.js';
import type { DefinicaoMapa } from '../model/tipos.js';
import { TILE } from './tiles.js';

/**
 * Construção do mapa-múndi e do santuário.
 *
 * O mapa é gerado em código para manter o projeto pequeno e legível.
 * Cada tile tem 32×32 pixels; o mapa-múndi possui 96×104 tiles
 * (3072×3328 pixels) e o santuário 54×40 tiles.
 */

function criarGrade(largura: number, altura: number, base: number): number[][] {
  return Array.from({ length: altura }, () => Array.from({ length: largura }, () => base));
}

function pintar(tiles: number[][], x: number, y: number, valor: number): void {
  const linha = tiles[y];
  if (linha && x >= 0 && x < linha.length) {
    linha[x] = valor;
  }
}

function obter(tiles: number[][], x: number, y: number): number {
  return tiles[y]?.[x] ?? TILE.PAREDE;
}

function retangulo(
  tiles: number[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  valor: number
): void {
  for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y += 1) {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x += 1) {
      pintar(tiles, x, y, valor);
    }
  }
}

function circulo(
  tiles: number[][],
  centroX: number,
  centroY: number,
  raio: number,
  valor: number
): void {
  for (let y = centroY - raio; y <= centroY + raio; y += 1) {
    for (let x = centroX - raio; x <= centroX + raio; x += 1) {
      const dx = x - centroX;
      const dy = y - centroY;
      if (dx * dx + dy * dy <= raio * raio) {
        pintar(tiles, x, y, valor);
      }
    }
  }
}

function espalhar(
  tiles: number[][],
  rng: Rng,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  valor: number,
  chance: number
): void {
  for (let y = y1; y <= y2; y += 1) {
    for (let x = x1; x <= x2; x += 1) {
      if (rng.proximo() < chance) {
        pintar(tiles, x, y, valor);
      }
    }
  }
}

function caminhoVertical(tiles: number[][], x: number, y1: number, y2: number, valor: number): void {
  for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y += 1) {
    pintar(tiles, x, y, valor);
    pintar(tiles, x + 1, y, valor);
  }
}

function caminhoHorizontal(
  tiles: number[][],
  y: number,
  x1: number,
  x2: number,
  valor: number
): void {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x += 1) {
    pintar(tiles, x, y, valor);
    pintar(tiles, x, y + 1, valor);
  }
}

function construirMundo(): DefinicaoMapa {
  const largura = 96;
  const altura = 104;
  const rng = new Rng(20260301);
  const tiles = criarGrade(largura, altura, TILE.GRAMA);

  // ------------------------------ FLORESTA ------------------------------
  retangulo(tiles, 2, 2, 31, 30, TILE.FLORESTA);
  espalhar(tiles, rng, 3, 3, 30, 29, TILE.ARVORE, 0.2);
  espalhar(tiles, rng, 3, 3, 30, 29, TILE.GRAMA_ALTA, 0.06);
  caminhoVertical(tiles, 15, 3, 31, TILE.ESTRADA);
  caminhoHorizontal(tiles, 20, 15, 24, TILE.ESTRADA);
  caminhoHorizontal(tiles, 13, 7, 16, TILE.ESTRADA);
  circulo(tiles, 16, 6, 4, TILE.GRAMA_ALTA);
  circulo(tiles, 16, 29, 3, TILE.GRAMA_ALTA);
  circulo(tiles, 10, 21, 2, TILE.FLORESTA);
  circulo(tiles, 24, 19, 2, TILE.FLORESTA);
  circulo(tiles, 8, 12, 2, TILE.FLORESTA);
  circulo(tiles, 25, 8, 2, TILE.FLORESTA);

  // ------------------------------- PÂNTANO -------------------------------
  retangulo(tiles, 33, 2, 62, 30, TILE.LAMA);
  for (let i = 0; i < 34; i += 1) {
    const cx = 34 + Math.floor(rng.proximo() * 28);
    const cy = 3 + Math.floor(rng.proximo() * 27);
    circulo(tiles, cx, cy, 1 + Math.floor(rng.proximo() * 2), TILE.AGUA);
  }
  caminhoVertical(tiles, 47, 3, 31, TILE.PONTE);
  caminhoHorizontal(tiles, 21, 39, 48, TILE.PONTE);
  caminhoHorizontal(tiles, 17, 48, 57, TILE.PONTE);
  circulo(tiles, 48, 6, 4, TILE.LAMA);
  circulo(tiles, 48, 29, 3, TILE.LAMA);
  circulo(tiles, 40, 22, 2, TILE.LAMA);
  circulo(tiles, 57, 18, 2, TILE.LAMA);
  circulo(tiles, 36, 11, 2, TILE.LAMA);
  circulo(tiles, 59, 9, 2, TILE.LAMA);

  // ------------------------------ FORTALEZA ------------------------------
  retangulo(tiles, 64, 2, 94, 30, TILE.PISO_CASTELO);
  espalhar(tiles, rng, 65, 3, 93, 29, TILE.PAREDE, 0.16);
  espalhar(tiles, rng, 65, 3, 93, 29, TILE.ROCHA, 0.1);
  caminhoVertical(tiles, 79, 3, 31, TILE.PISO_CASTELO);
  caminhoHorizontal(tiles, 19, 70, 80, TILE.PISO_CASTELO);
  caminhoHorizontal(tiles, 13, 80, 92, TILE.PISO_CASTELO);
  circulo(tiles, 80, 6, 4, TILE.PISO_CASTELO);
  circulo(tiles, 80, 29, 3, TILE.PISO_CASTELO);
  circulo(tiles, 70, 24, 2, TILE.PISO_CASTELO);
  circulo(tiles, 90, 20, 2, TILE.PISO_CASTELO);
  circulo(tiles, 74, 12, 2, TILE.PISO_CASTELO);
  retangulo(tiles, 88, 8, 90, 10, TILE.COLUNA);
  retangulo(tiles, 68, 6, 69, 8, TILE.COLUNA);

  // -------------------------------- ESTRADA --------------------------------
  caminhoHorizontal(tiles, 31, 8, 88, TILE.ESTRADA);
  caminhoVertical(tiles, 15, 30, 38, TILE.ESTRADA);
  caminhoVertical(tiles, 47, 30, 39, TILE.ESTRADA);
  caminhoVertical(tiles, 79, 30, 38, TILE.ESTRADA);

  // -------------------------------- VILA --------------------------------
  retangulo(tiles, 28, 36, 68, 64, TILE.GRAMA);
  caminhoHorizontal(tiles, 49, 32, 64, TILE.ESTRADA);
  caminhoVertical(tiles, 47, 36, 64, TILE.ESTRADA);
  retangulo(tiles, 44, 48, 54, 52, TILE.ESTRADA);
  retangulo(tiles, 34, 40, 40, 45, TILE.PAREDE);
  retangulo(tiles, 35, 40, 39, 41, TILE.TELHADO);
  pintar(tiles, 37, 45, TILE.PORTA);
  retangulo(tiles, 52, 40, 58, 45, TILE.PAREDE);
  retangulo(tiles, 53, 40, 57, 41, TILE.TELHADO);
  pintar(tiles, 55, 45, TILE.PORTA);
  retangulo(tiles, 32, 54, 37, 58, TILE.PAREDE);
  retangulo(tiles, 33, 54, 36, 55, TILE.TELHADO);
  pintar(tiles, 35, 58, TILE.PORTA);
  retangulo(tiles, 57, 54, 63, 58, TILE.PAREDE);
  retangulo(tiles, 58, 54, 62, 55, TILE.TELHADO);
  pintar(tiles, 60, 58, TILE.PORTA);
  retangulo(tiles, 39, 46, 42, 47, TILE.MADEIRA);
  pintar(tiles, 40, 48, TILE.MADEIRA);
  retangulo(tiles, 50, 46, 51, 47, TILE.COLUNA);
  // fonte da praça
  retangulo(tiles, 49, 46, 52, 48, TILE.ESTRADA);
  circulo(tiles, 50, 47, 1, TILE.AGUA);
  // árvores decorativas dentro da vila
  const arvoresVila: Array<[number, number]> = [
    [30, 39], [31, 44], [30, 50], [31, 57], [66, 40], [67, 47], [66, 55],
    [35, 60], [41, 60], [55, 60], [62, 61], [44, 38], [58, 38]
  ];
  for (const [x, y] of arvoresVila) {
    pintar(tiles, x, y, TILE.ARVORE);
  }
  // cercas e flores
  for (let x = 32; x <= 64; x += 6) {
    pintar(tiles, x, 37, TILE.GRAMA_ALTA);
    pintar(tiles, x + 2, 63, TILE.GRAMA_ALTA);
  }
  // borda da vila, com três saídas
  for (let x = 28; x <= 68; x += 1) {
    if (x < 47 || x > 49) {
      pintar(tiles, x, 35, TILE.ARVORE);
      pintar(tiles, x, 36, TILE.ARVORE);
      pintar(tiles, x, 64, TILE.ARVORE);
      pintar(tiles, x, 65, TILE.ARVORE);
    }
  }
  for (let y = 36; y <= 64; y += 1) {
    if (y < 63 || y > 64) {
      pintar(tiles, 27, y, TILE.ARVORE);
      pintar(tiles, 28, y, TILE.ARVORE);
      pintar(tiles, 68, y, TILE.ARVORE);
      pintar(tiles, 69, y, TILE.ARVORE);
    }
  }

  // ------------------------------- CASTELO -------------------------------
  // pátio externo
  retangulo(tiles, 39, 66, 57, 69, TILE.PISO_CASTELO);
  caminhoVertical(tiles, 47, 62, 70, TILE.ESTRADA);
  caminhoHorizontal(tiles, 66, 48, 62, TILE.ESTRADA);
  caminhoVertical(tiles, 60, 66, 87, TILE.ESTRADA);
  caminhoHorizontal(tiles, 85, 47, 62, TILE.ESTRADA);
  caminhoVertical(tiles, 47, 85, 88, TILE.ESTRADA);
  // muralha principal
  retangulo(tiles, 38, 69, 58, 83, TILE.PAREDE);
  retangulo(tiles, 40, 71, 56, 81, TILE.PISO_CASTELO);
  retangulo(tiles, 43, 74, 53, 78, TILE.TELHADO);
  pintar(tiles, 48, 68, TILE.PORTA);
  pintar(tiles, 48, 69, TILE.PORTA);
  for (const x of [38, 58]) {
    retangulo(tiles, x - 1, 67, x + 1, 70, TILE.COLUNA);
  }
  retangulo(tiles, 37, 83, 59, 84, TILE.PAREDE);
  // janelas brilhantes
  for (const x of [43, 53]) {
    pintar(tiles, x, 72, TILE.BRASA);
    pintar(tiles, x, 79, TILE.BRASA);
  }

  // ------------------------------- RUÍNAS -------------------------------
  retangulo(tiles, 31, 88, 65, 102, TILE.PAREDE);
  retangulo(tiles, 34, 91, 62, 100, TILE.PISO_RUINA);
  caminhoVertical(tiles, 47, 88, 92, TILE.PISO_RUINA);
  retangulo(tiles, 37, 93, 45, 97, TILE.PISO_RUINA);
  retangulo(tiles, 51, 93, 59, 97, TILE.PISO_RUINA);
  retangulo(tiles, 38, 94, 41, 96, TILE.PAREDE);
  retangulo(tiles, 55, 94, 58, 96, TILE.PAREDE);
  retangulo(tiles, 46, 98, 50, 100, TILE.PISO_RUINA);
  for (const [x, y] of [
    [34, 91], [62, 91], [34, 100], [62, 100], [42, 91], [54, 91], [42, 100], [54, 100]
  ] as const) {
    pintar(tiles, x, y, TILE.COLUNA);
  }
  pintar(tiles, 48, 99, TILE.BRASA);
  pintar(tiles, 48, 100, TILE.BRASA);
  // escadaria para o santuário
  retangulo(tiles, 47, 100, 49, 101, TILE.PISO_RUINA);

  // ------------------------------ BORDAS ------------------------------
  for (let x = 0; x < largura; x += 1) {
    for (const y of [0, 1, 102, 103]) {
      pintar(tiles, x, y, TILE.ARVORE);
    }
  }
  for (let y = 0; y < altura; y += 1) {
    for (const x of [0, 1, 94, 95]) {
      pintar(tiles, x, y, TILE.ARVORE);
    }
  }

  // garante que os caminhos principais permaneçam livres
  for (let y = 31; y <= 34; y += 1) {
    for (let x = 8; x <= 88; x += 1) {
      pintar(tiles, x, y, TILE.ESTRADA);
    }
  }

  return {
    id: 'mundo',
    nome: 'Reino de Heindar',
    largura,
    altura,
    tema: 'vila',
    tiles,
    musica: 'mundo',
    pontos: {
      inicio: { x: 48, y: 55 },
      vila: { x: 50, y: 50 },
      floresta: { x: 16, y: 29 },
      pantano: { x: 48, y: 29 },
      fortaleza: { x: 80, y: 29 },
      castelo: { x: 48, y: 66 },
      ruinas: { x: 48, y: 89 },
      santuario: { x: 6, y: 34 }
    }
  };
}

function construirSantuario(): DefinicaoMapa {
  const largura = 54;
  const altura = 40;
  const tiles = criarGrade(largura, altura, TILE.ESCURO);

  // sala de entrada
  retangulo(tiles, 3, 30, 12, 36, TILE.PISO_SANTUARIO);
  retangulo(tiles, 4, 31, 11, 35, TILE.PISO_SANTUARIO);
  // corredor leste
  retangulo(tiles, 11, 32, 23, 34, TILE.PISO_SANTUARIO);
  // segunda sala
  retangulo(tiles, 21, 24, 30, 35, TILE.PISO_SANTUARIO);
  // corredor norte
  retangulo(tiles, 24, 14, 26, 25, TILE.PISO_SANTUARIO);
  // sala das estátuas
  retangulo(tiles, 16, 10, 37, 16, TILE.PISO_SANTUARIO);
  // corredor leste superior
  retangulo(tiles, 37, 11, 43, 14, TILE.PISO_SANTUARIO);
  // câmara do juramento
  retangulo(tiles, 41, 4, 51, 17, TILE.PISO_SANTUARIO);
  // sala secreta
  retangulo(tiles, 30, 26, 35, 31, TILE.PISO_SANTUARIO);
  retangulo(tiles, 30, 27, 32, 29, TILE.PISO_SANTUARIO);

  // colunas
  for (const [x, y] of [
    [18, 11], [22, 11], [31, 11], [35, 11],
    [18, 15], [22, 15], [31, 15], [35, 15],
    [43, 6], [49, 6], [43, 15], [49, 15],
    [20, 27], [28, 27], [20, 33], [28, 33]
  ] as const) {
    pintar(tiles, x, y, TILE.COLUNA);
  }

  // braseiros rituais
  for (const [x, y] of [
    [17, 13], [36, 13], [42, 8], [50, 8], [42, 16], [50, 16]
  ] as const) {
    pintar(tiles, x, y, TILE.BRASA);
  }

  // corredor de entrada ligado à escadaria
  retangulo(tiles, 5, 35, 8, 36, TILE.PISO_SANTUARIO);

  return {
    id: 'santuario',
    nome: 'Santuário do Primeiro Juramento',
    largura,
    altura,
    tema: 'santuario',
    tiles,
    musica: 'santuario',
    pontos: {
      entrada: { x: 6, y: 34 },
      saida: { x: 5, y: 35 },
      camara: { x: 45, y: 13 },
      chefe: { x: 46, y: 8 }
    }
  };
}

export const MAPAS: Record<string, DefinicaoMapa> = {
  mundo: construirMundo(),
  santuario: construirSantuario()
};

export function obterMapa(id: string): DefinicaoMapa {
  return MAPAS[id] ?? MAPAS.mundo!;
}

export function tileDoMapa(mapa: DefinicaoMapa, x: number, y: number): number {
  return obter(mapa.tiles, x, y);
}
