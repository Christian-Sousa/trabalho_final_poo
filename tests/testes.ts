import {
  BatalhaInvalidaError,
  EnergiaInsuficienteError,
  JogadorDerrotadoError,
  JogadorDuplicadoError,
  JogadorNaoEncontradoError
} from '../src/errors/Erros.js';
import { Arqueiro } from '../src/model/Arqueiro.js';
import { Batalha } from '../src/model/Batalha.js';
import { Boss } from '../src/model/Boss.js';
import { Curandeiro } from '../src/model/Curandeiro.js';
import { Equipe } from '../src/model/Equipe.js';
import { Guerreiro } from '../src/model/Guerreiro.js';
import { Jogador } from '../src/model/Jogador.js';
import { Jogo } from '../src/model/Jogo.js';
import { Mago } from '../src/model/Mago.js';
import { Tanque } from '../src/model/Tanque.js';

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

function criarEquipeUnitaria(id: number, jogador: Jogador): Equipe {
  return new Equipe(id, jogador.nome, [jogador]);
}

function criarDuelo(jogadorA: Jogador, jogadorB: Jogador): Batalha {
  return new Batalha(
    'duelo',
    criarEquipeUnitaria(0, jogadorA),
    criarEquipeUnitaria(1, jogadorB)
  );
}

console.log('\n=== TESTES: PERSONAGENS E HABILIDADES ===');

teste('Criação de personagem e atributos básicos', () => {
  const guerreiro = new Guerreiro(1, 'Aldric', 120, 20, 8);

  assertIgual(guerreiro.id, 1, 'ID incorreto');
  assertIgual(guerreiro.nome, 'Aldric', 'Nome incorreto');
  assertIgual(guerreiro.vida, 120, 'Vida inicial incorreta');
  assertIgual(guerreiro.vidaMaxima, 120, 'Vida máxima incorreta');
  assertIgual(guerreiro.forcaAtaque, 20, 'Ataque incorreto');
  assertIgual(guerreiro.classe, 'Guerreiro', 'Classe incorreta');
  assertIgual(guerreiro.habilidades.length, 1, 'Habilidade do guerreiro ausente');
  assert(guerreiro.estaVivo(), 'O guerreiro deveria iniciar vivo');
});

teste('Dano e cura respeitam os limites de vida', () => {
  const jogador = new Jogador(1, 'Aprendiz', 100, 10);

  const dano = jogador.receberDano(150);
  assertIgual(dano.danoRecebido, 100, 'O dano não foi limitado à vida atual');
  assertIgual(jogador.vida, 0, 'A vida deveria chegar a zero');
  assert(!jogador.estaVivo(), 'O jogador deveria estar derrotado');

  const curado = jogador.recuperarVida(999);
  assertIgual(curado, 0, 'Personagem derrotado não deve ser curado');
});

teste('Ataque comum aplica o dano e retorna o resultado', () => {
  const atacante = new Jogador(1, 'Atacante', 100, 20);
  const defensor = new Jogador(2, 'Defensor', 100, 10);
  const resultado = atacante.atacar(defensor);

  assertIgual(defensor.vida, 80, 'Vida do defensor após o ataque');
  assertIgual(resultado.dano, 20, 'Dano reportado');
  assertIgual(resultado.alvo, 'Defensor', 'Alvo reportado');
});

teste('Guerreiro aplica bônus adicional na sobrescrita de atacar', () => {
  const guerreiro = new Guerreiro(1, 'Bronn', 130, 20, 8);
  const alvo = new Jogador(2, 'Alvo', 200, 10);
  const resultado = guerreiro.atacar(alvo);

  assertIgual(alvo.vida, 172, 'Dano total do guerreiro (20 + 8)');
  assertIgual(resultado.dano, 28, 'Resultado consolidado do golpe');
});

teste('Mago consome mana no ataque mágico', () => {
  const mago = new Mago(1, 'Lyra', 90, 15, 100);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  mago.atacar(alvo);

  assertIgual(alvo.vida, 170, 'O ataque mágico deveria causar 30');
  assertIgual(mago.mana, 90, 'O ataque mágico deveria consumir 10 de mana');
});

