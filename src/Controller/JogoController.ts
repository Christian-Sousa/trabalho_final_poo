import { Armazenamento } from '../core/Armazenamento.js';
import { AudioJogo } from '../core/Audio.js';
import { Rng } from '../core/Rng.js';
import { ASSETS, type NomeEfeitoSonoro } from '../data/assets.js';
import { CLASSES } from '../data/classes.js';
import { obterEncontro } from '../data/encontros.js';
import { obterDialogo } from '../data/historia.js';
import { criarInimigosDoEncontro } from '../data/inimigos.js';
import { obterItem } from '../data/itens.js';
import { obterLoja } from '../data/lojas.js';
import { MERCADORES_DE_HEROIS } from '../data/mercenarios.js';
import { MISSOES } from '../data/missoes.js';
import { ErroDeJogo } from '../errors/Erros.js';
import { Batalha } from '../model/Batalha.js';
import { Campanha } from '../model/Campanha.js';
import { Chefe } from '../model/Chefe.js';
import {
  Bau,
  Braseiro,
  ChefeMundo,
  CristalSalvamento,
  InimigoMundo,
  Npc,
  Portal,
  Portao
} from '../model/Entidade.js';
import type { Jogador } from '../model/Jogador.js';
import { Mundo } from '../model/Mundo.js';
import type {
  AcaoDeclarada,
  ClasseId,
  DefinicaoHabilidade,
  Direcao,
  EncontroBatalha,
  LinhaDialogo,
  MetaSalvamento,
  ModoBatalha,
  ResultadoInteracao,
  SlotEquipamento,
  TemaMapa
} from '../model/tipos.js';
import {
  JogoView,
  type AbaMenu,
  type CombatenteView,
  type ComandoBatalha,
  type DeclaracaoView,
  type EstadoBatalhaView,
  type EstadoLojaView,
  type EstadoMenuView,
  type EstadoMundoView,
  type EstadoRecrutamentoView,
  type EstatisticasView,
  type FichaView,
  type ItemBatalhaView,
  type ItemInventarioView,
  type ItemLojaView,
  type MercenarioView,
  type MissaoView,
  type RecompensaView,
  type ResumoHeroiView
} from '../view/JogoView.js';

const NOME_LIA = 'Lia';
const NOME_NARA = 'Nara';
const NOME_SOREN = 'Soren';
const NOME_DARIAN = 'Darian';

const FLAGS_GUARDIOES = ['guardiao_floresta', 'guardiao_pantano', 'guardiao_fortaleza'];

interface DialogoAtivo {
  id: string;
  linhas: LinhaDialogo[];
  indice: number;
}

/**
 * Orquestra o jogo: liga o domínio (Campanha/Mundo/Batalha) à View.
 *
 * Toda regra de negócio fica nos models; o Controller apenas interpreta
 * resultados, escolhe telas e converte erros de domínio em avisos.
 */
export class JogoController {
  private readonly _view: JogoView;
  private readonly _armazenamento = new Armazenamento();
  private readonly _audio = new AudioJogo();
  private readonly _rng = new Rng();

  private _campanha: Campanha | null = null;
  private _mundo: Mundo | null = null;
  private _batalha: Batalha | null = null;
  private _encontroAtual: EncontroBatalha | null = null;
  private _entidadeBatalha: string | null = null;
  private _temaBatalha: TemaMapa = 'vila';

  private _dialogo: DialogoAtivo | null = null;
  private _dialogoApos: string | null = null;
  private _resultadoAplicado = false;
  private _recompensa: RecompensaView | null = null;

  private _menuAba: AbaMenu = 'grupo';
  private _lojaId: string | null = null;
  private _lojaAba: 'comprar' | 'vender' = 'comprar';
  private _recrutamentoAberto = false;
  private _slotsModo: 'salvar' | 'carregar' = 'carregar';
  private _slotsTitulo = 'Memórias';

  private _ultimoQuadro = 0;
  private _tempoAnimacao = 0;
  private _acumuladorHud = 0;
  private _cooldownPasso = 0;

  constructor() {
    this._view = new JogoView({
      novoJogo: (nome) => this._novoJogo(nome),
      continuar: () => this._continuar(),
      abrirSlots: (modo) => this._abrirSlots(modo),
      fecharSlots: () => this._fecharSlots(),
      salvarSlot: (slot) => this._salvarSlot(slot),
      carregarSlot: (slot) => this._carregarSlot(slot),
      apagarSlot: (slot) => this._apagarSlot(slot),
      interagir: () => this._interagir(),
      abrirMenu: () => this._abrirMenu(),
      fecharMenu: () => this._fecharMenu(),
      trocarAbaMenu: (aba) => this._trocarAbaMenu(aba),
      usarItem: (itemId, alvoId) => this._usarItem(itemId, alvoId),
      equipar: (personagemId, itemId) => this._equipar(personagemId, itemId),
      desequipar: (personagemId, slot) => this._desequipar(personagemId, slot),
      moverGrupo: (id, paraGrupo) => this._moverGrupo(id, paraGrupo),
      comprar: (itemId) => this._comprar(itemId),
      vender: (itemId) => this._vender(itemId),
      trocarAbaLoja: (aba) => this._trocarAbaLoja(aba),
      fecharLoja: () => this._fecharLoja(),
      contratar: (classe) => this._contratar(classe),
      fecharRecrutamento: () => this._fecharRecrutamento(),
      batalha: (comando) => this._comandoBatalha(comando),
      avancarDialogo: () => this._avancarDialogo(),
      escolherDialogo: (indice) => this._escolherDialogo(indice),
      fecharTexto: () => this._fecharTexto(),
      alternarSom: () => this._alternarSom(),
      renascer: () => this._renascer(),
      voltarTitulo: () => this._voltarTitulo(),
      desbloquearAudio: () => this._audio.desbloquear()
    });

    this._mostrarTitulo();
    window.requestAnimationFrame(this._quadro);
  }

  // ================================ LOOP ================================

