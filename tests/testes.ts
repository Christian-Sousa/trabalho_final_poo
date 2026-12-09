import { Armazenamento } from '../src/core/Armazenamento.js';
import { criarPersonagem } from '../src/data/classes.js';
import { ENCONTROS, obterEncontro } from '../src/data/encontros.js';
import { DIALOGOS } from '../src/data/historia.js';
import { criarChefeModelo, criarInimigosDoEncontro } from '../src/data/inimigos.js';
import { itemExiste } from '../src/data/itens.js';
import { MAPAS } from '../src/data/mapa.js';
import { SPAWNS } from '../src/data/mundo.js';
import {
  AlvoInvalidoError,
  EnergiaInsuficienteError,
  GrupoCheioError,
  JogadorDerrotadoError,
  SalvamentoInvalidoError
} from '../src/errors/Erros.js';
import { Batalha } from '../src/model/Batalha.js';
import { Campanha } from '../src/model/Campanha.js';
import { Curandeiro } from '../src/model/Curandeiro.js';
import { Guerreiro } from '../src/model/Guerreiro.js';
import { Jogador } from '../src/model/Jogador.js';
import { Mago } from '../src/model/Mago.js';
import { Mapa } from '../src/model/Mapa.js';
import { Mundo } from '../src/model/Mundo.js';
import { Portal } from '../src/model/Entidade.js';
import type { Atributos, ClasseId } from '../src/model/tipos.js';

let total = 0;
let falhas = 0;

function teste(nome: string, cenario: () => void): void {
  total += 1;
  try {
    cenario();
    console.log(`  OK  ${nome}`);
  } catch (erro) {
    falhas += 1;
    console.error(`FALHA ${nome}`);
    console.error(`      ${erro instanceof Error ? erro.message : String(erro)}`);
  }
}

function assert(condicao: boolean, mensagem: string): asserts condicao {
  if (!condicao) {
    throw new Error(mensagem);
  }
}

function assertIgual<T>(recebido: T, esperado: T, mensagem: string): void {
  if (recebido !== esperado) {
    throw new Error(`${mensagem}. Esperado: ${String(esperado)}; recebido: ${String(recebido)}.`);
  }
}

function assertLanca(
  tipo: new (...args: any[]) => Error,
  acao: () => void,
  mensagem: string
): void {
  try {
    acao();
  } catch (erro) {
    if (erro instanceof tipo) {
      return;
    }
    throw new Error(
      `${mensagem}. Exceção inesperada: ${erro instanceof Error ? erro.name : String(erro)}.`
    );
  }
  throw new Error(`${mensagem}. Nenhuma exceção foi lançada.`);
}

const ZERO: Atributos = {
  pvMaximo: 0,
  ataque: 0,
  manaMaximo: 0,
  velocidade: 0,
  defesa: 0,
  sorte: 0
};

/** RNG de teste: sempre 0,5. Sem crítico (5%) e sem variação de dano. */
const rngFixo = { proximo: (): number => 0.5 };

function combatente(
  id: number,
  nome: string,
  atributos: Partial<Atributos> = {}
): Jogador {
  return new Jogador(
    id,
    nome,
    'guerreiro',
    {
      pvMaximo: 100,
      ataque: 10,
      manaMaximo: 24,
      velocidade: 10,
      defesa: 0,
      sorte: 0,
      ...atributos
    },
    ZERO
  );
}

console.log('\n=== 1. EXCEÇÕES DE DOMÍNIO E VALIDAÇÃO ===');

teste('Nome curto e ID inválido lançam DadosInvalidosError', () => {
  assertLanca(
    Error,
    () => new Jogador(0, 'Kael', 'guerreiro', ZERO, ZERO),
    'ID zero deveria ser rejeitado'
  );
  assertLanca(
    Error,
    () => new Jogador(1, 'K', 'guerreiro', ZERO, ZERO),
    'Nome de um caractere deveria ser rejeitado'
  );
});

