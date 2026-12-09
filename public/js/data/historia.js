/**
 * Roteiro de Juramento.
 *
 * A história é linear: Brumafria → Floresta → Pântano → Fortaleza →
 * Castelo Antigo. Cada barreira é aberta por um item-chave, e cada guardião
 * entrega um fragmento do juramento. O rei só se revela depois dos tabletes.
 */
export const DIALOGOS = {
    // ================================ VILA ================================
    mestre_juramento: [
        {
            orador: '??????',
            texto: 'Chegue mais perto, rapaz. A praça está vazia desde que o céu apagou, e tenho algo importante a lhe dizer.',
            retratoClasse: 'npc'
        },
        {
            orador: '??????',
            texto: 'O sol não ousa mais nascer sobre Heindar... O céu virou uma ferida cinzenta e a chuva cai morna, denunciando a febre deste mundo.',
            retratoClasse: 'npc'
        },
        {
            orador: '??????',
            texto: 'As águas sussurram nomes, as árvores respiram. Nas aldeias, todos temem a escuridão que nos assola.',
            retratoClasse: 'npc'
        },
        {
            orador: '??????',
            texto: 'O rei mandou cavaleiros aos domínios dos guardiões, mas nenhum voltou. Nem sequer os cavalos. Todos temem o futuro que nos aguarda.',
            retratoClasse: 'npc'
        },
        {
            orador: 'Mestre Aldemar',
            texto: 'Eu sou Aldemar. Ensino a empunhadura a quem tem coragem de desafiar o mundo. Escolha seu caminho, se estiver apto o bastante para isso...',
            retratoClasse: 'npc'
        },
        {
            orador: 'Mestre Aldemar',
            texto: 'Escolha sabiamente o seu destino.',
            retratoClasse: 'npc',
            escolhas: [
                { texto: 'A espada do guerreiro', acao: 'conceder_classe:guerreiro' },
                { texto: 'O arco do arqueiro', acao: 'conceder_classe:arqueiro' },
                { texto: 'O cajado do mago', acao: 'conceder_classe:mago' },
                { texto: 'O escudo do paladino', acao: 'conceder_classe:paladino' },
                { texto: 'O machado do bárbaro', acao: 'conceder_classe:barbaro' }
            ]
        }
    ],
    mestre_apos: [
        {
            orador: 'Mestre Aldemar',
            texto: 'Você pode ter certeza de si, mas não saia sozinho desta vila. Procure alguém que esteja disposto a lhe apoiar quando necessário.',
            retratoClasse: 'npc'
        }
    ],
    lia_encontro: [
        {
            orador: 'Lia',
            texto: 'Então você diz ter o que é necessário para salvar este mundo corrupto?',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Pois bem. Meu nome é Lia, cuido dos feridos de Brumafria desde antes do céu se esvair. Ultimamente são tantos feridos que já não sei se dou conta...',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Meu estoque de ervas medicinais acaba em duas semanas, e chá de salgueiro não cura medo. Se essa noite não terminar, não sobrará ninguém vivo para tratar. Creio que não tenho escolha a não ser ir com você.',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Combinado simples: você vai na frente, eu apoio quando necessário. Capiche?',
            retratoClasse: 'curandeiro',
            escolhas: [
                { texto: 'Fechado.', acao: 'recrutar_lia' },
                { texto: 'Ainda não', acao: 'fechar' }
            ]
        }
    ],
    lia_apos: [
        {
            orador: 'Lia',
            texto: 'Floresta a oeste, castelo do rei a leste. Não me deixe pra trás.',
            retratoClasse: 'curandeiro'
        }
    ],
    ancia_vila: [
        {
            orador: 'Anciã Hulda',
            texto: 'Um dia o céu já foi azul, mas essas memórias aos poucos estão se esvaindo...',
            retratoClasse: 'npc'
        },
        {
            orador: 'Anciã Hulda',
            texto: 'Já viu os cristais espalhados por esse mundo? Há uma lenda que diz que se olhar com calma, eles sussuram suas memórias mais profundas.',
            retratoClasse: 'npc'
        }
    ],
    ferreiro_loja: [
        {
            orador: 'Ferreiro Torvald',
            texto: 'Lâminas, armaduras, poções, mau humor. Tá precisando de quê?',
            retratoClasse: 'npc',
            acaoFinal: 'abrir_loja:loja_brumafria'
        }
    ],
    curandeira_vila: [
        {
            orador: 'Curandeira Mira',
            texto: 'Está ferido, querido? Apenas feche os olhos e relaxe...',
            retratoClasse: 'npc',
            acaoFinal: 'curar_grupo'
        }
    ],
    crianca_vila: [
        {
            orador: 'Pequena Íris',
            texto: 'Se eu fechar os olhos bem forte, o sol volta. Ou talvez seja só impressão.',
            retratoClasse: 'npc'
        }
    ],
    taberneiro_vila: [
        {
            orador: 'Taberneiro Osgar',
            texto: 'A taverna está vazia desde que os sussurros começaram. Os clientes bebem em casa sozinhos, o que é pior na minha opinião.',
            retratoClasse: 'npc'
        }
    ],
    guarda_floresta: [
        {
            orador: 'Guarda da Vila',
            texto: 'Ninguém passa para a floresta sozinho, é muito perigoso. Nem tente.',
            retratoClasse: 'npc'
        }
    ],
    guarda_floresta_apos: [
        {
            orador: 'Guarda da Vila',
            texto: 'Não faça barulho demais.',
            retratoClasse: 'npc'
        }
    ],
    guarda_castelo_bloqueio: [
        {
            orador: 'Guarda do Castelo',
            texto: 'O rei não recebe desconhecidos. Se você vier com alguém de confiança, talvez consiga entrar.',
            retratoClasse: 'npc'
        }
    ],
    guarda_castelo_apos: [
        {
            orador: 'Guarda do Castelo',
            texto: 'O rei está no trono. Fale baixo, ele não dorme há semanas.',
            retratoClasse: 'npc'
        }
    ],
    // ============================== FLORESTA ==============================
    nara_encontro: [
        {
            orador: '?????',
            texto: '...n-não... pise... nas raízes... e-elas... não... gostam...',
            retratoClasse: 'arqueiro'
        },
        {
            orador: 'Lia',
            texto: 'Ela está ferida... Segure a lanterna, vou cuidar dela.',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Vai ficar tudo bem. Você é Nara, certo? O que faz na floresta sozinha?',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Nara',
            texto: 'Eu luto pela flora desse bosque, não posso ficar calada enquanto ele corre perigo.',
            retratoClasse: 'arqueiro'
        },
        {
            orador: 'Nara',
            texto: 'Se tivermos o mesmo objetivo em mente, eu gostaria de me juntar a vocês.',
            retratoClasse: 'arqueiro',
            escolhas: [
                { texto: 'Quanto mais, melhor', acao: 'recrutar_nara' },
                { texto: 'Descanse um pouco mais', acao: 'fechar' }
            ]
        }
    ],
    nara_apos: [
        {
            orador: 'Nara',
            texto: 'O lenhador está no coração da floresta, ao norte.',
            retratoClasse: 'arqueiro'
        },
        {
            orador: 'Nara',
            texto: 'Melhor irmos logo, antes que ele destrua o que restou da floresta.',
            retratoClasse: 'arqueiro'
        }
    ],
    espirito_floresta: [
        {
            orador: 'Espírito do Bosque',
            texto: 'Sem a luz do sol, a floresta agoniza.',
            retratoClasse: 'npc'
        },
        {
            orador: 'Espírito do Bosque',
            texto: 'Talvez o lenhador esteja sendo misericordioso com as árvores?',
            retratoClasse: 'npc'
        }
    ],
    arvore_caida: [
        {
            orador: 'Lia',
            texto: 'Esse tronco caído fecha a passagem inteira. Uma lâmina comum não corta uma madeira dessas.',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Talvez possamos encontrar algo que nos ajude em algum lugar aqui.',
            retratoClasse: 'curandeiro'
        }
    ],
    chefe_lenhador_antes: [
        {
            orador: 'O Lenhador Oco',
            texto: 'Tolos.',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: 'Não sabem o que fazem.',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: 'Nos meus trezentos anos como guardião desta mata, nunca a vi em um estado tão deplorável.',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: 'Podem achar que estou sendo cruel, mas isso é para o melhor de todos.',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: 'Desejam me parar? Que venham.',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: 'Testemunhem o poder da natureza indomável.',
            retratoClasse: 'barbaro'
        }
    ],
    chefe_lenhador_depois: [
        {
            orador: 'O Lenhador Oco',
            texto: '...Por mais cruel que seja... ainda acredito...',
            retratoClasse: 'barbaro'
        },
        {
            orador: 'O Lenhador Oco',
            texto: '...Que fiz o correto... até o fim...',
            retratoClasse: 'barbaro'
        }
    ],
    // =============================== PÂNTANO ===============================
    soren_encontro: [
        {
            orador: '?????',
            texto: 'Socorro... Socorro! Você aí, me ajude!',
            retratoClasse: 'mago'
        },
        {
            orador: 'Lia',
            texto: 'Tem alguém afundando! Aguente firme! Me ajudem a puxá-lo antes que a lama chegue ao pescoço!',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Estranho',
            texto: '*tosse* ... Obrigado... Achei que fosse meu fim.',
            retratoClasse: 'mago'
        },
        {
            orador: 'Estranho',
            texto: 'Meu nome é Soren. Vim estudar este pântano e ele quase me engoliu.',
            retratoClasse: 'mago'
        },
        {
            orador: 'Soren',
            texto: 'Se vão atrás da Lamentadora, deixem-me ir com vocês. Eu conheço as águas por aqui. Só preciso de alguém que me cubra enquanto conjuro.',
            retratoClasse: 'mago',
            escolhas: [
                { texto: 'Conte conosco', acao: 'recrutar_soren' },
                { texto: 'Agora não', acao: 'fechar' }
            ]
        }
    ],
    soren_apos: [
        {
            orador: 'Soren',
            texto: 'A Lamentadora está no trono submerso, ao norte. Melhor irmos logo, antes que alguém mais se afogue.',
            retratoClasse: 'mago'
        }
    ],
    bruxa_pantano: [
        {
            orador: 'Bruxa Ysolde',
            texto: 'A Lamentadora... Ela não nasceu má. Ela foi a primeira a ouvir o que dorme sob a terra...',
            retratoClasse: 'npc'
        }
    ],
    fogo_fortaleza: [
        {
            orador: 'Lia',
            texto: 'Tem um incêndio enorme nessa área, não sei se vamos conseguir passar.',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Lia',
            texto: 'Talvez se conseguirmos algo que possa apagar o fogo... Não custa nada tentar.',
            retratoClasse: 'curandeiro',
            acaoFinal: 'apagar_fogo'
        }
    ],
    chefe_dama_antes: [
        {
            orador: 'A Lamentadora',
            texto: 'Vocês ouviram o chamado?',
            retratoClasse: 'mago'
        },
        {
            orador: 'A Lamentadora',
            texto: 'Não?',
            retratoClasse: 'mago'
        },
        {
            orador: 'A Lamentadora',
            texto: 'Que pena... Eu canto tão bem!',
            retratoClasse: 'mago'
        },
        {
            orador: 'A Lamentadora',
            texto: 'A água lembra de todos os que amaram e foram esquecidos. Outrora ouço seus juramentos.',
            retratoClasse: 'mago'
        }
    ],
    chefe_dama_depois: [
        {
            orador: 'A Lamentadora',
            texto: 'Silêncio... enfim...',
            retratoClasse: 'mago'
        }
    ],
    // ============================== FORTALEZA ==============================
    darian_encontro: [
        {
            orador: 'Darian',
            texto: 'O fogo... enfim se apagou??',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Eu estava preso aqui dentro desde que o rei nos enviou nessa missão suicída atrás dos fragmentos do juramento.',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Por qual razão alguém sacrificaria a vida de tanta gente?',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: '...',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Vai enfrentar o Cavaleiro do Abismo?',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Então você vai precisar de um escudo.',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Por sorte, eu me encaixo bem na descrição.',
            retratoClasse: 'paladino'
        },
        {
            orador: 'Darian',
            texto: 'Vai encarar?',
            retratoClasse: 'paladino',
            escolhas: [
                { texto: 'Tô dentro', acao: 'recrutar_darian' },
                { texto: 'Não sei ainda', acao: 'fechar' }
            ]
        }
    ],
    darian_apos: [
        {
            orador: 'Darian',
            texto: 'O Cavaleiro está ao norte da fortaleza. Vamos ver quem cai primeiro.',
            retratoClasse: 'paladino'
        }
    ],
    cavaleiro_fantasma: [
        {
            orador: 'Cavaleiro sem Nome',
            texto: 'Eu marchava com o rei. Agora só marcho. Não sei mais para onde.',
            retratoClasse: 'npc'
        },
        {
            orador: 'Cavaleiro sem Nome',
            texto: 'O Cavaleiro do Abismo foi o primeiro a cair. Ele foi tomado pelo que achava ser certo.',
            retratoClasse: 'npc'
        }
    ],
    portao_castelo_antigo: [
        {
            orador: 'Lia',
            texto: 'Esse muro é alto demais para escalar e o portão de ferro não cede. A fechadura parece ser antiga, mas acho que podemos abrir com a chave certa.',
            retratoClasse: 'curandeiro',
            acaoFinal: 'abrir_castelo_antigo'
        }
    ],
    chefe_cavaleiro_antes: [
        {
            orador: 'O Cavaleiro do Abismo',
            texto: 'O destino é inquestionável, mas não devemos cedê-lo a homens tomados pela cegueira.',
            retratoClasse: 'paladino'
        },
        {
            orador: 'O Cavaleiro do Abismo',
            texto: 'Meu destino é impedir que o selo do juramento seja rompido. Esse é o destino que escolhi para mim.',
            retratoClasse: 'paladino'
        }
    ],
    chefe_cavaleiro_depois: [
        {
            orador: 'O Cavaleiro do Abismo',
            texto: '...Não... n-não confie... no rei...',
            retratoClasse: 'paladino'
        }
    ],
    // ============================== CASTELO DO REI ==============================
    rei_audiencia: [
        {
            orador: 'Rei Aldric IV',
            texto: 'Não tenho soldados suficientes para a missão que preciso realizar. Você vai ter que servir.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'Os três guardiões deveriam manter a paz no reino, mas rebelaram-se contra minha autoridade. Derrote os três para garantir a paz de Heindar.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'Traga os fragmentos que eles guardam. Preciso deles para alcançar meu objetivo final. Faça isso pelo reino de Heindar.',
            retratoClasse: 'rei',
            acaoFinal: 'marcar_rei_ordem'
        }
    ],
    rei_apos: [
        {
            orador: 'Rei Aldric IV',
            texto: 'Os guardiões já caíram, ou ainda estão de pé? Heindar não tem tempo para hesitação.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'Traga os três fragmentos do selo. É imprescindível que meu objetivo seja completado.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'Por Heindar.',
            retratoClasse: 'rei'
        }
    ],
    bibliotecario: [
        {
            orador: 'Bibliotecário Ordo',
            texto: 'A biblioteca está fechada por ordem real.',
            retratoClasse: 'npc'
        },
        {
            orador: 'Bibliotecário Ordo',
            texto: 'Trouxe algo para mim?',
            retratoClasse: 'npc',
            escolhas: [
                { texto: 'Entregar a nota', acao: 'pegar_chave' },
                { texto: 'Agora não', acao: 'fechar' }
            ]
        },
        {
            orador: 'Bibliotecário Ordo',
            texto: 'Conheço essa letra... A chave do Castelo Antigo está atrás dos registros de impostos. Pegue e finja que nunca me viu.',
            retratoClasse: 'npc'
        },
    ],
    bibliotecario_apos: [
        {
            orador: 'Bibliotecário Ordo',
            texto: 'A chave já está com você. Não perca.',
            retratoClasse: 'npc'
        }
    ],
    revelacao_rei: [
        {
            orador: 'Rei Aldric IV',
            texto: 'Então descobriram minha missão? Pouco importa. Meu plano é absoluto. É pelo bem de todos vocês.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'O rei antigo selou o mal ancestral que assola esta terra sem ter noção do poder que estava jogando fora. Eu devo controlar esse poder.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'É o meu destino.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Lia',
            texto: 'O senhor... condenou o reino! As pessoas estão morrendo, e a única coisa que pensa é em poder?',
            retratoClasse: 'curandeiro'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'É um pequeno preço que eu estou disposto a pagar. Com esse poder, posso manter meu reinado de pé por milênios.',
            retratoClasse: 'rei'
        },
        {
            orador: 'Rei Aldric IV',
            texto: 'Meu coração e minhas ações são totalmente puros. Todos eles pertencem ao Destino.',
            retratoClasse: 'rei',
            acaoFinal: 'iniciar_chefe_final'
        }
    ],
    // ================================ FINAL ================================
    final_epilogo: [
        {
            orador: 'O primeiro amanhecer',
            texto: 'Quando o sol finalmente nasce, Brumafria inteira sai para a rua. Ninguém fala nada.',
            retratoClasse: 'npc'
        },
        {
            orador: 'O primeiro amanhecer',
            texto: 'Um silêncio não só de luto pelos que se foram, mas também de esperança por um futuro melhor.',
            retratoClasse: 'npc'
        }
    ],
    // ================================ LORE ================================
    lore_vila: [
        {
            orador: 'Memória da brasa',
            texto: 'Brumafria foi construída sobre um poço. O poço foi tapado. Ninguém lembra por quem.',
            retratoClasse: 'npc'
        }
    ],
    lore_floresta: [
        {
            orador: 'Memória da brasa',
            texto: 'O Lenhador Oco não era um monstro. Era o guardião da floresta. Ele cortava apenas o que precisava. Depois veio a voz, e ele começou a cortar tudo.',
            retratoClasse: 'npc'
        }
    ],
    lore_pantano: [
        {
            orador: 'Memória da brasa',
            texto: 'A Lamentadora cantava para os afogados. A voz sob a terra transformou o canto em chamado. Agora ela canta para trazer mais.',
            retratoClasse: 'npc'
        }
    ],
    lore_fortaleza: [
        {
            orador: 'Memória da brasa',
            texto: 'A fortaleza foi erguida para proteger o castelo do abismo. O abismo estava do lado de dentro desde o começo.',
            retratoClasse: 'npc'
        }
    ],
    lore_ruinas: [
        {
            orador: 'Memória da brasa',
            texto: 'O castelo antigo caiu quando o Primeiro Juramento foi selado. As pedras não foram destruídas. Foram deixadas como aviso.',
            retratoClasse: 'npc'
        }
    ]
};
export function obterDialogo(id) {
    return DIALOGOS[id] ?? [
        {
            orador: 'Voz distante',
            texto: 'O vento leva as palavras embora.',
            retratoClasse: 'npc'
        }
    ];
}
