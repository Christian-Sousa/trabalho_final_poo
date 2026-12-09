import { DadosInvalidosError } from '../errors/Erros.js';
import { Alquimista } from '../model/Alquimista.js';
import { Arqueiro } from '../model/Arqueiro.js';
import { Barbaro } from '../model/Barbaro.js';
import { Curandeiro } from '../model/Curandeiro.js';
import { Guerreiro } from '../model/Guerreiro.js';
import { Invocador } from '../model/Invocador.js';
import { Mago } from '../model/Mago.js';
import { Necromante } from '../model/Necromante.js';
import { Ninja } from '../model/Ninja.js';
import { Paladino } from '../model/Paladino.js';
import { SemClasse } from '../model/SemClasse.js';
import { Vampiro } from '../model/Vampiro.js';
import { itensIniciaisPorClasse } from './itens.js';
export const CLASSES = {
    sem_classe: {
        id: 'sem_classe',
        nome: 'Sem classe',
        papel: 'Ainda não jurou',
        descricao: 'Um viajante comum. Sem habilidades de classe, mas com o mesmo nível e os mesmos equipamentos quando o juramento for feito.',
        cor: '#9a8f7c',
        icone: '◇',
        armaInicial: 'espada_aprendiz',
        armaduraInicial: 'tunica_viagem'
    },
    guerreiro: {
        id: 'guerreiro',
        nome: 'Guerreiro',
        papel: 'Linha de frente',
        descricao: 'Combina força e resistência. Seu ataque soma ao poder da arma e seus golpes são difíceis de ignorar.',
        cor: '#c56b3e',
        icone: '⚔',
        armaInicial: 'espada_aprendiz',
        armaduraInicial: 'tunica_viagem'
    },
    mago: {
        id: 'mago',
        nome: 'Mago',
        papel: 'Dano elemental',
        descricao: 'Frágil, mas devastador. Usa mana para queimar, congelar e atingir vários inimigos ao mesmo tempo.',
        cor: '#5b7fd4',
        icone: '✦',
        armaInicial: 'cajado_carvalho',
        armaduraInicial: 'manto_arcano'
    },
    arqueiro: {
        id: 'arqueiro',
        nome: 'Arqueiro',
        papel: 'Crítico ágil',
        descricao: 'Ataca antes de ser visto. Alta velocidade, sorte elevada e flechas que ignoram a distância.',
        cor: '#6a9b4f',
        icone: '➶',
        armaInicial: 'arco_longo',
        armaduraInicial: 'couro_batido'
    },
    curandeiro: {
        id: 'curandeiro',
        nome: 'Curandeiro',
        papel: 'Suporte',
        descricao: 'Mantém o grupo vivo com curas, regeneração e purificação. A alma do juramento.',
        cor: '#d9b85d',
        icone: '✚',
        armaInicial: 'cajado_carvalho',
        armaduraInicial: 'tunica_viagem'
    },
    paladino: {
        id: 'paladino',
        nome: 'Paladino',
        papel: 'Muralha',
        descricao: 'O maior PV do jogo. Protege os aliados, provoca inimigos e reduz o dano que recebe.',
        cor: '#c9a227',
        icone: '🛡',
        armaInicial: 'espada_curta',
        armaduraInicial: 'egide_sagrada'
    },
    vampiro: {
        id: 'vampiro',
        nome: 'Vampiro',
        papel: 'Dreno',
        descricao: 'Rouba vida a cada golpe e espalha sangramento. Aguenta mais tempo quanto mais sangra o inimigo.',
        cor: '#9b3f5c',
        icone: '🩸',
        armaInicial: 'lamina_sombria',
        armaduraInicial: 'manto_sombrio'
    },
    barbaro: {
        id: 'barbaro',
        nome: 'Bárbaro',
        papel: 'Fúria',
        descricao: 'Quanto mais ferido, mais forte. Seus golpes em área quebram formações inimigas.',
        cor: '#b65434',
        icone: '🪓',
        armaInicial: 'machado_guardiao',
        armaduraInicial: 'cota_malha'
    },
    ninja: {
        id: 'ninja',
        nome: 'Ninja',
        papel: 'Assassino',
        descricao: 'A maior velocidade do reino. Esquiva, corta duas vezes e desaparece antes do contra-ataque.',
        cor: '#4f5d75',
        icone: '🌑',
        armaInicial: 'adagas_gemeas',
        armaduraInicial: 'manto_sombrio'
    },
    alquimista: {
        id: 'alquimista',
        nome: 'Alquimista',
        papel: 'Controle',
        descricao: 'Envenena, queima e cura em área. Itens consumíveis são mais eficazes em suas mãos.',
        cor: '#6e9b6e',
        icone: '⚗',
        armaInicial: 'cetro_arcano',
        armaduraInicial: 'manto_arcano'
    },
    invocador: {
        id: 'invocador',
        nome: 'Invocador',
        papel: 'Invocação',
        descricao: 'Traz um lobo espectral para lutar. Quanto mais longo o combate, mais forte fica o grupo.',
        cor: '#7b68a6',
        icone: '🐺',
        armaInicial: 'cetro_ossos',
        armaduraInicial: 'manto_arcano'
    },
    necromante: {
        id: 'necromante',
        nome: 'Necromante',
        papel: 'Ressurreição',
        descricao: 'Amaldiçoa inimigos, drena almas e revive aliados caídos. A linha entre vida e morte é tênue.',
        cor: '#5d5a6b',
        icone: '💀',
        armaInicial: 'cetro_ossos',
        armaduraInicial: 'manto_sombrio'
    }
};
export function infoClasse(classe) {
    return CLASSES[classe];
}
export function criarPersonagem(classe, id, nome, nivel = 1, xp = 0, equiparIniciais = true) {
    const personagem = fabricar(classe, id, nome, nivel, xp);
    if (equiparIniciais) {
        const iniciais = itensIniciaisPorClasse(classe);
        personagem.equipar(iniciais.arma);
        personagem.equipar(iniciais.armadura);
        if (iniciais.acessorio) {
            personagem.equipar(iniciais.acessorio);
        }
    }
    return personagem;
}
function fabricar(classe, id, nome, nivel, xp) {
    switch (classe) {
        case 'sem_classe':
            return new SemClasse(id, nome, nivel, xp);
        case 'guerreiro':
            return new Guerreiro(id, nome, nivel, xp);
        case 'mago':
            return new Mago(id, nome, nivel, xp);
        case 'arqueiro':
            return new Arqueiro(id, nome, nivel, xp);
        case 'curandeiro':
            return new Curandeiro(id, nome, nivel, xp);
        case 'paladino':
            return new Paladino(id, nome, nivel, xp);
        case 'vampiro':
            return new Vampiro(id, nome, nivel, xp);
        case 'barbaro':
            return new Barbaro(id, nome, nivel, xp);
        case 'ninja':
            return new Ninja(id, nome, nivel, xp);
        case 'alquimista':
            return new Alquimista(id, nome, nivel, xp);
        case 'invocador':
            return new Invocador(id, nome, nivel, xp);
        case 'necromante':
            return new Necromante(id, nome, nivel, xp);
        default:
            throw new DadosInvalidosError('Classe de personagem inválida.');
    }
}
