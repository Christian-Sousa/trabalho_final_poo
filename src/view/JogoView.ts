import type { Equipe } from '../model/Equipe.js';
import type { Jogador } from '../model/Jogador.js';
import type {
  AcaoDisponivel,
  Habilidade,
  ModoBatalha,
  RegistroBatalha,
  TipoPersonagem
} from '../model/tipos.js';

export interface FormularioPersonagem {
  nome: string;
  tipo: TipoPersonagem;
  vida: number;
  forcaAtaque: number;
  ataqueBonus: number;
  mana: number;
  chanceCriticoPercentual: number;
  poderCura: number;
  resistenciaPercentual: number;
}

export interface OpcaoCombatente {
  id: number;
  nome: string;
}

export interface CombatenteView {
  id: number;
  nome: string;
  classe: string;
  vida: number;
  vidaMaxima: number;
  recursoAtual: number;
  recursoMaximo: number;
  recursoNome: string;
  forcaAtaque: number;
  habilidades: Habilidade[];
  vivo: boolean;
  ehBoss: boolean;
  selecionadoComoAtor: boolean;
  selecionadoComoAlvo: boolean;
}

export interface EquipeBatalhaView {
  nome: string;
  ehJogador: boolean;
  derrotada: boolean;
  combatentes: CombatenteView[];
}

export interface EstadoBatalhaView {
  modoNome: string;
  rodada: number;
  pontosAcao: number;
  pontosAcaoMaximos: number;
  equipeAtualNome: string;
  status: 'jogador' | 'ia' | 'encerrada';
  equipes: [EquipeBatalhaView, EquipeBatalhaView];
  historico: RegistroBatalha[];
  atores: OpcaoCombatente[];
  acoes: AcaoDisponivel[];
  alvos: OpcaoCombatente[];
  atorSelecionadoId: number | null;
  acaoSelecionadaId: string | null;
  alvoSelecionadoId: number | null;
  alvoObrigatorio: boolean;
  rotuloAlvo: string;
}

export interface ResultadoView {
  vitoria: boolean;
  vencedor: string;
  derrotado: string;
  rodadas: number;
  modoNome: string;
  historico: RegistroBatalha[];
}

export interface EventosJogoView {
  aoIrParaInicio(): void;
  aoAbrirPersonagens(): void;
  aoAbrirBatalha(): void;
  aoCriarPersonagem(dados: FormularioPersonagem): void;
  aoExcluirPersonagem(id: number): void;
  aoCriarEquipe(nome: string, idsIntegrantes: number[]): void;
  aoExcluirEquipe(id: number): void;
  aoSelecionarModo(modo: ModoBatalha): void;
  aoIniciarBatalha(): void;
  aoSelecionarAtacante(id: number): void;
  aoSelecionarAcao(id: string): void;
  aoSelecionarAlvo(id: number): void;
  aoExecutarAcao(): void;
  aoEncerrarTurno(): void;
  aoAbandonarBatalha(): void;
  aoReiniciarBatalha(): void;
  aoVoltarAoMenu(): void;
}

type NomeTela = 'inicio' | 'personagens' | 'configuracao' | 'batalha' | 'resultado';

const ICONES: Record<string, string> = {
  Jogador: '◆',
  Guerreiro: '⚔',
  Mago: '✶',
  Arqueiro: '➶',
  Curandeiro: '✚',
  Tanque: '⬡',
  Boss: '☠'
};

const DESCRICOES_CLASSE: Record<TipoPersonagem, string> = {
  Guerreiro: 'Bônus de ataque aplicado após cada golpe comum.',
  Mago: 'Mana para magias devastadoras e canalização arcana.',
  Arqueiro: 'Chance de acerto crítico e uma flecha infalível.',
  Curandeiro: 'Restaura a vida dos aliados respeitando o limite máximo.',
  Tanque: 'Resistência passiva que reduz todo o dano recebido.'
};

function exigirElemento<T extends HTMLElement>(id: string): T {
  const elemento = document.getElementById(id);

  if (!elemento) {
    throw new Error(`Elemento obrigatório não encontrado: #${id}`);
  }

  return elemento as T;
}