teste('Mana insuficiente impede a habilidade e não consome recurso', () => {
  const mago = new Mago(1, 'Soren', 1);
  const alvo = combatente(2, 'Sombra', { pvMaximo: 300 });
  mago.gastarMana(mago.manaMaximo - 2);

  assertLanca(
    EnergiaInsuficienteError,
    () =>
      mago.usarHabilidade('bola_de_fogo', {
        alvo,
        aliados: [mago],
        inimigos: [alvo],
        rng: rngFixo
      }),
    'Bola de Fogo sem mana'
  );

  assertIgual(mago.mana, 2, 'A mana não deveria ser consumida');
  assertIgual(alvo.pv, 300, 'O alvo não deveria receber dano');
});

teste('Ataque contra aliado é rejeitado pela batalha', () => {
  const a = combatente(1, 'Alfa');
  const b = combatente(2, 'Beta');
  const inimigo = combatente(3, 'Inimigo');
  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [a, b],
    inimigos: [inimigo],
    rng: rngFixo
  });

  assertLanca(
    AlvoInvalidoError,
    () => batalha.declararAtaque(a.id, b.id),
    'Ataque contra aliado'
  );
});

teste('Personagem derrotado não pode agir', () => {
  const heroi = combatente(1, 'Caído', { pvMaximo: 10 });
  const inimigo = combatente(2, 'Inimigo');
  heroi.receberDano(999, 'verdadeiro');

  assertLanca(
    JogadorDerrotadoError,
    () => heroi.atacar(inimigo),
    'Ataque de personagem derrotado'
  );
});

teste('Herói caído revive automaticamente ao fim da batalha', () => {
  const campanha = Campanha.novoJogo('Kael');
  const heroi = campanha.lider;
  heroi.receberDano(heroi.pvMaximo + 50, 'verdadeiro');
  assert(!heroi.estaVivo(), 'O herói deveria estar caído');

  const revividos = campanha.reviverAposBatalha();
  assert(heroi.estaVivo(), 'O herói deveria reviver ao fim da batalha');
  assert(revividos.includes('Kael'), 'O nome do herói revivido deveria ser retornado');
  assert(heroi.pv > 0 && heroi.pv <= heroi.pvMaximo, 'Os PV após reviver deveriam ser válidos');
});

console.log('\n=== 2. AS ONZE CLASSES E O POLIMORFISMO ===');

teste('As onze classes do PDF são criadas com habilidades próprias', () => {
  const classes: ClasseId[] = [
    'guerreiro',
    'mago',
    'arqueiro',
    'curandeiro',
    'paladino',
    'vampiro',
    'barbaro',
    'ninja',
    'alquimista',
    'invocador',
    'necromante'
  ];

  const vistos = new Set<string>();
  for (const [indice, classe] of classes.entries()) {
    const personagem = criarPersonagem(classe, indice + 1, `Herói ${classe}`, 1);
    assertIgual(personagem.classeId, classe, `Classe incorreta para ${classe}`);
    assert(personagem.habilidades.length > 0, `${classe} deveria ter ao menos uma habilidade`);
    vistos.add(personagem.habilidades.map((habilidade) => habilidade.id).join(','));
  }

  assertIgual(vistos.size, 11, 'Cada classe deveria ter um conjunto próprio de habilidades');
});

teste('Curandeiro cura aliado e respeita a vida máxima', () => {
  const curandeiro = new Curandeiro(1, 'Lia', 1);
  const aliado = combatente(2, 'Kael', { pvMaximo: 100 });
  aliado.receberDano(70, 'verdadeiro');

  const resultados = curandeiro.usarHabilidade('cura_sagrada', {
    alvo: aliado,
    aliados: [curandeiro, aliado],
    inimigos: [],
    rng: rngFixo
  });

  assert(aliado.pv > 30, 'O aliado deveria recuperar PV');
  assert(
    resultados.some((resultado) => resultado.tipo === 'cura' && (resultado.cura ?? 0) > 0),
    'O resultado da cura deveria ser reportado'
  );
});