teste('Mago recupera mana e não ultrapassa o máximo', () => {
  const mago = new Mago(1, 'Lyra', 90, 15, 90, 100);

  const recuperado = mago.recuperarMana(50);

  assertIgual(recuperado, 10, 'Mana efetivamente recuperada');
  assertIgual(mago.mana, 100, 'Mana limitada ao máximo');
});

teste('Mago lança Bola de Fogo consumindo mana', () => {
  const mago = new Mago(1, 'Lyra', 90, 15, 100);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  const resultados = mago.usarHabilidade('bola_de_fogo', {
    alvo,
    aliados: [mago],
    inimigos: [alvo]
  });

  assertIgual(mago.mana, 75, 'Custo da Bola de Fogo');
  assertIgual(alvo.vida, 164, 'Dano da Bola de Fogo (15 x 2,4)');
  assertIgual(resultados.length, 1, 'Quantidade de resultados');
});

teste('Mago não usa habilidade sem mana suficiente', () => {
  const mago = new Mago(1, 'Lyra', 90, 15, 10);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  assertLanca(
    EnergiaInsuficienteError,
    () =>
      mago.usarHabilidade('bola_de_fogo', {
        alvo,
        aliados: [mago],
        inimigos: [alvo]
      }),
    'Bola de Fogo sem mana'
  );

  assertIgual(mago.mana, 10, 'A mana não deve ser consumida em uma ação inválida');
  assertIgual(alvo.vida, 200, 'O alvo não deve receber dano em uma ação inválida');
});

teste('Mago recupera mana com Meditar', () => {
  const mago = new Mago(1, 'Lyra', 90, 15, 40, 100);

  const resultados = mago.usarHabilidade('meditar', {
    aliados: [mago],
    inimigos: []
  });

  assertIgual(mago.mana, 75, 'Mana após meditar');
  assertIgual(resultados[0]?.recursoRecuperado, 35, 'Recurso recuperado reportado');
});

teste('Arqueiro causa crítico quando o sorteio permite', () => {
  const arqueiro = new Arqueiro(1, 'Kael', 100, 20, 1);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  const resultado = arqueiro.atacar(alvo);

  assertIgual(resultado.critico, true, 'O ataque deveria ser crítico');
  assertIgual(alvo.vida, 165, 'Dano crítico (20 x 1,75)');
});

teste('Arqueiro não causa crítico quando a chance é zero', () => {
  const arqueiro = new Arqueiro(1, 'Kael', 100, 20, 0);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  const resultado = arqueiro.atacar(alvo);

  assertIgual(resultado.critico, false, 'O ataque não deveria ser crítico');
  assertIgual(alvo.vida, 180, 'Dano normal do arqueiro');
});

teste('Flecha Certeira garante crítico e consome energia', () => {
  const arqueiro = new Arqueiro(1, 'Kael', 100, 20, 0);
  const alvo = new Jogador(2, 'Alvo', 200, 10);

  const resultados = arqueiro.usarHabilidade('flecha_certeira', {
    alvo,
    aliados: [arqueiro],
    inimigos: [alvo]
  });

  assertIgual(alvo.vida, 165, 'Dano da flecha certeira');
  assertIgual(arqueiro.energia, 75, 'Custo de energia da flecha');
  assertIgual(resultados[0]?.critico, true, 'A habilidade deveria ser crítica');
});

teste('Curandeiro cura aliados respeitando a vida máxima', () => {
  const curandeiro = new Curandeiro(1, 'Seraphine', 100, 12, 35);
  const aliado = new Jogador(2, 'Aliado', 100, 10);

  aliado.receberDano(90);
  const curado = curandeiro.curar(aliado);

  assertIgual(aliado.vida, 45, 'Vida após receber 35 de cura');
  assertIgual(curado, 35, 'Cura efetivamente aplicada');

  aliado.recuperarVida(50);
  const curaExcedente = curandeiro.curar(aliado);

  assertIgual(aliado.vida, 100, 'A cura não pode ultrapassar a vida máxima');
  assertIgual(curaExcedente, 5, 'Somente o espaço restante deve ser curado');
});

teste('Curandeiro não cura personagem derrotado', () => {
  const curandeiro = new Curandeiro(1, 'Seraphine', 100, 12, 35);
  const aliado = new Jogador(2, 'Aliado', 100, 10);

  aliado.receberDano(100);

  assertLanca(
    JogadorDerrotadoError,
    () => curandeiro.curar(aliado),
    'Cura em personagem derrotado'
  );
});