function escaparHtml(valor: string): string {
  const mapa: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return valor.replace(/[&<>"']/g, (caractere) => mapa[caractere] ?? caractere);
}

function slugClasse(classe: string): string {
  return classe
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function iconeClasse(classe: string): string {
  return ICONES[classe] ?? ICONES['Jogador'] ?? '◆';
}

function formatarNumero(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1);
}

/**
 * Camada de apresentação. Só manipula DOM, recebe dados prontos do Controller
 * e emite eventos de interação. Nenhuma regra de negócio vive aqui.
 */
export class JogoView {
  private readonly _eventos: EventosJogoView;
  private _timerToast: number | null = null;

  private readonly _telas: Record<NomeTela, HTMLElement>;
  private readonly _navInicio: HTMLButtonElement;
  private readonly _navPersonagens: HTMLButtonElement;
  private readonly _navBatalha: HTMLButtonElement;
  private readonly _btnJogar: HTMLButtonElement;
  private readonly _btnGerenciar: HTMLButtonElement;
  private readonly _estatisticasInicio: HTMLElement;

  private readonly _formPersonagem: HTMLFormElement;
  private readonly _personagemNome: HTMLInputElement;
  private readonly _personagemClasse: HTMLSelectElement;
  private readonly _personagemVida: HTMLInputElement;
  private readonly _personagemAtaque: HTMLInputElement;
  private readonly _personagemBonus: HTMLInputElement;
  private readonly _personagemMana: HTMLInputElement;
  private readonly _personagemCritico: HTMLInputElement;
  private readonly _personagemCura: HTMLInputElement;
  private readonly _personagemResistencia: HTMLInputElement;
  private readonly _dicaClasse: HTMLElement;
  private readonly _listaPersonagens: HTMLElement;
  private readonly _contadorPersonagens: HTMLElement;
  private readonly _formEquipe: HTMLFormElement;
  private readonly _equipeNome: HTMLInputElement;
  private readonly _selecaoIntegrantes: HTMLElement;
  private readonly _listaEquipes: HTMLElement;

  private readonly _botoesModo: HTMLButtonElement[];
  private readonly _configDuelo: HTMLElement;
  private readonly _configBoss: HTMLElement;
  private readonly _configEquipes: HTMLElement;
  private readonly _dueloA: HTMLSelectElement;
  private readonly _dueloB: HTMLSelectElement;
  private readonly _bossEquipe: HTMLSelectElement;
  private readonly _equipesA: HTMLSelectElement;
  private readonly _equipesB: HTMLSelectElement;
  private readonly _btnIniciarBatalha: HTMLButtonElement;

  private readonly _batalhaModo: HTMLElement;
  private readonly _batalhaTitulo: HTMLElement;
  private readonly _batalhaTurno: HTMLElement;
  private readonly _batalhaPontos: HTMLElement;
  private readonly _batalhaPontosTexto: HTMLElement;
  private readonly _equipeJogadorNome: HTMLElement;
  private readonly _equipeJogadorStatus: HTMLElement;
  private readonly _equipeInimigoNome: HTMLElement;
  private readonly _equipeInimigoStatus: HTMLElement;
  private readonly _combatentesJogador: HTMLElement;
  private readonly _combatentesInimigo: HTMLElement;
  private readonly _avisoTurno: HTMLElement;
  private readonly _acaoAtacante: HTMLSelectElement;
  private readonly _acaoTipo: HTMLSelectElement;
  private readonly _acaoAlvo: HTMLSelectElement;
  private readonly _acaoDescricao: HTMLElement;
  private readonly _btnExecutarAcao: HTMLButtonElement;
  private readonly _btnEncerrarTurno: HTMLButtonElement;
  private readonly _btnAbandonar: HTMLButtonElement;
  private readonly _historicoBatalha: HTMLOListElement;

  private readonly _resultadoCard: HTMLElement;
  private readonly _resultadoSobretitulo: HTMLElement;
  private readonly _resultadoEmblema: HTMLElement;
  private readonly _resultadoTitulo: HTMLElement;
  private readonly _resultadoDescricao: HTMLElement;
  private readonly _resultadoInfo: HTMLElement;
  private readonly _historicoResultado: HTMLOListElement;
  private readonly _btnRevanche: HTMLButtonElement;
  private readonly _btnVoltarMenu: HTMLButtonElement;
  private readonly _toast: HTMLElement;

  constructor(eventos: EventosJogoView) {
    this._eventos = eventos;

    this._telas = {
      inicio: exigirElemento('tela-inicio'),
      personagens: exigirElemento('tela-personagens'),
      configuracao: exigirElemento('tela-configuracao'),
      batalha: exigirElemento('tela-batalha'),
      resultado: exigirElemento('tela-resultado')
    };

    this._navInicio = exigirElemento('nav-inicio');
    this._navPersonagens = exigirElemento('nav-personagens');
    this._navBatalha = exigirElemento('nav-batalha');
    this._btnJogar = exigirElemento('btn-jogar');
    this._btnGerenciar = exigirElemento('btn-gerenciar');
    this._estatisticasInicio = exigirElemento('inicio-estatisticas');

    this._formPersonagem = exigirElemento('form-personagem');
    this._personagemNome = exigirElemento('personagem-nome');
    this._personagemClasse = exigirElemento('personagem-classe');
    this._personagemVida = exigirElemento('personagem-vida');
    this._personagemAtaque = exigirElemento('personagem-ataque');
    this._personagemBonus = exigirElemento('personagem-bonus');
    this._personagemMana = exigirElemento('personagem-mana');
    this._personagemCritico = exigirElemento('personagem-critico');
    this._personagemCura = exigirElemento('personagem-cura');
    this._personagemResistencia = exigirElemento('personagem-resistencia');
    this._dicaClasse = exigirElemento('dica-classe');
    this._listaPersonagens = exigirElemento('lista-personagens');
    this._contadorPersonagens = exigirElemento('contador-personagens');
    this._formEquipe = exigirElemento('form-equipe');
    this._equipeNome = exigirElemento('equipe-nome');
    this._selecaoIntegrantes = exigirElemento('selecao-integrantes');
    this._listaEquipes = exigirElemento('lista-equipes');

    this._botoesModo = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-modo]')
    );
    this._configDuelo = exigirElemento('config-duelo');
    this._configBoss = exigirElemento('config-contraBoss');
    this._configEquipes = exigirElemento('config-equipes');
    this._dueloA = exigirElemento('config-duelo-a');
    this._dueloB = exigirElemento('config-duelo-b');
    this._bossEquipe = exigirElemento('config-boss-equipe');
    this._equipesA = exigirElemento('config-equipes-a');
    this._equipesB = exigirElemento('config-equipes-b');
    this._btnIniciarBatalha = exigirElemento('btn-iniciar-batalha');

    this._batalhaModo = exigirElemento('batalha-modo');
    this._batalhaTitulo = exigirElemento('batalha-titulo');
    this._batalhaTurno = exigirElemento('batalha-turno');
    this._batalhaPontos = exigirElemento('batalha-pontos');
    this._batalhaPontosTexto = exigirElemento('batalha-pontos-texto');
    this._equipeJogadorNome = exigirElemento('equipe-jogador-nome');
    this._equipeJogadorStatus = exigirElemento('equipe-jogador-status');
    this._equipeInimigoNome = exigirElemento('equipe-inimigo-nome');
    this._equipeInimigoStatus = exigirElemento('equipe-inimigo-status');
    this._combatentesJogador = exigirElemento('combatentes-jogador');
    this._combatentesInimigo = exigirElemento('combatentes-inimigo');
    this._avisoTurno = exigirElemento('aviso-turno');
    this._acaoAtacante = exigirElemento('acao-atacante');
    this._acaoTipo = exigirElemento('acao-tipo');
    this._acaoAlvo = exigirElemento('acao-alvo');
    this._acaoDescricao = exigirElemento('acao-descricao');
    this._btnExecutarAcao = exigirElemento('btn-executar-acao');
    this._btnEncerrarTurno = exigirElemento('btn-encerrar-turno');
    this._btnAbandonar = exigirElemento('btn-abandonar');
    this._historicoBatalha = exigirElemento('historico-batalha');

    this._resultadoCard = exigirElemento('resultado-card');
    this._resultadoSobretitulo = exigirElemento('resultado-sobretitulo');
    this._resultadoEmblema = exigirElemento('resultado-emblema');
    this._resultadoTitulo = exigirElemento('resultado-titulo');
    this._resultadoDescricao = exigirElemento('resultado-descricao');
    this._resultadoInfo = exigirElemento('resultado-info');
    this._historicoResultado = exigirElemento('historico-resultado');
    this._btnRevanche = exigirElemento('btn-revanche');
    this._btnVoltarMenu = exigirElemento('btn-voltar-menu');
    this._toast = exigirElemento('toast');

    this.vincularEventos();
    this.atualizarCamposClasse();
  }

  mostrarTela(tela: NomeTela): void {
    for (const [nome, elemento] of Object.entries(this._telas)) {
      elemento.classList.toggle('ativa', nome === tela);
    }
    this.marcarNav(tela);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  atualizarInicio(totalPersonagens: number, totalEquipes: number): void {
    const batalhas = totalPersonagens >= 2 ? '3 modos' : 'Aguardando heróis';

    this._estatisticasInicio.innerHTML = `
      <div class="estatistica">
        <strong>${totalPersonagens}</strong>
        <span>heróis forjados</span>
      </div>
      <div class="estatistica">
        <strong>${totalEquipes}</strong>
        <span>equipes formadas</span>
      </div>
      <div class="estatistica">
        <strong>${batalhas}</strong>
        <span>de combate</span>
      </div>
    `;
  }

  renderizarPersonagens(personagens: Jogador[], equipes: Equipe[]): void {
    this._contadorPersonagens.textContent = String(personagens.length);
    this._renderizarListaPersonagens(personagens);
    this._renderizarSelecaoEquipe(personagens);
    this._renderizarListaEquipes(equipes);
  }

  renderizarConfiguracao(
    modo: ModoBatalha,
    personagens: Jogador[],
    equipes: Equipe[]
  ): void {
    for (const botao of this._botoesModo) {
      botao.classList.toggle('ativo', botao.dataset['modo'] === modo);
    }

    this._configDuelo.hidden = modo !== 'duelo';
    this._configBoss.hidden = modo !== 'contraBoss';
    this._configEquipes.hidden = modo !== 'equipes';

    const opcoesPersonagens = personagens.map((jogador) => ({
      valor: jogador.id,
      texto: `${jogador.nome} · ${jogador.classe}`
    }));

    const opcoesEquipes = equipes.map((equipe) => ({
      valor: equipe.id,
      texto: `${equipe.nome} (${equipe.tamanho})`
    }));

    this.preencherSelect(this._dueloA, opcoesPersonagens, 'Selecione o campeão');
    this.preencherSelect(this._dueloB, opcoesPersonagens, 'Selecione o adversário');
    this.preencherSelect(this._bossEquipe, opcoesEquipes, 'Selecione a equipe');
    this.preencherSelect(this._equipesA, opcoesEquipes, 'Selecione a sua equipe');
    this.preencherSelect(this._equipesB, opcoesEquipes, 'Selecione a equipe rival');

    const possuiJogadores = personagens.length >= 2;
    const possuiEquipe = equipes.length >= 1;
    const possuiDuasEquipes = equipes.length >= 2;

    const habilitado =
      modo === 'duelo' ? possuiJogadores : modo === 'contraBoss' ? possuiEquipe : possuiDuasEquipes;

    this._btnIniciarBatalha.disabled = !habilitado;
    this._btnIniciarBatalha.textContent = habilitado
      ? 'Entrar na arena'
      : modo === 'duelo'
        ? 'Cadastre pelo menos 2 heróis'
        : modo === 'contraBoss'
          ? 'Forme pelo menos 1 equipe'
          : 'Forme pelo menos 2 equipes';
  }

  obterSelecaoModo(modo: ModoBatalha): number[] {
    switch (modo) {
      case 'duelo':
        return [Number(this._dueloA.value), Number(this._dueloB.value)];
      case 'contraBoss':
        return [Number(this._bossEquipe.value)];
      case 'equipes':
        return [Number(this._equipesA.value), Number(this._equipesB.value)];
    }
  }

  renderizarBatalha(estado: EstadoBatalhaView): void {
    const [equipeJogador, equipeInimiga] = estado.equipes;

    this._batalhaModo.textContent = estado.modoNome;
    this._batalhaTitulo.textContent = `Rodada ${estado.rodada}`;
    this._batalhaTurno.textContent = estado.equipeAtualNome;
    this._batalhaPontos.innerHTML = Array.from(
      { length: estado.pontosAcaoMaximos },
      (_, indice) =>
        `<span class="ponto-acao ${indice < estado.pontosAcao ? 'cheio' : ''}"></span>`
    ).join('');
    this._batalhaPontosTexto.textContent = `${estado.pontosAcao}/${estado.pontosAcaoMaximos} pontos de ação`;

    this._equipeJogadorNome.textContent = equipeJogador.nome;
    this._equipeJogadorStatus.textContent = this.resumoEquipe(equipeJogador);
    this._equipeInimigoNome.textContent = equipeInimiga.nome;
    this._equipeInimigoStatus.textContent = this.resumoEquipe(equipeInimiga);

    this._combatentesJogador.innerHTML = equipeJogador.combatentes
      .map((combatente) => this.criarCartaCombatente(combatente))
      .join('');

    this._combatentesInimigo.innerHTML = equipeInimiga.combatentes
      .map((combatente) => this.criarCartaCombatente(combatente))
      .join('');

    this.configurarControlesAcao(estado);
    this.renderizarHistorico(this._historicoBatalha, estado.historico);
    this._historicoBatalha.scrollTop = this._historicoBatalha.scrollHeight;
  }

  mostrarResultado(resultado: ResultadoView): void {
    this.mostrarTela('resultado');

    this._resultadoCard.classList.toggle('vitoria', resultado.vitoria);
    this._resultadoCard.classList.toggle('derrota', !resultado.vitoria);
    this._resultadoSobretitulo.textContent = resultado.modoNome;
    this._resultadoEmblema.textContent = resultado.vitoria ? '♛' : '☠';
    this._resultadoTitulo.textContent = resultado.vitoria ? 'Vitória!' : 'Derrota...';
    this._resultadoDescricao.textContent = resultado.vitoria
      ? `${resultado.vencedor} dominou a arena após ${resultado.rodadas} rodada(s).`
      : `${resultado.derrotado} foi superado. ${resultado.vencedor} venceu após ${resultado.rodadas} rodada(s).`;

    this._resultadoInfo.innerHTML = `
      <div class="info-resultado"><span>Vencedor</span><strong>${escaparHtml(resultado.vencedor)}</strong></div>
      <div class="info-resultado"><span>Derrotado</span><strong>${escaparHtml(resultado.derrotado)}</strong></div>
      <div class="info-resultado"><span>Rodadas</span><strong>${resultado.rodadas}</strong></div>
      <div class="info-resultado"><span>Ações</span><strong>${resultado.historico.length}</strong></div>
    `;

    this.renderizarHistorico(this._historicoResultado, resultado.historico);
  }

  mostrarErro(mensagem: string): void {
    this.mostrarToast(mensagem, 'erro');
  }

  mostrarSucesso(mensagem: string): void {
    this.mostrarToast(mensagem, 'sucesso');
  }

  confirmarAbandono(): boolean {
    return window.confirm('Abandonar a batalha atual? O progresso será perdido.');
  }

  limparFormularioPersonagem(): void {
    this._formPersonagem.reset();
    this.atualizarCamposClasse();
    this._personagemNome.focus();
  }

  limparFormularioEquipe(): void {
    this._formEquipe.reset();
    for (const checkbox of this._selecaoIntegrantes.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]'
    )) {
      checkbox.checked = false;
    }
    this._equipeNome.focus();
  }

  private vincularEventos(): void {
    this._navInicio.addEventListener('click', () => this._eventos.aoIrParaInicio());
    this._navPersonagens.addEventListener('click', () => this._eventos.aoAbrirPersonagens());
    this._navBatalha.addEventListener('click', () => this._eventos.aoAbrirBatalha());
    this._btnJogar.addEventListener('click', () => this._eventos.aoAbrirBatalha());
    this._btnGerenciar.addEventListener('click', () => this._eventos.aoAbrirPersonagens());

    exigirElemento<HTMLButtonElement>('nav-logo').addEventListener('click', () =>
      this._eventos.aoIrParaInicio()
    );
    exigirElemento<HTMLButtonElement>('btn-voltar-inicio-personagens').addEventListener(
      'click',
      () => this._eventos.aoIrParaInicio()
    );
    exigirElemento<HTMLButtonElement>('btn-voltar-inicio-config').addEventListener(
      'click',
      () => this._eventos.aoIrParaInicio()
    );

    for (const botao of this._botoesModo) {
      botao.addEventListener('click', () => {
        const modo = botao.dataset['modo'];

        if (modo === 'duelo' || modo === 'contraBoss' || modo === 'equipes') {
          this._eventos.aoSelecionarModo(modo);
        }
      });
    }

    this._formPersonagem.addEventListener('submit', (evento) => {
      evento.preventDefault();
      this._eventos.aoCriarPersonagem(this.coletarFormularioPersonagem());
    });

    this._personagemClasse.addEventListener('change', () => this.atualizarCamposClasse());

    this._listaPersonagens.addEventListener('click', (evento) => {
      const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>(
        '[data-excluir-personagem]'
      );

      if (!botao) {
        return;
      }

      const id = Number(botao.dataset['excluirPersonagem']);
      if (Number.isFinite(id)) {
        this._eventos.aoExcluirPersonagem(id);
      }
    });

    this._formEquipe.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const ids = Array.from(
        this._selecaoIntegrantes.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"]:checked'
        )
      ).map((checkbox) => Number(checkbox.value));

      this._eventos.aoCriarEquipe(this._equipeNome.value, ids);
    });

    this._listaEquipes.addEventListener('click', (evento) => {
      const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>(
        '[data-excluir-equipe]'
      );

      if (!botao) {
        return;
      }

      const id = Number(botao.dataset['excluirEquipe']);
      if (Number.isFinite(id)) {
        this._eventos.aoExcluirEquipe(id);
      }
    });

    this._btnIniciarBatalha.addEventListener('click', () => this._eventos.aoIniciarBatalha());

    this._acaoAtacante.addEventListener('change', () => {
      const id = Number(this._acaoAtacante.value);
      if (Number.isFinite(id) && id > 0) {
        this._eventos.aoSelecionarAtacante(id);
      }
    });

    this._acaoTipo.addEventListener('change', () => {
      if (this._acaoTipo.value) {
        this._eventos.aoSelecionarAcao(this._acaoTipo.value);
      }
    });

    this._acaoAlvo.addEventListener('change', () => {
      const id = Number(this._acaoAlvo.value);
      if (Number.isFinite(id) && id > 0) {
        this._eventos.aoSelecionarAlvo(id);
      }
    });

    this._btnExecutarAcao.addEventListener('click', () => this._eventos.aoExecutarAcao());
    this._btnEncerrarTurno.addEventListener('click', () => this._eventos.aoEncerrarTurno());
    this._btnAbandonar.addEventListener('click', () => this._eventos.aoAbandonarBatalha());
    this._btnRevanche.addEventListener('click', () => this._eventos.aoReiniciarBatalha());
    this._btnVoltarMenu.addEventListener('click', () => this._eventos.aoVoltarAoMenu());

    this._combatentesJogador.addEventListener('click', (evento) => {
      const carta = (evento.target as HTMLElement).closest<HTMLElement>('[data-combatente-id]');
      if (!carta || carta.dataset['vivo'] !== 'true') {
        return;
      }
      this._eventos.aoSelecionarAtacante(Number(carta.dataset['combatenteId']));
    });

    this._combatentesInimigo.addEventListener('click', (evento) => {
      const carta = (evento.target as HTMLElement).closest<HTMLElement>('[data-combatente-id]');
      if (!carta || carta.dataset['vivo'] !== 'true') {
        return;
      }
      this._eventos.aoSelecionarAlvo(Number(carta.dataset['combatenteId']));
    });
  }

  private coletarFormularioPersonagem(): FormularioPersonagem {
    return {
      nome: this._personagemNome.value.trim(),
      tipo: this._personagemClasse.value as TipoPersonagem,
      vida: Number(this._personagemVida.value),
      forcaAtaque: Number(this._personagemAtaque.value),
      ataqueBonus: Number(this._personagemBonus.value),
      mana: Number(this._personagemMana.value),
      chanceCriticoPercentual: Number(this._personagemCritico.value),
      poderCura: Number(this._personagemCura.value),
      resistenciaPercentual: Number(this._personagemResistencia.value)
    };
  }

  private atualizarCamposClasse(): void {
    const classe = this._personagemClasse.value as TipoPersonagem;
    const campos = document.querySelectorAll<HTMLElement>('[data-classe-campo]');

    for (const campo of campos) {
      campo.hidden = campo.dataset['classeCampo'] !== classe;
    }

    this._dicaClasse.textContent = DESCRICOES_CLASSE[classe] ?? '';
  }

  private marcarNav(tela: NomeTela): void {
    const mapa: Partial<Record<NomeTela, HTMLButtonElement>> = {
      inicio: this._navInicio,
      personagens: this._navPersonagens,
      configuracao: this._navBatalha,
      batalha: this._navBatalha,
      resultado: this._navBatalha
    };

    for (const botao of [this._navInicio, this._navPersonagens, this._navBatalha]) {
      botao.classList.remove('ativo');
    }

    mapa[tela]?.classList.add('ativo');
  }

  private _renderizarListaPersonagens(personagens: Jogador[]): void {
    if (personagens.length === 0) {
      this._listaPersonagens.innerHTML =
        '<p class="estado-vazio">Nenhum herói cadastrado ainda. Forje o primeiro ao lado.</p>';
      return;
    }

    this._listaPersonagens.innerHTML = personagens
      .map((jogador) => {
        const classe = jogador.classe;
        const slug = slugClasse(classe);
        const habilidades = jogador.habilidades
          .map(
            (habilidade) => `
              <li>
                <strong>${escaparHtml(habilidade.nome)}</strong>
                <span>${escaparHtml(habilidade.descricao)}</span>
                <em>${habilidade.custo > 0 ? `${habilidade.custo} de recurso` : 'sem custo'}</em>
              </li>`
          )
          .join('');

        return `
          <article class="carta-personagem classe-${slug}">
            <header class="carta-topo">
              <span class="icone-classe">${iconeClasse(classe)}</span>
              <div class="carta-identidade">
                <h3>${escaparHtml(jogador.nome)}</h3>
                <p>${escaparHtml(classe)} · ID ${jogador.id}</p>
              </div>
              <button type="button" class="botao-icone" title="Excluir personagem"
                data-excluir-personagem="${jogador.id}">✕</button>
            </header>
            <div class="atributos-personagem">
              <div><span>Vida</span><strong>${jogador.vida}/${jogador.vidaMaxima}</strong></div>
              <div><span>Ataque</span><strong>${formatarNumero(jogador.forcaAtaque)}</strong></div>
              <div><span>${escaparHtml(jogador.recursoNome)}</span><strong>${jogador.recursoAtual}/${jogador.recursoMaximo}</strong></div>
            </div>
            <div class="barra-grupo compacta">
              <div class="barra vida"><span style="width:${jogador.percentualVida}%"></span></div>
              <div class="barra recurso"><span style="width:${jogador.percentualRecurso}%"></span></div>
            </div>
            <ul class="habilidades-carta">${habilidades || '<li><strong>Ataque básico</strong><span>Sem habilidades especiais.</span></li>'}</ul>
          </article>`;
      })
      .join('');
  }

  private _renderizarSelecaoEquipe(personagens: Jogador[]): void {
    if (personagens.length === 0) {
      this._selecaoIntegrantes.innerHTML =
        '<p class="estado-vazio pequeno">Cadastre heróis para montar uma equipe.</p>';
      return;
    }

    this._selecaoIntegrantes.innerHTML = personagens
      .map(
        (jogador) => `
          <label class="opcao-integrante">
            <input type="checkbox" value="${jogador.id}">
            <span class="icone-classe pequeno">${iconeClasse(jogador.classe)}</span>
            <span><strong>${escaparHtml(jogador.nome)}</strong><small>${escaparHtml(jogador.classe)}</small></span>
          </label>`
      )
      .join('');
  }

  private _renderizarListaEquipes(equipes: Equipe[]): void {
    if (equipes.length === 0) {
      this._listaEquipes.innerHTML =
        '<p class="estado-vazio">Nenhuma equipe formada. Selecione heróis e crie a sua.</p>';
      return;
    }

    this._listaEquipes.innerHTML = equipes
      .map(
        (equipe) => `
          <article class="carta-equipe">
            <header class="carta-topo">
              <span class="icone-equipe">⚑</span>
              <div class="carta-identidade">
                <h3>${escaparHtml(equipe.nome)}</h3>
                <p>${equipe.tamanho} integrante(s)</p>
              </div>
              <button type="button" class="botao-icone" title="Excluir equipe"
                data-excluir-equipe="${equipe.id}">✕</button>
            </header>
            <div class="membros-equipe">
              ${equipe.integrantes
                .map(
                  (integrante) =>
                    `<span class="chip">${iconeClasse(integrante.classe)} ${escaparHtml(integrante.nome)}</span>`
                )
                .join('')}
            </div>
          </article>`
      )
      .join('');
  }

  private resumoEquipe(equipe: EquipeBatalhaView): string {
    const vivos = equipe.combatentes.filter((combatente) => combatente.vivo).length;
    const total = equipe.combatentes.length;

    if (equipe.derrotada) {
      return 'Equipe derrotada';
    }

    return `${vivos}/${total} de pé`;
  }

  private criarCartaCombatente(combatente: CombatenteView): string {
    const slug = slugClasse(combatente.classe);
    const classes = [
      'carta-combatente',
      `classe-${slug}`,
      combatente.vivo ? '' : 'derrotado',
      combatente.selecionadoComoAtor ? 'selecionado-ator' : '',
      combatente.selecionadoComoAlvo ? 'selecionado-alvo' : '',
      combatente.ehBoss ? 'eh-boss' : ''
    ]
      .filter(Boolean)
      .join(' ');

    const habilidades = combatente.habilidades
      .map((habilidade) => `<span class="tag-habilidade">${escaparHtml(habilidade.nome)}</span>`)
      .join('');

    return `
      <article class="${classes}" data-combatente-id="${combatente.id}" data-vivo="${combatente.vivo}">
        <header class="combatente-topo">
          <span class="icone-classe">${iconeClasse(combatente.classe)}</span>
          <div>
            <h4>${escaparHtml(combatente.nome)}</h4>
            <p>${escaparHtml(combatente.classe)}</p>
          </div>
          ${combatente.vivo ? '' : '<span class="selo-caido">Caiu</span>'}
        </header>
        <div class="barra-grupo">
          <div class="barra-linha">
            <span>Vida</span>
            <span>${formatarNumero(combatente.vida)}/${formatarNumero(combatente.vidaMaxima)}</span>
          </div>
          <div class="barra vida"><span style="width:${combatente.vidaMaxima > 0 ? (combatente.vida / combatente.vidaMaxima) * 100 : 0}%"></span></div>
          <div class="barra-linha">
            <span>${escaparHtml(combatente.recursoNome)}</span>
            <span>${formatarNumero(combatente.recursoAtual)}/${formatarNumero(combatente.recursoMaximo)}</span>
          </div>
          <div class="barra recurso"><span style="width:${combatente.recursoMaximo > 0 ? (combatente.recursoAtual / combatente.recursoMaximo) * 100 : 0}%"></span></div>
        </div>
        <div class="combatente-rodape">
          <span class="ataque-chip">ATQ ${formatarNumero(combatente.forcaAtaque)}</span>
          <div class="tags-habilidades">${habilidades || '<span class="tag-habilidade">Sem magia</span>'}</div>
        </div>
      </article>`;
  }

  private configurarControlesAcao(estado: EstadoBatalhaView): void {
    const jogadorPodeAgir = estado.status === 'jogador';

    this.preencherSelect(
      this._acaoAtacante,
      estado.atores.map((ator) => ({ valor: ator.id, texto: ator.nome })),
      estado.atores.length === 0 ? 'Nenhum herói disponível' : 'Selecione o atacante'
    );
    this.selecionarValor(this._acaoAtacante, estado.atorSelecionadoId);

    const acoes = estado.acoes;
    this._acaoTipo.innerHTML = '';

    if (acoes.length === 0) {
      this._acaoTipo.innerHTML = '<option value="">Nenhuma ação disponível</option>';
    } else {
      for (const acao of acoes) {
        const opcao = document.createElement('option');
        opcao.value = acao.id;
        opcao.textContent =
          acao.custo > 0 ? `${acao.nome} — ${acao.custo} de recurso` : acao.nome;
        opcao.disabled = !acao.disponivel || !jogadorPodeAgir;
        this._acaoTipo.appendChild(opcao);
      }
      this.selecionarValor(this._acaoTipo, estado.acaoSelecionadaId);
    }

    this._acaoAlvo.innerHTML = '';

    if (!estado.alvoObrigatorio) {
      const opcao = document.createElement('option');
      opcao.value = '';
      opcao.textContent = 'Automático';
      this._acaoAlvo.appendChild(opcao);
      this._acaoAlvo.disabled = true;
    } else {
      for (const alvo of estado.alvos) {
        const opcao = document.createElement('option');
        opcao.value = String(alvo.id);
        opcao.textContent = alvo.nome;
        this._acaoAlvo.appendChild(opcao);
      }

      if (estado.alvos.length === 0) {
        const opcao = document.createElement('option');
        opcao.value = '';
        opcao.textContent = 'Nenhum alvo válido';
        this._acaoAlvo.appendChild(opcao);
      }

      this._acaoAlvo.disabled = !jogadorPodeAgir || estado.alvos.length === 0;
      this.selecionarValor(this._acaoAlvo, estado.alvoSelecionadoId);
    }

    this._acaoAtacante.disabled = !jogadorPodeAgir || estado.atores.length === 0;
    this._acaoTipo.disabled = !jogadorPodeAgir || acoes.length === 0;

    const acaoSelecionada = acoes.find((acao) => acao.id === estado.acaoSelecionadaId);

    this._acaoDescricao.textContent = acaoSelecionada
      ? `${acaoSelecionada.descricao}${acaoSelecionada.disponivel ? '' : ' Recurso insuficiente.'}`
      : 'Selecione um atacante e uma ação.';

    const alvoOk = !estado.alvoObrigatorio || estado.alvoSelecionadoId !== null;
    const podeExecutar =
      jogadorPodeAgir &&
      estado.atorSelecionadoId !== null &&
      acaoSelecionada !== undefined &&
      acaoSelecionada.disponivel &&
      alvoOk;

    this._btnExecutarAcao.disabled = !podeExecutar;
    this._btnEncerrarTurno.disabled = !jogadorPodeAgir;

    this._avisoTurno.className = 'mensagem-turno';

    if (estado.status === 'ia') {
      this._avisoTurno.classList.add('aviso-ia');
      this._avisoTurno.innerHTML =
        '<span class="pulso"></span> O adversário está avaliando o campo...';
    } else if (estado.status === 'encerrada') {
      this._avisoTurno.classList.add('aviso-fim');
      this._avisoTurno.textContent = 'A batalha foi encerrada.';
    } else if (estado.atores.length === 0) {
      this._avisoTurno.classList.add('aviso-alerta');
      this._avisoTurno.textContent = 'Não há heróis disponíveis para agir.';
    } else {
      this._avisoTurno.textContent = `Seu turno. Restam ${estado.pontosAcao} de ${estado.pontosAcaoMaximos} pontos de ação.`;
    }
  }

  private renderizarHistorico(lista: HTMLOListElement, historico: RegistroBatalha[]): void {
    if (historico.length === 0) {
      lista.innerHTML =
        '<li class="historico-vazio">As crônicas aguardam o primeiro golpe.</li>';
      return;
    }

    lista.innerHTML = historico
      .map((registro) => {
        const { classe, icone, texto } = this.formatarRegistro(registro);

        return `
          <li class="registro ${classe}">
            <span class="registro-icone">${icone}</span>
            <div>
              <span class="registro-rodada">Rodada ${registro.rodada}</span>
              <p>${texto}</p>
            </div>
          </li>`;
      })
      .join('');
  }

  private formatarRegistro(registro: RegistroBatalha): {
    classe: string;
    icone: string;
    texto: string;
  } {
    const autor = `<strong>${escaparHtml(registro.autor)}</strong>`;
    const alvo = registro.alvo ? `<strong>${escaparHtml(registro.alvo)}</strong>` : '';

    if (registro.tipo === 'cura' && registro.cura !== undefined) {
      return {
        classe: 'registro-cura',
        icone: '✚',
        texto: `${autor} curou ${formatarNumero(registro.cura)} de vida de ${alvo}.`
      };
    }

    if (registro.tipo === 'recurso') {
      const recurso = registro.recursoNome ?? 'recurso';
      return {
        classe: 'registro-recurso',
        icone: '✦',
        texto: `${autor} canalizou ${formatarNumero(registro.recursoRecuperado ?? 0)} de ${escaparHtml(recurso)}.`
      };
    }

    if (registro.tipo === 'sistema') {
      return {
        classe: 'registro-sistema',
        icone: '◆',
        texto: escaparHtml(registro.observacao ?? 'A batalha avançou.')
      };
    }

    const nomeAcao = registro.habilidade ?? 'Ataque';
    const dano = formatarNumero(registro.dano ?? 0);
    const critico = registro.critico ? ' <span class="destaque-critico">CRÍTICO!</span>' : '';
    const absorvido =
      registro.danoAbsorvido && registro.danoAbsorvido > 0
        ? ` <span class="dano-absorvido">(${formatarNumero(registro.danoAbsorvido)} absorvido)</span>`
        : '';
    const restante =
      registro.vidaRestante !== undefined
        ? ` Restou ${formatarNumero(registro.vidaRestante)} de vida.`
        : '';

    return {
      classe: 'registro-dano',
      icone: '⚔',
      texto: `${autor} usou <em>${escaparHtml(nomeAcao)}</em> em ${alvo} e causou ${dano} de dano.${critico}${absorvido}${restante}`
    };
  }

  private preencherSelect(
    select: HTMLSelectElement,
    opcoes: { valor: number; texto: string }[],
    textoInicial: string
  ): void {
    select.innerHTML = '';

    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = textoInicial;
    select.appendChild(inicial);

    for (const opcao of opcoes) {
      const elemento = document.createElement('option');
      elemento.value = String(opcao.valor);
      elemento.textContent = opcao.texto;
      select.appendChild(elemento);
    }
  }

  private selecionarValor(select: HTMLSelectElement, valor: number | string | null): void {
    if (valor === null) {
      return;
    }
    select.value = String(valor);
  }

  private mostrarToast(mensagem: string, tipo: 'erro' | 'sucesso'): void {
    if (this._timerToast !== null) {
      window.clearTimeout(this._timerToast);
    }

    this._toast.textContent = mensagem;
    this._toast.className = `toast visivel ${tipo}`;

    this._timerToast = window.setTimeout(() => {
      this._toast.className = 'toast';
      this._timerToast = null;
    }, 4500);
  }
}
