import { ASSETS, SPRITES_MAPA, formaDeInimigo } from '../data/assets.js';
import { CLASSES } from '../data/classes.js';
import { infoTile } from '../data/tiles.js';
import { Bau, Braseiro, ChefeMundo, CristalSalvamento, InimigoMundo, Npc, Placa, Portal, Portao } from '../model/Entidade.js';
import { obterImagem } from './AssetsVisuais.js';
export const LARGURA_CENA = 960;
export const ALTURA_CENA = 600;
const cacheTiles = new Map();
function criarCanvas(altura, largura) {
    const canvas = document.createElement('canvas');
    canvas.width = largura;
    canvas.height = altura;
    return canvas;
}
function pseudo(x, y) {
    const valor = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return valor - Math.floor(valor);
}
function desenharTileProcedural(id) {
    const existente = cacheTiles.get(id);
    if (existente) {
        return existente;
    }
    const info = infoTile(id);
    const canvas = criarCanvas(32, 32);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        cacheTiles.set(id, canvas);
        return canvas;
    }
    ctx.fillStyle = info.cor;
    ctx.fillRect(0, 0, 32, 32);
    switch (info.padrao) {
        case 'pontos': {
            for (let i = 0; i < 16; i += 1) {
                const x = Math.floor(pseudo(i, id) * 32);
                const y = Math.floor(pseudo(id, i) * 32);
                ctx.fillStyle = i % 3 === 0 ? info.corDetalhe : 'rgba(255,255,255,0.055)';
                ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'ondas': {
            ctx.strokeStyle = info.corDetalhe;
            ctx.lineWidth = 1;
            for (let linha = 0; linha < 3; linha += 1) {
                ctx.beginPath();
                for (let x = 0; x <= 32; x += 2) {
                    const y = 5 + linha * 11 + Math.sin((x + linha * 7) / 4) * 1.8;
                    if (x === 0) {
                        ctx.moveTo(x, y);
                    }
                    else {
                        ctx.lineTo(x, y);
                    }
                }
                ctx.stroke();
            }
            break;
        }
        case 'tijolos': {
            ctx.strokeStyle = info.corDetalhe;
            ctx.lineWidth = 1;
            for (let y = 0; y < 32; y += 8) {
                ctx.beginPath();
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(32, y + 0.5);
                ctx.stroke();
                const deslocamento = y % 16 === 0 ? 0 : 8;
                for (let x = deslocamento; x < 32; x += 16) {
                    ctx.beginPath();
                    ctx.moveTo(x + 0.5, y);
                    ctx.lineTo(x + 0.5, y + 8);
                    ctx.stroke();
                }
            }
            break;
        }
        case 'pedras': {
            for (let i = 0; i < 8; i += 1) {
                const x = Math.floor(pseudo(i * 3, id) * 26) + 2;
                const y = Math.floor(pseudo(id, i * 5) * 26) + 2;
                const raio = 2 + Math.floor(pseudo(i, i + id) * 4);
                ctx.fillStyle = info.corDetalhe;
                ctx.beginPath();
                ctx.ellipse(x, y, raio, raio * 0.7, pseudo(i, id) * 3.14, 0, Math.PI * 2);
                ctx.fill();
            }
            break;
        }
        case 'madeira': {
            ctx.strokeStyle = info.corDetalhe;
            ctx.lineWidth = 1;
            for (let x = 0; x < 32; x += 8) {
                ctx.beginPath();
                ctx.moveTo(x + 0.5, 0);
                ctx.lineTo(x + 0.5, 32);
                ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(0,0,0,0.16)';
            for (let y = 5; y < 32; y += 11) {
                ctx.beginPath();
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(32, y + 0.5);
                ctx.stroke();
            }
            break;
        }
        case 'brilho': {
            const gradiente = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
            gradiente.addColorStop(0, info.corDetalhe);
            gradiente.addColorStop(0.45, info.cor);
            gradiente.addColorStop(1, 'rgba(0,0,0,0.2)');
            ctx.fillStyle = gradiente;
            ctx.fillRect(0, 0, 32, 32);
            break;
        }
        case 'liso':
        default:
            break;
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.strokeRect(0.5, 0.5, 31, 31);
    cacheTiles.set(id, canvas);
    return canvas;
}
function calcularCamera(estado) {
    const maximaX = Math.max(0, estado.mapa.larguraPixels - LARGURA_CENA);
    const maximaY = Math.max(0, estado.mapa.alturaPixels - ALTURA_CENA);
    return {
        x: Math.max(0, Math.min(maximaX, estado.x - LARGURA_CENA / 2)),
        y: Math.max(0, Math.min(maximaY, estado.y - ALTURA_CENA / 2))
    };
}
function desenharTiles(ctx, estado, camera) {
    const inicioX = Math.max(0, Math.floor(camera.x / 32) - 1);
    const inicioY = Math.max(0, Math.floor(camera.y / 32) - 1);
    const fimX = Math.min(estado.mapa.largura, inicioX + Math.ceil(LARGURA_CENA / 32) + 2);
    const fimY = Math.min(estado.mapa.altura, inicioY + Math.ceil(ALTURA_CENA / 32) + 2);
    for (let y = inicioY; y < fimY; y += 1) {
        for (let x = inicioX; x < fimX; x += 1) {
            const id = estado.mapa.tileEm(x, y);
            const destinoX = Math.floor(x * 32 - camera.x);
            const destinoY = Math.floor(y * 32 - camera.y);
            ctx.drawImage(desenharTileProcedural(id), destinoX, destinoY);
        }
    }
}
const LINHA_DIRECAO = {
    baixo: 0,
    esquerda: 1,
    direita: 2,
    cima: 3
};
/**
 * Recorta um quadro de uma folha RPG Maker MV (12×8 quadros de 48×48).
 * Cada personagem ocupa 3 colunas × 4 linhas; `indice` escolhe o bloco.
 */
function desenharQuadroSprite(ctx, sprite, x, y, indice, direcao, andando, tempo, largura, altura) {
    const colunas = 12;
    const linhas = 8;
    const quadroLargura = sprite.naturalWidth / colunas;
    const quadroAltura = sprite.naturalHeight / linhas;
    const blocoColuna = (indice % 4) * 3;
    const blocoLinha = Math.floor(indice / 4) * 4;
    const quadro = andando ? (Math.floor(tempo * 7) % 2 === 0 ? 0 : 2) : 1;
    ctx.drawImage(sprite, (blocoColuna + quadro) * quadroLargura, (blocoLinha + LINHA_DIRECAO[direcao]) * quadroAltura, quadroLargura, quadroAltura, x - largura / 2, y - altura, largura, altura);
}
function desenharSombra(ctx, x, y, raio) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(x, y, raio, raio * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
}
function desenharHumanoide(ctx, x, y, cor, direcao, andando, tempo, escala = 1) {
    const oscilacao = andando ? Math.sin(tempo * 12) * 2 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(escala, escala);
    if (direcao === 'esquerda') {
        ctx.scale(-1, 1);
    }
    const altura = 30;
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(-5, -altura + 7);
    ctx.quadraticCurveTo(0, -altura, 5, -altura + 7);
    ctx.lineTo(7, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-7, -13, 14, 4);
    ctx.fillStyle = '#e3c29c';
    ctx.beginPath();
    ctx.arc(0, -altura - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2326';
    if (direcao === 'cima') {
        ctx.beginPath();
        ctx.arc(0, -altura - 3, 6.4, Math.PI, Math.PI * 2);
        ctx.fill();
    }
    else if (direcao !== 'baixo') {
        ctx.fillRect(-6, -altura - 8, 12, 5);
    }
    ctx.strokeStyle = cor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(-7, -4 + oscilacao);
    ctx.moveTo(5, -14);
    ctx.lineTo(7, -4 - oscilacao);
    ctx.stroke();
    ctx.restore();
}
function desenharJogador(ctx, estado, camera) {
    const x = Math.round(estado.x - camera.x);
    const y = Math.round(estado.y - camera.y);
    const classe = CLASSES[estado.classeId];
    const direcao = estado.direcao;
    desenharSombra(ctx, x, y, 12);
    const mapa = SPRITES_MAPA[estado.classeId] ?? SPRITES_MAPA.sem_classe;
    const sprite = obterImagem(ASSETS.spritesPersonagem(mapa.arquivo));
    if (sprite) {
        desenharQuadroSprite(ctx, sprite, x, y, mapa.indice, direcao, estado.andando, estado.tempo, 48, 48);
        return;
    }
    desenharHumanoide(ctx, x, y, classe.cor, direcao, estado.andando, estado.tempo, 1.08);
    ctx.save();
    ctx.translate(x, y - 22);
    ctx.rotate(direcao === 'esquerda' ? -0.5 : 0.28);
    ctx.strokeStyle = '#d7c08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -13);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-1.5, -16, 3, 4);
    ctx.restore();
}
function desenharNpc(ctx, npc, x, y, tempo) {
    desenharSombra(ctx, x, y, 11);
    const mapa = SPRITES_MAPA[npc.forma];
    const sprite = mapa
        ? obterImagem(ASSETS.spritesPersonagem(mapa.arquivo))
        : obterImagem(ASSETS.spritesInimigoMapa('Monster'));
    if (sprite && mapa) {
        desenharQuadroSprite(ctx, sprite, x, y, mapa.indice, 'baixo', false, tempo, 48, 48);
    }
    else if (sprite) {
        ctx.drawImage(sprite, x - 16, y - 44, 32, 44);
    }
    else {
        const ida = Math.sin(tempo * 1.6 + npc.x) * 0.4;
        desenharHumanoide(ctx, x, y + ida, npc.cor, 'baixo', false, tempo);
    }
}
function desenharInimigo(ctx, inimigo, x, y, tempo, chefe) {
    desenharSombra(ctx, x, y, chefe ? 22 : 13);
    const forma = formaDeInimigo(inimigo.encontro.chefeId, inimigo.encontro.grupos);
    const mapa = SPRITES_MAPA[forma] ?? SPRITES_MAPA.inimigo;
    const folha = obterImagem(ASSETS.spritesInimigoMapa(mapa.arquivo));
    const balanco = Math.sin(tempo * 3 + inimigo.x) * 2;
    if (folha) {
        const largura = chefe ? 96 : 52;
        const altura = chefe ? 96 : 52;
        ctx.save();
        ctx.translate(0, balanco);
        desenharQuadroSprite(ctx, folha, x, y, mapa.indice, 'baixo', false, tempo, largura, altura);
        ctx.restore();
    }
    else if (chefe) {
        ctx.fillStyle = 'rgba(122, 38, 48, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y - 34, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2a2228';
        ctx.fillRect(x - 17, y - 52, 34, 50);
        ctx.fillStyle = '#a33c45';
        ctx.beginPath();
        ctx.arc(x, y - 60, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f1d68c';
        ctx.fillRect(x - 9, y - 64, 5, 3);
        ctx.fillRect(x + 4, y - 64, 5, 3);
        ctx.strokeStyle = '#7a2630';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - 22, y - 38);
        ctx.lineTo(x - 34, y - 8);
        ctx.moveTo(x + 22, y - 38);
        ctx.lineTo(x + 34, y - 8);
        ctx.stroke();
    }
    else {
        ctx.fillStyle = inimigo.encontro.chefeId ? '#4a2c33' : '#443b3d';
        ctx.beginPath();
        ctx.ellipse(x, y - 18 + balanco, 15, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8d7ae';
        ctx.beginPath();
        ctx.arc(x - 5, y - 24 + balanco, 2.2, 0, Math.PI * 2);
        ctx.arc(x + 5, y - 24 + balanco, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 6, y - 10 + balanco);
        ctx.lineTo(x + 6, y - 10 + balanco);
        ctx.stroke();
    }
    if (inimigo.podeIniciarCombate) {
        ctx.fillStyle = 'rgba(190, 54, 54, 0.85)';
        ctx.beginPath();
        ctx.arc(x, y - (chefe ? 76 : 46), 4, 0, Math.PI * 2);
        ctx.fill();
    }
}
function desenharBau(ctx, bau, x, y, aberto) {
    desenharSombra(ctx, x, y, 12);
    ctx.fillStyle = aberto ? '#4a3a2b' : '#7a4f2a';
    ctx.fillRect(x - 12, y - 16, 24, 16);
    ctx.fillStyle = aberto ? '#33281e' : '#9a6a36';
    ctx.fillRect(x - 12, y - 20, 24, 6);
    ctx.strokeStyle = '#d2a94d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 12.5, y - 20.5, 25, 21);
    ctx.fillStyle = '#d2a94d';
    ctx.fillRect(x - 2, y - 15, 4, 6);
}
function desenharCristal(ctx, x, y, tempo) {
    const brilho = 0.55 + Math.sin(tempo * 2.2) * 0.18;
    const gradiente = ctx.createRadialGradient(x, y - 25, 2, x, y - 25, 40);
    gradiente.addColorStop(0, `rgba(112, 203, 224, ${brilho})`);
    gradiente.addColorStop(1, 'rgba(112, 203, 224, 0)');
    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(x, y - 25, 40, 0, Math.PI * 2);
    ctx.fill();
    desenharSombra(ctx, x, y, 10);
    ctx.fillStyle = '#77d4e6';
    ctx.beginPath();
    ctx.moveTo(x, y - 48);
    ctx.lineTo(x + 10, y - 25);
    ctx.lineTo(x, y - 8);
    ctx.lineTo(x - 10, y - 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(x, y - 45);
    ctx.lineTo(x + 4, y - 28);
    ctx.lineTo(x, y - 20);
    ctx.closePath();
    ctx.fill();
}
function desenharPortal(ctx, x, y, tempo) {
    ctx.fillStyle = 'rgba(75, 45, 105, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 28, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c5a82';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y - 26, 20, Math.PI, 0);
    ctx.stroke();
    const brilho = 0.45 + Math.sin(tempo * 3) * 0.16;
    const gradiente = ctx.createLinearGradient(x, y - 46, x, y);
    gradiente.addColorStop(0, `rgba(143, 96, 206, ${brilho})`);
    gradiente.addColorStop(1, 'rgba(51, 34, 78, 0.15)');
    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(x, y - 26, 20, Math.PI, 0);
    ctx.lineTo(x + 20, y);
    ctx.lineTo(x - 20, y);
    ctx.closePath();
    ctx.fill();
}
function desenharPortao(ctx, portao, x, y) {
    desenharSombra(ctx, x, y, 28);
    ctx.fillStyle = '#4b3c36';
    ctx.fillRect(x - 30, y - 52, 60, 52);
    ctx.fillStyle = '#665048';
    ctx.fillRect(x - 26, y - 48, 23, 48);
    ctx.fillRect(x + 3, y - 48, 23, 48);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 30.5, y - 52.5, 61, 52);
    if (!portao.aberto) {
        ctx.fillStyle = 'rgba(40, 30, 28, 0.82)';
        ctx.fillRect(x - 2, y - 46, 4, 44);
        ctx.strokeStyle = '#b9a26a';
        ctx.beginPath();
        ctx.arc(x, y - 24, 4, 0, Math.PI * 2);
        ctx.stroke();
    }
    else {
        ctx.fillStyle = 'rgba(240, 220, 160, 0.16)';
        ctx.fillRect(x - 22, y - 44, 44, 44);
    }
}
function desenharBraseiro(ctx, braseiro, x, y, aceso, tempo) {
    desenharSombra(ctx, x, y, 10);
    ctx.fillStyle = '#4b4038';
    ctx.fillRect(x - 9, y - 8, 18, 8);
    ctx.fillStyle = '#6b5b4d';
    ctx.fillRect(x - 7, y - 13, 14, 5);
    if (aceso) {
        const chama = 5 + Math.sin(tempo * 7 + braseiro.x) * 2;
        ctx.fillStyle = '#d9772b';
        ctx.beginPath();
        ctx.ellipse(x, y - 16, 5, chama, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f4d06c';
        ctx.beginPath();
        ctx.ellipse(x, y - 17, 2.4, chama * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}
function desenharPlaca(ctx, x, y) {
    desenharSombra(ctx, x, y, 8);
    ctx.fillStyle = '#5d432b';
    ctx.fillRect(x - 2, y - 20, 4, 20);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(x - 13, y - 30, 26, 13);
    ctx.strokeStyle = '#c7ac7a';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 13.5, y - 30.5, 27, 14);
}
function desenharMarcador(ctx, x, y, texto, cor, tempo) {
    const flutuar = Math.sin(tempo * 4 + x) * 3;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeText(texto, x, y + flutuar);
    ctx.fillStyle = cor;
    ctx.fillText(texto, x, y + flutuar);
}
function desenharRotulo(ctx, x, y, texto) {
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const largura = ctx.measureText(texto).width + 10;
    ctx.fillStyle = 'rgba(8, 7, 10, 0.68)';
    ctx.fillRect(x - largura / 2, y - 15, largura, 15);
    ctx.fillStyle = '#e8ddc6';
    ctx.fillText(texto, x, y - 3);
}
function desenharClima(ctx, estado, camera, jogadorX, jogadorY) {
    if (estado.mapa.id === 'ruinas') {
        const luz = ctx.createRadialGradient(jogadorX, jogadorY - 24, 55, jogadorX, jogadorY - 24, 300);
        luz.addColorStop(0, 'rgba(8, 6, 16, 0.04)');
        luz.addColorStop(0.6, 'rgba(5, 4, 12, 0.46)');
        luz.addColorStop(1, 'rgba(2, 2, 7, 0.82)');
        ctx.fillStyle = luz;
        ctx.fillRect(0, 0, LARGURA_CENA, ALTURA_CENA);
    }
    else {
        ctx.fillStyle = 'rgba(38, 45, 62, 0.17)';
        ctx.fillRect(0, 0, LARGURA_CENA, ALTURA_CENA);
        ctx.strokeStyle = 'rgba(190, 205, 220, 0.16)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 70; i += 1) {
            const x = (pseudo(i, 1) * LARGURA_CENA + estado.tempo * 95) % LARGURA_CENA;
            const y = (pseudo(1, i) * ALTURA_CENA + estado.tempo * 260) % ALTURA_CENA;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 4, y + 11);
            ctx.stroke();
        }
    }
    const vinheta = ctx.createRadialGradient(LARGURA_CENA / 2, ALTURA_CENA / 2, 210, LARGURA_CENA / 2, ALTURA_CENA / 2, 580);
    vinheta.addColorStop(0, 'rgba(0,0,0,0)');
    vinheta.addColorStop(1, 'rgba(0,0,0,0.44)');
    ctx.fillStyle = vinheta;
    ctx.fillRect(0, 0, LARGURA_CENA, ALTURA_CENA);
    if (camera.x < 0 || camera.y < 0) {
        ctx.fillStyle = '#09080b';
        ctx.fillRect(0, 0, LARGURA_CENA, ALTURA_CENA);
    }
}
export class RenderizadorMundo {
    constructor(_canvas) {
        this._canvas = _canvas;
        this._flags = new Set();
        this._baus = new Set();
        this._braseiros = new Set();
        const contexto = _canvas.getContext('2d');
        if (!contexto) {
            throw new Error('O navegador não oferece suporte a canvas 2D.');
        }
        this._ctx = contexto;
        this._ctx.imageSmoothingEnabled = false;
    }
    desenhar(estado) {
        const ctx = this._ctx;
        const camera = calcularCamera(estado);
        const jogadorX = Math.round(estado.x - camera.x);
        const jogadorY = Math.round(estado.y - camera.y);
        this._flags = new Set(estado.flags);
        this._baus = new Set(estado.bausAbertos);
        this._braseiros = new Set(estado.braseiros);
        ctx.clearRect(0, 0, LARGURA_CENA, ALTURA_CENA);
        ctx.fillStyle = '#111014';
        ctx.fillRect(0, 0, LARGURA_CENA, ALTURA_CENA);
        desenharTiles(ctx, estado, camera);
        const desenhaveis = [];
        for (const entidade of estado.entidades) {
            if (!entidade.visivel) {
                continue;
            }
            const x = Math.round(entidade.x - camera.x);
            const y = Math.round(entidade.y - camera.y);
            if (x < -90 || x > LARGURA_CENA + 90 || y < -110 || y > ALTURA_CENA + 90) {
                continue;
            }
            if (entidade instanceof ChefeMundo) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharInimigo(ctx, entidade, x, y, estado.tempo, true)
                });
                continue;
            }
            if (entidade instanceof InimigoMundo) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharInimigo(ctx, entidade, x, y, estado.tempo, false)
                });
                continue;
            }
            if (entidade instanceof Npc) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => {
                        desenharNpc(ctx, entidade, x, y, estado.tempo);
                        if (entidade.distanciaAte(estado.x, estado.y) < 105) {
                            desenharRotulo(ctx, x, y - 48, entidade.rotulo);
                        }
                    }
                });
                continue;
            }
            if (entidade instanceof Bau) {
                const aberto = this._baus.has(entidade.id);
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharBau(ctx, entidade, x, y, aberto)
                });
                continue;
            }
            if (entidade instanceof CristalSalvamento) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharCristal(ctx, x, y, estado.tempo)
                });
                continue;
            }
            if (entidade instanceof Portal) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharPortal(ctx, x, y, estado.tempo)
                });
                continue;
            }
            if (entidade instanceof Portao) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharPortao(ctx, entidade, x, y)
                });
                continue;
            }
            if (entidade instanceof Braseiro) {
                const aceso = this._braseiros.has(entidade.id);
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharBraseiro(ctx, entidade, x, y, aceso, estado.tempo)
                });
                continue;
            }
            if (entidade instanceof Placa) {
                desenhaveis.push({
                    y: entidade.y,
                    desenhar: () => desenharPlaca(ctx, x, y)
                });
            }
        }
        desenhaveis.push({
            y: estado.y,
            desenhar: () => desenharJogador(ctx, estado, camera)
        });
        desenhaveis.sort((a, b) => a.y - b.y);
        for (const item of desenhaveis) {
            item.desenhar();
        }
        this._desenharMarcadores(ctx, estado, camera);
        desenharClima(ctx, estado, camera, jogadorX, jogadorY);
    }
    _desenharMarcadores(ctx, estado, camera) {
        for (const entidade of estado.entidades) {
            if (!entidade.visivel) {
                continue;
            }
            const x = Math.round(entidade.x - camera.x);
            const y = Math.round(entidade.y - camera.y);
            if (entidade.id === 'mestre_aldric' && !this._flags.has('classe_escolhida')) {
                desenharMarcador(ctx, x, y - 66, '!', '#f1d68c', estado.tempo);
            }
            if (entidade.id === 'lia' && !this._flags.has('recrutou_lia')) {
                desenharMarcador(ctx, x, y - 66, '♥', '#e9c46a', estado.tempo);
            }
            if (entidade.id === 'chefe_floresta_mundo' && !this._flags.has('guardiao_floresta')) {
                desenharMarcador(ctx, x, y - 92, '✦', '#d86a58', estado.tempo);
            }
            if (entidade.id === 'chefe_pantano_mundo' && !this._flags.has('guardiao_pantano')) {
                desenharMarcador(ctx, x, y - 92, '✦', '#d86a58', estado.tempo);
            }
            if (entidade.id === 'chefe_fortaleza_mundo' && !this._flags.has('guardiao_fortaleza')) {
                desenharMarcador(ctx, x, y - 92, '✦', '#d86a58', estado.tempo);
            }
            if (entidade.id === 'rei_corrompido' && !this._flags.has('jogo_concluido')) {
                desenharMarcador(ctx, x, y - 96, '♛', '#e0b34c', estado.tempo);
            }
            if (entidade instanceof Portao && this._flags.has('portao_ruinas_aberto')) {
                desenharMarcador(ctx, x, y - 58, '↓', '#9c8ad8', estado.tempo);
            }
            if (entidade instanceof CristalSalvamento) {
                desenharMarcador(ctx, x, y - 54, '◆', 'rgba(119, 212, 230, 0.9)', estado.tempo);
            }
        }
    }
}
