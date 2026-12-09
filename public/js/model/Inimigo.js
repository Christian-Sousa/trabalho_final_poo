import { Jogador } from './Jogador.js';
const SEM_CRESCIMENTO = {
    pvMaximo: 0,
    ataque: 0,
    manaMaximo: 0,
    velocidade: 0,
    defesa: 0,
    sorte: 0
};
/** Adversário controlado pela IA. */
export class Inimigo extends Jogador {
    constructor(opcoes) {
        super(opcoes.id, opcoes.nome, opcoes.classeVisual, opcoes.atributos, SEM_CRESCIMENTO, opcoes.nivel);
        this._tipo = opcoes.tipo;
        this._estrategia = opcoes.estrategia;
        this._habilidades = [...opcoes.habilidades];
        this._recompensa = opcoes.recompensa;
        this._forma = opcoes.forma;
        this._cor = opcoes.cor;
    }
    get classe() {
        return this._tipo;
    }
    get estrategia() {
        return this._estrategia;
    }
    get recompensa() {
        return {
            ...this._recompensa,
            drops: this._recompensa.drops ? [...this._recompensa.drops] : undefined
        };
    }
    get forma() {
        return this._forma;
    }
    get cor() {
        return this._cor;
    }
    get ehChefe() {
        return false;
    }
    get fase() {
        return 1;
    }
    get catalogoHabilidades() {
        return this._habilidades;
    }
    /** A IA escolhe uma ação válida de acordo com sua estratégia. */
    decidirAcao(contexto) {
        const rng = contexto.rng;
        const aliados = contexto.aliados.filter((aliado) => aliado.estaVivo());
        const inimigos = contexto.inimigos.filter((inimigo) => inimigo.estaVivo());
        if (inimigos.length === 0) {
            return { atorId: this.id, tipo: 'defender' };
        }
        if (this.estaAtordoado) {
            return { atorId: this.id, tipo: 'defender' };
        }
        const habilidades = this.habilidades.filter((habilidade) => habilidade.custo <= this.mana);
        if (this._estrategia === 'defensivo' && this.percentualVida < 35) {
            const defensiva = habilidades.find((habilidade) => habilidade.tipo === 'suporte' && habilidade.alvo === 'proprio');
            if (defensiva) {
                return { atorId: this.id, tipo: 'habilidade', habilidadeId: defensiva.id };
            }
            if (rng.proximo() < 0.5) {
                return { atorId: this.id, tipo: 'defender' };
            }
        }
        const cura = habilidades.find((habilidade) => habilidade.tipo === 'cura' &&
            habilidade.alvo === 'aliado' &&
            aliados.some((aliado) => aliado.percentualVida < 65));
        if (cura) {
            const ferido = [...aliados].sort((a, b) => a.percentualVida - b.percentualVida)[0];
            if (ferido) {
                return {
                    atorId: this.id,
                    tipo: 'habilidade',
                    habilidadeId: cura.id,
                    alvoId: ferido.id
                };
            }
        }
        const ofensivas = habilidades.filter((habilidade) => habilidade.tipo === 'ataque' ||
            habilidade.tipo === 'magia' ||
            habilidade.alvo === 'todosInimigos');
        if (ofensivas.length > 0) {
            const area = ofensivas.find((habilidade) => habilidade.alvo === 'todosInimigos' && inimigos.length >= 2);
            const escolhida = this._estrategia === 'tatico'
                ? area ??
                    [...ofensivas].sort((a, b) => b.poder - a.poder)[0]
                : [...ofensivas].sort((a, b) => b.poder - a.poder)[0];
            if (escolhida) {
                const alvo = this.escolherAlvo(escolhida, inimigos, rng);
                return {
                    atorId: this.id,
                    tipo: 'habilidade',
                    habilidadeId: escolhida.id,
                    ...(alvo ? { alvoId: alvo.id } : {})
                };
            }
        }
        const suporte = habilidades.find((habilidade) => habilidade.tipo === 'suporte' && habilidade.alvo === 'proprio');
        if (suporte && rng.proximo() < 0.35) {
            return { atorId: this.id, tipo: 'habilidade', habilidadeId: suporte.id };
        }
        const alvo = this.escolherAlvo(undefined, inimigos, rng);
        return { atorId: this.id, tipo: 'ataque', ...(alvo ? { alvoId: alvo.id } : {}) };
    }
    escolherAlvo(habilidade, inimigos, rng) {
        if (habilidade?.alvo === 'proprio' || habilidade?.alvo === 'todosInimigos') {
            return undefined;
        }
        const provocador = inimigos.find((inimigo) => inimigo.temEfeito('provocacao'));
        if (provocador) {
            return provocador;
        }
        if (habilidade?.alvo === 'aliado') {
            return [...inimigos].sort((a, b) => a.percentualVida - b.percentualVida)[0];
        }
        switch (this._estrategia) {
            case 'tatico': {
                const fragil = inimigos.find((inimigo) => inimigo.classeId === 'curandeiro' || inimigo.classeId === 'mago');
                if (fragil && rng.proximo() < 0.55) {
                    return fragil;
                }
                return [...inimigos].sort((a, b) => a.pv - b.pv)[0];
            }
            case 'defensivo':
                return [...inimigos].sort((a, b) => b.ataque - a.ataque)[0];
            case 'agressivo':
            default:
                return [...inimigos].sort((a, b) => a.pv - b.pv)[0];
        }
    }
    clonar() {
        const clone = new Inimigo({
            id: this.id,
            nome: this.nome,
            tipo: this._tipo,
            classeVisual: this.classeId,
            nivel: this.nivel,
            atributos: {
                pvMaximo: this.pvMaximo,
                ataque: this.ataque,
                manaMaximo: this.manaMaximo,
                velocidade: this.velocidade,
                defesa: this.defesa,
                sorte: this.sorte
            },
            estrategia: this._estrategia,
            habilidades: this._habilidades,
            recompensa: this.recompensa,
            forma: this._forma,
            cor: this._cor
        });
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