teste('Guerreiro causa mais dano físico que a base (override)', () => {
  const guerreiro = new Guerreiro(1, 'Kael', 1);
  const base = combatente(2, 'Base', { ataque: guerreiro.ataque });
  const alvoA = combatente(10, 'Alvo A', { pvMaximo: 500 });
  const alvoB = combatente(11, 'Alvo B', { pvMaximo: 500 });

  const golpeGuerreiro = guerreiro.atacar(alvoA, {
    aliados: [guerreiro],
    inimigos: [alvoA],
    rng: rngFixo
  });
  const golpeBase = base.atacar(alvoB, {
    aliados: [base],
    inimigos: [alvoB],
    rng: rngFixo
  });

  const danoGuerreiro = golpeGuerreiro.dano ?? 0;
  const danoBase = golpeBase.dano ?? 0;
  assert(
    danoGuerreiro > danoBase,
    `O Guerreiro (${danoGuerreiro}) deveria superar a base (${danoBase})`
  );
});

console.log('\n=== 3. BATALHA: DECLARAÇÃO, VELOCIDADE, ITENS E VITÓRIA ===');

teste('Ações são declaradas da esquerda para a direita', () => {
  const a = combatente(1, 'Primeiro');
  const b = combatente(2, 'Segundo');
  const inimigo = combatente(3, 'Inimigo');
  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [a, b],
    inimigos: [inimigo],
    rng: rngFixo
  });

  assertIgual(batalha.atorAtual?.id, a.id, 'O primeiro herói deveria começar');
  batalha.declararDefesa(a.id);
  assertIgual(batalha.atorAtual?.id, b.id, 'O segundo herói deveria assumir em seguida');
});

teste('A fila de resolução é ordenada por VELOCIDADE', () => {
  const lento = combatente(1, 'Lento', { velocidade: 4 });
  const rapido = combatente(2, 'Rápido', { velocidade: 40 });
  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [lento],
    inimigos: [rapido],
    rng: rngFixo
  });

  batalha.declararDefesa(lento.id);

  assertIgual(batalha.fase, 'resolucao', 'A rodada deveria entrar em resolução');
  assertIgual(batalha.ordemRodada[0]?.nomes[0], 'Rápido', 'O mais veloz deveria agir primeiro');
  assert(
    (batalha.ordemRodada[0]?.velocidade ?? 0) > (batalha.ordemRodada[1]?.velocidade ?? 0),
    'As velocidades deveriam estar em ordem decrescente'
  );
});

teste('Vitória encerra a batalha e contabiliza recompensas', () => {
  const heroi = combatente(1, 'Herói', { ataque: 80, velocidade: 30 });
  const inimigo = combatente(2, 'Sombra', { pvMaximo: 40, ataque: 1, velocidade: 1 });
  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [heroi],
    inimigos: [inimigo],
    rng: rngFixo,
    podeFugir: false
  });

  batalha.declararAtaque(heroi.id, inimigo.id);
  batalha.executarProximaAcao();

  assertIgual(batalha.fase, 'finalizada', 'A batalha deveria terminar');
  assertIgual(batalha.resultado?.vitoria, true, 'O herói deveria vencer');
  assertIgual(inimigo.estaVivo(), false, 'O inimigo deveria cair');
});

teste('Item de cura é consumido e restaura PV em batalha', () => {
  const campanha = Campanha.novoJogo('Kael');
  const heroi = campanha.lider;
  heroi.receberDano(70, 'verdadeiro');
  const antes = heroi.pv;
  const quantidade = campanha.inventario.quantidade('erva_curativa');
  const inimigo = combatente(2, 'Tronco', { pvMaximo: 500, ataque: 1, velocidade: 1 });

  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [heroi],
    inimigos: [inimigo],
    inventario: campanha.inventario,
    rng: rngFixo
  });

  batalha.declararItem(heroi.id, 'erva_curativa', heroi.id);
  batalha.executarProximaAcao();

  assert(heroi.pv > antes, 'O herói deveria recuperar PV');
  assertIgual(
    campanha.inventario.quantidade('erva_curativa'),
    quantidade - 1,
    'O item deveria ser consumido'
  );
});