  private _quadro = (agora: number): void => {
    const delta =
      this._ultimoQuadro === 0 ? 0 : Math.min(0.05, Math.max(0, (agora - this._ultimoQuadro) / 1000));
    this._ultimoQuadro = agora;
    this._tempoAnimacao += delta;
    this._atualizar(delta);
    window.requestAnimationFrame(this._quadro);
  };

  private _atualizar(dt: number): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo || this._view.tela !== 'mundo' || this._view.overlay !== null) {
      return;
    }

    campanha.avancarTempo(dt);
    this._moverJogador(dt, campanha, mundo);
    mundo.atualizar(dt, campanha);

    const caixa = mundo.mapaAtual.caixaDosPes(campanha.posicaoX, campanha.posicaoY);
    const inimigo = mundo.inimigoEmContato(caixa);
    if (inimigo) {
      this._iniciarEncontro(obterEncontro(inimigo.encontroId), inimigo.id);
      return;
    }

    this._acumuladorHud += dt;
    if (this._acumuladorHud >= 0.08) {
      this._acumuladorHud = 0;
      this._atualizarHud();
    }
  }

  private _moverJogador(dt: number, campanha: Campanha, mundo: Mundo): void {
    const teclas = this._view.teclas;
    let dx = 0;
    let dy = 0;

    if (teclas.has('KeyW') || teclas.has('ArrowUp')) {
      dy -= 1;
    }
    if (teclas.has('KeyS') || teclas.has('ArrowDown')) {
      dy += 1;
    }
    if (teclas.has('KeyA') || teclas.has('ArrowLeft')) {
      dx -= 1;
    }
    if (teclas.has('KeyD') || teclas.has('ArrowRight')) {
      dx += 1;
    }

    if (dx === 0 && dy === 0) {
      return;
    }

    const comprimento = Math.hypot(dx, dy) || 1;
    const velocidade = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ? 245 : 145;
    const passoX = (dx / comprimento) * velocidade * dt;
    const passoY = (dy / comprimento) * velocidade * dt;
    const mapa = mundo.mapaAtual;

    const direcao: Direcao =
      Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'esquerda' : 'direita') : dy < 0 ? 'cima' : 'baixo';
    campanha.direcao = direcao;

    const tentar = (x: number, y: number): boolean => {
      const limitado = mapa.limitarPosicao(x, y);
      if (mapa.colidePes(limitado.x, limitado.y)) {
        return false;
      }
      const caixa = mapa.caixaDosPes(limitado.x, limitado.y);
      return !mundo.colideComEntidades(caixa);
    };

    if (tentar(campanha.posicaoX + passoX, campanha.posicaoY)) {
      campanha.posicaoX += passoX;
    }
    if (tentar(campanha.posicaoX, campanha.posicaoY + passoY)) {
      campanha.posicaoY += passoY;
    }

    this._cooldownPasso -= dt;
    if (this._cooldownPasso <= 0) {
      this._cooldownPasso = 0.34;
      this._som('passo');
    }
  }

  // ================================ TELAS ================================

  private _mostrarTitulo(): void {
    this._view.fecharSobreposicao();
    this._campanha = null;
    this._mundo = null;
    this._batalha = null;
    this._encontroAtual = null;
    this._dialogo = null;
    this._lojaId = null;
    this._recrutamentoAberto = false;
    this._view.mostrarTitulo(this._armazenamento.listar(), this._audio.mutado);
    this._audio.tocarMusica('titulo');
  }

  private _novoJogo(nome: string): void {
    this._campanha = Campanha.novoJogo(nome);
    this._mundo = new Mundo(this._campanha.mapaAtual);
    this._mundo.sincronizar(this._campanha);
    this._batalha = null;
    this._dialogo = null;
    this._view.fecharSobreposicao();
    this._mostrarMundo();
    this._abrirDialogo('abertura');
  }

  private _continuar(): void {
    const metas = this._armazenamento.listar().filter((meta) => meta.existe);
    const meta = metas.sort((a, b) => (b.salvoEm ?? 0) - (a.salvoEm ?? 0))[0];
    if (!meta) {
      this._view.avisar('Nenhum cristal guarda uma jornada ainda.', 'erro');
      return;
    }
    this._carregarSlot(meta.slot);
  }

  private _mostrarMundo(): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return;
    }
    this._view.fecharSobreposicao();
    mundo.mudarMapa(campanha.mapaAtual);
    mundo.sincronizar(campanha);
    this._view.mostrarMundo(this._estadoMundo());
    this._audio.tocarMusica(mundo.mapaAtual.musica);
  }

  private _atualizarHud(): void {
    if (!this._campanha || !this._mundo || this._view.tela !== 'mundo') {
      return;
    }
    this._view.atualizarMundo(this._estadoMundo());
  }

  private _estadoMundo(): EstadoMundoView {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      throw new Error('A campanha não foi inicializada.');
    }
    const mapa = mundo.mapaAtual;
    const lider = campanha.lider;

    return {
      mapa,
      tema: mapa.tema,
      x: campanha.posicaoX,
      y: campanha.posicaoY,
      direcao: campanha.direcao,
      classeId: lider.classeId,
      nome: lider.nome,
      entidades: mundo.entidadesDoMapaAtual,
      flags: campanha.flags,
      bausAbertos: campanha.bausAbertos,
      braseiros: campanha.braseiros,
      andando: this._view.andando,
      tempo: this._tempoAnimacao,
      objetivo: this._objetivo(),
      ouro: campanha.ouro,
      tempoJogo: campanha.tempoJogo,
      regiao: this._regiao(),
      prompt: this._promptInteracao(),
      party: campanha.party.map<ResumoHeroiView>((heroi) => {
        const info = CLASSES[heroi.classeId];
        return {
          id: heroi.id,
          nome: heroi.nome,
          classe: info.nome,
          classeId: heroi.classeId,
          cor: info.cor,
          icone: info.icone,
          nivel: heroi.nivel,
          pv: heroi.pv,
          pvMaximo: heroi.pvMaximo,
          mana: heroi.mana,
          manaMaximo: heroi.manaMaximo,
          vivo: heroi.estaVivo()
        };
      })
    };
  }

  private _objetivo(): string {
    const campanha = this._campanha;
    if (!campanha) {
      return 'O juramento aguarda.';
    }
    if (campanha.temFlag('jogo_concluido')) {
      return 'O juramento foi restaurado. O sol voltou a Heindar.';
    }
    if (campanha.temFlag('rei_revelado')) {
      return 'Desça ao Santuário do Primeiro Juramento pelas ruínas ao sul.';
    }
    if (campanha.temFlag('guardioes_derrotados')) {
      return 'Os três guardiões caíram. Vá ao portão do castelo, ao sul da vila.';
    }
    if (!campanha.temFlag('prologo_concluido')) {
      return 'Fale com o Viajante Encourado na praça de Brumafria.';
    }
    const derrotados = FLAGS_GUARDIOES.filter((flag) => campanha.temFlag(flag)).length;
    return `Derrote os três guardiões (${derrotados}/3): floresta, pântano e fortaleza.`;
  }

  private _regiao(): string {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return 'Heindar';
    }
    const mapa = mundo.mapaAtual;
    if (mapa.id === 'santuario') {
      return 'Sob as ruínas';
    }
    const x = campanha.posicaoX / 32;
    const y = campanha.posicaoY / 32;

    // Áreas ao norte ficam acima da vila; cada caminho leva a um guardião.
    if (y < 40) {
      if (x < 30) {
        return 'Floresta dos Sussurros';
      }
      if (x > 66) {
        return 'Fortaleza do Abismo';
      }
      if (y < 35) {
        return 'Pântano dos Lamentos';
      }
    }
    if (y < 66) {
      return 'Brumafria';
    }
    if (y < 87) {
      return 'Castelo de Heindar';
    }
    return 'Ruínas do Castelo Antigo';
  }

  private _promptInteracao(): string | null {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return null;
    }
    const entidade = mundo.entidadeInteragivel(campanha.posicaoX, campanha.posicaoY, 62);
    if (!entidade) {
      return null;
    }
    if (entidade instanceof Npc) {
      return `E · Conversar com ${entidade.rotulo}`;
    }
    if (entidade instanceof Bau) {
      return entidade.estaAberto(campanha) ? 'E · Baú vazio' : 'E · Abrir baú';
    }
    if (entidade instanceof CristalSalvamento) {
      return `E · ${entidade.nome} (salvar e descansar)`;
    }
    if (entidade instanceof ChefeMundo) {
      return `E · Enfrentar ${entidade.rotulo}`;
    }
    if (entidade instanceof Portal) {
      return `E · Viajar para ${entidade.nome}`;
    }
    if (entidade instanceof Portao) {
      return entidade.aberto ? 'E · Atravessar o portão' : 'E · Examinar o portão';
    }
    if (entidade instanceof Braseiro) {
      return 'E · Tocar a brasa antiga';
    }
    return `E · Examinar ${entidade.rotulo}`;
  }

  // ============================== INTERAÇÃO ==============================

  private _interagir(): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo || this._view.tela !== 'mundo') {
      return;
    }
    const entidade = mundo.entidadeInteragivel(campanha.posicaoX, campanha.posicaoY, 62);
    if (!entidade) {
      return;
    }

    try {
      const resultado = entidade.interagir(campanha);
      if (!resultado) {
        return;
      }
      this._tratarInteracao(resultado, entidade.id);
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _tratarInteracao(resultado: ResultadoInteracao, entidadeId: string): void {
    switch (resultado.tipo) {
      case 'dialogo':
        this._abrirDialogo(resultado.dialogoId, entidadeId);
        return;
      case 'loja':
        this._abrirLoja(resultado.lojaId);
        return;
      case 'recrutamento':
        this._abrirRecrutamento();
        return;
      case 'cristal':
        this._interagirCristal(entidadeId);
        return;
      case 'batalha':
        this._iniciarEncontro(resultado.encontro, entidadeId);
        return;
      case 'chefe': {
        const encontro = obterEncontro(resultado.encontroId);
        if (encontro.dialogoAntes) {
          this._abrirDialogo(
            encontro.dialogoAntes,
            entidadeId,
            `iniciar_encontro:${encontro.id}:${entidadeId}`
          );
        } else {
          this._iniciarEncontro(encontro, entidadeId);
        }
        return;
      }
      case 'portal':
        this._viajar(resultado);
        return;
      case 'bau':
        this._som('bau');
        this._view.avisar(resultado.mensagem, 'sucesso');
        this._atualizarHud();
        return;
      case 'braseiro':
        this._som('magia');
        this._view.avisar(resultado.mensagem, 'info');
        if (resultado.dialogoId) {
          this._abrirDialogo(resultado.dialogoId);
        }
        return;
      case 'texto':
        this._view.mostrarTexto(resultado.titulo, resultado.texto);
        return;
      case 'sistema':
        this._view.avisar(resultado.mensagem, 'info');
        return;
      case 'fim':
        this._mostrarFinal();
        return;
    }
  }

  private _interagirCristal(entidadeId: string): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return;
    }
    const entidade = mundo.entidade(entidadeId);
    const nome = entidade?.rotulo ?? 'Cristal de memória';
    campanha.curarGrupo();
    campanha.pontoSalvamento = nome;
    this._audio.tocarMusica('vila');
    this._som('cura');
    this._view.avisar(`${nome} pulsa. O grupo recupera PV e mana.`, 'sucesso');
    this._abrirSlots('salvar');
  }

  private _viajar(resultado: Extract<ResultadoInteracao, { tipo: 'portal' }>): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return;
    }
    campanha.mapaAtual = resultado.mapaId;
    campanha.posicaoX = resultado.x * 32 + 16;
    campanha.posicaoY = resultado.y * 32 + 28;
    mundo.mudarMapa(resultado.mapaId);
    mundo.sincronizar(campanha);
    this._som('confirmar');
    this._mostrarMundo();
    this._audio.tocarMusica(resultado.musica);
    this._view.avisar(`${resultado.nome}.`, 'info');
  }

  // ================================ DIÁLOGO ================================

  private _abrirDialogo(id: string, entidadeId?: string, acaoApos?: string): void {
    const linhas = obterDialogo(id);
    if (linhas.length === 0) {
      return;
    }
    this._dialogo = { id, linhas, indice: 0 };
    this._dialogoApos = acaoApos ?? null;
    if (entidadeId) {
      this._aplicarFlagsDeDialogo(id);
    }
    const primeira = linhas[0];
    if (primeira) {
      this._mostrarLinha(primeira);
    }
  }

  private _aplicarFlagsDeDialogo(id: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    if (id === 'revelacao_rei') {
      campanha.definirFlag('rei_revelado');
      campanha.definirFlag('santuario_aberto');
      this._verificarProgresso();
    }
  }

  private _mostrarLinha(linha: LinhaDialogo): void {
    const dialogo = this._dialogo;
    if (!dialogo) {
      return;
    }
    this._view.mostrarDialogo(
      linha.orador,
      linha.texto,
      linha.retratoClasse,
      linha.escolhas,
      dialogo.indice,
      dialogo.linhas.length
    );
  }

  private _avancarDialogo(): void {
    const dialogo = this._dialogo;
    if (!dialogo) {
      return;
    }
    const linha = dialogo.linhas[dialogo.indice];
    if (!linha) {
      this._encerrarDialogo();
      return;
    }
    if (linha.escolhas && linha.escolhas.length > 0) {
      return;
    }

    const acaoFinal = linha.acaoFinal;
    dialogo.indice += 1;

    if (dialogo.indice >= dialogo.linhas.length) {
      this._view.fecharSobreposicao();
      this._dialogo = null;
      const acaoApos = this._dialogoApos;
      this._dialogoApos = null;
      if (acaoFinal) {
        this._executarAcao(acaoFinal);
      }
      if (acaoApos) {
        this._executarAcao(acaoApos);
      }
      this._posDialogo();
      return;
    }

    if (acaoFinal) {
      this._executarAcao(acaoFinal);
    }
    const proxima = dialogo.linhas[dialogo.indice];
    if (proxima && this._dialogo) {
      this._mostrarLinha(proxima);
    }
  }

  private _escolherDialogo(indice: number): void {
    const dialogo = this._dialogo;
    if (!dialogo) {
      return;
    }
    const linha = dialogo.linhas[dialogo.indice];
    const escolha = linha?.escolhas?.[indice];
    if (!escolha) {
      return;
    }
    this._view.fecharSobreposicao();
    this._dialogo = null;
    this._dialogoApos = null;
    this._executarAcao(escolha.acao);
    this._posDialogo();
  }

  private _encerrarDialogo(): void {
    this._view.fecharSobreposicao();
    this._dialogo = null;
    this._dialogoApos = null;
    this._posDialogo();
  }

  private _posDialogo(): void {
    const mundo = this._mundo;
    const campanha = this._campanha;
    if (mundo && campanha) {
      this._verificarProgresso();
      mundo.sincronizar(campanha);
    }
    if (this._view.tela === 'mundo' && this._view.overlay === null) {
      this._atualizarHud();
    }
  }

  private _fecharTexto(): void {
    this._view.fecharSobreposicao();
    this._atualizarHud();
  }

  // ================================ AÇÕES ================================

  private _executarAcao(acao: string): void {
    const [nome, ...partes] = acao.split(':');
    try {
      switch (nome) {
        case 'concluir_prologo':
          this._concluirPrologo();
          return;
        case 'abrir_loja':
          this._abrirLoja(partes[0] ?? 'loja_brumafria');
          return;
        case 'curar_grupo':
          this._curarGrupo();
          return;
        case 'iniciar_arena_duelo':
          this._iniciarArena('arena_duelo');
          return;
        case 'iniciar_arena_equipe':
          this._iniciarArena('arena_equipe');
          return;
        case 'abrir_recrutamento':
          this._abrirRecrutamento();
          return;
        case 'recrutar_nara':
          this._recrutar('arqueiro', NOME_NARA, 'recrutou_nara');
          return;
        case 'recrutar_soren':
          this._recrutar('mago', NOME_SOREN, 'recrutou_soren');
          return;
        case 'recrutar_darian':
          this._recrutar('paladino', NOME_DARIAN, 'recrutou_darian');
          return;
        case 'iniciar_encontro': {
          const encontro = obterEncontro(partes[0] ?? '');
          this._iniciarEncontro(encontro, partes[1]);
          return;
        }
        case 'finalizar_jogo':
          this._mostrarFinal();
          return;
        case 'fechar':
        default:
          return;
      }
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _concluirPrologo(): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    if (campanha.temFlag('prologo_concluido')) {
      return;
    }
    campanha.definirFlag('prologo_concluido');
    const lia = campanha.recrutarCompanheiro(
      'curandeiro',
      NOME_LIA,
      Math.max(2, campanha.nivelMedio),
      'recrutou_lia'
    );
    campanha.adicionarItem('pocao_menor', 2);
    campanha.adicionarItem('erva_curativa', 2);
    this._som('levelup');
    this._view.avisar(
      lia
        ? 'Lia entrou no grupo. O juramento agora tem duas vozes.'
        : 'Lia já caminha com você.',
      'sucesso'
    );
  }

  private _recrutar(classe: ClasseId, nome: string, flag: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    if (campanha.temFlag(flag)) {
      this._view.avisar(`${nome} já faz parte do grupo.`, 'info');
      return;
    }
    const personagem = campanha.recrutarCompanheiro(
      classe,
      nome,
      Math.max(1, campanha.nivelMedio),
      flag
    );
    campanha.definirFlag(flag);
    this._som('levelup');
    this._view.avisar(
      personagem ? `${nome} entrou no grupo.` : `${nome} aguarda na reserva.`,
      'sucesso'
    );
  }

  private _curarGrupo(): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    campanha.curarGrupo();
    this._som('cura');
    this._view.avisar('O grupo está inteiro outra vez.', 'sucesso');
  }

  private _iniciarArena(id: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    campanha.curarGrupo();
    this._iniciarEncontro(obterEncontro(id));
  }

  // ================================ BATALHA ================================

  private _iniciarEncontro(encontro: EncontroBatalha, entidadeBatalha?: string): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      return;
    }
    this._view.fecharSobreposicao();

    const aliados =
      encontro.modo === 'duelo'
        ? [campanha.lider]
        : campanha.party.filter((heroi) => heroi.estaVivo());

    if (aliados.length === 0) {
      this._mostrarGameOver();
      return;
    }

    const inimigos = criarInimigosDoEncontro(encontro, 500);
    this._temaBatalha = mundo.mapaAtual.tema;
    this._encontroAtual = encontro;
    this._entidadeBatalha = entidadeBatalha ?? null;
    this._resultadoAplicado = false;
    this._recompensa = null;

    this._batalha = new Batalha({
      modo: encontro.modo,
      aliados,
      inimigos,
      inventario: campanha.inventario,
      rng: this._rng,
      podeFugir: encontro.modo === 'equipes' && !encontro.chefeId,
      nomeLocal: encontro.nomeLocal
    });

    this._audio.tocarMusica(encontro.musica ?? (encontro.chefeId ? 'chefe' : 'batalha'));
    this._view.mostrarBatalha(this._estadoBatalhaView());
  }

  private _estadoBatalhaView(): EstadoBatalhaView {
    const batalha = this._batalha;
    if (!batalha) {
      throw new Error('Nenhuma batalha ativa.');
    }
    const ator = batalha.atorAtual;
    const itens = batalha.itensDeBatalha.map<ItemBatalhaView>((entrada) => {
      const efeito = entrada.item.efeito;
      const alvo: ItemBatalhaView['alvo'] =
        efeito?.reviver !== undefined
          ? 'aliadoCaido'
          : efeito?.dano !== undefined || efeito?.alvoDano === 'todosInimigos'
            ? 'inimigo'
            : 'aliado';
      return {
        id: entrada.item.id,
        nome: entrada.item.nome,
        descricao: entrada.item.descricao,
        icone: entrada.item.icone,
        quantidade: entrada.quantidade,
        alvo
      };
    });

    const declaracoes = batalha.declaracoes.map<DeclaracaoView>((declaracao) => {
      const autor = batalha.aliados.find((aliado) => aliado.id === declaracao.atorId);
      return {
        ator: autor?.nome ?? `#${declaracao.atorId}`,
        acao: this._nomeAcaoDeclarada(batalha, declaracao),
        icone: declaracao.tipo === 'item' ? '🎒' : declaracao.tipo === 'defender' ? '🔰' : '⚔'
      };
    });

    return {
      modo: batalha.modo,
      nomeLocal: batalha.nomeLocal,
      tema: this._temaBatalha,
      rodada: batalha.rodada,
      fase: batalha.fase,
      aliados: batalha.aliados.map((aliado) => this._combatente(aliado)),
      inimigos: batalha.inimigos.map((inimigo) => this._combatente(inimigo)),
      atorAtual: ator ? this._combatente(ator) : null,
      acoes: ator ? batalha.acoesDoAtor(ator.id) : [],
      itens,
      ordem: batalha.ordemRodada,
      declaracoes,
      historico: batalha.historico.map((registro) => registro.mensagem),
      podeFugir: batalha.podeFugir,
      resultado: batalha.resultado,
      recompensa: this._recompensa
    };
  }

  private _combatente(jogador: Jogador): CombatenteView {
    const info = CLASSES[jogador.classeId];
    return {
      id: jogador.id,
      nome: jogador.nome,
      classe: jogador.classe,
      classeId: jogador.classeId,
      cor: info.cor,
      icone: jogador.ehChefe ? '☠' : info.icone,
      nivel: jogador.nivel,
      pv: jogador.pv,
      pvMaximo: jogador.pvMaximo,
      mana: jogador.mana,
      manaMaximo: jogador.manaMaximo,
      velocidade: jogador.velocidade,
      vivo: jogador.estaVivo(),
      invocacao: jogador.ehInvocacao,
      chefe: jogador.ehChefe,
      ...(jogador instanceof Chefe ? { fase: jogador.fase } : {}),
      efeitos: jogador.efeitos.map((efeito) => ({
        nome: efeito.nome,
        icone: efeito.icone,
        duracao: efeito.duracao
      }))
    };
  }

  private _nomeAcaoDeclarada(batalha: Batalha, declaracao: AcaoDeclarada): string {
    if (declaracao.tipo === 'defender') {
      return 'Defender';
    }
    if (declaracao.tipo === 'ataque') {
      return 'Atacar';
    }
    if (declaracao.tipo === 'item') {
      try {
        return declaracao.itemId ? obterItem(declaracao.itemId).nome : 'Item';
      } catch {
        return 'Item';
      }
    }
    const autor = batalha.aliados.find((aliado) => aliado.id === declaracao.atorId);
    const habilidade: DefinicaoHabilidade | undefined = autor?.habilidades.find(
      (candidata) => candidata.id === declaracao.habilidadeId
    );
    return habilidade?.nome ?? declaracao.habilidadeId ?? 'Habilidade';
  }

  private _comandoBatalha(comando: ComandoBatalha): void {
    const batalha = this._batalha;
    if (!batalha) {
      return;
    }
    try {
      switch (comando.tipo) {
        case 'atacar': {
          const ator = batalha.atorAtual;
          if (ator) {
            batalha.declararAtaque(ator.id, comando.alvoId);
            this._som('confirmar');
          }
          break;
        }
        case 'habilidade': {
          const ator = batalha.atorAtual;
          if (ator) {
            batalha.declararHabilidade(ator.id, comando.habilidadeId, comando.alvoId);
            this._som('magia');
          }
          break;
        }
        case 'item': {
          const ator = batalha.atorAtual;
          if (ator) {
            batalha.declararItem(ator.id, comando.itemId, comando.alvoId);
            this._som('item');
          }
          break;
        }
        case 'defender': {
          const ator = batalha.atorAtual;
          if (ator) {
            batalha.declararDefesa(ator.id);
            this._som('confirmar');
          }
          break;
        }
        case 'auto': {
          batalha.declararAuto();
          this._som('confirmar');
          break;
        }
        case 'voltar': {
          batalha.voltarDeclaracao();
          this._som('cancelar');
          break;
        }
        case 'fugir': {
          const resultado = batalha.tentarFugir();
          this._view.avisar(resultado.mensagem, resultado.sucesso ? 'info' : 'erro');
          if (resultado.sucesso) {
            this._processarResultadoBatalha();
          }
          break;
        }
        case 'avancar': {
          batalha.executarProximaAcao();
          this._processarResultadoBatalha();
          break;
        }
        case 'continuar': {
          this._encerrarBatalha();
          return;
        }
      }

      if (this._batalha) {
        this._view.atualizarBatalha(this._estadoBatalhaView());
      }
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _processarResultadoBatalha(): void {
    const batalha = this._batalha;
    const campanha = this._campanha;
    const encontro = this._encontroAtual;
    if (!batalha || !campanha || !encontro) {
      return;
    }
    const resultado = batalha.resultado;
    if (!resultado || this._resultadoAplicado) {
      return;
    }
    this._resultadoAplicado = true;
    campanha.registrarBatalha(resultado.vitoria);

    const niveis: string[] = [];
    let xp = 0;
    let ouro = 0;

    if (resultado.vitoria) {
      xp = resultado.xpGanho;
      ouro = resultado.ouroGanho + (encontro.ouroBonus ?? 0);

      for (const elevacao of campanha.adicionarXp(xp)) {
        const habilidades = elevacao.habilidadesNovas.map((habilidade) => habilidade.nome).join(', ');
        niveis.push(
          `${elevacao.personagem} subiu ${elevacao.niveis} nível(is)${
            habilidades ? ` — ${habilidades}` : ''
          }`
        );
      }
      campanha.adicionarOuro(ouro);
      for (const item of resultado.itensGanhos) {
        campanha.adicionarItem(item.itemId, item.quantidade);
      }

      if (encontro.flagVitoria) {
        campanha.definirFlag(encontro.flagVitoria);
      }
      if (encontro.id.startsWith('arena_')) {
        campanha.definirFlag('arena_vitoria');
      }
      if (this._entidadeBatalha && this._mundo) {
        this._mundo.marcarInimigoDerrotado(this._entidadeBatalha);
      }
      this._verificarProgresso();
      this._som('vitoria');
      if (niveis.length > 0) {
        this._som('levelup');
      }
    } else if (resultado.fugiu) {
      if (this._entidadeBatalha && this._mundo) {
        this._mundo.armarCooldownInimigo(this._entidadeBatalha, 3);
      }
      this._som('cancelar');
    } else {
      this._som('derrota');
    }

    this._recompensa = {
      xp,
      ouro,
      itens: resultado.itensGanhos.map((item) => {
        const definicao = obterItem(item.itemId);
        return {
          nome: definicao.nome,
          quantidade: item.quantidade,
          icone: definicao.icone
        };
      }),
      niveis
    };
  }

  private _encerrarBatalha(): void {
    const batalha = this._batalha;
    const resultado = batalha?.resultado ?? null;
    const encontro = this._encontroAtual;
    const derrota = resultado !== null && !resultado.vitoria && !resultado.fugiu;

    this._batalha = null;
    this._encontroAtual = null;
    this._entidadeBatalha = null;
    this._recompensa = null;
    this._resultadoAplicado = false;
    this._view.fecharSobreposicao();

    if (derrota) {
      this._mostrarGameOver();
      return;
    }

    this._mostrarMundo();
    if (resultado?.vitoria && encontro?.dialogoDepois) {
      this._abrirDialogo(encontro.dialogoDepois);
    }
  }

  // ================================= MENU =================================

  private _abrirMenu(): void {
    if (!this._campanha || this._view.tela !== 'mundo') {
      return;
    }
    this._menuAba = 'grupo';
    this._audio.tocarEfeito('confirmar');
    this._view.mostrarMenu(this._estadoMenu());
  }

  private _fecharMenu(): void {
    this._view.fecharSobreposicao();
    this._atualizarHud();
  }

  private _trocarAbaMenu(aba: AbaMenu): void {
    this._menuAba = aba;
    this._view.mostrarMenu(this._estadoMenu());
    this._audio.tocarEfeito('confirmar');
  }

  private _estadoMenu(): EstadoMenuView {
    const campanha = this._campanha;
    if (!campanha) {
      throw new Error('A campanha não foi inicializada.');
    }
    const partyIds = new Set(campanha.party.map((heroi) => heroi.id));
    const ficha = (heroi: Jogador): FichaView => {
      const info = CLASSES[heroi.classeId];
      return {
        id: heroi.id,
        nome: heroi.nome,
        classe: info.nome,
        classeId: heroi.classeId,
        cor: info.cor,
        icone: info.icone,
        nivel: heroi.nivel,
        xp: heroi.xp,
        xpProximo: heroi.xpProximo,
        pv: heroi.pv,
        pvMaximo: heroi.pvMaximo,
        mana: heroi.mana,
        manaMaximo: heroi.manaMaximo,
        ataque: heroi.ataque,
        defesa: heroi.defesa,
        velocidade: Math.round(heroi.velocidade),
        sorte: Math.round(heroi.sorte),
        vivo: heroi.estaVivo(),
        equipamento: { ...heroi.equipamento },
        habilidades: heroi.habilidades,
        efeitos: heroi.efeitos.map((efeito) => ({
          nome: efeito.nome,
          icone: efeito.icone,
          duracao: efeito.duracao
        })),
        noGrupo: partyIds.has(heroi.id)
      };
    };

    const inventario = campanha.listarInventario().map<ItemInventarioView>((entrada) => ({
      id: entrada.item.id,
      nome: entrada.item.nome,
      descricao: entrada.item.descricao,
      icone: entrada.item.icone,
      tipo: entrada.item.tipo,
      preco: entrada.item.preco,
      quantidade: entrada.quantidade,
      raridade: entrada.item.raridade,
      equipavel: entrada.item.equipamento !== undefined
    }));

    const missoes = MISSOES.map<MissaoView>((missao) => ({
      titulo: missao.titulo,
      descricao: missao.descricao,
      objetivo: missao.objetivo,
      recompensa: missao.recompensa,
      principal: missao.principal,
      concluida: missao.flagConcluida ? campanha.temFlag(missao.flagConcluida) : false
    }));

    return {
      aba: this._menuAba,
      ouro: campanha.ouro,
      tempoJogo: campanha.tempoJogo,
      local: this._mundo?.mapaAtual.nome ?? 'Heindar',
      party: campanha.party.map(ficha),
      reserva: campanha.reserva.map(ficha),
      inventario,
      missoes,
      mutado: this._audio.mutado
    };
  }

  private _usarItem(itemId: string, alvoId: number): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      const resultado = campanha.usarItemFora(itemId, alvoId);
      this._som('item');
      this._view.avisar(resultado.mensagem, 'sucesso');
      this._view.mostrarMenu(this._estadoMenu());
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _equipar(personagemId: number, itemId: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      campanha.equipar(personagemId, itemId);
      this._som('confirmar');
      this._view.avisar('Equipamento atualizado.', 'sucesso');
      this._view.mostrarMenu(this._estadoMenu());
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _desequipar(personagemId: number, slot: SlotEquipamento): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      campanha.desequipar(personagemId, slot);
      this._som('confirmar');
      this._view.mostrarMenu(this._estadoMenu());
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _moverGrupo(id: number, paraGrupo: boolean): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      if (paraGrupo) {
        campanha.moverParaGrupo(id);
      } else {
        campanha.moverParaReserva(id);
      }
      this._som('confirmar');
      this._view.mostrarMenu(this._estadoMenu());
    } catch (erro) {
      this._erro(erro);
    }
  }

  // ================================= LOJA =================================

  private _abrirLoja(id: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    this._lojaId = id;
    this._lojaAba = 'comprar';
    this._som('confirmar');
    this._view.mostrarLoja(this._estadoLoja());
  }

  private _fecharLoja(): void {
    this._lojaId = null;
    this._view.fecharSobreposicao();
    this._atualizarHud();
  }

  private _trocarAbaLoja(aba: 'comprar' | 'vender'): void {
    this._lojaAba = aba;
    this._view.mostrarLoja(this._estadoLoja());
  }

  private _estadoLoja(): EstadoLojaView {
    const campanha = this._campanha;
    if (!campanha || !this._lojaId) {
      throw new Error('Nenhuma loja aberta.');
    }
    const loja = obterLoja(this._lojaId);

    const itens =
      this._lojaAba === 'comprar'
        ? loja.itens.map<ItemLojaView>((itemId) => {
            const item = obterItem(itemId);
            return {
              id: item.id,
              nome: item.nome,
              descricao: item.descricao,
              icone: item.icone,
              preco: item.preco,
              raridade: item.raridade,
              tipo: item.tipo,
              quantidade: campanha.inventario.quantidade(item.id)
            };
          })
        : campanha.listarInventario().map<ItemLojaView>((entrada) => ({
            id: entrada.item.id,
            nome: entrada.item.nome,
            descricao: entrada.item.descricao,
            icone: entrada.item.icone,
            preco: entrada.item.preco,
            raridade: entrada.item.raridade,
            tipo: entrada.item.tipo,
            quantidade: entrada.quantidade
          }));

    return {
      id: loja.id,
      nome: loja.nome,
      descricao: loja.descricao,
      ouro: campanha.ouro,
      aba: this._lojaAba,
      itens
    };
  }

  private _comprar(itemId: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      campanha.comprar(itemId);
      this._som('item');
      this._view.avisar(`${obterItem(itemId).nome} comprado.`, 'sucesso');
      this._view.mostrarLoja(this._estadoLoja());
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _vender(itemId: string): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      campanha.vender(itemId);
      this._som('item');
      this._view.avisar(`${obterItem(itemId).nome} vendido.`, 'sucesso');
      this._view.mostrarLoja(this._estadoLoja());
    } catch (erro) {
      this._erro(erro);
    }
  }

  // ============================== RECRUTAMENTO ==============================

  private _abrirRecrutamento(): void {
    if (!this._campanha) {
      return;
    }
    this._recrutamentoAberto = true;
    this._som('confirmar');
    this._view.mostrarRecrutamento(this._estadoRecrutamento());
  }

  private _fecharRecrutamento(): void {
    this._recrutamentoAberto = false;
    this._view.fecharSobreposicao();
    this._atualizarHud();
  }

  private _estadoRecrutamento(): EstadoRecrutamentoView {
    const campanha = this._campanha;
    if (!campanha) {
      throw new Error('A campanha não foi inicializada.');
    }
    const mercenarios = MERCADORES_DE_HEROIS.map<MercenarioView>((mercador) => ({
      classe: mercador.classe,
      nome: mercador.nome,
      titulo: mercador.titulo,
      descricao: mercador.descricao,
      custo: mercador.custo,
      icone: mercador.icone,
      cor: mercador.cor,
      contratado: campanha.temFlag(`mercenario_${mercador.classe}`)
    }));
    return {
      ouro: campanha.ouro,
      nivelMedio: campanha.nivelMedio,
      mercenarios
    };
  }

  private _contratar(classe: ClasseId): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      const personagem = campanha.contratarMercenario(classe);
      this._som('levelup');
      this._view.avisar(`${personagem.nome} entrou na reserva.`, 'sucesso');
      this._view.mostrarRecrutamento(this._estadoRecrutamento());
    } catch (erro) {
      this._erro(erro);
    }
  }

  // ================================ SALVAR ================================

  private _abrirSlots(modo: 'salvar' | 'carregar'): void {
    this._slotsModo = modo;
    this._slotsTitulo =
      modo === 'salvar'
        ? this._campanha?.pontoSalvamento ?? 'Cristal de memória'
        : 'Escolha uma memória';
    this._view.mostrarSlots(modo, this._armazenamento.listar(), this._slotsTitulo);
    this._som('confirmar');
  }

  private _fecharSlots(): void {
    this._view.fecharSobreposicao();
    this._atualizarHud();
  }

  private _salvarSlot(slot: number): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    try {
      this._armazenamento.salvar(slot, campanha.paraDados());
      this._som('salvar');
      this._view.avisar('A memória foi guardada no cristal.', 'sucesso');
      this._view.mostrarSlots('salvar', this._armazenamento.listar(), this._slotsTitulo);
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _carregarSlot(slot: number): void {
    try {
      const dados = this._armazenamento.carregar(slot);
      if (!dados) {
        this._view.avisar('Este espaço está vazio.', 'erro');
        return;
      }
      this._campanha = Campanha.deDados(dados);
      this._mundo = new Mundo(this._campanha.mapaAtual);
      this._mundo.sincronizar(this._campanha);
      this._batalha = null;
      this._dialogo = null;
      this._lojaId = null;
      this._recrutamentoAberto = false;
      this._recompensa = null;
      this._resultadoAplicado = false;
      this._view.fecharSobreposicao();
      this._mostrarMundo();
      this._som('salvar');
      this._view.avisar(`Jornada restaurada: ${dados.pontoSalvamento}.`, 'sucesso');
    } catch (erro) {
      this._erro(erro);
    }
  }

  private _apagarSlot(slot: number): void {
    try {
      this._armazenamento.apagar(slot);
      this._view.avisar('Memória apagada.', 'info');
      this._view.mostrarSlots(this._slotsModo, this._armazenamento.listar(), this._slotsTitulo);
    } catch (erro) {
      this._erro(erro);
    }
  }

  // ============================== PROGRESSO ==============================

  private _verificarProgresso(): void {
    const campanha = this._campanha;
    if (!campanha) {
      return;
    }
    if (FLAGS_GUARDIOES.every((flag) => campanha.temFlag(flag))) {
      campanha.definirFlag('guardioes_derrotados');
    }
    if (campanha.temFlag('rei_revelado')) {
      campanha.definirFlag('santuario_aberto');
    }
    this._mundo?.sincronizar(campanha);
  }

  private _estatisticas(): EstatisticasView {
    const campanha = this._campanha;
    if (!campanha) {
      return {
        tempoJogo: 0,
        batalhas: 0,
        vitorias: 0,
        nivelMedio: 1,
        ouro: 0,
        herois: [],
        guardioes: 0
      };
    }
    return {
      tempoJogo: campanha.tempoJogo,
      batalhas: campanha.quantidadeBatalhas,
      vitorias: campanha.quantidadeVitorias,
      nivelMedio: campanha.nivelMedio,
      ouro: campanha.ouro,
      herois: campanha.party.map((heroi) => heroi.nome),
      guardioes: FLAGS_GUARDIOES.filter((flag) => campanha.temFlag(flag)).length
    };
  }

  private _mostrarGameOver(): void {
    this._batalha = null;
    this._view.fecharSobreposicao();
    this._view.mostrarGameOver(this._estatisticas());
    this._audio.tocarMusica('derrota');
    this._som('derrota');
  }

  private _renascer(): void {
    const campanha = this._campanha;
    const mundo = this._mundo;
    if (!campanha || !mundo) {
      this._mostrarTitulo();
      return;
    }
    const inicio = mundo.mapa('mundo').ponto('inicio');
    campanha.mapaAtual = 'mundo';
    campanha.posicaoX = inicio.x * 32 + 16;
    campanha.posicaoY = inicio.y * 32 + 28;
    for (const heroi of campanha.todos) {
      if (!heroi.estaVivo()) {
        heroi.reviver(0.6);
      } else {
        heroi.recuperarVida(heroi.pvMaximo);
        heroi.recuperarMana(heroi.manaMaximo);
      }
    }
    mundo.mudarMapa('mundo');
    mundo.sincronizar(campanha);
    this._view.fecharSobreposicao();
    this._mostrarMundo();
    this._view.avisar('O cristal de Brumafria devolve o grupo ao começo.', 'info');
  }

  private _mostrarFinal(): void {
    const campanha = this._campanha;
    if (campanha) {
      campanha.definirFlag('jogo_concluido');
      this._verificarProgresso();
    }
    this._batalha = null;
    this._view.fecharSobreposicao();
    this._view.mostrarFinal(this._estatisticas());
    this._audio.tocarMusica('final');
    this._som('vitoria');
  }

  private _voltarTitulo(): void {
    this._view.fecharSobreposicao();
    this._mostrarTitulo();
  }

  private _alternarSom(): void {
    const mutado = this._audio.alternarMudo();
    this._som('confirmar');
    this._view.avisar(mutado ? 'Som desativado.' : 'Som ativado.', 'info');
    if (this._campanha) {
      this._view.mostrarMenu(this._estadoMenu());
    }
  }

  // ================================ UTIL ================================

  private _som(nome: NomeEfeitoSonoro): void {
    this._audio.tocarEfeito(nome);
  }

  private _erro(erro: unknown): void {
    const mensagem = erro instanceof ErroDeJogo || erro instanceof Error ? erro.message : String(erro);
    this._som('erro');
    this._view.avisar(mensagem, 'erro');
  }
}

// Reexporta o manifesto para que ferramentas de build consigam validar
// que os caminhos opcionais de arte e áudio continuam documentados.
export { ASSETS };
