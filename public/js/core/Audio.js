import { ASSETS, EFEITOS_COM_ARQUIVO } from '../data/assets.js';
const FREQUENCIAS_BASE = {
    titulo: 110,
    mundo: 98,
    vila: 130.81,
    floresta: 87.31,
    pantano: 77.78,
    fortaleza: 92.5,
    castelo: 103.83,
    ruinas: 73.42,
    santuario: 65.41,
    batalha: 146.83,
    chefe: 138.59,
    final: 130.81,
    vitoria: 164.81
};
/**
 * Motor de áudio.
 *
 * Primeiro tenta carregar os arquivos reais em public/assets/audio.
 * Se eles não existirem, sintetiza uma trilha ambiente curta e efeitos
 * com Web Audio, para que o jogo nunca fique silencioso por falta de asset.
 */
export class AudioJogo {
    constructor() {
        this._mutado = false;
        this._temaAtual = null;
        this._elemento = null;
        this._contexto = null;
        this._osciladores = [];
        this._efeitosFalhos = new Set();
        /** Tema que o navegador bloqueou (autoplay) e que toca no primeiro gesto. */
        this._pendente = null;
    }
    get mutado() {
        return this._mutado;
    }
    get temaAtual() {
        return this._temaAtual;
    }
    /**
     * Chamado em qualquer clique/tecla. Libera o AudioContext e, se a música da
     * tela inicial foi bloqueada pela política de autoplay do navegador, toca
     * agora (antes ela só voltava ao desativar e reativar o som no menu).
     */
    desbloquear() {
        const contexto = this.garantirContexto();
        if (contexto && contexto.state === 'suspended') {
            void contexto.resume();
        }
        if (this._pendente && !this._mutado) {
            const tema = this._pendente;
            this._pendente = null;
            this.tocarMusica(tema, true);
        }
    }
    alternarMudo() {
        this._mutado = !this._mutado;
        if (this._mutado) {
            this.pararMusica();
        }
        else if (this._temaAtual) {
            const tema = this._temaAtual;
            this._temaAtual = null;
            this.tocarMusica(tema, true);
        }
        return this._mutado;
    }
    tocarMusica(tema, forcar = false) {
        const ativa = this._elemento !== null || this._osciladores.length > 0;
        if (!forcar && this._temaAtual === tema && (ativa || this._mutado)) {
            return;
        }
        this.pararMusica();
        this._temaAtual = tema;
        this._pendente = null;
        if (this._mutado) {
            return;
        }
        const elemento = new Audio(ASSETS.musica(tema));
        elemento.loop = true;
        elemento.volume = 0.28;
        elemento.preload = 'auto';
        // Guardamos o elemento já agora: assim pararMusica() sempre consegue
        // silenciá-lo, mesmo que o play() ainda não tenha resolvido.
        this._elemento = elemento;
        const falhar = (bloqueado) => {
            if (this._elemento !== elemento || this._temaAtual !== tema) {
                return; // o tema já mudou
            }
            this._elemento = null;
            if (bloqueado) {
                // Autoplay bloqueado: espera o primeiro gesto do jogador.
                this._pendente = tema;
                return;
            }
            if (!this._mutado) {
                this.iniciarSintese(tema);
            }
        };
        elemento.addEventListener('error', () => falhar(false), { once: true });
        elemento.play().catch((erro) => {
            const nome = erro instanceof DOMException ? erro.name : '';
            if (nome === 'AbortError') {
                return; // interrompido por troca de faixa
            }
            falhar(nome === 'NotAllowedError');
        });
    }
    pararMusica() {
        this._pendente = null;
        if (this._elemento) {
            const antigo = this._elemento;
            this._elemento = null;
            antigo.pause();
            antigo.removeAttribute('src');
            antigo.load();
        }
        for (const { osc, ganho } of this._osciladores) {
            try {
                ganho.gain.setTargetAtTime(0, this._contexto?.currentTime ?? 0, 0.05);
                osc.stop((this._contexto?.currentTime ?? 0) + 0.2);
            }
            catch {
                // já parado
            }
        }
        this._osciladores = [];
    }
    tocarEfeito(nome) {
        if (this._mutado) {
            return;
        }
        if (!this._efeitosFalhos.has(nome) && EFEITOS_COM_ARQUIVO.has(nome)) {
            const elemento = new Audio(ASSETS.efeito(nome));
            elemento.volume = 0.4;
            elemento
                .play()
                .catch(() => {
                this._efeitosFalhos.add(nome);
                this.sintetizarEfeito(nome);
            });
            return;
        }
        this.sintetizarEfeito(nome);
    }
    garantirContexto() {
        if (this._contexto) {
            return this._contexto;
        }
        try {
            this._contexto = new AudioContext();
            return this._contexto;
        }
        catch {
            return null;
        }
    }
    iniciarSintese(tema) {
        const contexto = this.garantirContexto();
        if (!contexto || this._mutado) {
            return;
        }
        if (contexto.state === 'suspended') {
            void contexto.resume();
        }
        const base = FREQUENCIAS_BASE[tema] ?? 98;
        const mestre = contexto.createGain();
        mestre.gain.value = 0.05;
        mestre.connect(contexto.destination);
        const filtro = contexto.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.value = 420;
        filtro.Q.value = 0.7;
        filtro.connect(mestre);
        const frequencias = [base, base * 1.5, base * 2.01];
        const tipos = ['sine', 'triangle', 'sine'];
        for (let indice = 0; indice < frequencias.length; indice += 1) {
            const osc = contexto.createOscillator();
            const ganho = contexto.createGain();
            const frequencia = frequencias[indice] ?? base;
            osc.type = tipos[indice] ?? 'sine';
            osc.frequency.value = frequencia;
            ganho.gain.value = indice === 0 ? 0.7 : 0.22;
            const lfo = contexto.createOscillator();
            const lfoGanho = contexto.createGain();
            lfo.frequency.value = 0.05 + indice * 0.017;
            lfoGanho.gain.value = frequencia * 0.006;
            lfo.connect(lfoGanho);
            lfoGanho.connect(osc.frequency);
            lfo.start();
            osc.connect(ganho);
            ganho.connect(filtro);
            osc.start();
            this._osciladores.push({ osc, ganho });
        }
    }
    sintetizarEfeito(nome) {
        const contexto = this.garantirContexto();
        if (!contexto) {
            return;
        }
        if (contexto.state === 'suspended') {
            void contexto.resume();
        }
        const agora = contexto.currentTime;
        const osc = contexto.createOscillator();
        const ganho = contexto.createGain();
        osc.connect(ganho);
        ganho.connect(contexto.destination);
        const perfis = {
            confirmar: { tipo: 'square', inicio: 520, fim: 720, duracao: 0.09, volume: 0.06 },
            cancelar: { tipo: 'square', inicio: 300, fim: 180, duracao: 0.1, volume: 0.05 },
            ataque: { tipo: 'sawtooth', inicio: 210, fim: 90, duracao: 0.11, volume: 0.08 },
            critico: { tipo: 'square', inicio: 460, fim: 120, duracao: 0.2, volume: 0.09 },
            cura: { tipo: 'sine', inicio: 420, fim: 880, duracao: 0.28, volume: 0.07 },
            magia: { tipo: 'triangle', inicio: 280, fim: 760, duracao: 0.3, volume: 0.08 },
            item: { tipo: 'square', inicio: 620, fim: 420, duracao: 0.12, volume: 0.06 },
            erro: { tipo: 'sawtooth', inicio: 150, fim: 80, duracao: 0.2, volume: 0.07 },
            passo: { tipo: 'triangle', inicio: 90, fim: 60, duracao: 0.05, volume: 0.025 },
            vitoria: { tipo: 'triangle', inicio: 440, fim: 880, duracao: 0.55, volume: 0.08 },
            derrota: { tipo: 'sawtooth', inicio: 220, fim: 55, duracao: 0.7, volume: 0.08 },
            levelup: { tipo: 'square', inicio: 523, fim: 1046, duracao: 0.45, volume: 0.08 },
            salvar: { tipo: 'sine', inicio: 660, fim: 990, duracao: 0.35, volume: 0.07 },
            bau: { tipo: 'square', inicio: 340, fim: 680, duracao: 0.18, volume: 0.07 },
            dialogo: { tipo: 'triangle', inicio: 240, fim: 280, duracao: 0.04, volume: 0.03 }
        };
        const perfil = perfis[nome] ?? perfis['confirmar'];
        osc.type = perfil.tipo;
        osc.frequency.setValueAtTime(perfil.inicio, agora);
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, perfil.fim), agora + perfil.duracao);
        ganho.gain.setValueAtTime(0.0001, agora);
        ganho.gain.exponentialRampToValueAtTime(perfil.volume, agora + 0.012);
        ganho.gain.exponentialRampToValueAtTime(0.0001, agora + perfil.duracao);
        osc.start(agora);
        osc.stop(agora + perfil.duracao + 0.02);
    }
}
