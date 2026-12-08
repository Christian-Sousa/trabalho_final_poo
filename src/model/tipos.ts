import type { Jogador } from './Jogador.js';

/**
 * Tipos compartilhados pelo domínio do jogo.
 *
 * Este arquivo não conhece DOM nem armazenamento: apenas descreve os
 * contratos usados pelos personagens, habilidades, itens e batalhas.
 */

export type ClasseId =
  | 'guerreiro'
  | 'mago'
  | 'arqueiro'
  | 'curandeiro'
  | 'paladino'
  | 'vampiro'
  | 'barbaro'
  | 'ninja'
  | 'alquimista'
  | 'invocador'
  | 'necromante';

export type ModoBatalha = 'duelo' | 'equipes' | 'contraChefe';

export type EstrategiaIA = 'agressivo' | 'tatico' | 'defensivo' | 'chefe';

export type TipoDano = 'fisico' | 'magico' | 'verdadeiro';

export type TipoHabilidade =
  | 'ataque'
  | 'magia'
  | 'cura'
  | 'suporte'
  | 'invocacao'
  | 'reviver';

export type AlvoHabilidade =
  | 'inimigo'
  | 'todosInimigos'
  | 'aliado'
  | 'todosAliados'
  | 'proprio'
  | 'aliadoCaido';

export type TipoItem = 'consumivel' | 'arma' | 'armadura' | 'acessorio' | 'material';

export type SlotEquipamento = 'arma' | 'armadura' | 'acessorio';

export type AlvoItem = 'aliado' | 'proprio' | 'todosInimigos';

export type EfeitoId =
  | 'veneno'
  | 'queimadura'
  | 'congelamento'
  | 'sangramento'
  | 'regeneracao'
  | 'ataque_up'
  | 'ataque_down'
  | 'defesa_up'
  | 'defesa_down'
  | 'velocidade_up'
  | 'velocidade_down'
  | 'esquiva'
  | 'guarda'
  | 'provocacao'
  | 'maldicao'
  | 'silencio';

export type TipoEfeito = 'dano' | 'cura' | 'buff' | 'debuff' | 'controle';

export interface Atributos {
  pvMaximo: number;
  ataque: number;
  manaMaximo: number;
  velocidade: number;
  defesa: number;
  sorte: number;
}

export interface FonteAleatoria {
  proximo(): number;
}

export interface InstanciaEfeito {
  id: EfeitoId;
  nome: string;
  descricao: string;
  tipo: TipoEfeito;
  duracao: number;
  potencia: number;
  origemId?: number;
  recemAplicado: boolean;
  icone: string;
}

export interface EfeitoHabilidade {
  id: EfeitoId;
  chance: number;
  duracao: number;
  potencia?: number;
}

export interface DefinicaoHabilidade {
  id: string;
  nome: string;
  descricao: string;
  custo: number;
  tipo: TipoHabilidade;
  alvo: AlvoHabilidade;
  poder: number;
  nivel: number;
  icone: string;
  /** Número de golpes separados (padrão: 1). */
  golpes?: number;
  /** Efeito aplicado nos alvos atingidos. */
  efeito?: EfeitoHabilidade;
  /** Efeito garantido (sem teste de chance). */
  efeitoGarantido?: Omit<EfeitoHabilidade, 'chance'>;
  /** Cura adicional/resource recovery usada por habilidades de suporte. */
  recuperaMana?: number;
  /** Cura própria imediata. */
  recuperaVida?: number;
  /** Dano sempre crítico. */
  sempreCritico?: boolean;
  /** Combo assinatura exibido no códice. */
  assinatura?: string;
}

export interface EfeitoItem {
  cura?: number;
  percentualCura?: number;
  mana?: number;
  reviver?: number;
  limparNegativos?: boolean;
  dano?: number;
  alvoDano?: AlvoItem;
  aplicar?: {
    id: EfeitoId;
    duracao: number;
    potencia?: number;
  };
}

export interface EquipamentoItem {
  slot: SlotEquipamento;
  poder?: number;
  bonus?: Partial<Atributos>;
  multiplicadorCritico?: number;
  classes?: ClasseId[];
}

export interface DefinicaoItem {
  id: string;
  nome: string;
  descricao: string;
  tipo: TipoItem;
  preco: number;
  icone: string;
  empilhavel: boolean;
  raridade: 'comum' | 'incomum' | 'raro' | 'lendario';
  efeito?: EfeitoItem;
  equipamento?: EquipamentoItem;
}

export interface ContextoHabilidade {
  aliados: Jogador[];
  inimigos: Jogador[];
  aliadosCaidos?: Jogador[];
  alvo?: Jogador;
  rng?: FonteAleatoria;
  invocar?: (jogador: Jogador) => void;
}

export interface ResultadoDano {
  danoRecebido: number;
  danoAbsorvido: number;
  bloqueado: number;
  morto: boolean;
  esquivou: boolean;
}

export type TipoResultado =
  | 'ataque'
  | 'habilidade'
  | 'cura'
  | 'recurso'
  | 'item'
  | 'efeito'
  | 'defesa'
  | 'combo'
  | 'sistema'
  | 'invocacao'
  | 'reviver';

export interface ResultadoAcao {
  tipo: TipoResultado;
  autorId: number;
  autor: string;
  alvoId?: number;
  alvo?: string;
  habilidade?: string;
  dano?: number;
  danoAbsorvido?: number;
  bloqueado?: number;
  cura?: number;
  critico?: boolean;
  esquivou?: boolean;
  recursoGasto?: number;
  recursoRecuperado?: number;
  vidaRestante?: number;
  manaRestante?: number;
  efeitoAplicado?: string;
  mensagem: string;
  observacao?: string;
}

export interface RegistroBatalha extends ResultadoAcao {
  rodada: number;
}

export type TipoAcao = 'ataque' | 'habilidade' | 'item' | 'defender';

export interface AcaoDeclarada {
  atorId: number;
  tipo: TipoAcao;
  habilidadeId?: string;
  itemId?: string;
  alvoId?: number;
}

export interface AcaoDisponivel {
  id: string;
  nome: string;
  descricao: string;
  custo: number;
  tipo: TipoAcao;
  alvo: AlvoHabilidade | AlvoItem;
  disponivel: boolean;
  icone: string;
}