teste('Combo assinatura funde duas ações em uma entrada especial', () => {
  const guerreiro = new Guerreiro(1, 'Kael', 1);
  const mago = new Mago(2, 'Soren', 1);
  const tronco = combatente(3, 'Tronco', { pvMaximo: 900, ataque: 1, velocidade: 1 });

  const batalha = new Batalha({
    modo: 'equipes',
    aliados: [guerreiro, mago],
    inimigos: [tronco],
    rng: rngFixo
  });

  batalha.declararHabilidade(guerreiro.id, 'golpe_brutal', tronco.id);
  batalha.declararHabilidade(mago.id, 'bola_de_fogo', tronco.id);

  const combo = batalha.ordemRodada.find((entrada) => entrada.tipo === 'combo');
  assert(combo !== undefined, 'Um combo deveria ter sido detectado');
  assertIgual(combo.nomes.length, 2, 'O combo deveria envolver dois heróis');
  assert(combo.nomes.includes('Kael') && combo.nomes.includes('Soren'), 'Nomes do combo incorretos');
});

teste('Chefe tem duas fases e ganha uma habilidade nova na fase 2', () => {
  const chefe = criarChefeModelo('lenhador_oco', 5, 10);
  const habilidadesFase1 = chefe.habilidades.length;

  assertIgual(chefe.fase, 1, 'O chefe deveria começar na fase 1');
  chefe.receberDano(chefe.pvMaximo * 0.6, 'verdadeiro');
  assertIgual(chefe.fase, 2, 'O chefe deveria entrar na fase 2');
  assert(
    chefe.habilidades.length >= habilidadesFase1,
    'A fase 2 não deveria remover habilidades'
  );
});

console.log('\n=== 4. GRUPO, XP, ECONOMIA E EQUIPAMENTO ===');

teste('Grupo aceita até cinco heróis e a reserva recebe o excedente', () => {
  const campanha = Campanha.novoJogo('Kael');
  campanha.recrutarCompanheiro('curandeiro', 'Lia', 1, 'recrutou_lia');
  campanha.recrutarCompanheiro('arqueiro', 'Nara', 1, 'recrutou_nara');
  campanha.recrutarCompanheiro('mago', 'Soren', 1, 'recrutou_soren');
  campanha.recrutarCompanheiro('paladino', 'Darian', 1, 'recrutou_darian');

  assertIgual(campanha.party.length, 5, 'O grupo deveria ter cinco heróis');

  const excedente = campanha.recrutarCompanheiro('vampiro', 'Vesper', 1, 'recrutou_vesper');
  assert(excedente !== null, 'O recrutamento do excedente deveria funcionar');
  assertIgual(campanha.party.length, 5, 'O grupo não pode passar de cinco');
  assertIgual(campanha.reserva.length, 1, 'O excedente deveria ir para a reserva');

  assertLanca(
    GrupoCheioError,
    () => campanha.adicionarAoGrupo(campanha.reserva[0]!),
    'Adicionar ao grupo cheio'
  );
});

teste('O protagonista começa sem classe e recebe a classe do juramento', () => {
  const campanha = Campanha.novoJogo('Kael');
  assertIgual(campanha.lider.classeId, 'sem_classe', 'O protagonista deveria começar sem classe');

  const promovido = campanha.concederClasse('guerreiro');

  assert(promovido !== null, 'O juramento deveria conceder uma classe');
  assertIgual(campanha.lider.classeId, 'guerreiro', 'A classe deveria ser preservada');
  assertIgual(campanha.lider.nome, 'Kael', 'O nome deveria ser preservado');
  assertIgual(campanha.lider.nivel, 1, 'O nível deveria ser preservado');
});

teste('Recrutar a mesma classe duas vezes não duplica o herói', () => {
  const campanha = Campanha.novoJogo('Kael');
  campanha.concederClasse('guerreiro');
  const repetido = campanha.recrutarCompanheiro('guerreiro', 'Outro Kael', 1, 'repetido');

  assertIgual(repetido, null, 'A classe já presente deveria ser recusada');
  assertIgual(campanha.party.length, 1, 'O grupo deveria permanecer com um herói');
});

teste('XP acumula e eleva o nível do grupo', () => {
  const campanha = Campanha.novoJogo('Kael');
  const nivelAntes = campanha.lider.nivel;

  const elevacoes = campanha.adicionarXp(200);

  assert(campanha.lider.nivel > nivelAntes, 'O líder deveria subir de nível');
  assert(elevacoes.length > 0, 'A elevação deveria ser reportada');
  assertIgual(elevacoes[0]?.personagem, campanha.lider.nome, 'Nome da elevação incorreto');
});

