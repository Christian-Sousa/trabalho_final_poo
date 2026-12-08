import type { DefinicaoQuest } from '../model/tipos.js';

export const MISSOES: DefinicaoQuest[] = [
  {
    id: 'prologo',
    titulo: 'O Juramento Quebrado',
    descricao:
      'Um viajante encapuzado chegou a Brumafria. Ele fala de três guardiões e de algo antigo dormindo sob a terra.',
    objetivo: 'Fale com o Viajante Encourado na praça da vila.',
    recompensa: 'Lia entra no grupo; equipamento inicial.',
    principal: true,
    flagConcluida: 'prologo_concluido'
  },
  {
    id: 'guardioes',
    titulo: 'Os Três Guardiões',
    descricao:
      'Três guardiões despertaram: um na floresta, um no pântano e um na fortaleza. Cada um carrega um fragmento do primeiro juramento.',
    objetivo: 'Derrote O Lenhador Oco, A Dama do Lamento e O Cavaleiro do Abismo.',
    recompensa: 'Acesso ao Castelo de Heindar.',
    principal: true,
    flagConcluida: 'guardioes_derrotados'
  },
  {
    id: 'castelo',
    titulo: 'A Coroa Podre',
    descricao:
      'Com os três guardiões caídos, o portão do castelo já não pode ignorar você. O rei Aldric IV precisa responder por Heindar.',
    objetivo: 'Vá ao portão do Castelo de Heindar e enfrente a verdade.',
    recompensa: 'Abertura do Santuário do Primeiro Juramento.',
    principal: true,
    flagConcluida: 'rei_revelado'
  },
  {
    id: 'santuario',
    titulo: 'O Primeiro Juramento',
    descricao:
      'Sob as ruínas do castelo antigo, o primeiro juramento ainda pulsa. O que dorme lá embaixo não pode ser deixado livre.',
    objetivo: 'Desça ao Santuário e derrote Aldric IV, o Rei Corrompido.',
    recompensa: 'O fim da noite eterna.',
    principal: true,
    flagConcluida: 'jogo_concluido'
  },
  {
    id: 'arena',
    titulo: 'A Arena de Brumafria',
    descricao: 'Mestre Brann procura alguém capaz de sobreviver a um duelo de verdade.',
    objetivo: 'Vença um duelo na arena da vila.',
    recompensa: 'Ouro e o respeito da vila.',
    principal: false,
    flagConcluida: 'arena_vitoria'
  },
  {
    id: 'mercado',
    titulo: 'Sangue Novo',
    descricao: 'A Recrutadora Vhal traz mercenários de terras distantes para reforçar o grupo.',
    objetivo: 'Contrate um mercenário na praça.',
    recompensa: 'Um novo herói na reserva.',
    principal: false,
    flagConcluida: 'mercenario_contratado'
  }
];

export function obterMissao(id: string): DefinicaoQuest | undefined {
  return MISSOES.find((missao) => missao.id === id);
}
