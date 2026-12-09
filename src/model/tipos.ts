import type { Jogador } from './Jogador.js';

/**
 * Tipos compartilhados pelo domínio do jogo.
 *
 * Este arquivo não conhece DOM nem armazenamento: apenas descreve os
 * contratos usados pelos personagens, habilidades, itens e batalhas.
 */

export type ClasseId =
  | 'sem_classe'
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

export type TipoItem = 'consumivel' | 'arma' | 'armadura' | 'acessorio' | 'material' | 'chave';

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
  /** Aliado protegido quando a ação é Defender. */
  protegeId?: number;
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

export interface RecompensaInimigo {
  xp: number;
  ouro: number;
  drops?: Array<{ itemId: string; chance: number; quantidade?: number }>;
}

export interface ResultadoBatalha {
  vitoria: boolean;
  fugiu: boolean;
  modo: ModoBatalha;
  rodadaFinal: number;
  xpGanho: number;
  ouroGanho: number;
  itensGanhos: Array<{ itemId: string; quantidade: number }>;
  derrotados: string[];
  nomeLocal: string;
}

export interface DadosPersonagemSalvo {
  classe: ClasseId;
  nome: string;
  nivel: number;
  xp: number;
  vida: number;
  mana: number;
  equipamento: Record<SlotEquipamento, string | null>;
}

export interface DadosItemSalvo {
  id: string;
  quantidade: number;
}

export interface DadosCampanhaSalvo {
  versao: number;
  nomeJogo: string;
  criadoEm: number;
  salvoEm: number;
  tempoJogo: number;
  ouro: number;
  mapa: string;
  x: number;
  y: number;
  direcao: 'cima' | 'baixo' | 'esquerda' | 'direita';
  party: DadosPersonagemSalvo[];
  reserva: DadosPersonagemSalvo[];
  inventario: DadosItemSalvo[];
  flags: string[];
  bausAbertos: string[];
  braseiros: string[];
  pontoSalvamento: string;
  quantidadeBatalhas: number;
  quantidadeVitorias: number;
}

export interface MetaSalvamento {
  slot: number;
  existe: boolean;
  nomeJogo?: string;
  area?: string;
  nivelMedio?: number;
  nivelProtagonista?: number;
  tempoJogo?: number;
  salvoEm?: number;
  criadoEm?: number;
}

export interface LinhaDialogo {
  orador?: string;
  texto: string;
  retratoClasse?: ClasseId | 'npc' | 'rei' | 'lich' | 'viajante' | (string & {});
  escolhas?: EscolhaDialogo[];
  aoEntrar?: string;
  /** Ação de domínio executada quando a linha é encerrada. */
  acaoFinal?: string;
}

export interface EscolhaDialogo {
  texto: string;
  acao: string;
}

export interface DefinicaoQuest {
  id: string;
  titulo: string;
  descricao: string;
  objetivo: string;
  recompensa: string;
  principal: boolean;
  /** Flag que marca a conclusão da missão. */
  flagConcluida?: string;
}

export type Direcao = 'cima' | 'baixo' | 'esquerda' | 'direita';

export type TemaMapa =
  | 'vila'
  | 'floresta'
  | 'pantano'
  | 'fortaleza'
  | 'castelo'
  | 'ruinas'
  | 'santuario';

export interface PontoMapa {
  x: number;
  y: number;
}

export interface DefinicaoMapa {
  id: string;
  nome: string;
  largura: number;
  altura: number;
  tema: TemaMapa;
  tiles: number[][];
  /** Pontos nomeados usados por portais e pelo carregamento. */
  pontos: Record<string, PontoMapa>;
  musica: string;
}

export type TipoEntidade =
  | 'npc'
  | 'bau'
  | 'cristal'
  | 'inimigo'
  | 'chefe'
  | 'portal'
  | 'placa'
  | 'braseiro'
  | 'portao';

/** Descreve uma batalha disparada pelo mundo. */
export interface EncontroBatalha {
  id: string;
  modo: ModoBatalha;
  nomeLocal: string;
  /** Grupos de inimigos comuns. */
  grupos: string[];
  nivel: number;
  /** Chefe específico (modo contraChefe). */
  chefeId?: string;
  dialogoAntes?: string;
  dialogoDepois?: string;
  flagVitoria?: string;
  /** Itens-chave entregues automaticamente ao vencer (fragmentos, machado, lágrima...). */
  itensVitoria?: string[];
  ouroBonus?: number;
  musica?: string;
}

export type ResultadoInteracao =
  | { tipo: 'dialogo'; dialogoId: string }
  | { tipo: 'loja'; lojaId: string }
  | { tipo: 'recrutamento' }
  | { tipo: 'cristal' }
  | { tipo: 'batalha'; encontro: EncontroBatalha }
  | { tipo: 'chefe'; encontroId: string; entidadeId: string }
  | { tipo: 'portal'; mapaId: string; x: number; y: number; nome: string; musica: string }
  | { tipo: 'bau'; mensagem: string }
  | { tipo: 'braseiro'; mensagem: string; dialogoId?: string }
  | { tipo: 'sistema'; mensagem: string }
  | { tipo: 'texto'; titulo: string; texto: string }
  | { tipo: 'fim' };

export interface OpcoesNovoJogo {
  nomeProtagonista: string;
}

export interface DefinicaoCombo {
  id: string;
  nome: string;
  descricao: string;
  requisitos: [RequisitoCombo, RequisitoCombo];
  tipo: 'danoUnico' | 'danoTodos' | 'curaTodos' | 'danoECura';
  multiplicador: number;
  efeito?: EfeitoHabilidade;
  icone: string;
}

export interface RequisitoCombo {
  classe: ClasseId;
  habilidadeId: string;
}

export interface ContextoDecisaoIA {
  aliados: Jogador[];
  inimigos: Jogador[];
  rodada: number;
  rng: FonteAleatoria;
}
