import { ATRIBUTOS_BASE, CRESCIMENTO } from '../data/estatisticas.js';
import { Jogador } from './Jogador.js';

/**
 * Estado inicial do protagonista: ainda não jurou nada e não pertence a
 * nenhuma classe. Não possui habilidades próprias; a classe é concedida
 * por um NPC e transforma o personagem preservando nível, XP e equipamento.
 */
export class SemClasse extends Jogador {
  constructor(id: number, nome: string, nivel = 1, xp = 0) {
    super(id, nome, 'sem_classe', ATRIBUTOS_BASE.sem_classe, CRESCIMENTO.sem_classe, nivel, xp);
  }
}
