import type { Atributos, ClasseId } from '../model/tipos.js';

/**
 * Estatísticas iniciais e crescimento por nível de cada classe.
 * PV = vida, MANA = recurso, ATAQUE = dano somado ao poder da arma,
 * VELOCIDADE = ordem das ações, DEFESA = redução de dano, SORTE = crítico.
 */
export const ATRIBUTOS_BASE: Record<ClasseId, Atributos> = {
  sem_classe: { pvMaximo: 120, ataque: 10, manaMaximo: 20, velocidade: 9, defesa: 7, sorte: 6 },
  guerreiro: { pvMaximo: 145, ataque: 14, manaMaximo: 24, velocidade: 9, defesa: 10, sorte: 6 },
  mago: { pvMaximo: 85, ataque: 12, manaMaximo: 70, velocidade: 10, defesa: 5, sorte: 7 },
  arqueiro: { pvMaximo: 105, ataque: 13, manaMaximo: 36, velocidade: 14, defesa: 6, sorte: 12 },
  curandeiro: { pvMaximo: 100, ataque: 9, manaMaximo: 66, velocidade: 10, defesa: 6, sorte: 9 },
  paladino: { pvMaximo: 170, ataque: 13, manaMaximo: 42, velocidade: 7, defesa: 15, sorte: 5 },
  vampiro: { pvMaximo: 110, ataque: 14, manaMaximo: 46, velocidade: 12, defesa: 7, sorte: 8 },
  barbaro: { pvMaximo: 155, ataque: 16, manaMaximo: 20, velocidade: 9, defesa: 8, sorte: 6 },
  ninja: { pvMaximo: 95, ataque: 14, manaMaximo: 36, velocidade: 17, defesa: 6, sorte: 13 },
  alquimista: { pvMaximo: 105, ataque: 10, manaMaximo: 56, velocidade: 11, defesa: 7, sorte: 11 },
  invocador: { pvMaximo: 95, ataque: 11, manaMaximo: 76, velocidade: 10, defesa: 5, sorte: 9 },
  necromante: { pvMaximo: 100, ataque: 13, manaMaximo: 72, velocidade: 9, defesa: 6, sorte: 8 }
};

export const CRESCIMENTO: Record<ClasseId, Atributos> = {
  sem_classe: { pvMaximo: 14, ataque: 1.8, manaMaximo: 2, velocidade: 1, defesa: 1.2, sorte: 0.4 },
  guerreiro: { pvMaximo: 16, ataque: 2.2, manaMaximo: 2, velocidade: 1, defesa: 1.6, sorte: 0.4 },
  mago: { pvMaximo: 9, ataque: 1.6, manaMaximo: 12, velocidade: 1.1, defesa: 0.8, sorte: 0.6 },
  arqueiro: { pvMaximo: 11, ataque: 2, manaMaximo: 3, velocidade: 1.6, defesa: 1, sorte: 1.1 },
  curandeiro: { pvMaximo: 11, ataque: 1.2, manaMaximo: 11, velocidade: 1, defesa: 1, sorte: 0.8 },
  paladino: { pvMaximo: 18, ataque: 1.8, manaMaximo: 4, velocidade: 0.7, defesa: 2, sorte: 0.4 },
  vampiro: { pvMaximo: 12, ataque: 2.1, manaMaximo: 6, velocidade: 1.2, defesa: 1.1, sorte: 0.7 },
  barbaro: { pvMaximo: 17, ataque: 2.5, manaMaximo: 2, velocidade: 1, defesa: 1.3, sorte: 0.5 },
  ninja: { pvMaximo: 10, ataque: 2.1, manaMaximo: 4, velocidade: 1.8, defesa: 0.9, sorte: 1.2 },
  alquimista: { pvMaximo: 11, ataque: 1.5, manaMaximo: 8, velocidade: 1.1, defesa: 1.1, sorte: 1 },
  invocador: { pvMaximo: 10, ataque: 1.7, manaMaximo: 12, velocidade: 1, defesa: 0.9, sorte: 0.8 },
  necromante: { pvMaximo: 10, ataque: 1.9, manaMaximo: 11, velocidade: 1, defesa: 1, sorte: 0.7 }
};