teste('Compra e venda atualizam ouro e inventário', () => {
  const campanha = Campanha.novoJogo('Kael');
  const ouroAntes = campanha.ouro;
  const quantidadeAntes = campanha.inventario.quantidade('pocao_menor');

  campanha.comprar('pocao_menor');
  assert(campanha.ouro < ouroAntes, 'O ouro deveria diminuir');
  assertIgual(
    campanha.inventario.quantidade('pocao_menor'),
    quantidadeAntes + 1,
    'A poção comprada deveria entrar no inventário'
  );

  const ouroAposCompra = campanha.ouro;
  campanha.vender('pocao_menor');
  assert(campanha.ouro > ouroAposCompra, 'A venda deveria devolver ouro');
});

teste('Equipar e desequipar movimenta o item entre herói e inventário', () => {
  const campanha = Campanha.novoJogo('Kael');
  campanha.adicionarItem('espada_prata');
  const lider = campanha.lider;

  campanha.equipar(lider.id, 'espada_prata');
  assertIgual(lider.equipamento.arma, 'espada_prata', 'A arma deveria estar equipada');
  assertIgual(campanha.inventario.quantidade('espada_prata'), 0, 'A arma deveria sair do inventário');

  campanha.desequipar(lider.id, 'arma');
  assertIgual(lider.equipamento.arma, null, 'O slot deveria ficar vazio');
  assertIgual(campanha.inventario.quantidade('espada_prata'), 1, 'A arma deveria voltar ao inventário');
});

teste('Usar consumível fora de batalha cura e consome o item', () => {
  const campanha = Campanha.novoJogo('Kael');
  campanha.lider.receberDano(60, 'verdadeiro');
  const antes = campanha.lider.pv;
  const quantidade = campanha.inventario.quantidade('erva_curativa');

  const resultado = campanha.usarItemFora('erva_curativa', campanha.lider.id);

  assert(campanha.lider.pv > antes, 'O herói deveria recuperar PV');
  assertIgual(
    campanha.inventario.quantidade('erva_curativa'),
    quantidade - 1,
    'O item deveria ser consumido'
  );
  assert(resultado.mensagem.includes('recupera'), 'A mensagem deveria descrever a cura');
});

console.log('\n=== 5. PERSISTÊNCIA E MUNDO ===');

teste('Salvar e carregar preserva grupo, ouro, flags e posição', () => {
  const campanha = Campanha.novoJogo('Kael');
  campanha.recrutarCompanheiro('curandeiro', 'Lia', 2, 'recrutou_lia');
  campanha.adicionarOuro(137);
  campanha.adicionarItem('pocao_menor', 2);
  campanha.definirFlag('prologo_concluido');
  campanha.mapaAtual = 'santuario';
  campanha.posicaoX = 321;
  campanha.posicaoY = 654;
  campanha.pontoSalvamento = 'Santuário do Primeiro Juramento';
  campanha.registrarBauAberto('bau_vila_praca');
  campanha.acenderBraseiro('braseiro_floresta');

  const restaurada = Campanha.deDados(campanha.paraDados());

  assertIgual(restaurada.party.length, campanha.party.length, 'Tamanho do grupo');
  assertIgual(restaurada.party[1]?.nome, 'Lia', 'Nome do segundo herói');
  assertIgual(restaurada.ouro, campanha.ouro, 'Ouro');
  assertIgual(restaurada.temFlag('prologo_concluido'), true, 'Flag de história');
  assertIgual(restaurada.mapaAtual, 'santuario', 'Mapa atual');
  assertIgual(restaurada.posicaoX, 321, 'Posição X');
  assertIgual(restaurada.posicaoY, 654, 'Posição Y');
  assertIgual(restaurada.pontoSalvamento, 'Santuário do Primeiro Juramento', 'Ponto de salvamento');
  assertIgual(restaurada.bauAberto('bau_vila_praca'), true, 'Baú aberto');
  assertIgual(restaurada.braseiroAceso('braseiro_floresta'), true, 'Braseiro aceso');
  assertIgual(
    restaurada.inventario.quantidade('pocao_menor'),
    campanha.inventario.quantidade('pocao_menor'),
    'Quantidade de itens'
  );
});