teste('Tanque reduz o dano recebido pela resistência', () => {
  const tanque = new Tanque(1, 'Brann', 200, 14, 0.35);

  const resultado = tanque.receberDano(100);

  assertIgual(resultado.danoRecebido, 65, 'Dano efetivo após 35% de resistência');
  assertIgual(resultado.danoAbsorvido, 35, 'Dano absorvido pela resistência');
  assertIgual(tanque.vida, 135, 'Vida após o ataque');
});

console.log('\n=== TESTES: EXCEÇÕES E JOGADOR ===');

teste('Jogador derrotado não pode atacar', () => {
  const jogador = new Jogador(1, 'Caído', 50, 10);
  const alvo = new Jogador(2, 'Alvo', 50, 10);
  jogador.receberDano(50);

  assertLanca(
    JogadorDerrotadoError,
    () => jogador.atacar(alvo),
    'Ataque de personagem derrotado'
  );
});

teste('Mago e Arqueiro derrotados não podem atacar', () => {
  const alvo = new Jogador(9, 'Alvo', 100, 10);
  const mago = new Mago(1, 'Mago Caído', 50, 15, 100);
  const arqueiro = new Arqueiro(2, 'Arqueiro Caído', 50, 15, 0);

  mago.receberDano(50);
  arqueiro.receberDano(50);

  assertLanca(
    JogadorDerrotadoError,
    () => mago.atacar(alvo),
    'Ataque de Mago derrotado'
  );

  assertLanca(
    JogadorDerrotadoError,
    () => arqueiro.atacar(alvo),
    'Ataque de Arqueiro derrotado'
  );

  assertIgual(alvo.vida, 100, 'O alvo não deve receber dano de atacante derrotado');
  assertIgual(mago.mana, 100, 'A mana não deve ser consumida por atacante derrotado');
});

teste('Personagem derrotado não pode usar habilidade', () => {
  const alvo = new Jogador(9, 'Alvo', 100, 10);
  const mago = new Mago(1, 'Mago Caído', 50, 15, 100);

  mago.receberDano(50);

  assertLanca(
    JogadorDerrotadoError,
    () =>
      mago.usarHabilidade('bola_de_fogo', {
        alvo,
        aliados: [mago],
        inimigos: [alvo]
      }),
    'Habilidade de personagem derrotado'
  );

  assertIgual(mago.mana, 100, 'A mana não deve ser consumida por personagem derrotado');
  assertIgual(alvo.vida, 100, 'O alvo não deve receber dano de personagem derrotado');
});

console.log('\n=== TESTES: EQUIPES E JOGO ===');

teste('Equipe adiciona, consulta, remove e verifica integrantes vivos', () => {
  const a = new Jogador(1, 'Ana', 100, 10);
  const b = new Jogador(2, 'Beto', 100, 10);
  const equipe = new Equipe(1, 'Teste', [a]);

  equipe.adicionar(b);
  assertIgual(equipe.tamanho, 2, 'Tamanho após adicionar');
  assertIgual(equipe.consultar(2)?.nome, 'Beto', 'Consulta de integrante');
  assertIgual(equipe.integrantesVivos().length, 2, 'Integrantes vivos');

  b.receberDano(100);
  assertIgual(equipe.integrantesVivos().length, 1, 'Vivos após derrotar B');
  assert(!equipe.foiDerrotada(), 'A equipe ainda possui A vivo');

  equipe.remover(1);
  assert(equipe.foiDerrotada(), 'A equipe deve estar derrotada sem vivos');

  assertLanca(
    JogadorNaoEncontradoError,
    () => equipe.remover(99),
    'Remoção de integrante inexistente'
  );
});

teste('Equipe impede integrantes duplicados', () => {
  const a = new Jogador(1, 'Ana', 100, 10);
  const equipe = new Equipe(1, 'Teste', [a]);

  assertLanca(
    JogadorDuplicadoError,
    () => equipe.adicionar(a),
    'Integrante duplicado'
  );
});

