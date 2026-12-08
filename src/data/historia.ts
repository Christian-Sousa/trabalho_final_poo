import type { LinhaDialogo } from '../model/tipos.js';

/**
 * Roteiro do jogo.
 *
 * Cada chave é um diálogo. A View exibe uma linha por vez e o Controller
 * executa `acaoFinal` (ou a ação escolhida em `escolhas`) ao encerrar.
 */
export const DIALOGOS: Record<string, LinhaDialogo[]> = {
  // ============================== ABERTURA ==============================
  abertura: [
    {
      orador: 'Heindar, três meses após o último amanhecer',
      texto:
        'Há noventa e três dias o sol não nasce sobre Heindar. O céu é uma ferida cinzenta, e a chuva cai morna, como se o mundo tivesse febre.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Heindar, três meses após o último amanhecer',
      texto:
        'Os poços sussurram nomes. As cavernas respiram. Nas aldeias, as pessoas aprenderam a não olhar para a linha das árvores depois do pôr do sol.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Heindar, três meses após o último amanhecer',
      texto:
        'O rei enviou cavaleiros aos três domínios dos guardiões. Nenhum voltou. Nem os cavalos.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Brumafria, vila pequena no coração esquecido do reino',
      texto:
        'Você é jovem. Ainda não sabe que o mundo está acabando. Ainda.',
      retratoClasse: 'npc'
    }
  ],

  // =============================== VILA ===============================
  viajante_prologo: [
    {
      orador: 'Viajante Encourado',
      texto: 'Você demorou. Eu já estava começando a achar que os poços tinham te chamado antes de mim.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Viajante Encourado',
      texto: 'Não tenho muito tempo. Escute com atenção — e não olhe para as árvores quando eu terminar.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Viajante Encourado',
      texto:
        'O juramento foi quebrado. Três guardiões despertaram. Quando o último cair, não haverá mais nada entre nós e aquilo que dorme sob a terra.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Viajante Encourado',
      texto:
        'O Lenhador Oco guarda a Floresta dos Sussurros. A Dama do Lamento afoga o Pântano. O Cavaleiro do Abismo marcha na fortaleza. Cada um carrega um fragmento do Primeiro Juramento.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Viajante Encourado',
      texto:
        'Leve esta lâmina. E leve Lia. Ela já fez as malas três vezes desde que eu cheguei.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Lia',
      texto: 'Alguém precisa manter vocês vivos. Serei eu. Mas não espere que eu faça isso de graça.',
      retratoClasse: 'curandeiro'
    },
    {
      orador: 'Viajante Encourado',
      texto: 'Então? Você vai carregar esse juramento, ou vai deixar a noite engolir Brumafria também?',
      retratoClasse: 'viajante',
      escolhas: [
        { texto: 'Aceitar o juramento', acao: 'concluir_prologo' },
        { texto: 'Preciso de tempo', acao: 'fechar' }
      ]
    }
  ],
  viajante_apos: [
    {
      orador: 'Viajante Encourado',
      texto:
        'A floresta fica a noroeste, o pântano ao norte e a fortaleza a nordeste. Siga a estrada de pedra. E não confie no silêncio.',
      retratoClasse: 'viajante'
    },
    {
      orador: 'Viajante Encourado',
      texto:
        'Quando os três guardiões caírem, vá ao portão do castelo. O rei precisa ouvir o que o reino inteiro já sabe.',
      retratoClasse: 'viajante'
    }
  ],
  ancia_vila: [
    {
      orador: 'Anciã Hulda',
      texto:
        'Meu avô dizia que o céu já foi azul. Eu achava que era história de velho. Agora olho para cima e não sei mais o que é pior: o céu ou as histórias.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Anciã Hulda',
      texto:
        'Há um cristal na praça. Toque nele antes de partir. Ele guarda mais que lembranças.',
      retratoClasse: 'npc'
    }
  ],
  ancia_apos: [
    {
      orador: 'Anciã Hulda',
      texto:
        'Você está com aquela luz nos olhos. É bonito. Também é perigoso. Não deixe a floresta apagar.',
      retratoClasse: 'npc'
    }
  ],
  ferreiro_loja: [
    {
      orador: 'Ferreiro Torvald',
      texto:
        'Lâminas, armaduras, poções e mau humor. O que você precisa?',
      retratoClasse: 'npc',
      acaoFinal: 'abrir_loja:loja_brumafria'
    }
  ],
  curandeira_vila: [
    {
      orador: 'Curandeira Mira',
      texto:
        'Você está inteiro. Por enquanto. Deixe-me cuidar dos arranhões — de graça, desta vez.',
      retratoClasse: 'npc',
      acaoFinal: 'curar_grupo'
    }
  ],
  arena_convite: [
    {
      orador: 'Mestre Brann',
      texto:
        'Todo herói de vila acha que sabe lutar até levar um escudo na cara. Quer provar o contrário?',
      retratoClasse: 'npc'
    },
    {
      orador: 'Mestre Brann',
      texto: 'Escolha: um duelo, para medir seu valor, ou uma equipe inteira, para medir seu juízo.',
      retratoClasse: 'npc',
      escolhas: [
        { texto: 'Duelo', acao: 'iniciar_arena_duelo' },
        { texto: 'Equipe', acao: 'iniciar_arena_equipe' },
        { texto: 'Agora não', acao: 'fechar' }
      ]
    }
  ],
  mercenarios_intro: [
    {
      orador: 'Recrutadora Vhal',
      texto:
        'A morte paga mal, mas paga adiantado. Tenho seis nomes que não perguntam o que você está enfrentando. Só quanto.',
      retratoClasse: 'npc',
      acaoFinal: 'abrir_recrutamento'
    }
  ],
  crianca_vila: [
    {
      orador: 'Pequena Íris',
      texto:
        'Se eu fechar os olhos bem forte, o sol volta. Já tentei trezentas vezes. Acho que preciso de mais gente.',
      retratoClasse: 'npc'
    }
  ],
  taberneiro_vila: [
    {
      orador: 'Taberneiro Osgar',
      texto:
        'A taverna está vazia desde que as vozes começaram. Os clientes bebem em casa. Sozinhos. O que é pior.',
      retratoClasse: 'npc'
    }
  ],
  guarda_castelo: [
    {
      orador: 'Guarda Real',
      texto:
        'O portão está fechado por ordem do rei. Ninguém entra. Ninguém sai. Principalmente depois que os cavaleiros pararam de voltar.',
      retratoClasse: 'npc'
    }
  ],
  guarda_castelo_apos: [
    {
      orador: 'Guarda Real',
      texto:
        'O rei não fala com ninguém há semanas. Só com a coroa. Se você vai entrar, que os deuses tenham pena de você.',
      retratoClasse: 'npc'
    }
  ],
  portao_fechado: [
    {
      orador: 'Portão do Castelo',
      texto:
        'O portão está lacrado com ferro e medo. Enquanto os três guardiões respirarem, a coroa não abre.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Portão do Castelo',
      texto: 'Volte quando o último guardião cair.',
      retratoClasse: 'npc'
    }
  ],
  revelacao_rei: [
    {
      orador: 'Portão do Castelo',
      texto:
        'O ferro range. O portão se abre sozinho — não para você, mas para a voz que vem de dentro.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'Então vocês mataram meus guardiões. Acham que estão salvando o reino?',
      retratoClasse: 'rei'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'O selo nunca foi uma prisão. Era uma comporta. Eu abri para que Heindar pudesse respirar. Para que Malachar continuasse dormindo.',
      retratoClasse: 'rei'
    },
    {
      orador: 'Você',
      texto: 'O senhor condenou o reino. As pessoas estão morrendo, e o senhor fala de comportas?',
      retratoClasse: 'guerreiro'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'Se eu não tivesse aberto, ele acordaria de qualquer forma. Venham ao santuário. Vejam o que o Primeiro Juramento realmente guarda.',
      retratoClasse: 'rei'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'E quando virem... espero que entendam o que eu fiz. Ou que tenham coragem de me matar por isso.',
      retratoClasse: 'rei'
    }
  ],
  portao_apos: [
    {
      orador: 'Portão do Castelo',
      texto:
        'O portão permanece aberto. Lá dentro, o trono está vazio. O rei desceu. O santuário espera.',
      retratoClasse: 'npc'
    }
  ],
  santuario_bloqueado: [
    {
      orador: 'Escadaria Selada',
      texto:
        'Uma luz antiga bloqueia a escadaria. O selo ainda não foi rompido. Fale com o rei primeiro.',
      retratoClasse: 'npc'
    }
  ],

  // ============================== COMPANHEIROS ==============================
  nara_encontro: [
    {
      orador: 'Nara',
      texto:
        'Você é o do juramento? A floresta está gritando seu nome há dias. É irritante.',
      retratoClasse: 'arqueiro'
    },
    {
      orador: 'Nara',
      texto:
        'Eu não luto por reis. Luto pelas árvores que ainda se lembram de mim. Se for para derrubar o Lenhador Oco, eu vou.',
      retratoClasse: 'arqueiro',
      escolhas: [
        { texto: 'Bem-vinda ao grupo', acao: 'recrutar_nara' },
        { texto: 'Ainda não', acao: 'fechar' }
      ]
    }
  ],
  nara_apos: [
    {
      orador: 'Nara',
      texto:
        'O guardião está no coração da floresta, ao norte. Ele não anda. Ele espera. Isso é pior.',
      retratoClasse: 'arqueiro'
    }
  ],
  soren_encontro: [
    {
      orador: 'Soren',
      texto:
        'Não pise na água. Não importa o que ela diga. Principalmente se disser seu nome.',
      retratoClasse: 'mago'
    },
    {
      orador: 'Soren',
      texto:
        'A Dama do Lamento transformou a vila submersa em um coral de vozes. Eu posso calá-las. Preciso de alguém que me cubra enquanto conjuro.',
      retratoClasse: 'mago',
      escolhas: [
        { texto: 'Conte comigo', acao: 'recrutar_soren' },
        { texto: 'Agora não', acao: 'fechar' }
      ]
    }
  ],
  soren_apos: [
    {
      orador: 'Soren',
      texto:
        'A Dama está no trono submerso, ao norte. Leve antídotos. E não aceite chá de ninguém neste pântano.',
      retratoClasse: 'mago'
    }
  ],
  darian_encontro: [
    {
      orador: 'Darian',
      texto:
        'Eu servi à coroa. A coroa me mandou para cá. Agora a coroa não responde, e meus irmãos marcham com olhos vazios.',
      retratoClasse: 'paladino'
    },
    {
      orador: 'Darian',
      texto:
        'Se você vai enfrentar o Cavaleiro do Abismo, vai precisar de um escudo. Eu sou o escudo. Mas primeiro, prometa que não vai fugir.',
      retratoClasse: 'paladino',
      escolhas: [
        { texto: 'Eu não vou fugir', acao: 'recrutar_darian' },
        { texto: 'Agora não', acao: 'fechar' }
      ]
    }
  ],
  darian_apos: [
    {
      orador: 'Darian',
      texto:
        'O Cavaleiro está no salão do trono, ao norte. Ele não sente dor. Eu também não. Vamos ver quem cai primeiro.',
      retratoClasse: 'paladino'
    }
  ],

  // ============================== LORE ==============================
  espirito_floresta: [
    {
      orador: 'Espírito do Bosque',
      texto:
        'As raízes se lembram de quando o céu era azul. Agora elas sussurram para não enlouquecer.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Espírito do Bosque',
      texto:
        'Quando dois heróis atacam no mesmo instante, a floresta reconhece o gesto. Há poder nas combinações. Procure o Códice no menu.',
      retratoClasse: 'npc'
    }
  ],
  bruxa_pantano: [
    {
      orador: 'Bruxa Ysolde',
      texto:
        'A Dama não nasceu má. Ela foi a primeira a ouvir o que dorme sob a terra. O resto foi só água entrando.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Bruxa Ysolde',
      texto:
        'Se o rei abriu o selo, ele não fez por maldade. Fez por medo. Medo é pior que maldade. Maldade cansa.',
      retratoClasse: 'npc'
    }
  ],
  cavaleiro_fantasma: [
    {
      orador: 'Cavaleiro sem Nome',
      texto:
        'Eu marchava com o rei. Depois marchava com o abismo. Agora só marcho. Não sei mais para onde.',
      retratoClasse: 'npc'
    },
    {
      orador: 'Cavaleiro sem Nome',
      texto:
        'O Cavaleiro do Abismo foi o primeiro. Ele não caiu. Foi tomado. Há diferença.',
      retratoClasse: 'npc'
    }
  ],
  mercador_errante: [
    {
      orador: 'Mercador Errante',
      texto:
        'O mundo está acabando, mas o comércio não para. É bonito, à sua maneira.',
      retratoClasse: 'npc',
      acaoFinal: 'abrir_loja:loja_errante'
    }
  ],
  malachar: [
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'Vocês chegaram tarde. Ou cedo. O tempo, aqui, é uma sugestão.',
      retratoClasse: 'lich'
    },
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'Eu fiz o Primeiro Juramento para prender o que dorme sob a terra. O rei o desfez achando que salvava o reino. Agora o rei carrega o que sobrou do meu pacto.',
      retratoClasse: 'lich'
    },
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'Não vim pedir perdão. Vim avisar: quando a coroa cair, não olhe para o trono. Olhe para o chão.',
      retratoClasse: 'lich'
    }
  ],
  lore_vila: [
    {
      orador: 'Memória da brasa',
      texto:
        'Brumafria foi construída sobre um poço. O poço foi tapado. Ninguém lembra por quem. A brasa lembra.',
      retratoClasse: 'npc'
    }
  ],
  lore_floresta: [
    {
      orador: 'Memória da brasa',
      texto:
        'O Lenhador Oco não era um monstro. Era o guardião da floresta. Ele cortava apenas o que precisava. Depois veio a voz, e ele começou a cortar tudo.',
      retratoClasse: 'npc'
    }
  ],
  lore_pantano: [
    {
      orador: 'Memória da brasa',
      texto:
        'A Dama do Lamento cantava para os afogados. A voz sob a terra transformou o canto em chamado. Agora ela canta para trazer mais.',
      retratoClasse: 'npc'
    }
  ],
  lore_fortaleza: [
    {
      orador: 'Memória da brasa',
      texto:
        'A fortaleza foi erguida para proteger o castelo do abismo. O abismo estava do lado de dentro desde o começo.',
      retratoClasse: 'npc'
    }
  ],
  lore_ruinas: [
    {
      orador: 'Memória da brasa',
      texto:
        'O castelo antigo caiu quando o Primeiro Juramento foi selado. As pedras não foram destruídas. Foram deixadas como aviso.',
      retratoClasse: 'npc'
    }
  ],
  lore_santuario: [
    {
      orador: 'Memória da brasa',
      texto:
        'O santuário não guarda um tesouro. Guarda uma pergunta: o que você está disposto a sacrificar para manter o mundo inteiro?',
      retratoClasse: 'npc'
    }
  ],

  // ============================== GUARDIÕES ==============================
  chefe_lenhador_antes: [
    {
      orador: 'O Lenhador Oco',
      texto:
        'Mais um que veio cortar o que sobrou. Venham. A floresta precisa de adubo.',
      retratoClasse: 'barbaro'
    },
    {
      orador: 'O Lenhador Oco',
      texto:
        'Eu guardei este bosque por trezentos anos. A voz me prometeu que ele viveria para sempre. Vocês não vão tirar isso de mim.',
      retratoClasse: 'barbaro'
    }
  ],
  chefe_lenhador_depois: [
    {
      orador: 'O Lenhador Oco',
      texto:
        'Vocês... não entendem. A voz não mente. Ela só... promete demais.',
      retratoClasse: 'barbaro'
    },
    {
      orador: 'O Lenhador Oco',
      texto:
        'O fragmento. Levem. Mas saibam que cada pedaço que tiram do selo... deixa o resto mais fraco.',
      retratoClasse: 'barbaro'
    }
  ],
  chefe_dama_antes: [
    {
      orador: 'A Dama do Lamento',
      texto:
        'Vocês ouviram o chamado? Não? Que pena. Eu canto tão bem.',
      retratoClasse: 'mago'
    },
    {
      orador: 'A Dama do Lamento',
      texto:
        'A água lembra de todos os que amaram e foram deixados. Eu só dou voz a eles. Venham. A água é gentil com quem se afoga.',
      retratoClasse: 'mago'
    }
  ],
  chefe_dama_depois: [
    {
      orador: 'A Dama do Lamento',
      texto:
        'A voz... silenciou. Vocês me deram silêncio. Não sabia que eu precisava tanto.',
      retratoClasse: 'mago'
    },
    {
      orador: 'A Dama do Lamento',
      texto:
        'O fragmento está nas águas. Levem. E quando virem a coroa... não acreditem no que ela diz.',
      retratoClasse: 'mago'
    }
  ],
  chefe_cavaleiro_antes: [
    {
      orador: 'O Cavaleiro do Abismo',
      texto:
        'Eu guardei o reino quando ele ainda tinha um nome. Agora guardo o que resta dele.',
      retratoClasse: 'paladino'
    },
    {
      orador: 'O Cavaleiro do Abismo',
      texto:
        'O rei abriu o selo. Eu tentei impedir. Vocês vão terminar o que eu não consegui — ou morrer tentando. De qualquer forma, o abismo agradece.',
      retratoClasse: 'paladino'
    }
  ],
  chefe_cavaleiro_depois: [
    {
      orador: 'O Cavaleiro do Abismo',
      texto:
        'O último fragmento... está com vocês. O selo está completo. E completamente inútil.',
      retratoClasse: 'paladino'
    },
    {
      orador: 'O Cavaleiro do Abismo',
      texto:
        'Vão ao castelo. O rei precisa ver o que fez. E vocês precisam ver o que ele guarda.',
      retratoClasse: 'paladino'
    }
  ],
  chefe_rei_antes: [
    {
      orador: 'Rei Aldric IV',
      texto:
        'Vocês chegaram. Eu esperava que desistissem. Era mais fácil assim.',
      retratoClasse: 'rei'
    },
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'Aldric. Você abriu a comporta. Agora ela não fecha mais. Deixe os jovens verem o que o medo fez de você.',
      retratoClasse: 'lich'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'Eu salvei Heindar por três meses! Três meses que vocês passaram dormindo! E agora vêm me julgar?',
      retratoClasse: 'rei'
    },
    {
      orador: 'Rei Aldric IV',
      texto:
        'Então venham. Se querem o trono, tomem. Mas o trono está preso a mim. E eu não vou cair sozinho.',
      retratoClasse: 'rei'
    }
  ],
  final_epilogo: [
    {
      orador: 'Rei Aldric IV',
      texto:
        'Vocês... venceram. O abismo... volta a dormir. Não porque eu quis. Porque vocês... não tiveram medo.',
      retratoClasse: 'rei'
    },
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'O Primeiro Juramento foi restaurado. Não por um rei. Por cinco pessoas que decidiram não fugir.',
      retratoClasse: 'lich'
    },
    {
      orador: 'Malachar, o Primeiro',
      texto:
        'O céu vai demorar a lembrar como amanhecer. Mas vai. E quando lembrar, ninguém vai precisar de um rei para explicar o sol.',
      retratoClasse: 'lich'
    },
    {
      orador: 'Lia',
      texto: 'Então é isso? Salvamos o mundo?',
      retratoClasse: 'curandeiro'
    },
    {
      orador: 'Você',
      texto: 'Não. Nós só impedimos que ele acabasse hoje. O resto é amanhã.',
      retratoClasse: 'guerreiro'
    },
    {
      orador: 'Heindar, o primeiro amanhecer',
      texto:
        'Quando o sol finalmente nasce, Brumafria inteira sai para a rua. Ninguém fala. Todos choram. A noite eterna termina — não com uma coroa, mas com cinco pessoas cansadas voltando para casa.',
      retratoClasse: 'npc',
      acaoFinal: 'finalizar_jogo'
    }
  ]
};

export function obterDialogo(id: string): LinhaDialogo[] {
  return DIALOGOS[id] ?? [
    {
      orador: 'Voz distante',
      texto: 'O vento leva as palavras embora.',
      retratoClasse: 'npc'
    }
  ];
}
