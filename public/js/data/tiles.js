/**
 * Catálogo de tiles do mapa.
 *
 * O jogo desenha cada tile proceduralmente usando estas cores. Para trocar
 * por um tileset externo, basta colocar a imagem em
 * `public/assets/tilesets/<tema>.png` (32×32 por tile) — o RenderizadorMundo
 * procura esse arquivo antes de usar o desenho procedural.
 */
export const TILE = {
    GRAMA: 0,
    ESTRADA: 1,
    FLORESTA: 2,
    LAMA: 3,
    AGUA: 4,
    PAREDE: 5,
    ARVORE: 6,
    ROCHA: 7,
    MADEIRA: 8,
    PISO_CASTELO: 9,
    PISO_RUINA: 10,
    ESCURO: 11,
    PONTE: 12,
    AREIA: 13,
    TELHADO: 14,
    PORTA: 15,
    GRAMA_ALTA: 16,
    LAVA: 17,
    COLUNA: 18,
    PISO_SANTUARIO: 19,
    BRASA: 20,
    TAPETE: 21
};
export const TILES = {
    [TILE.GRAMA]: {
        nome: 'Grama',
        solido: false,
        cor: '#4f7a3a',
        corDetalhe: '#3d632c',
        padrao: 'pontos'
    },
    [TILE.ESTRADA]: {
        nome: 'Estrada',
        solido: false,
        cor: '#8a7453',
        corDetalhe: '#6f5c41',
        padrao: 'pontos'
    },
    [TILE.FLORESTA]: {
        nome: 'Solo da floresta',
        solido: false,
        cor: '#355c31',
        corDetalhe: '#274524',
        padrao: 'pontos'
    },
    [TILE.LAMA]: {
        nome: 'Lama',
        solido: false,
        cor: '#4b5138',
        corDetalhe: '#39402b',
        padrao: 'ondas'
    },
    [TILE.AGUA]: {
        nome: 'Água',
        solido: true,
        cor: '#2d5560',
        corDetalhe: '#3e7480',
        padrao: 'ondas'
    },
    [TILE.PAREDE]: {
        nome: 'Parede',
        solido: true,
        cor: '#6d6258',
        corDetalhe: '#4f463f',
        padrao: 'tijolos'
    },
    [TILE.ARVORE]: {
        nome: 'Árvore',
        solido: true,
        cor: '#223f25',
        corDetalhe: '#152a18',
        padrao: 'pedras'
    },
    [TILE.ROCHA]: {
        nome: 'Rocha',
        solido: true,
        cor: '#5e5d63',
        corDetalhe: '#45444a',
        padrao: 'pedras'
    },
    [TILE.MADEIRA]: {
        nome: 'Madeira',
        solido: false,
        cor: '#7a5a3b',
        corDetalhe: '#5e432b',
        padrao: 'madeira'
    },
    [TILE.PISO_CASTELO]: {
        nome: 'Piso do castelo',
        solido: false,
        cor: '#7a746a',
        corDetalhe: '#5f5a51',
        padrao: 'tijolos'
    },
    [TILE.PISO_RUINA]: {
        nome: 'Piso da ruína',
        solido: false,
        cor: '#5c5c66',
        corDetalhe: '#46464f',
        padrao: 'pedras'
    },
    [TILE.ESCURO]: {
        nome: 'Escuridão',
        solido: true,
        cor: '#181820',
        corDetalhe: '#101016',
        padrao: 'pedras'
    },
    [TILE.PONTE]: {
        nome: 'Ponte',
        solido: false,
        cor: '#6d4f33',
        corDetalhe: '#543b26',
        padrao: 'madeira'
    },
    [TILE.AREIA]: {
        nome: 'Areia',
        solido: false,
        cor: '#b6a071',
        corDetalhe: '#9b865b',
        padrao: 'pontos'
    },
    [TILE.TELHADO]: {
        nome: 'Telhado',
        solido: true,
        cor: '#7d3f38',
        corDetalhe: '#5b2c27',
        padrao: 'tijolos'
    },
    [TILE.PORTA]: {
        nome: 'Porta',
        solido: false,
        cor: '#4b3423',
        corDetalhe: '#2f2117',
        padrao: 'madeira'
    },
    [TILE.GRAMA_ALTA]: {
        nome: 'Grama alta',
        solido: false,
        cor: '#3f6b34',
        corDetalhe: '#2d5326',
        padrao: 'pontos'
    },
    [TILE.LAVA]: {
        nome: 'Lava',
        solido: true,
        cor: '#8b2c1c',
        corDetalhe: '#d05a2a',
        padrao: 'ondas'
    },
    [TILE.COLUNA]: {
        nome: 'Coluna',
        solido: true,
        cor: '#8b877c',
        corDetalhe: '#666258',
        padrao: 'tijolos'
    },
    [TILE.PISO_SANTUARIO]: {
        nome: 'Piso do santuário',
        solido: false,
        cor: '#3f3c55',
        corDetalhe: '#2d2b40',
        padrao: 'pedras'
    },
    [TILE.TAPETE]: {
        nome: 'Tapete real',
        solido: false,
        cor: '#7d2f3a',
        corDetalhe: '#a8505a',
        padrao: 'liso'
    },
    [TILE.BRASA]: {
        nome: 'Brasa',
        solido: false,
        cor: '#7a3a1f',
        corDetalhe: '#c46b2c',
        padrao: 'brilho'
    }
};
export function infoTile(id) {
    return TILES[id] ?? TILES[TILE.PAREDE];
}
export function tileSolido(id) {
    return infoTile(id).solido;
}
