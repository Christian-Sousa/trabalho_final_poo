import { DadosInvalidosError } from '../errors/Erros.js';
import { Chefe } from '../model/Chefe.js';
import { Inimigo } from '../model/Inimigo.js';
function hab(id, nome, descricao, poder, alvo = 'inimigo', icone = '⚔', extras = {}) {
    return {
        id,
        nome,
        descricao,
        custo: extras.custo ?? 0,
        tipo: extras.tipo ?? 'ataque',
        alvo,
        poder,
        nivel: 1,
        icone,
        ...extras
    };
}
const MORSA = hab('mordida_selvagem', 'Mordida Selvagem', 'Uma mordida rápida e dolorosa.', 1.2, 'inimigo', '🦷');
const GARRAS = hab('garras_duplas', 'Garras Duplas', 'Dois golpes em sequência.', 0.72, 'inimigo', '🐾', { golpes: 2 });
const SEIVA = hab('seiva_corrosiva', 'Seiva Corrosiva', 'Cospe seiva que queima a pele.', 0.9, 'inimigo', '🫧', { tipo: 'magia', efeito: { id: 'queimadura', chance: 0.45, duracao: 2 } });
const VENENO = hab('veneno_do_lodo', 'Veneno do Lodo', 'Envenena o alvo com lama viva.', 0.6, 'inimigo', '☠', { tipo: 'magia', efeito: { id: 'veneno', chance: 0.7, duracao: 3 } });
const LAMINA_CAIDA = hab('lamina_caida', 'Lâmina Caída', 'Um golpe pesado de um cavaleiro esquecido.', 1.45, 'inimigo', '🗡');
const GRITO_ABISMO = hab('grito_do_abismo', 'Grito do Abismo', 'Um grito que atinge todos os heróis.', 0.82, 'todosInimigos', '📢', { tipo: 'magia', custo: 8 });
const TOQUE_GELIDO = hab('toque_gelido', 'Toque Gélido', 'Um toque que drena o calor da vida.', 1.05, 'inimigo', '❄', { tipo: 'magia', efeito: { id: 'congelamento', chance: 0.25, duracao: 1 } });
const MALDICAO = hab('sussurro_maldito', 'Sussurro Maldito', 'Uma palavra antiga que aumenta o dano recebido.', 0.4, 'inimigo', '👁', { tipo: 'magia', efeito: { id: 'maldicao', chance: 1, duracao: 3 } });
const EMBOSCADA = hab('emboscada', 'Emboscada', 'Um corte preciso nas costas.', 1.6, 'inimigo', '🌑', { sempreCritico: true });
export const MODELOS_INIMIGO = {
    lobo_corrompido: {
        id: 'lobo_corrompido',
        nome: 'Lobo Corrompido',
        tipo: 'Fera Corrompida',
        classeVisual: 'arqueiro',
        forma: 'lobo',
        cor: '#5b4a3a',
        estrategia: 'agressivo',
        base: { pvMaximo: 72, ataque: 13, manaMaximo: 12, velocidade: 14, defesa: 5, sorte: 9 },
        habilidades: [MORSA, GARRAS],
        xpBase: 18,
        ouroBase: 12,
        drops: [{ itemId: 'presa_lobo', chance: 0.55 }]
    },
    arvore_sussurrante: {
        id: 'arvore_sussurrante',
        nome: 'Árvore Sussurrante',
        tipo: 'Planta Viva',
        classeVisual: 'barbaro',
        forma: 'arvore',
        cor: '#3f5a32',
        estrategia: 'defensivo',
        base: { pvMaximo: 115, ataque: 12, manaMaximo: 22, velocidade: 6, defesa: 11, sorte: 3 },
        habilidades: [SEIVA],
        xpBase: 22,
        ouroBase: 15,
        drops: [{ itemId: 'seiva_negra', chance: 0.6 }]
    },
    serpente_lodo: {
        id: 'serpente_lodo',
        nome: 'Serpente do Lodo',
        tipo: 'Réptil Corrompido',
        classeVisual: 'ninja',
        forma: 'serpente',
        cor: '#4d6b45',
        estrategia: 'tatico',
        base: { pvMaximo: 80, ataque: 14, manaMaximo: 20, velocidade: 16, defesa: 6, sorte: 11 },
        habilidades: [MORSA, VENENO],
        xpBase: 24,
        ouroBase: 18,
        drops: [{ itemId: 'escama_pantano', chance: 0.5 }]
    },
    afogado: {
        id: 'afogado',
        nome: 'Afogado',
        tipo: 'Morto-Vivo',
        classeVisual: 'guerreiro',
        forma: 'afogado',
        cor: '#4d5c58',
        estrategia: 'agressivo',
        base: { pvMaximo: 120, ataque: 15, manaMaximo: 8, velocidade: 7, defesa: 8, sorte: 4 },
        habilidades: [GARRAS],
        xpBase: 26,
        ouroBase: 20
    },
    bruxa_pantano: {
        id: 'bruxa_pantano',
        nome: 'Bruxa do Pântano',
        tipo: 'Feiticeira',
        classeVisual: 'mago',
        forma: 'bruxa',
        cor: '#6b5478',
        estrategia: 'tatico',
        base: { pvMaximo: 74, ataque: 16, manaMaximo: 48, velocidade: 12, defesa: 4, sorte: 8 },
        habilidades: [VENENO, MALDICAO],
        xpBase: 30,
        ouroBase: 24,
        drops: [{ itemId: 'escama_pantano', chance: 0.35 }]
    },
    cavaleiro_caido: {
        id: 'cavaleiro_caido',
        nome: 'Cavaleiro Caído',
        tipo: 'Cavaleiro Corrompido',
        classeVisual: 'paladino',
        forma: 'cavaleiro',
        cor: '#4f5460',
        estrategia: 'defensivo',
        base: { pvMaximo: 150, ataque: 17, manaMaximo: 24, velocidade: 8, defesa: 13, sorte: 4 },
        habilidades: [LAMINA_CAIDA, GRITO_ABISMO],
        xpBase: 34,
        ouroBase: 28,
        drops: [{ itemId: 'ferro_amaldicoado', chance: 0.45 }]
    },
    gargula: {
        id: 'gargula',
        nome: 'Gárgula',
        tipo: 'Construto',
        classeVisual: 'arqueiro',
        forma: 'gargula',
        cor: '#63626b',
        estrategia: 'agressivo',
        base: { pvMaximo: 95, ataque: 16, manaMaximo: 16, velocidade: 15, defesa: 9, sorte: 8 },
        habilidades: [GARRAS, MORSA],
        xpBase: 32,
        ouroBase: 26
    },
    espectro: {
        id: 'espectro',
        nome: 'Espectro',
        tipo: 'Alma Penada',
        classeVisual: 'mago',
        forma: 'espectro',
        cor: '#596579',
        estrategia: 'tatico',
        base: { pvMaximo: 88, ataque: 18, manaMaximo: 50, velocidade: 13, defesa: 6, sorte: 9 },
        habilidades: [TOQUE_GELIDO, MALDICAO],
        xpBase: 38,
        ouroBase: 30,
        drops: [{ itemId: 'osso_anciao', chance: 0.3 }]
    },
    ossada: {
        id: 'ossada',
        nome: 'Ossada Ambulante',
        tipo: 'Morto-Vivo',
        classeVisual: 'guerreiro',
        forma: 'ossada',
        cor: '#827a67',
        estrategia: 'agressivo',
        base: { pvMaximo: 135, ataque: 19, manaMaximo: 10, velocidade: 8, defesa: 10, sorte: 4 },
        habilidades: [LAMINA_CAIDA],
        xpBase: 36,
        ouroBase: 28,
        drops: [{ itemId: 'osso_anciao', chance: 0.35 }]
    },
    sombra_santuario: {
        id: 'sombra_santuario',
        nome: 'Sombra do Juramento',
        tipo: 'Servo do Abismo',
        classeVisual: 'ninja',
        forma: 'sombra',
        cor: '#35364a',
        estrategia: 'tatico',
        base: { pvMaximo: 110, ataque: 22, manaMaximo: 40, velocidade: 18, defesa: 8, sorte: 14 },
        habilidades: [EMBOSCADA, TOQUE_GELIDO],
        xpBase: 48,
        ouroBase: 40,
        drops: [{ itemId: 'fragmento_selo', chance: 0.12 }]
    }
};
export const MODELOS_CHEFE = {
    lenhador_oco: {
        id: 'lenhador_oco',
        nome: 'O Lenhador Oco',
        tipo: 'Guardião da Floresta',
        classeVisual: 'barbaro',
        forma: 'lenhador',
        cor: '#6b4c2c',
        estrategia: 'chefe',
        base: { pvMaximo: 420, ataque: 20, manaMaximo: 40, velocidade: 9, defesa: 10, sorte: 6 },
        habilidades: [
            hab('machado_de_raiz', 'Machado de Raiz', 'Um corte que atinge toda a linha.', 0.95, 'todosInimigos', '🪓'),
            hab('seiva_negra', 'Seiva Negra', 'A seiva corrói e envenena.', 0.8, 'inimigo', '🫧', {
                tipo: 'magia',
                efeito: { id: 'veneno', chance: 0.8, duracao: 3 }
            })
        ],
        habilidadesFase2: [
            hab('furia_do_bosque', 'Fúria do Bosque', 'O guardião derruba tudo ao redor.', 1.35, 'todosInimigos', '🌲', {
                tipo: 'magia',
                efeito: { id: 'sangramento', chance: 0.5, duracao: 3 }
            })
        ],
        limiarFase: 0.45,
        falaFase: 'As raízes se partem. O Lenhador Oco ergue o machado pela última vez.',
        xpBase: 210,
        ouroBase: 180,
        drops: [
            { itemId: 'machado_guardiao', chance: 1 },
            { itemId: 'seiva_negra', chance: 1, quantidade: 2 }
        ]
    },
    dama_lamento: {
        id: 'dama_lamento',
        nome: 'A Lamentadora',
        tipo: 'Guardiã do Pântano',
        classeVisual: 'mago',
        forma: 'dama',
        cor: '#6f9aa5',
        estrategia: 'chefe',
        base: { pvMaximo: 620, ataque: 25, manaMaximo: 90, velocidade: 13, defesa: 8, sorte: 9 },
        habilidades: [
            hab('canto_funebre', 'Canto Funébre', 'Um canto que silencia os heróis.', 0.8, 'todosInimigos', '🎵', {
                tipo: 'magia',
                efeito: { id: 'silencio', chance: 0.35, duracao: 2 }
            }),
            hab('abraco_das_aguas', 'Abraço das Águas', 'Águas escuras arrastam o alvo.', 1.5, 'inimigo', '🌊', {
                tipo: 'magia'
            })
        ],
        habilidadesFase2: [
            hab('mare_de_lamentos', 'Maré de Lamentos', 'O pântano inteiro se ergue contra o grupo.', 1.3, 'todosInimigos', '💧', {
                tipo: 'magia',
                efeito: { id: 'veneno', chance: 0.6, duracao: 3 }
            })
        ],
        limiarFase: 0.5,
        falaFase: 'A água sobe. Mil vozes cantam ao mesmo tempo.',
        xpBase: 320,
        ouroBase: 260,
        drops: [
            { itemId: 'coracao_guardiao', chance: 1 },
            { itemId: 'escama_pantano', chance: 1, quantidade: 3 }
        ]
    },
    cavaleiro_abismo: {
        id: 'cavaleiro_abismo',
        nome: 'O Cavaleiro do Abismo',
        tipo: 'Guardião da Fortaleza',
        classeVisual: 'paladino',
        forma: 'cavaleiro_abismo',
        cor: '#3f4657',
        estrategia: 'chefe',
        base: { pvMaximo: 880, ataque: 31, manaMaximo: 70, velocidade: 10, defesa: 17, sorte: 6 },
        habilidades: [
            hab('lamina_abissal', 'Lâmina Abissal', 'Um golpe que rasga armaduras.', 1.75, 'inimigo', '⚔'),
            hab('decreto_de_ferro', 'Decreto de Ferro', 'O decreto do abismo atinge todos.', 0.95, 'todosInimigos', '🛡', {
                tipo: 'magia',
                custo: 12
            })
        ],
        habilidadesFase2: [
            hab('julgamento_do_abismo', 'Julgamento do Abismo', 'O guardião condena o grupo inteiro.', 1.4, 'todosInimigos', '⚖', {
                tipo: 'magia',
                custo: 18,
                efeito: { id: 'maldicao', chance: 0.5, duracao: 3 }
            })
        ],
        limiarFase: 0.5,
        falaFase: 'O elmo se abre. Não há rosto, apenas um abismo que observa.',
        xpBase: 430,
        ouroBase: 350,
        drops: [
            { itemId: 'martelo_abismo', chance: 1 },
            { itemId: 'ferro_amaldicoado', chance: 1, quantidade: 2 }
        ]
    },
    rei_corrompido: {
        id: 'rei_corrompido',
        nome: 'Aldric IV, o Rei Corrompido',
        tipo: 'O Último Selo',
        classeVisual: 'necromante',
        forma: 'rei',
        cor: '#8a5a2a',
        estrategia: 'chefe',
        base: { pvMaximo: 1500, ataque: 38, manaMaximo: 150, velocidade: 14, defesa: 18, sorte: 10 },
        habilidades: [
            hab('lamina_real', 'Lâmina Real', 'A espada do rei ainda se lembra da glória.', 1.8, 'inimigo', '👑'),
            hab('coroa_quebrada', 'Coroa Quebrada', 'Uma maldição cai sobre o grupo.', 0.7, 'todosInimigos', '👁', {
                tipo: 'magia',
                custo: 14,
                efeito: { id: 'maldicao', chance: 0.8, duracao: 3 }
            }),
            hab('decreto_de_ferro', 'Decreto de Ferro', 'O rei ordena a queda dos heróis.', 1.05, 'todosInimigos', '🛡', {
                tipo: 'magia',
                custo: 12
            })
        ],
        habilidadesFase2: [
            hab('o_ultimo_juramento', 'O Último Juramento', 'O selo se rompe por completo.', 1.65, 'todosInimigos', '🔱', {
                tipo: 'magia',
                custo: 24,
                efeito: { id: 'sangramento', chance: 0.6, duracao: 3 }
            }),
            hab('desespero_real', 'Desespero Real', 'O rei absorve o que resta do santuário.', 0.5, 'proprio', '🩸', {
                tipo: 'suporte',
                custo: 18,
                alvo: 'proprio',
                recuperaVida: 160
            })
        ],
        limiarFase: 0.55,
        falaFase: 'O rei ergue a coroa partida. "Eu não quebrei o juramento. EU SOU o juramento!"',
        xpBase: 900,
        ouroBase: 800,
        drops: [
            { itemId: 'sinete_real', chance: 1 },
            { itemId: 'fragmento_selo', chance: 1, quantidade: 2 }
        ]
    }
};
export const GRUPOS_INIMIGOS = {
    lobos_floresta: { nome: 'Alcateia Corrompida', membros: ['lobo_corrompido', 'lobo_corrompido'] },
    arvores_vivas: { nome: 'Bosque que Respira', membros: ['arvore_sussurrante', 'arvore_sussurrante'] },
    lobo_arvore: { nome: 'Emboscada da Floresta', membros: ['lobo_corrompido', 'arvore_sussurrante'] },
    serpentes_lodo: { nome: 'Ninho do Lodo', membros: ['serpente_lodo', 'serpente_lodo'] },
    afogados: { nome: 'Os que Não Voltaram', membros: ['afogado', 'afogado'] },
    bruxa_serpente: { nome: 'Ritual do Pântano', membros: ['bruxa_pantano', 'serpente_lodo'] },
    cavaleiros_caidos: { nome: 'Patrulha Caída', membros: ['cavaleiro_caido', 'cavaleiro_caido'] },
    gargulas: { nome: 'Ninho de Gárgulas', membros: ['gargula', 'gargula'] },
    guardas_abismo: { nome: 'Guarda do Abismo', membros: ['cavaleiro_caido', 'gargula'] },
    espectros: { nome: 'Coro de Espectros', membros: ['espectro', 'espectro'] },
    ossadas: { nome: 'Legião de Ossos', membros: ['ossada', 'ossada'] },
    guardioes_ruina: { nome: 'Sentinelas da Ruína', membros: ['ossada', 'espectro'] },
    sombras_santuario: { nome: 'Sombras do Juramento', membros: ['sombra_santuario', 'sombra_santuario'] },
    arena_duelo: { nome: 'Campeão da Arena', membros: ['cavaleiro_caido'] },
    arena_equipe: { nome: 'Mercenários da Arena', membros: ['lobo_corrompido', 'gargula', 'bruxa_pantano'] }
};
function escalarAtributos(base, nivel) {
    const fator = 1 + Math.max(0, nivel - 1) * 0.2;
    return {
        pvMaximo: Math.round(base.pvMaximo * fator),
        ataque: Math.round(base.ataque * (1 + Math.max(0, nivel - 1) * 0.13) * 100) / 100,
        manaMaximo: Math.round(base.manaMaximo * fator),
        velocidade: Math.round((base.velocidade + Math.max(0, nivel - 1) * 0.55) * 100) / 100,
        defesa: Math.round(base.defesa * (1 + Math.max(0, nivel - 1) * 0.1) * 100) / 100,
        sorte: Math.round((base.sorte + Math.max(0, nivel - 1) * 0.3) * 100) / 100
    };
}
export function criarInimigoModelo(modeloId, nivel, id, sufixo = '') {
    const modelo = MODELOS_INIMIGO[modeloId];
    if (!modelo) {
        throw new DadosInvalidosError(`Modelo de inimigo desconhecido: ${modeloId}.`);
    }
    const nivelEfetivo = Math.max(1, Math.floor(nivel));
    const escala = 1 + (nivelEfetivo - 1) * 0.28;
    return new Inimigo({
        id,
        nome: `${modelo.nome}${sufixo}`,
        tipo: modelo.tipo,
        classeVisual: modelo.classeVisual,
        nivel: nivelEfetivo,
        atributos: escalarAtributos(modelo.base, nivelEfetivo),
        estrategia: modelo.estrategia,
        habilidades: modelo.habilidades,
        recompensa: {
            xp: Math.round(modelo.xpBase * escala),
            ouro: Math.round(modelo.ouroBase * escala),
            ...(modelo.drops ? { drops: modelo.drops } : {})
        },
        forma: modelo.forma,
        cor: modelo.cor
    });
}
export function criarChefeModelo(chefeId, nivel, id) {
    const modelo = MODELOS_CHEFE[chefeId];
    if (!modelo) {
        throw new DadosInvalidosError(`Chefe desconhecido: ${chefeId}.`);
    }
    const nivelEfetivo = Math.max(1, Math.floor(nivel));
    const escala = 1 + (nivelEfetivo - 1) * 0.3;
    return new Chefe({
        id,
        nome: modelo.nome,
        tipo: modelo.tipo,
        classeVisual: modelo.classeVisual,
        nivel: nivelEfetivo,
        atributos: escalarAtributos(modelo.base, nivelEfetivo),
        estrategia: 'chefe',
        habilidades: modelo.habilidades,
        habilidadesFase2: modelo.habilidadesFase2,
        limiarFase: modelo.limiarFase,
        falaFase: modelo.falaFase,
        recompensa: {
            xp: Math.round(modelo.xpBase * escala),
            ouro: Math.round(modelo.ouroBase * escala),
            ...(modelo.drops ? { drops: modelo.drops } : {})
        },
        forma: modelo.forma,
        cor: modelo.cor
    });
}
export function criarGrupoInimigos(grupoId, nivel, idBase) {
    const grupo = GRUPOS_INIMIGOS[grupoId];
    if (!grupo) {
        throw new DadosInvalidosError(`Grupo de inimigos desconhecido: ${grupoId}.`);
    }
    const contagem = new Map();
    return grupo.membros.map((membroId, indice) => {
        const repeticao = (contagem.get(membroId) ?? 0) + 1;
        contagem.set(membroId, repeticao);
        const sufixo = grupo.membros.filter((id) => id === membroId).length > 1 ? ` ${repeticao}` : '';
        return criarInimigoModelo(membroId, nivel, idBase + indice, sufixo);
    });
}
export function criarInimigosDoEncontro(encontro, idBase = 500) {
    if (encontro.chefeId) {
        return [criarChefeModelo(encontro.chefeId, encontro.nivel, idBase)];
    }
    const inimigos = [];
    let proximoId = idBase;
    for (const grupoId of encontro.grupos) {
        const grupo = criarGrupoInimigos(grupoId, encontro.nivel, proximoId);
        inimigos.push(...grupo);
        proximoId += grupo.length;
    }
    return inimigos;
}