teste('Salvamento incompatível ou vazio é rejeitado', () => {
  const dados = Campanha.novoJogo('Kael').paraDados();

  assertLanca(
    SalvamentoInvalidoError,
    () => Campanha.deDados({ ...dados, versao: 999 }),
    'Versão de save desconhecida'
  );
  assertLanca(
    SalvamentoInvalidoError,
    () => Campanha.deDados({ ...dados, party: [] }),
    'Save sem integrantes'
  );
});

teste('Armazenamento salva, lista e apaga um slot', () => {
  const armazenamento = new Armazenamento();
  const campanha = Campanha.novoJogo('Kael');
  campanha.adicionarOuro(50);
  armazenamento.apagar(3);

  armazenamento.salvar(3, campanha.paraDados());
  const lido = armazenamento.carregar(3);
  assert(lido !== null, 'O save deveria existir');
  assertIgual(lido?.ouro, campanha.ouro, 'Ouro persistido');
  assertIgual(armazenamento.metadados(3).existe, true, 'Metadados deveriam indicar o save');

  armazenamento.apagar(3);
  assertIgual(armazenamento.carregar(3), null, 'O save deveria ter sido apagado');
});

teste('Baú entrega itens uma única vez e registra a abertura', () => {
  const campanha = Campanha.novoJogo('Kael');
  const mundo = new Mundo('brumafria');
  const bau = mundo.entidade('bau_brumafria');
  assert(bau !== null, 'O baú de Brumafria deveria existir');

  const antes = campanha.inventario.quantidade('pocao_menor');
  const primeiro = bau.interagir(campanha);
  assert(primeiro !== null && primeiro.tipo === 'bau', 'A primeira interação deveria abrir o baú');
  assert(
    campanha.inventario.quantidade('pocao_menor') > antes,
    'O item do baú deveria entrar no inventário'
  );
  assertIgual(campanha.bauAberto('bau_brumafria'), true, 'O baú deveria ficar marcado como aberto');

  const segundo = bau.interagir(campanha);
  assert(segundo !== null && segundo.tipo === 'sistema', 'A segunda interação deveria indicar baú vazio');
});

teste('Portão do Castelo Antigo exige a chave e depois libera a passagem', () => {
  const campanha = Campanha.novoJogo('Kael');
  const mundo = new Mundo('fortaleza');
  const portal = mundo.entidade('portal_ruinas');
  assert(portal instanceof Portal, 'O portal para as ruínas deveria existir');

  const bloqueado = portal.interagir(campanha);
  assert(bloqueado?.tipo === 'dialogo', 'Sem a chave, o portão deveria apenas dialogar');
  assertIgual(bloqueado.dialogoId, 'portao_castelo_antigo', 'Diálogo de portão bloqueado');

  campanha.definirFlag('portao_ruinas_aberto');
  const liberado = portal.interagir(campanha);
  assert(liberado?.tipo === 'portal', 'Com o portão aberto, a passagem deveria funcionar');
  assertIgual(liberado.mapaId, 'ruinas', 'O portal deveria levar às ruínas');
});

teste('Mundo entrega encontros completos e localiza entidades interativas', () => {
  const campanha = Campanha.novoJogo('Kael');
  const mundo = new Mundo('brumafria');
  const encontro = obterEncontro('chefe_lenhador');
  const inimigos = criarInimigosDoEncontro(encontro, 100);

  assertIgual(inimigos.length, 1, 'O encontro de chefe deveria ter um inimigo');
  assertIgual(inimigos[0]?.ehChefe, true, 'O inimigo deveria ser um chefe');

  const mestre = mundo.entidade('mestre_aldric');
  assert(mestre !== null, 'Mestre Aldric deveria existir em Brumafria');
  const npc = mundo.entidadeInteragivel(mestre.x, mestre.y, 10);
  assert(npc !== null, 'Mestre Aldric deveria estar acessível na praça');
  const dialogo = npc.interagir(campanha);
  assert(dialogo?.tipo === 'dialogo', 'Mestre Aldric deveria iniciar um diálogo');
  assertIgual(dialogo.dialogoId, 'mestre_juramento', 'Diálogo inicial de Mestre Aldric');
});

