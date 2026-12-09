import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { AlvoInvalidoError, HabilidadeInvalidaError } from '../errors/Erros.js';
import { Jogador } from './Jogador.js';
/** Necromante: dana almas, amaldiçoa e devolve aliados caídos à luta. */
export class Necromante extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'necromante', ATRIBUTOS_BASE.necromante, CRESCIMENTO.necromante, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'toque_da_morte',
                nome: 'Toque da Morte',
                descricao: 'Um toque gélido que amaldiçoa o inimigo.',
                custo: 12,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.55,
                nivel: 1,
                icone: '💀',
                efeito: { id: 'maldicao', chance: 0.45, duracao: 3 }
            },
            {
                id: 'colheita_de_almas',
                nome: 'Colheita de Almas',
                descricao: 'Fere todos os inimigos e recupera PV por cada um atingido.',
                custo: 20,
                tipo: 'magia',
                alvo: 'todosInimigos',
                poder: 1.1,
                nivel: 4,
                icone: '🌾'
            },
            {
                id: 'reviver',
                nome: 'Reviver',
                descricao: 'Traz um aliado caído de volta com 40% dos PV.',
                custo: 24,
                tipo: 'reviver',
                alvo: 'aliadoCaido',
                poder: 0,
                nivel: 6,
                icone: '🕯'
            },
            {
                id: 'maldicao_ancestral',
                nome: 'Maldição Ancestral',
                descricao: 'Amaldiçoa todos os inimigos, aumentando o dano que recebem.',
                custo: 24,
                tipo: 'suporte',
                alvo: 'todosInimigos',
                poder: 0,
                nivel: 8,
                icone: '👁',
                efeitoGarantido: { id: 'maldicao', duracao: 4, potencia: 0.15 }
            }
        ];
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId === 'reviver') {
            this.garantirVivo();
            const habilidade = this.habilidades.find((candidata) => candidata.id === 'reviver');
            if (!habilidade) {
                throw new HabilidadeInvalidaError(habilidadeId);
            }
            if (!contexto.alvo || contexto.alvo.estaVivo()) {
                throw new AlvoInvalidoError('Selecione um aliado caído para reviver.');
            }
            this.gastarMana(habilidade.custo);
            const pv = contexto.alvo.reviver(0.4);
            return [
                {
                    tipo: 'reviver',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: contexto.alvo.id,
                    alvo: contexto.alvo.nome,
                    habilidade: 'Reviver',
                    cura: pv,
                    recursoGasto: habilidade.custo,
                    vidaRestante: Math.floor(contexto.alvo.pv),
                    mensagem: `${contexto.alvo.nome} retorna à luta com ${pv} de PV.`
                }
            ];
        }
        const resultados = super.usarHabilidade(habilidadeId, contexto);
        if (habilidadeId === 'colheita_de_almas') {
            const derrotados = resultados.filter((resultado) => resultado.vidaRestante === 0).length;
            if (derrotados > 0) {
                const curado = this.recuperarVida(this.pvMaximo * 0.08 * derrotados);
                resultados.push({
                    tipo: 'cura',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: this.id,
                    alvo: this.nome,
                    habilidade: 'Colheita de Almas',
                    cura: curado,
                    vidaRestante: Math.floor(this.pv),
                    mensagem: `${this.nome} colhe ${derrotados} alma(s) e recupera ${curado} de PV.`
                });
            }
        }
        return resultados;
    }
    clonar() {
        const clone = new Necromante(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
