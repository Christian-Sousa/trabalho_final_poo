import type { ClasseId } from '../model/tipos.js';

export interface DefinicaoMercenario {
  classe: ClasseId;
  nome: string;
  titulo: string;
  descricao: string;
  custo: number;
  icone: string;
  cor: string;
}

/**
 * Heróis contratáveis na praça de Brumafria.
 *
 * Eles cobrem as classes que não fazem parte da campanha principal e
 * entram na reserva, podendo ser trocados no menu do grupo.
 */
export const MERCADORES_DE_HEROIS: DefinicaoMercenario[] = [
  {
    classe: 'vampiro',
    nome: 'Vesper',
    titulo: 'O Beberrão de Sombras',
    descricao: 'Drena vida a cada golpe e espalha sangramento.',
    custo: 220,
    icone: '🩸',
    cor: '#9b3f5c'
  },
  {
    classe: 'barbaro',
    nome: 'Borin',
    titulo: 'O Punho da Montanha',
    descricao: 'Quanto mais ferido, mais forte fica.',
    custo: 220,
    icone: '🪓',
    cor: '#b65434'
  },
  {
    classe: 'ninja',
    nome: 'Kaze',
    titulo: 'A Lâmina que Não Faz Som',
    descricao: 'Velocidade extrema, esquiva e golpes múltiplos.',
    custo: 260,
    icone: '🌑',
    cor: '#4f5d75'
  },
  {
    classe: 'alquimista',
    nome: 'Mira',
    titulo: 'A Mão das Poções',
    descricao: 'Explosivos, venenos e curas em área.',
    custo: 240,
    icone: '⚗',
    cor: '#6e9b6e'
  },
  {
    classe: 'invocador',
    nome: 'Elun',
    titulo: 'A Voz dos Espíritos',
    descricao: 'Invoca um lobo espectral para lutar ao lado do grupo.',
    custo: 300,
    icone: '🐺',
    cor: '#7b68a6'
  },
  {
    classe: 'necromante',
    nome: 'Morvane',
    titulo: 'O Colecionador de Últimos Suspiros',
    descricao: 'Amaldiçoa inimigos e revive aliados caídos.',
    custo: 320,
    icone: '💀',
    cor: '#5d5a6b'
  }
];

export function obterMercenario(classe: ClasseId): DefinicaoMercenario | undefined {
  return MERCADORES_DE_HEROIS.find((mercador) => mercador.classe === classe);
}
