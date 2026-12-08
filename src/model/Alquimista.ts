import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';
import type {
  ContextoHabilidade,
  DefinicaoHabilidade,
  ResultadoAcao
} from './tipos.js';

/** Alquimista: especialista em poções, explosivos e limpeza de efeitos. */
export class Alquimista extends Jogador {
  constructor(id: number, nome: string, nivel = 1, xp = 0) {
    super(id, nome, 'alquimista', ATRIBUTOS_BASE.alquimista, CRESCIMENTO.alquimista, nivel, xp);
  }

  protected override get catalogoHabilidades(): DefinicaoHabilidade[] {
    return [
      {
        id: 'bomba_acida',
        nome: 'Bomba Ácida',
        descricao: 'Explode em todos os inimigos e pode envenená-los.',
        custo: 12,
        tipo: 'magia',
        alvo: 'todosInimigos',
        poder: 0.95,
        nivel: 1,
        icone: '🧪',
        efeito: { id: 'veneno', chance: 0.4, duracao: 3 }
      },
      {
        id: 'elixir_de_campo',
        nome: 'Elixir de Campo',
        descricao: 'Um vapor curativo restaura PV de todos os aliados.',
        custo: 18,
        tipo: 'cura',
        alvo: 'todosAliados',
        poder: 0.85,
        nivel: 3,
        icone: '⚗'
      },
      {
        id: 'purificacao',
        nome: 'Purificação',
        descricao: 'Remove efeitos negativos de todos os aliados.',
        custo: 16,
        tipo: 'suporte',
        alvo: 'todosAliados',
        poder: 0,
        nivel: 5,
        icone: '💨'
      },
      {
        id: 'bomba_incendiaria',
        nome: 'Bomba Incendiária',
        descricao: 'Uma explosão de fogo atinge todos os inimigos.',
        custo: 22,
        tipo: 'magia',
        alvo: 'todosInimigos',
        poder: 1.3,
        nivel: 7,
        icone: '💥',
        efeito: { id: 'queimadura', chance: 0.35, duracao: 2 }
      }
    ];
  }

  override usarItem(
    itemId: string,
    alvo: Jogador | undefined,
    contexto: ContextoHabilidade
  ): ResultadoAcao[] {
    const resultados = super.usarItem(itemId, alvo, contexto);
    const destino = alvo ?? this;

    for (const resultado of resultados) {
      if (resultado.cura && destino.estaVivo() && resultado.tipo === 'cura') {
        const extra = destino.recuperarVida(resultado.cura * 0.3);
        if (extra > 0) {
          resultado.cura += extra;
          resultado.vidaRestante = Math.floor(destino.pv);
          resultado.mensagem += ` A mistura alquímica recupera mais ${extra} de PV.`;
        }
      }
    }

    return resultados;
  }

  override usarHabilidade(habilidadeId: string, contexto: ContextoHabilidade): ResultadoAcao[] {
    if (habilidadeId !== 'purificacao') {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.garantirVivo();
    const habilidade = this.habilidades.find((candidata) => candidata.id === 'purificacao');
    if (!habilidade) {
      return super.usarHabilidade(habilidadeId, contexto);
    }

    this.gastarMana(habilidade.custo);
    const resultados: ResultadoAcao[] = [];
    for (const aliado of contexto.aliados.filter((jogador) => jogador.estaVivo())) {
      const removidos = aliado.limparEfeitosNegativos();
      resultados.push({
        tipo: 'efeito',
        autorId: this.id,
        autor: this.nome,
        alvoId: aliado.id,
        alvo: aliado.nome,
        habilidade: 'Purificação',
        mensagem:
          removidos > 0
            ? `${aliado.nome} foi purificado de ${removidos} efeito(s).`
            : `${aliado.nome} já estava purificado.`
      });
    }

    return resultados;
  }

  override clonar(): Alquimista {
    const clone = new Alquimista(this.id, this.nome, this.nivel, this.xp);
    clone.restaurarEstado(this.paraDados());
    return clone;
  }
}
