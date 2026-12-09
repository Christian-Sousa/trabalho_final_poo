import { MAPAS } from '../data/mapa.js';
import { obterSpawns } from '../data/mundo.js';
import { ChefeMundo, criarEntidade, InimigoMundo } from './Entidade.js';
import { Mapa } from './Mapa.js';
/**
 * Conjunto de mapas e entidades. Mantém a simulação do mundo fora da View.
 */
export class Mundo {
    constructor(mapaInicial = 'brumafria') {
        this._mapas = new Map();
        this._entidades = new Map();
        for (const [id, definicao] of Object.entries(MAPAS)) {
            this._mapas.set(id, new Mapa(definicao));
            this._entidades.set(id, obterSpawns(id).map((spawn) => criarEntidade(spawn)));
        }
        this._mapaAtualId = this._mapas.has(mapaInicial) ? mapaInicial : 'brumafria';
    }
    get mapaAtualId() {
        return this._mapaAtualId;
    }
    get mapaAtual() {
        return this.mapa(this._mapaAtualId);
    }
    mapa(id) {
        return this._mapas.get(id) ?? this.mapa('brumafria');
    }
    get entidadesDoMapaAtual() {
        return [...(this._entidades.get(this._mapaAtualId) ?? [])];
    }
    entidadesDoMapa(id) {
        return [...(this._entidades.get(id) ?? [])];
    }
    entidade(id) {
        for (const lista of this._entidades.values()) {
            const encontrada = lista.find((entidade) => entidade.id === id);
            if (encontrada) {
                return encontrada;
            }
        }
        return null;
    }
    mudarMapa(id) {
        if (!this._mapas.has(id)) {
            return false;
        }
        this._mapaAtualId = id;
        return true;
    }
    sincronizar(campanha) {
        for (const lista of this._entidades.values()) {
            for (const entidade of lista) {
                entidade.sincronizar(campanha);
            }
        }
    }
    atualizar(dt, campanha) {
        const mapa = this.mapaAtual;
        const contexto = {
            jogadorX: campanha.posicaoX,
            jogadorY: campanha.posicaoY,
            mapa
        };
        for (const entidade of this.entidadesDoMapaAtual) {
            entidade.atualizar(dt, contexto);
        }
    }
    entidadeInteragivel(x, y, raio = 58) {
        const candidatas = this.entidadesDoMapaAtual
            .filter((entidade) => entidade.visivel && entidade.tipo !== 'inimigo')
            .map((entidade) => ({ entidade, distancia: entidade.distanciaAte(x, y) }))
            .filter(({ distancia }) => distancia <= raio)
            .sort((a, b) => a.distancia - b.distancia);
        return candidatas[0]?.entidade ?? null;
    }
    inimigoEmContato(caixaJogador) {
        for (const entidade of this.entidadesDoMapaAtual) {
            if (entidade instanceof InimigoMundo &&
                !(entidade instanceof ChefeMundo) &&
                entidade.visivel &&
                entidade.podeIniciarCombate &&
                entidade.colideComCaixa(caixaJogador)) {
                return entidade;
            }
        }
        return null;
    }
    colideComEntidades(caixaJogador) {
        for (const entidade of this.entidadesDoMapaAtual) {
            if (entidade.visivel && entidade.solido && entidade.colideComCaixa(caixaJogador)) {
                return true;
            }
        }
        return false;
    }
    marcarInimigoDerrotado(id) {
        const entidade = this.entidade(id);
        if (entidade instanceof InimigoMundo) {
            entidade.marcarDerrotado();
        }
    }
    armarCooldownInimigo(id, segundos = 2.5) {
        const entidade = this.entidade(id);
        if (entidade instanceof InimigoMundo) {
            entidade.armarCooldown(segundos);
        }
    }
    inimigosDerrotadosNoMapa() {
        return this.entidadesDoMapaAtual
            .filter((entidade) => entidade instanceof InimigoMundo &&
            !(entidade instanceof ChefeMundo) &&
            entidade.derrotado)
            .map((entidade) => entidade.id);
    }
}
