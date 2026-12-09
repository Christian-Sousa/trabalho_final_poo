import { Rng } from '../core/Rng.js';
import { TILE } from './tiles.js';
/**
 * Mapas de Juramento.
 *
 * Cada área é um mapa separado, com transição por portal. Isso mantém a
 * progressão linear Floresta → Pântano → Fortaleza e evita um overworld
 * gigante. Todos os tiles medem 32×32 pixels.
 */
function criarGrade(largura, altura, base) {
    return Array.from({ length: altura }, () => Array.from({ length: largura }, () => base));
}
function pintar(tiles, x, y, valor) {
    const linha = tiles[y];
    if (linha && x >= 0 && x < linha.length) {
        linha[x] = valor;
    }
}
function retangulo(tiles, x1, y1, x2, y2, valor) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y += 1) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x += 1) {
            pintar(tiles, x, y, valor);
        }
    }
}
function circulo(tiles, centroX, centroY, raio, valor) {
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
function espalhar(tiles, rng, x1, y1, x2, y2, valor, chance) {
    for (let y = y1; y <= y2; y += 1) {
        for (let x = x1; x <= x2; x += 1) {
            if (rng.proximo() < chance) {
                pintar(tiles, x, y, valor);
            }
        }
    }
}
function caminhoVertical(tiles, x, y1, y2, valor) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y += 1) {
        pintar(tiles, x, y, valor);
        pintar(tiles, x + 1, y, valor);
    }
}
function caminhoHorizontal(tiles, y, x1, x2, valor) {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x += 1) {
        pintar(tiles, x, y, valor);
        pintar(tiles, x, y + 1, valor);
    }
}
function borda(tiles, largura, altura, valor, aberturas) {
    const livre = (lado, indice) => aberturas.some((abertura) => abertura.lado === lado && indice >= abertura.inicio && indice <= abertura.fim);
    for (let x = 0; x < largura; x += 1) {
        for (const y of [0, 1]) {
            if (!livre('norte', x)) {
                pintar(tiles, x, y, valor);
            }
        }
        for (const y of [altura - 2, altura - 1]) {
            if (!livre('sul', x)) {
                pintar(tiles, x, y, valor);
            }
        }
    }
    for (let y = 0; y < altura; y += 1) {
        for (const x of [0, 1]) {
            if (!livre('oeste', y)) {
                pintar(tiles, x, y, valor);
            }
        }
        for (const x of [largura - 2, largura - 1]) {
            if (!livre('leste', y)) {
                pintar(tiles, x, y, valor);
            }
        }
    }
}
function construirBrumafria() {
    const largura = 46;
    const altura = 34;
    const rng = new Rng(20261207);
    const tiles = criarGrade(largura, altura, TILE.GRAMA);
    espalhar(tiles, rng, 3, 3, largura - 4, altura - 4, TILE.GRAMA_ALTA, 0.1);
    // Praça e ruas principais.
    caminhoHorizontal(tiles, 16, 3, 42, TILE.ESTRADA);
    caminhoVertical(tiles, 21, 3, 30, TILE.ESTRADA);
    retangulo(tiles, 17, 13, 27, 21, TILE.ESTRADA);
    circulo(tiles, 22, 17, 2, TILE.ESTRADA);
    circulo(tiles, 22, 17, 1, TILE.AGUA);
    // Casas.
    const casas = [
        { x1: 6, y1: 6, x2: 13, y2: 11, porta: [9, 11] },
        { x1: 30, y1: 6, x2: 37, y2: 11, porta: [33, 11] },
        { x1: 6, y1: 22, x2: 13, y2: 27, porta: [9, 21] },
        { x1: 30, y1: 22, x2: 37, y2: 27, porta: [33, 21] }
    ];
    for (const casa of casas) {
        retangulo(tiles, casa.x1, casa.y1, casa.x2, casa.y2, TILE.PAREDE);
        retangulo(tiles, casa.x1, casa.y1, casa.x2, casa.y1 + 1, TILE.TELHADO);
        pintar(tiles, casa.porta[0], casa.porta[1], TILE.PORTA);
    }
    // Poço e árvores decorativas.
    for (const [x, y] of [
        [15, 7], [15, 25], [40, 7], [40, 25], [4, 5], [41, 5],
        [4, 29], [41, 29], [16, 29], [28, 5], [27, 28], [14, 17]
    ]) {
        pintar(tiles, x, y, TILE.ARVORE);
    }
    borda(tiles, largura, altura, TILE.ARVORE, [
        { lado: 'oeste', inicio: 15, fim: 17 },
        { lado: 'leste', inicio: 15, fim: 17 }
    ]);
    // Abre as clareiras dos portais.
    retangulo(tiles, 0, 15, 3, 17, TILE.ESTRADA);
    retangulo(tiles, 42, 15, 45, 17, TILE.ESTRADA);
    return {
        id: 'brumafria',
        nome: 'Brumafria',
        largura,
        altura,
        tema: 'vila',
        tiles,
        musica: 'area_brumafria',
        pontos: {
            inicio: { x: 22, y: 20 },
            praca: { x: 19, y: 18 },
            floresta: { x: 3, y: 16 },
            castelo: { x: 42, y: 16 }
        }
    };
}
function construirFloresta() {
    const largura = 50;
    const altura = 38;
    const rng = new Rng(20261208);
    const tiles = criarGrade(largura, altura, TILE.FLORESTA);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.ARVORE, 0.2);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.GRAMA_ALTA, 0.08);
    // Caminho serpenteante até o coração da floresta e até a saída leste.
    caminhoVertical(tiles, 5, 22, 34, TILE.ESTRADA);
    caminhoHorizontal(tiles, 22, 5, 23, TILE.ESTRADA);
    caminhoVertical(tiles, 21, 11, 23, TILE.ESTRADA);
    caminhoHorizontal(tiles, 11, 21, 36, TILE.ESTRADA);
    caminhoVertical(tiles, 34, 5, 12, TILE.ESTRADA);
    caminhoHorizontal(tiles, 5, 34, 44, TILE.ESTRADA);
    caminhoVertical(tiles, 43, 11, 35, TILE.ESTRADA);
    circulo(tiles, 39, 7, 4, TILE.GRAMA_ALTA);
    circulo(tiles, 39, 7, 2, TILE.ESTRADA);
    borda(tiles, largura, altura, TILE.ARVORE, [
        { lado: 'oeste', inicio: 32, fim: 34 },
        { lado: 'leste', inicio: 32, fim: 34 }
    ]);
    retangulo(tiles, 0, 32, 5, 34, TILE.ESTRADA);
    retangulo(tiles, 43, 32, 49, 34, TILE.ESTRADA);
    for (const [x, y] of [
        [12, 17], [18, 27], [27, 17], [30, 8], [38, 18], [37, 26], [45, 22]
    ]) {
        pintar(tiles, x, y, TILE.ARVORE);
    }
    return {
        id: 'floresta',
        nome: 'Floresta dos Sussurros',
        largura,
        altura,
        tema: 'floresta',
        tiles,
        musica: 'area_floresta',
        pontos: {
            inicio: { x: 5, y: 32 },
            entrada: { x: 4, y: 33 },
            clareira: { x: 17, y: 22 },
            coracao: { x: 39, y: 7 },
            pantano: { x: 44, y: 33 }
        }
    };
}
function construirPantano() {
    const largura = 50;
    const altura = 38;
    const rng = new Rng(20261209);
    const tiles = criarGrade(largura, altura, TILE.LAMA);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.AGUA, 0.11);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.GRAMA_ALTA, 0.06);
    caminhoHorizontal(tiles, 18, 2, 47, TILE.PONTE);
    caminhoVertical(tiles, 24, 5, 19, TILE.PONTE);
    caminhoHorizontal(tiles, 23, 24, 35, TILE.PONTE);
    circulo(tiles, 24, 6, 4, TILE.LAMA);
    circulo(tiles, 24, 6, 2, TILE.PONTE);
    borda(tiles, largura, altura, TILE.ARVORE, [
        { lado: 'oeste', inicio: 17, fim: 19 },
        { lado: 'leste', inicio: 17, fim: 19 }
    ]);
    retangulo(tiles, 0, 17, 5, 19, TILE.PONTE);
    retangulo(tiles, 44, 17, 49, 19, TILE.PONTE);
    for (const [x, y] of [
        [13, 13], [18, 27], [29, 14], [37, 28], [41, 11], [30, 30], [39, 20]
    ]) {
        pintar(tiles, x, y, TILE.ARVORE);
    }
    return {
        id: 'pantano',
        nome: 'Pântano dos Lamentos',
        largura,
        altura,
        tema: 'pantano',
        tiles,
        musica: 'area_pantano',
        pontos: {
            inicio: { x: 4, y: 18 },
            entrada: { x: 2, y: 18 },
            vilaSubmersa: { x: 33, y: 23 },
            trono: { x: 24, y: 6 },
            fortaleza: { x: 47, y: 18 }
        }
    };
}
function construirFortaleza() {
    const largura = 50;
    const altura = 38;
    const rng = new Rng(20261210);
    const tiles = criarGrade(largura, altura, TILE.PISO_CASTELO);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.PAREDE, 0.13);
    espalhar(tiles, rng, 2, 2, largura - 3, altura - 3, TILE.ROCHA, 0.07);
    caminhoHorizontal(tiles, 18, 2, 47, TILE.PISO_CASTELO);
    caminhoVertical(tiles, 24, 5, 19, TILE.PISO_CASTELO);
    caminhoVertical(tiles, 18, 19, 28, TILE.PISO_CASTELO);
    circulo(tiles, 24, 6, 5, TILE.PISO_CASTELO);
    retangulo(tiles, 21, 3, 27, 7, TILE.PISO_CASTELO);
    borda(tiles, largura, altura, TILE.PAREDE, [
        { lado: 'oeste', inicio: 17, fim: 19 },
        { lado: 'leste', inicio: 17, fim: 19 }
    ]);
    retangulo(tiles, 0, 17, 5, 19, TILE.PISO_CASTELO);
    retangulo(tiles, 44, 17, 49, 19, TILE.PISO_CASTELO);
    for (const [x, y] of [
        [10, 9], [13, 9], [36, 10], [39, 10], [10, 28], [39, 29],
        [30, 24], [30, 26], [34, 24], [34, 26]
    ]) {
        pintar(tiles, x, y, TILE.COLUNA);
    }
    return {
        id: 'fortaleza',
        nome: 'Fortaleza do Abismo',
        largura,
        altura,
        tema: 'fortaleza',
        tiles,
        musica: 'area_fortaleza',
        pontos: {
            inicio: { x: 4, y: 18 },
            entrada: { x: 2, y: 18 },
            patio: { x: 18, y: 25 },
            salao: { x: 24, y: 6 },
            ruinas: { x: 47, y: 18 }
        }
    };
}
function construirCasteloRei() {
    const largura = 36;
    const altura = 26;
    const tiles = criarGrade(largura, altura, TILE.PISO_CASTELO);
    borda(tiles, largura, altura, TILE.PAREDE, [{ lado: 'sul', inicio: 17, fim: 19 }]);
    // Corredor de saída (a borda sul só abre entre as colunas 17 e 19).
    retangulo(tiles, 17, 23, 19, 25, TILE.PISO_CASTELO);
    // Tapete central e trono. O tapete precisa ser um tile caminhável:
    // com TELHADO (sólido) o jogador nascia preso na entrada.
    retangulo(tiles, 16, 6, 20, 23, TILE.TAPETE);
    retangulo(tiles, 15, 5, 21, 8, TILE.MADEIRA);
    retangulo(tiles, 14, 4, 22, 5, TILE.PAREDE);
    // Biblioteca a leste.
    retangulo(tiles, 25, 6, 34, 17, TILE.PAREDE);
    retangulo(tiles, 26, 7, 33, 16, TILE.PISO_CASTELO);
    retangulo(tiles, 28, 6, 31, 6, TILE.PORTA);
    for (const [x, y] of [[27, 8], [32, 8], [27, 15], [32, 15], [27, 11], [32, 11]]) {
        pintar(tiles, x, y, TILE.MADEIRA);
    }
    for (const [x, y] of [[4, 5], [4, 9], [4, 13], [31, 20], [8, 21], [26, 21]]) {
        pintar(tiles, x, y, TILE.COLUNA);
    }
    return {
        id: 'castelo_rei',
        nome: 'Castelo de Brumafria',
        largura,
        altura,
        tema: 'castelo',
        tiles,
        musica: 'area_castelo',
        pontos: {
            inicio: { x: 18, y: 22 },
            trono: { x: 18, y: 4 },
            biblioteca: { x: 30, y: 12 },
            saida: { x: 18, y: 23 }
        }
    };
}
function construirRuinas() {
    const largura = 46;
    const altura = 34;
    const rng = new Rng(20261211);
    const tiles = criarGrade(largura, altura, TILE.ESCURO);
    retangulo(tiles, 3, 3, 42, 30, TILE.PISO_RUINA);
    espalhar(tiles, rng, 4, 4, 41, 29, TILE.PAREDE, 0.1);
    espalhar(tiles, rng, 4, 4, 41, 29, TILE.ROCHA, 0.06);
    caminhoVertical(tiles, 22, 6, 31, TILE.PISO_RUINA);
    retangulo(tiles, 8, 14, 38, 20, TILE.PISO_RUINA);
    retangulo(tiles, 15, 4, 32, 10, TILE.PISO_RUINA);
    circulo(tiles, 23, 6, 3, TILE.PISO_RUINA);
    borda(tiles, largura, altura, TILE.PAREDE, [{ lado: 'sul', inicio: 21, fim: 24 }]);
    retangulo(tiles, 21, 30, 24, 33, TILE.PISO_RUINA);
    for (const [x, y] of [
        [8, 14], [38, 14], [8, 20], [38, 20], [15, 4], [32, 4],
        [15, 10], [32, 10], [12, 27], [34, 27]
    ]) {
        pintar(tiles, x, y, TILE.COLUNA);
    }
    for (const [x, y] of [[9, 16], [37, 16], [16, 5], [31, 5], [12, 29], [34, 29]]) {
        pintar(tiles, x, y, TILE.BRASA);
    }
    return {
        id: 'ruinas',
        nome: 'Castelo Antigo',
        largura,
        altura,
        tema: 'ruinas',
        tiles,
        musica: 'area_ruinas',
        pontos: {
            inicio: { x: 23, y: 31 },
            tabletes: { x: 23, y: 17 },
            trono: { x: 23, y: 6 },
            saida: { x: 22, y: 32 }
        }
    };
}
export const MAPAS = {
    brumafria: construirBrumafria(),
    floresta: construirFloresta(),
    pantano: construirPantano(),
    fortaleza: construirFortaleza(),
    castelo_rei: construirCasteloRei(),
    ruinas: construirRuinas()
};
export function obterMapa(id) {
    return MAPAS[id] ?? MAPAS.brumafria;
}
export function tileDoMapa(mapa, x, y) {
    return mapa.tiles[y]?.[x] ?? TILE.PAREDE;
}