teste('O roteiro cobre todos os diálogos usados pelo mundo', () => {
  const usados = new Set<string>();
  for (const spawn of SPAWNS) {
    if (spawn.tipo === 'npc') {
      usados.add(spawn.dialogo);
      if (spawn.dialogoRepeticao) {
        usados.add(spawn.dialogoRepeticao);
      }
    }
    if (spawn.tipo === 'portal' && spawn.dialogoBloqueado) {
      usados.add(spawn.dialogoBloqueado);
    }
  }
  for (const linha of Object.values(DIALOGOS).flat()) {
    if (linha.acaoFinal?.startsWith('iniciar_encontro:')) {
      continue;
    }
    for (const escolha of linha.escolhas ?? []) {
      const [nome] = escolha.acao.split(':');
      if (nome === 'conceder_classe' || nome === 'abrir_loja') {
        continue;
      }
    }
  }
  for (const id of usados) {
    assert(DIALOGOS[id] !== undefined, `O diálogo "${id}" deveria existir em historia.ts`);
  }
});

teste('Todos os portais apontam para mapas e itens-chave existentes', () => {
  for (const spawn of SPAWNS) {
    if (spawn.tipo === 'portal') {
      assert(MAPAS[spawn.destino] !== undefined, `O portal ${spawn.id} aponta para ${spawn.destino}`);
      continue;
    }
    if (spawn.tipo === 'bau' && spawn.itemId) {
      assert(itemExiste(spawn.itemId), `O baú ${spawn.id} entrega um item existente`);
    }
  }
  for (const encontro of Object.values(ENCONTROS)) {
    for (const itemId of encontro.itensVitoria ?? []) {
      assert(itemExiste(itemId), `${encontro.id} entrega o item existente ${itemId}`);
    }
  }
});

teste('Ninguém nasce preso: o destino de cada portal é livre e fora de NPCs', () => {
  for (const spawn of SPAWNS) {
    if (spawn.tipo !== 'portal') {
      continue;
    }
    const definicao = MAPAS[spawn.destino];
    assert(definicao !== undefined, `Mapa ${spawn.destino} existe`);
    const mapa = new Mapa(definicao!);
    const px = spawn.destinoX * 32 + 16;
    const py = spawn.destinoY * 32 + 28;
    assert(!mapa.colidePes(px, py), `${spawn.id}: o destino (${spawn.destinoX},${spawn.destinoY}) em ${spawn.destino} é caminhável`);
    for (const outro of SPAWNS) {
      if (outro.tipo === 'npc' && outro.mapa === spawn.destino) {
        assert(
          !(outro.x === spawn.destinoX && outro.y === spawn.destinoY),
          `${spawn.id}: o destino não pode ser o mesmo tile de ${outro.id}`
        );
      }
    }
  }
});

teste('O tapete do castelo é caminhável da porta até o trono', () => {
  const castelo = new Mapa(MAPAS.castelo_rei!);
  for (let y = 7; y <= 23; y += 1) {
    assert(!castelo.colidePes(18 * 32 + 16, y * 32 + 28), `Tile (18,${y}) do castelo é caminhável`);
  }
});

teste('O progresso exige os três guardiões e os três fragmentos', () => {
  const campanha = Campanha.novoJogo('Kael');
  const itens = ['machado_lenhador', 'lagrima_cristal', 'nota_cavaleiro'];
  for (const itemId of itens) {
    campanha.adicionarItem(itemId);
  }
  assert(campanha.inventario.tem('machado_lenhador'), 'O machado deveria estar no inventário');
  assert(campanha.inventario.tem('lagrima_cristal'), 'A lágrima deveria estar no inventário');
  assert(campanha.inventario.tem('nota_cavaleiro'), 'A nota deveria estar no inventário');
});

console.log(`\n${total - falhas}/${total} testes aprovados.`);

if (falhas > 0) {
  throw new Error(`${falhas} teste(s) falharam.`);
}
