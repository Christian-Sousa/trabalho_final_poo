import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
/** Vampiro: dreno de vida e efeitos de sangramento. */
export class Vampiro extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'vampiro', ATRIBUTOS_BASE.vampiro, CRESCIMENTO.vampiro, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'drenar_vida',
                nome: 'Drenar Vida',
                descricao: 'Causa dano mágico e recupera parte do dano como PV.',
                custo: 10,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.3,
                nivel: 1,
                icone: '🩸'
            },
            {
                id: 'nevoa_sanguinea',
                nome: 'Névoa Sanguínea',
                descricao: 'Uma névoa vermelha atinge todos os inimigos e sangra.',
                custo: 18,
                tipo: 'magia',
                alvo: 'todosInimigos',
                poder: 0.95,
                nivel: 4,
                icone: '🌫',
                efeito: { id: 'sangramento', chance: 0.35, duracao: 3 }
            },
            {
                id: 'forma_de_morcego',
                nome: 'Forma de Morcego',
                descricao: 'Aumenta a esquiva e a velocidade por 2 turnos.',
                custo: 12,
                tipo: 'suporte',
                alvo: 'proprio',
                poder: 0,
                nivel: 6,
                icone: '🦇',
                efeitoGarantido: { id: 'esquiva', duracao: 2, potencia: 0.25 }
            }
        ];
    }
    atacar(alvo, contexto) {
        const resultado = super.atacar(alvo, contexto);
        if ((resultado.dano ?? 0) > 0) {
            const curado = this.recuperarVida((resultado.dano ?? 0) * 0.25);
            if (curado > 0) {
                resultado.cura = curado;
                resultado.vidaRestante = Math.floor(this.pv);
                resultado.mensagem += ` ${this.nome} absorve ${curado} de PV.`;
            }
        }
        return resultado;
    }
    usarHabilidade(habilidadeId, contexto) {
        const resultados = super.usarHabilidade(habilidadeId, contexto);
        if (habilidadeId === 'drenar_vida') {
            const danoTotal = resultados.reduce((total, resultado) => total + (resultado.dano ?? 0), 0);
            if (danoTotal > 0) {
                const curado = this.recuperarVida(danoTotal * 0.6);
                resultados.push({
                    tipo: 'cura',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: this.id,
                    alvo: this.nome,
                    habilidade: 'Drenar Vida',
                    cura: curado,
                    vidaRestante: Math.floor(this.pv),
                    mensagem: `${this.nome} drena ${curado} de PV da presa.`
                });
            }
        }
        return resultados;
    }
    clonar() {
        const clone = new Vampiro(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
