import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
import { AlvoInvalidoError, HabilidadeInvalidaError } from '../errors/Erros.js';
/** Curandeiro: suporte, regeneração e purificação de efeitos negativos. */
export class Curandeiro extends Jogador {
    constructor(id, nome, nivel = 1, xp = 0) {
        super(id, nome, 'curandeiro', ATRIBUTOS_BASE.curandeiro, CRESCIMENTO.curandeiro, nivel, xp);
    }
    get catalogoHabilidades() {
        return [
            {
                id: 'cura_sagrada',
                nome: 'Cura Sagrada',
                descricao: 'Restaura os PV de um aliado com luz sagrada.',
                custo: 12,
                tipo: 'cura',
                alvo: 'aliado',
                poder: 1.25,
                nivel: 1,
                icone: '✨'
            },
            {
                id: 'bencao',
                nome: 'Bênção',
                descricao: 'Concede regeneração a todos os aliados por 3 turnos.',
                custo: 18,
                tipo: 'suporte',
                alvo: 'todosAliados',
                poder: 0,
                nivel: 3,
                icone: '🌱',
                efeitoGarantido: { id: 'regeneracao', duracao: 3, potencia: 0.06 }
            },
            {
                id: 'purificar',
                nome: 'Purificar',
                descricao: 'Remove efeitos negativos de um aliado e recupera parte dos PV.',
                custo: 10,
                tipo: 'suporte',
                alvo: 'aliado',
                poder: 0.5,
                nivel: 5,
                icone: '💧'
            },
            {
                id: 'luz_sagrada',
                nome: 'Luz Sagrada',
                descricao: 'Uma coluna de luz fere o inimigo com dano mágico.',
                custo: 16,
                tipo: 'magia',
                alvo: 'inimigo',
                poder: 1.4,
                nivel: 7,
                icone: '🌟'
            }
        ];
    }
    calcularPoderCura(habilidade) {
        return super.calcularPoderCura(habilidade) * 1.25;
    }
    usarHabilidade(habilidadeId, contexto) {
        if (habilidadeId !== 'purificar') {
            return super.usarHabilidade(habilidadeId, contexto);
        }
        this.garantirVivo();
        const habilidade = this.habilidades.find((candidata) => candidata.id === 'purificar');
        if (!habilidade) {
            throw new HabilidadeInvalidaError(habilidadeId);
        }
        if (!contexto.alvo || !contexto.alvo.estaVivo()) {
            throw new AlvoInvalidoError('Selecione um aliado vivo para purificar.');
        }
        this.gastarMana(habilidade.custo);
        const removidos = contexto.alvo.limparEfeitosNegativos();
        const curado = contexto.alvo.recuperarVida(this.calcularPoderCura(habilidade) * 0.45);
        return [
            {
                tipo: 'cura',
                autorId: this.id,
                autor: this.nome,
                alvoId: contexto.alvo.id,
                alvo: contexto.alvo.nome,
                habilidade: 'Purificar',
                cura: curado,
                recursoGasto: habilidade.custo,
                vidaRestante: Math.floor(contexto.alvo.pv),
                mensagem: `${contexto.alvo.nome} foi purificado` +
                    (removidos > 0 ? ` de ${removidos} efeito(s) negativo(s)` : '') +
                    ` e recuperou ${curado} de PV.`
            }
        ];
    }
    clonar() {
        const clone = new Curandeiro(this.id, this.nome, this.nivel, this.xp);
        clone.restaurarEstado(this.paraDados());
        return clone;
    }
}