teste('Jogo cadastra, consulta, exclui e detecta ID duplicado', () => {
  const jogo = new Jogo();
  const a = jogo.cadastrarPersonagem({ nome: 'Aria', tipo: 'Arqueiro' });
  const b = jogo.cadastrarPersonagem({ nome: 'Borin', tipo: 'Tanque' });

  assertIgual(a.id, 1, 'Primeiro ID automático');
  assertIgual(b.id, 2, 'Segundo ID automático');
  assertIgual(jogo.consultarPersonagem(2).nome, 'Borin', 'Consulta por ID');

  assertLanca(
    JogadorNaoEncontradoError,
    () => jogo.consultarPersonagem(999),
    'Consulta de personagem inexistente'
  );

  assertLanca(
    JogadorDuplicadoError,
    () =>
      jogo.cadastrarPersonagem({
        id: a.id,
        nome: 'Duplicado',
        tipo: 'Guerreiro'
      }),
    'Cadastro com ID duplicado'
  );

  jogo.excluirPersonagem(b.id);
  assertIgual(jogo.listarPersonagens().length, 1, 'Personagens após exclusão');
  assertLanca(
    JogadorNaoEncontradoError,
    () => jogo.consultarPersonagem(b.id),
    'Consulta após exclusão'
  );
});

teste('Jogo cria equipe, detecta duplicidade e remove integrante excluído', () => {
  const jogo = new Jogo();
  const a = jogo.cadastrarPersonagem({ nome: 'Aria', tipo: 'Arqueiro' });
  const b = jogo.cadastrarPersonagem({ nome: 'Borin', tipo: 'Tanque' });
  const equipe = jogo.criarEquipe('Lâminas', [a.id, b.id]);

  assertIgual(equipe.tamanho, 2, 'Equipe criada com dois integrantes');
  assertLanca(
    JogadorDuplicadoError,
    () => jogo.criarEquipe('Inválida', [a.id, a.id]),
    'Integrante repetido na criação de equipe'
  );

  jogo.excluirPersonagem(a.id);
  assertIgual(jogo.consultarEquipe(equipe.id).tamanho, 1, 'Integrante removido da equipe');
});

console.log('\n=== TESTES: BATALHAS E TURNOS ===');

teste('Duelo termina quando um personagem é derrotado', () => {
  const heroi = new Jogador(1, 'Herói', 100, 200);
  const rival = new Jogador(2, 'Rival', 50, 10);
  const batalha = criarDuelo(heroi, rival);

  batalha.executarAcao(heroi.id, 'ataque', rival.id);

  assert(!batalha.ativa, 'A batalha deveria ter terminado');
  assertIgual(batalha.vencedor?.nome, 'Herói', 'Vencedor do duelo');
  assertIgual(batalha.resultado?.derrotado, 'Rival', 'Derrotado do duelo');
  assert(batalha.historico.length > 0, 'O histórico deve registrar a ação');
});

teste('Pontos de ação são consumidos e o turno passa para a IA', () => {
  const heroi = new Jogador(1, 'Herói', 100, 1);
  const rival = new Jogador(2, 'Rival', 500, 1);
  const batalha = criarDuelo(heroi, rival);

  assertIgual(batalha.pontosAcaoRestantes, 3, 'Pontos iniciais');

  batalha.executarAcao(heroi.id, 'ataque', rival.id);
  assertIgual(batalha.pontosAcaoRestantes, 2, 'Pontos após uma ação');

  batalha.executarAcao(heroi.id, 'ataque', rival.id);
  assertIgual(batalha.pontosAcaoRestantes, 1, 'Pontos após duas ações');

  batalha.executarAcao(heroi.id, 'ataque', rival.id);
  assert(batalha.turnoDaIA, 'O turno deveria passar para a IA');
  assertIgual(batalha.pontosAcaoRestantes, 3, 'A IA inicia com três pontos');
});

teste('Encerrar turno antecipadamente passa a vez sem ação', () => {
  const heroi = new Jogador(1, 'Herói', 100, 10);
  const rival = new Jogador(2, 'Rival', 100, 10);
  const batalha = criarDuelo(heroi, rival);

  batalha.passarVez();

  assert(batalha.turnoDaIA, 'A IA deveria assumir o turno');
  assertIgual(batalha.pontosAcaoRestantes, 3, 'A IA recebe três pontos');
  assertIgual(batalha.historico.length, 0, 'Nenhuma ação foi registrada');
});

