import type { Jogador } from './Jogador.js';

export type TipoPersonagem = 'Guerreiro' | 'Mago' | 'Arqueiro' | 'Curandeiro' | 'Tanque';

export type ModoBatalha = 'duelo' | 'contraBoss' | 'equipes';

/** Define quem uma habilidade pode atingir. */
export type AlvoHabilidade = 'inimigo' | 'aliado' | 'proprio' | 'todosInimigos';

export interface Habilidade {
  id: string;
  nome: string;
  descricao: string;
  custo: number;
  alvo: AlvoHabilidade;
}

export interface ContextoHabilidade {
  alvo?: Jogador;
  aliados: Jogador[];
  inimigos: Jogador[];
}

export interface ResultadoDano {
  danoRecebido: number;
  danoAbsorvido: number;
}

export type TipoResultado = 'ataque' | 'habilidade' | 'cura' | 'recurso' | 'sistema';

export interface ResultadoAcao {
  tipo: TipoResultado;
  autorId: number;
  autor: string;
  alvoId?: number;
  alvo?: string;
  habilidade?: string;
  dano?: number;
  danoAbsorvido?: number;
  cura?: number;
  critico?: boolean;
  recursoGasto?: number;
  recursoRecuperado?: number;
  recursoNome?: string;
  vidaRestante?: number;
  observacao?: string;
}

export interface RegistroBatalha extends ResultadoAcao {
  rodada: number;
}

export interface AcaoDisponivel {
  id: string;
  nome: string;
  descricao: string;
  custo: number;
  tipo: 'ataque' | 'habilidade';
  alvo: AlvoHabilidade;
  disponivel: boolean;
}

export interface DadosPersonagem {
  id?: number;
  nome: string;
  tipo: TipoPersonagem;
  vida?: number;
  forcaAtaque?: number;
  ataqueBonus?: number;
  mana?: number;
  chanceCritico?: number;
  poderCura?: number;
  resistencia?: number;
}

export interface ResultadoBatalha {
  vencedor: string;
  derrotado: string;
  rodadas: number;
  historico: RegistroBatalha[];
}