teste('Jogador não pode agir durante o turno da IA', () => {
  const heroi = new Jogador(1, 'Herói', 100, 10);
  const rival = new Jogador(2, 'Rival', 100, 10);
  const batalha = criarDuelo(heroi, rival);
  batalha.passarVez();

  assertLanca(
    BatalhaInvalidaError,
    () => batalha.executarAcao(heroi.id, 'ataque', rival.id),
    'Ação fora do turno'
  );
});

teste('A IA executa turno completo e devolve o controle ao jogador', () => {
  const heroi = new Jogador(1, 'Herói', 500, 10);
  const rival = new Jogador(2, 'Rival', 500, 10);
  const batalha = criarDuelo(heroi, rival);

  batalha.passarVez();
  const resultados = batalha.executarTurnoInimigoCompleto();

  assert(resultados.length > 0, 'A IA deveria executar ações');
  assert(batalha.turnoDoJogador, 'O turno deveria voltar ao jogador');
  assertIgual(batalha.rodada, 2, 'A rodada deveria avançar');
  assertIgual(batalha.pontosAcaoRestantes, 3, 'O jogador recebe três pontos');
});

teste('A IA usa cura quando um aliado está ferido', () => {
  const heroi = new Jogador(1, 'Herói', 500, 5);
  const curandeiro = new Curandeiro(2, 'Seraphine', 100, 12, 35);
  curandeiro.receberDano(60);

  const batalha = criarDuelo(heroi, curandeiro);
  batalha.passarVez();
  batalha.executarTurnoInimigoCompleto();

  const curou = batalha.historico.some((registro) => registro.tipo === 'cura');

  assert(curou, 'A IA deveria utilizar a habilidade de cura');
  assert(curandeiro.vida > 40, 'O curandeiro deveria ter recuperado vida');
});

teste('Modo Equipe contra Equipe termina quando um lado é eliminado', () => {
  const heroi = new Jogador(10, 'Campeão', 500, 500);
  const aliado = new Jogador(11, 'Apoio', 500, 1);
  const inimigo1 = new Jogador(20, 'Rival 1', 10, 1);
  const inimigo2 = new Jogador(21, 'Rival 2', 10, 1);
  const inimigo3 = new Jogador(22, 'Rival 3', 10, 1);

  const equipeA = new Equipe(0, 'Luz', [heroi, aliado]);
  const equipeB = new Equipe(1, 'Sombra', [inimigo1, inimigo2, inimigo3]);
  const batalha = new Batalha('equipes', equipeA, equipeB);

  batalha.executarAcao(heroi.id, 'ataque', inimigo1.id);
  batalha.executarAcao(heroi.id, 'ataque', inimigo2.id);
  batalha.executarAcao(heroi.id, 'ataque', inimigo3.id);

  assert(!batalha.ativa, 'A batalha deveria terminar');
  assertIgual(batalha.vencedor?.nome, 'Luz', 'Equipe vencedora');
  assert(equipeB.foiDerrotada(), 'A equipe rival deveria estar derrotada');
});

teste('Boss possui atributos superiores e habilidade especial', () => {
  const boss = new Boss();

  assert(boss.vidaMaxima > 100, 'O Boss deve ter vida superior a um herói comum');
  assert(boss.forcaAtaque > 20, 'O Boss deve ter ataque elevado');
  assertIgual(boss.habilidades[0]?.id, 'sopro_do_dragao', 'Habilidade especial do Boss');
  assertIgual(boss.habilidades[0]?.alvo, 'todosInimigos', 'O sopro atinge todos');
});

teste('Modo contra Boss termina quando o Boss é derrotado', () => {
  const heroi = new Guerreiro(1, 'Matador', 500, 500, 10);
  const equipe = new Equipe(0, 'Caçadores', [heroi]);
  const equipeBoss = new Equipe(1, 'Domínio do Dragão', [new Boss()]);
  const batalha = new Batalha('contraBoss', equipe, equipeBoss);

  batalha.executarAcao(heroi.id, 'ataque', equipeBoss.integrantes[0]!.id);

  assert(!batalha.ativa, 'O Boss deveria ser derrotado com o golpe');
  assertIgual(batalha.vencedor?.nome, 'Caçadores', 'A equipe deveria vencer o Boss');
});

teste('Modo contra Boss termina em derrota quando toda a equipe cai', () => {
  const heroi = new Jogador(1, 'Frágil', 10, 1);
  const equipe = new Equipe(0, 'Caçadores', [heroi]);
  const equipeBoss = new Equipe(1, 'Domínio do Dragão', [new Boss()]);
  const batalha = new Batalha('contraBoss', equipe, equipeBoss);

  batalha.passarVez();
  batalha.executarTurnoInimigoCompleto();

  assert(!batalha.ativa, 'A batalha deveria terminar');
  assertIgual(batalha.vencedor?.nome, 'Domínio do Dragão', 'O Boss deveria vencer');
});

teste('Sopro do Dragão atinge todos os inimigos vivos', () => {
  const boss = new Boss();
  const a = new Jogador(1, 'Ana', 100, 10);
  const b = new Jogador(2, 'Beto', 100, 10);

  const resultados = boss.usarHabilidade('sopro_do_dragao', {
    aliados: [boss],
    inimigos: [a, b]
  });

  assertIgual(resultados.length, 2, 'O sopro deve gerar um resultado por alvo');
  assertIgual(boss.energia, 125, 'Custo de 35 de energia');
  assert(a.vida < 100 && b.vida < 100, 'Os dois alvos deveriam receber dano');
});

teste('Batalha rejeita personagens iguais nos dois lados', () => {
  const heroi = new Jogador(1, 'Herói', 100, 10);

  assertLanca(
    BatalhaInvalidaError,
    () =>
      new Batalha(
        'duelo',
        new Equipe(0, 'Lado A', [heroi]),
        new Equipe(1, 'Lado B', [heroi])
      ),
    'Duelo com o mesmo personagem'
  );
});

teste('Jogo impede iniciar duelo com o mesmo personagem', () => {
  const jogo = new Jogo();
  const heroi = jogo.cadastrarPersonagem({ nome: 'Solo', tipo: 'Guerreiro' });

  assertLanca(
    BatalhaInvalidaError,
    () => jogo.iniciarDuelo(heroi.id, heroi.id),
    'Duelo com IDs iguais'
  );
});

teste('Batalha rejeita alvo inválido', () => {
  const heroi = new Jogador(1, 'Herói', 100, 10);
  const aliado = new Jogador(2, 'Aliado', 100, 10);
  const inimigo = new Jogador(3, 'Inimigo', 100, 10);
  const batalha = new Batalha(
    'equipes',
    new Equipe(0, 'Luz', [heroi, aliado]),
    new Equipe(1, 'Sombra', [inimigo])
  );

  assertLanca(
    JogadorNaoEncontradoError,
    () => batalha.executarAcao(heroi.id, 'ataque', aliado.id),
    'Ataque contra aliado'
  );
});

teste('Habilidade sem recurso lançada pela batalha propaga exceção', () => {
  const mago = new Mago(1, 'Sem Mana', 100, 15, 0);
  const alvo = new Jogador(2, 'Alvo', 200, 10);
  const batalha = new Batalha(
    'duelo',
    new Equipe(0, 'Mago', [mago]),
    new Equipe(1, 'Alvo', [alvo])
  );

  assertLanca(
    EnergiaInsuficienteError,
    () => batalha.executarAcao(mago.id, 'bola_de_fogo', alvo.id),
    'Habilidade sem recurso na batalha'
  );
});

teste('Batalha não aceita ações após o encerramento', () => {
  const heroi = new Jogador(1, 'Herói', 100, 500);
  const rival = new Jogador(2, 'Rival', 10, 1);
  const batalha = criarDuelo(heroi, rival);

  batalha.executarAcao(heroi.id, 'ataque', rival.id);

  assertLanca(
    BatalhaInvalidaError,
    () => batalha.executarAcao(heroi.id, 'ataque', rival.id),
    'Ação após o fim da batalha'
  );
});

console.log(`\n${total - falhas}/${total} testes aprovados.`);

if (falhas > 0) {
  throw new Error(`${falhas} teste(s) falharam.`);
}
