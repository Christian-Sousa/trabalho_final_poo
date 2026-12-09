import { AlvoInvalidoError, DadosInvalidosError, EnergiaInsuficienteError, HabilidadeInvalidaError, JogadorDerrotadoError } from '../errors/Erros.js';
import { obterItem } from '../data/itens.js';
import { arredondar, limitar } from '../core/Util.js';
export const NOMES_CLASSES = {
    sem_classe: 'Sem classe',
    guerreiro: 'Guerreiro',
    mago: 'Mago',
    arqueiro: 'Arqueiro',
    curandeiro: 'Curandeiro',
    paladino: 'Paladino',
    vampiro: 'Vampiro',
    barbaro: 'Bárbaro',
    ninja: 'Ninja',
    alquimista: 'Alquimista',
    invocador: 'Invocador',
    necromante: 'Necromante'
};
export const EFEITOS = {
    veneno: {
        nome: 'Veneno',
        descricao: 'Perde 5% dos PV máximos por turno.',
        tipo: 'dano',
        icone: '☠'
    },
    queimadura: {
        nome: 'Queimadura',
        descricao: 'Perde 7% dos PV máximos por turno.',
        tipo: 'dano',
        icone: '🔥'
    },
    congelamento: {
        nome: 'Congelamento',
        descricao: 'Não pode agir enquanto durar.',
        tipo: 'controle',
        icone: '❄'
    },
    sangramento: {
        nome: 'Sangramento',
        descricao: 'Perde 4% dos PV máximos por turno.',
        tipo: 'dano',
        icone: '🩸'
    },
    regeneracao: {
        nome: 'Regeneração',
        descricao: 'Recupera 6% dos PV máximos por turno.',
        tipo: 'cura',
        icone: '🌱'
    },
    ataque_up: {
        nome: 'Ataque Elevado',
        descricao: 'Ataque aumentado.',
        tipo: 'buff',
        icone: '⬆'
    },
    ataque_down: {
        nome: 'Ataque Reduzido',
        descricao: 'Ataque reduzido.',
        tipo: 'debuff',
        icone: '⬇'
    },
    defesa_up: {
        nome: 'Defesa Elevada',
        descricao: 'Defesa aumentada.',
        tipo: 'buff',
        icone: '🛡'
    },
    defesa_down: {
        nome: 'Defesa Reduzida',
        descricao: 'Defesa reduzida.',
        tipo: 'debuff',
        icone: '🔓'
    },
    velocidade_up: {
        nome: 'Velocidade Elevada',
        descricao: 'Velocidade aumentada.',
        tipo: 'buff',
        icone: '💨'
    },
    velocidade_down: {
        nome: 'Velocidade Reduzida',
        descricao: 'Velocidade reduzida.',
        tipo: 'debuff',
        icone: '🐌'
    },
    esquiva: {
        nome: 'Esquiva',
        descricao: 'Chance de evitar ataques.',
        tipo: 'buff',
        icone: '🌫'
    },
    guarda: {
        nome: 'Guarda',
        descricao: 'Dano recebido reduzido em 50%.',
        tipo: 'buff',
        icone: '🔰'
    },
    provocacao: {
        nome: 'Provocação',
        descricao: 'Atrai os ataques dos inimigos.',
        tipo: 'buff',
        icone: '📢'
    },
    maldicao: {
        nome: 'Maldição',
        descricao: 'Recebe 15% a mais de dano.',
        tipo: 'debuff',
        icone: '👁'
    },
    silencio: {
        nome: 'Silêncio',
        descricao: 'Não pode usar habilidades.',
        tipo: 'controle',
        icone: '🔇'
    }
};
const SLOTS = ['arma', 'armadura', 'acessorio'];
/**
 * Classe base de todos os personagens.
 *
 * Atributos são encapsulados e derivados de:
 *   base da classe + crescimento por nível + equipamentos + efeitos.
 *
 * As subclasses sobrescrevem ganchos de combate (dano, cura, esquiva,
 * habilidades especiais) para produzir comportamentos realmente distintos.
 */
export class Jogador {
    constructor(id, nome, classeId, base, crescimento, nivel = 1, xp = 0) {
        this._equipamento = {
            arma: null,
            armadura: null,
            acessorio: null
        };
        this._efeitos = [];
        this._ehInvocacao = false;
        if (!Number.isFinite(id) || id <= 0) {
            throw new DadosInvalidosError('O ID do personagem deve ser um número positivo.');
        }
        const nomeLimpo = nome.trim();
        if (nomeLimpo.length < 2) {
            throw new DadosInvalidosError('O nome do personagem deve ter pelo menos 2 caracteres.');
        }
        if (!Number.isInteger(nivel) || nivel < 1) {
            throw new DadosInvalidosError('O nível do personagem deve ser um inteiro maior que zero.');
        }
        this._id = Math.floor(id);
        this._nome = nomeLimpo;
        this._classeId = classeId;
        this._base = { ...base };
        this._crescimento = { ...crescimento };
        this._nivel = nivel;
        this._xp = Math.max(0, Math.floor(xp));
        this._pv = this.pvMaximo;
        this._mana = this.manaMaximo;
    }
    // ------------------------------ IDENTIDADE ------------------------------
    get id() {
        return this._id;
    }
    get nome() {
        return this._nome;
    }
    set nome(novoNome) {
        const limpo = novoNome.trim();
        if (limpo.length < 2) {
            throw new DadosInvalidosError('O nome do personagem deve ter pelo menos 2 caracteres.');
        }
        this._nome = limpo;
    }
    get classeId() {
        return this._classeId;
    }
    get classe() {
        return NOMES_CLASSES[this._classeId];
    }
    get nivel() {
        return this._nivel;
    }
    get xp() {
        return this._xp;
    }
    get xpProximo() {
        return Jogador.xpParaProximoNivel(this._nivel);
    }
    get ehInvocacao() {
        return this._ehInvocacao;
    }
    get ehChefe() {
        return false;
    }
    marcarComoInvocacao() {
        this._ehInvocacao = true;
    }
    /** Personagens controlados pelo jogador declaram ações; invocações não. */
    get controlavel() {
        return !this._ehInvocacao;
    }
    static xpParaProximoNivel(nivel) {
        return 40 + Math.max(1, nivel) * 24;
    }
    // ------------------------------- ATRIBUTOS -------------------------------
    baseNoNivel() {
        const fator = this._nivel - 1;
        return {
            pvMaximo: Math.round(this._base.pvMaximo + this._crescimento.pvMaximo * fator),
            ataque: arredondar(this._base.ataque + this._crescimento.ataque * fator),
            manaMaximo: Math.round(this._base.manaMaximo + this._crescimento.manaMaximo * fator),
            velocidade: arredondar(this._base.velocidade + this._crescimento.velocidade * fator),
            defesa: arredondar(this._base.defesa + this._crescimento.defesa * fator),
            sorte: arredondar(this._base.sorte + this._crescimento.sorte * fator)
        };
    }
    get bonusEquipamento() {
        const total = {
            pvMaximo: 0,
            ataque: 0,
            manaMaximo: 0,
            velocidade: 0,
            defesa: 0,
            sorte: 0
        };
        for (const slot of SLOTS) {
            const id = this._equipamento[slot];
            if (!id) {
                continue;
            }
            const equipamento = obterItem(id).equipamento;
            if (!equipamento?.bonus) {
                continue;
            }
            total.pvMaximo += equipamento.bonus.pvMaximo ?? 0;
            total.ataque += equipamento.bonus.ataque ?? 0;
            total.manaMaximo += equipamento.bonus.manaMaximo ?? 0;
            total.velocidade += equipamento.bonus.velocidade ?? 0;
            total.defesa += equipamento.bonus.defesa ?? 0;
            total.sorte += equipamento.bonus.sorte ?? 0;
        }
        return total;
    }
    get modificadoresEfeito() {
        let ataque = 1;
        let defesa = 1;
        let velocidade = 1;
        for (const efeito of this._efeitos) {
            const potencia = efeito.potencia || 0.3;
            switch (efeito.id) {
                case 'ataque_up':
                    ataque += potencia;
                    break;
                case 'ataque_down':
                    ataque -= potencia;
                    break;
                case 'defesa_up':
                    defesa += potencia;
                    break;
                case 'defesa_down':
                    defesa -= potencia;
                    break;
                case 'velocidade_up':
                    velocidade += potencia;
                    break;
                case 'velocidade_down':
                    velocidade -= Math.abs(potencia);
                    break;
                default:
                    break;
            }
        }
        return {
            ataque: Math.max(0.25, ataque),
            defesa: Math.max(0.25, defesa),
            velocidade: Math.max(0.25, velocidade)
        };
    }
    get atributos() {
        const base = this.baseNoNivel();
        const bonus = this.bonusEquipamento;
        const mods = this.modificadoresEfeito;
        return {
            pvMaximo: Math.max(1, Math.round(base.pvMaximo + bonus.pvMaximo)),
            ataque: Math.max(1, arredondar((base.ataque + bonus.ataque) * mods.ataque)),
            manaMaximo: Math.max(1, Math.round(base.manaMaximo + bonus.manaMaximo)),
            velocidade: Math.max(1, arredondar((base.velocidade + bonus.velocidade) * mods.velocidade)),
            defesa: Math.max(0, arredondar((base.defesa + bonus.defesa) * mods.defesa)),
            sorte: Math.max(0, arredondar(base.sorte + bonus.sorte))
        };
    }
    get pvMaximo() {
        return this.atributos.pvMaximo;
    }
    get pv() {
        return Math.floor(this._pv);
    }
    get manaMaximo() {
        return this.atributos.manaMaximo;
    }
    get mana() {
        return Math.floor(this._mana);
    }
    get ataque() {
        return this.atributos.ataque;
    }
    get velocidade() {
        return this.atributos.velocidade;
    }
    get defesa() {
        return this.atributos.defesa;
    }
    get sorte() {
        return this.atributos.sorte;
    }
    get percentualVida() {
        return this.pvMaximo === 0 ? 0 : (this._pv / this.pvMaximo) * 100;
    }
    get percentualMana() {
        return this.manaMaximo === 0 ? 0 : (this._mana / this.manaMaximo) * 100;
    }
    estaVivo() {
        return this._pv > 0;
    }
    get equipamento() {
        return { ...this._equipamento };
    }
    get arma() {
        const id = this._equipamento.arma;
        return id ? obterItem(id) : null;
    }
    get poderArma() {
        return this.arma?.equipamento?.poder ?? 2;
    }
    get multiplicadorCritico() {
        let multiplicador = 1.75;
        for (const slot of SLOTS) {
            const id = this._equipamento[slot];
            if (id) {
                multiplicador += obterItem(id).equipamento?.multiplicadorCritico ?? 0;
            }
        }
        return multiplicador;
    }
    get efeitos() {
        return this._efeitos.map((efeito) => ({ ...efeito }));
    }
    temEfeito(id) {
        return this._efeitos.some((efeito) => efeito.id === id);
    }
    get estaAtordoado() {
        return this.temEfeito('congelamento');
    }
    // ------------------------------ EQUIPAMENTO ------------------------------
    equipar(itemId) {
        const item = obterItem(itemId);
        const equipamento = item.equipamento;
        if (!equipamento) {
            throw new DadosInvalidosError(`${item.nome} não é um equipamento.`);
        }
        if (equipamento.classes && !equipamento.classes.includes(this._classeId)) {
            throw new DadosInvalidosError(`${this.nome} não pode equipar ${item.nome}.`);
        }
        const anterior = this._equipamento[equipamento.slot];
        this._equipamento[equipamento.slot] = item.id;
        this.limitarRecursos();
        return anterior;
    }
    desequipar(slot) {
        const anterior = this._equipamento[slot];
        this._equipamento[slot] = null;
        this.limitarRecursos();
        return anterior;
    }
    limitarRecursos() {
        this._pv = Math.min(this._pv, this.pvMaximo);
        this._mana = Math.min(this._mana, this.manaMaximo);
    }
    // -------------------------------- RECURSOS --------------------------------
    recuperarVida(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade <= 0 || !this.estaVivo()) {
            return 0;
        }
        const anterior = this._pv;
        this._pv = Math.min(this.pvMaximo, this._pv + quantidade);
        return Math.round(this._pv - anterior);
    }
    recuperarMana(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade <= 0 || !this.estaVivo()) {
            return 0;
        }
        const anterior = this._mana;
        this._mana = Math.min(this.manaMaximo, this._mana + quantidade);
        return Math.round(this._mana - anterior);
    }
    gastarMana(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade < 0) {
            throw new DadosInvalidosError('O custo de mana deve ser um número não negativo.');
        }
        if (this._mana < quantidade) {
            throw new EnergiaInsuficienteError(this.nome, 'Mana', quantidade, Math.floor(this._mana));
        }
        this._mana -= quantidade;
    }
    reviver(percentual = 0.5) {
        if (this.estaVivo()) {
            return 0;
        }
        this._pv = Math.max(1, Math.round(this.pvMaximo * limitar(percentual, 0.01, 1)));
        this._mana = Math.max(this._mana, Math.round(this.manaMaximo * 0.2));
        return this._pv;
    }
    // -------------------------------- EFEITOS --------------------------------
    aplicarEfeito(id, duracao, potencia = 0, origemId) {
        const meta = EFEITOS[id];
        const existente = this._efeitos.find((efeito) => efeito.id === id);
        if (existente) {
            existente.duracao = Math.max(existente.duracao, Math.ceil(duracao));
            existente.potencia = potencia || existente.potencia;
            existente.recemAplicado = true;
            return { ...existente };
        }
        const efeito = {
            id,
            nome: meta.nome,
            descricao: meta.descricao,
            tipo: meta.tipo,
            duracao: Math.max(1, Math.ceil(duracao)),
            potencia,
            recemAplicado: true,
            icone: meta.icone,
            ...(origemId !== undefined ? { origemId } : {})
        };
        this._efeitos.push(efeito);
        return { ...efeito };
    }
    limparEfeitosNegativos() {
        const negativos = [
            'veneno',
            'queimadura',
            'congelamento',
            'sangramento',
            'ataque_down',
            'defesa_down',
            'velocidade_down',
            'maldicao',
            'silencio'
        ];
        const anterior = this._efeitos.length;
        this._efeitos = this._efeitos.filter((efeito) => !negativos.includes(efeito.id));
        return anterior - this._efeitos.length;
    }
    limparTodosEfeitos() {
        const anterior = this._efeitos.length;
        this._efeitos = [];
        return anterior;
    }
    processarInicioTurno() {
        if (!this.estaVivo()) {
            return [];
        }
        const resultados = [];
        for (const efeito of this._efeitos) {
            if (efeito.tipo !== 'dano' && efeito.tipo !== 'cura') {
                continue;
            }
            const percentual = efeito.id === 'veneno'
                ? 0.05
                : efeito.id === 'queimadura'
                    ? 0.07
                    : efeito.id === 'sangramento'
                        ? 0.04
                        : 0.06;
            const quantidade = Math.max(1, Math.round(this.pvMaximo * percentual));
            if (efeito.tipo === 'dano') {
                this._pv = Math.max(0, this._pv - quantidade);
                resultados.push({
                    tipo: 'efeito',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: this.id,
                    alvo: this.nome,
                    habilidade: efeito.nome,
                    dano: quantidade,
                    vidaRestante: Math.floor(this._pv),
                    efeitoAplicado: efeito.nome,
                    mensagem: `${this.nome} sofre ${quantidade} de dano por ${efeito.nome}.`
                });
            }
            else {
                const curado = this.recuperarVida(quantidade);
                resultados.push({
                    tipo: 'efeito',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: this.id,
                    alvo: this.nome,
                    habilidade: efeito.nome,
                    cura: curado,
                    vidaRestante: Math.floor(this._pv),
                    efeitoAplicado: efeito.nome,
                    mensagem: `${this.nome} regenera ${curado} de PV.`
                });
            }
            if (!this.estaVivo()) {
                break;
            }
        }
        if (this.estaAtordoado && this.estaVivo()) {
            resultados.push({
                tipo: 'efeito',
                autorId: this.id,
                autor: this.nome,
                alvoId: this.id,
                alvo: this.nome,
                habilidade: 'Congelamento',
                efeitoAplicado: 'Congelamento',
                mensagem: `${this.nome} está congelado e não consegue agir.`
            });
        }
        if (this.temEfeito('silencio')) {
            resultados.push({
                tipo: 'efeito',
                autorId: this.id,
                autor: this.nome,
                alvoId: this.id,
                alvo: this.nome,
                habilidade: 'Silêncio',
                efeitoAplicado: 'Silêncio',
                mensagem: `${this.nome} está silenciado.`
            });
        }
        return resultados;
    }
    processarFimTurno() {
        for (const efeito of this._efeitos) {
            if (efeito.recemAplicado) {
                efeito.recemAplicado = false;
                continue;
            }
            efeito.duracao -= 1;
        }
        this._efeitos = this._efeitos.filter((efeito) => efeito.duracao > 0);
    }
    // --------------------------------- COMBATE --------------------------------
    rng(contexto) {
        return contexto?.rng ?? { proximo: () => Math.random() };
    }
    calcularChanceCritico() {
        return limitar(0.05 + this.sorte * 0.005, 0.05, 0.6);
    }
    chanceEsquiva() {
        return 0;
    }
    calcularDanoFisicoBruto(rng) {
        const variacao = 0.92 + rng.proximo() * 0.16;
        return Math.max(1, (this.poderArma + this.ataque) * variacao);
    }
    calcularPoderCura(habilidade) {
        const multiplicador = habilidade?.poder ?? 1;
        return Math.max(1, (12 + this.ataque * 0.9) * multiplicador);
    }
    calcularDanoHabilidade(habilidade, rng) {
        const variacao = 0.92 + rng.proximo() * 0.16;
        const base = habilidade.tipo === 'magia'
            ? this.ataque * habilidade.poder + this.poderArma * 0.35
            : (this.poderArma + this.ataque) * habilidade.poder;
        return Math.max(1, base * variacao);
    }
    reduzirDanoRecebido(dano) {
        return dano;
    }
    atacar(alvo, contexto) {
        this.garantirVivo();
        if (!alvo.estaVivo()) {
            throw new JogadorDerrotadoError(alvo.nome);
        }
        const rng = this.rng(contexto);
        let bruto = this.calcularDanoFisicoBruto(rng);
        const critico = rng.proximo() < this.calcularChanceCritico();
        if (critico) {
            bruto *= this.multiplicadorCritico;
        }
        const dano = alvo.receberDano(bruto, 'fisico', rng);
        const mensagem = dano.esquivou
            ? `${alvo.nome} esquivou do ataque de ${this.nome}.`
            : critico
                ? `${this.nome} acerta ${alvo.nome} com um golpe crítico! ${dano.danoRecebido} de dano.`
                : `${this.nome} ataca ${alvo.nome} e causa ${dano.danoRecebido} de dano.`;
        return {
            tipo: 'ataque',
            autorId: this.id,
            autor: this.nome,
            alvoId: alvo.id,
            alvo: alvo.nome,
            dano: dano.danoRecebido,
            danoAbsorvido: dano.danoAbsorvido,
            bloqueado: dano.bloqueado,
            critico: critico && !dano.esquivou,
            esquivou: dano.esquivou,
            vidaRestante: Math.floor(alvo.pv),
            mensagem
        };
    }
    receberDano(danoBruto, tipo = 'fisico', rng) {
        if (!Number.isFinite(danoBruto) || danoBruto <= 0 || !this.estaVivo()) {
            return { danoRecebido: 0, danoAbsorvido: 0, bloqueado: 0, morto: !this.estaVivo(), esquivou: false };
        }
        const chance = this.chanceEsquiva();
        if (chance > 0 && rng && rng.proximo() < chance) {
            return { danoRecebido: 0, danoAbsorvido: 0, bloqueado: 0, morto: false, esquivou: true };
        }
        const mitigacao = tipo === 'verdadeiro' ? 0 : tipo === 'magico' ? this.defesa * 0.25 : this.defesa * 0.55;
        let dano = Math.max(1, danoBruto - mitigacao);
        dano = this.reduzirDanoRecebido(dano);
        if (this.temEfeito('guarda')) {
            dano *= 0.5;
        }
        if (this.temEfeito('maldicao')) {
            dano *= 1.15;
        }
        const efetivo = Math.max(1, Math.round(dano));
        const absorvido = Math.max(0, Math.round(danoBruto) - efetivo);
        const aplicado = Math.min(Math.floor(this._pv), efetivo);
        this._pv = Math.max(0, this._pv - aplicado);
        return {
            danoRecebido: aplicado,
            danoAbsorvido: absorvido,
            bloqueado: Math.max(0, absorvido),
            morto: !this.estaVivo(),
            esquivou: false
        };
    }
    garantirVivo() {
        if (!this.estaVivo()) {
            throw new JogadorDerrotadoError(this.nome);
        }
    }
    get catalogoHabilidades() {
        return [];
    }
    get habilidades() {
        return this.catalogoHabilidades.filter((habilidade) => habilidade.nivel <= this._nivel);
    }
    resolverAlvos(habilidade, contexto) {
        const vivosInimigos = contexto.inimigos.filter((jogador) => jogador.estaVivo());
        const vivosAliados = contexto.aliados.filter((jogador) => jogador.estaVivo());
        switch (habilidade.alvo) {
            case 'inimigo': {
                if (!contexto.alvo || !contexto.alvo.estaVivo() || !vivosInimigos.includes(contexto.alvo)) {
                    throw new AlvoInvalidoError('Selecione um inimigo vivo para esta habilidade.');
                }
                return [contexto.alvo];
            }
            case 'todosInimigos':
                if (vivosInimigos.length === 0) {
                    throw new AlvoInvalidoError('Não há inimigos vivos.');
                }
                return vivosInimigos;
            case 'aliado': {
                if (!contexto.alvo || !contexto.alvo.estaVivo() || !vivosAliados.includes(contexto.alvo)) {
                    throw new AlvoInvalidoError('Selecione um aliado vivo para esta habilidade.');
                }
                return [contexto.alvo];
            }
            case 'todosAliados':
                if (vivosAliados.length === 0) {
                    throw new AlvoInvalidoError('Não há aliados vivos.');
                }
                return vivosAliados;
            case 'proprio':
                return [this];
            case 'aliadoCaido': {
                const candidatos = contexto.aliadosCaidos ?? contexto.aliados.filter((j) => !j.estaVivo());
                if (!contexto.alvo || contexto.alvo.estaVivo() || !candidatos.includes(contexto.alvo)) {
                    throw new AlvoInvalidoError('Selecione um aliado caído para esta habilidade.');
                }
                return [contexto.alvo];
            }
        }
    }
    usarHabilidade(habilidadeId, contexto) {
        this.garantirVivo();
        if (this.temEfeito('silencio')) {
            throw new HabilidadeInvalidaError(habilidadeId);
        }
        const habilidade = this.habilidades.find((candidata) => candidata.id === habilidadeId);
        if (!habilidade) {
            throw new HabilidadeInvalidaError(habilidadeId);
        }
        if (habilidade.tipo === 'invocacao' || habilidade.tipo === 'reviver') {
            throw new HabilidadeInvalidaError(habilidadeId);
        }
        const alvos = this.resolverAlvos(habilidade, contexto);
        this.gastarMana(habilidade.custo);
        const rng = this.rng(contexto);
        const resultados = [];
        if (habilidade.recuperaMana && habilidade.recuperaMana > 0) {
            const recuperado = this.recuperarMana(habilidade.recuperaMana);
            resultados.push({
                tipo: 'recurso',
                autorId: this.id,
                autor: this.nome,
                alvoId: this.id,
                alvo: this.nome,
                habilidade: habilidade.nome,
                recursoRecuperado: recuperado,
                manaRestante: Math.floor(this.mana),
                mensagem: `${this.nome} recupera ${recuperado} de mana.`
            });
        }
        if (habilidade.recuperaVida && habilidade.recuperaVida > 0) {
            const curado = this.recuperarVida(habilidade.recuperaVida);
            resultados.push({
                tipo: 'cura',
                autorId: this.id,
                autor: this.nome,
                alvoId: this.id,
                alvo: this.nome,
                habilidade: habilidade.nome,
                cura: curado,
                vidaRestante: Math.floor(this.pv),
                mensagem: `${this.nome} recupera ${curado} de PV.`
            });
        }
        if (habilidade.tipo === 'cura') {
            for (const alvo of alvos) {
                if (!alvo.estaVivo()) {
                    continue;
                }
                const curado = alvo.recuperarVida(this.calcularPoderCura(habilidade));
                resultados.push({
                    tipo: 'cura',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: alvo.id,
                    alvo: alvo.nome,
                    habilidade: habilidade.nome,
                    cura: curado,
                    vidaRestante: Math.floor(alvo.pv),
                    mensagem: `${this.nome} cura ${curado} de PV de ${alvo.nome}.`
                });
            }
        }
        else if (habilidade.tipo === 'suporte') {
            for (const alvo of alvos) {
                if (!alvo.estaVivo()) {
                    continue;
                }
                if (habilidade.efeitoGarantido) {
                    const efeito = alvo.aplicarEfeito(habilidade.efeitoGarantido.id, habilidade.efeitoGarantido.duracao, habilidade.efeitoGarantido.potencia ?? 0.3, this.id);
                    resultados.push({
                        tipo: 'efeito',
                        autorId: this.id,
                        autor: this.nome,
                        alvoId: alvo.id,
                        alvo: alvo.nome,
                        habilidade: habilidade.nome,
                        efeitoAplicado: efeito.nome,
                        mensagem: `${alvo.nome} recebe ${efeito.nome}.`
                    });
                }
                if (habilidade.recuperaMana && habilidade.recuperaMana > 0 && alvo !== this) {
                    const recuperado = alvo.recuperarMana(habilidade.recuperaMana);
                    if (recuperado > 0) {
                        resultados.push({
                            tipo: 'recurso',
                            autorId: this.id,
                            autor: this.nome,
                            alvoId: alvo.id,
                            alvo: alvo.nome,
                            habilidade: habilidade.nome,
                            recursoRecuperado: recuperado,
                            manaRestante: Math.floor(alvo.mana),
                            mensagem: `${alvo.nome} recupera ${recuperado} de mana.`
                        });
                    }
                }
            }
        }
        else {
            for (const alvo of alvos) {
                if (!alvo.estaVivo()) {
                    continue;
                }
                const golpes = Math.max(1, habilidade.golpes ?? 1);
                let danoTotal = 0;
                let absorvidoTotal = 0;
                let critico = false;
                let esquivou = false;
                let morreu = false;
                const chanceCritico = habilidade.sempreCritico ? 1 : this.calcularChanceCritico();
                for (let golpe = 0; golpe < golpes; golpe += 1) {
                    if (!alvo.estaVivo()) {
                        break;
                    }
                    let bruto = this.calcularDanoHabilidade(habilidade, rng);
                    const golpeCritico = rng.proximo() < chanceCritico;
                    if (golpeCritico) {
                        bruto *= this.multiplicadorCritico;
                        critico = true;
                    }
                    const dano = alvo.receberDano(bruto, habilidade.tipo === 'magia' ? 'magico' : 'fisico', rng);
                    esquivou || (esquivou = dano.esquivou);
                    danoTotal += dano.danoRecebido;
                    absorvidoTotal += dano.danoAbsorvido;
                    morreu || (morreu = dano.morto);
                }
                if (esquivou && danoTotal === 0) {
                    resultados.push({
                        tipo: 'habilidade',
                        autorId: this.id,
                        autor: this.nome,
                        alvoId: alvo.id,
                        alvo: alvo.nome,
                        habilidade: habilidade.nome,
                        dano: 0,
                        esquivou: true,
                        mensagem: `${alvo.nome} esquivou de ${habilidade.nome}.`
                    });
                    continue;
                }
                let efeitoAplicado;
                if (alvo.estaVivo()) {
                    const efeitoDef = habilidade.efeitoGarantido
                        ? { ...habilidade.efeitoGarantido, chance: 1 }
                        : habilidade.efeito;
                    if (efeitoDef && rng.proximo() < (efeitoDef.chance ?? 1)) {
                        const efeito = alvo.aplicarEfeito(efeitoDef.id, efeitoDef.duracao, efeitoDef.potencia ?? 0.3, this.id);
                        efeitoAplicado = efeito.nome;
                    }
                }
                resultados.push({
                    tipo: habilidade.tipo === 'magia' ? 'habilidade' : 'ataque',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: alvo.id,
                    alvo: alvo.nome,
                    habilidade: habilidade.nome,
                    dano: danoTotal,
                    danoAbsorvido: absorvidoTotal,
                    critico,
                    esquivou,
                    vidaRestante: Math.floor(alvo.pv),
                    ...(efeitoAplicado ? { efeitoAplicado } : {}),
                    mensagem: `${this.nome} usa ${habilidade.nome} em ${alvo.nome} e causa ${danoTotal} de dano.` +
                        (efeitoAplicado ? ` ${alvo.nome} sofre ${efeitoAplicado}.` : '')
                });
            }
        }
        if (resultados.length === 0) {
            throw new AlvoInvalidoError('A habilidade não atingiu nenhum alvo válido.');
        }
        return resultados;
    }
    defender(protegido) {
        this.garantirVivo();
        const alvo = protegido && protegido !== this && protegido.estaVivo() ? protegido : this;
        if (alvo === this) {
            this.aplicarEfeito('guarda', 2, 0.5, this.id);
            return {
                tipo: 'defesa',
                autorId: this.id,
                autor: this.nome,
                alvoId: this.id,
                alvo: this.nome,
                habilidade: 'Defender',
                mensagem: `${this.nome} assume uma postura defensiva.`
            };
        }
        alvo.aplicarEfeito('guarda', 2, 0.5, this.id);
        return {
            tipo: 'defesa',
            autorId: this.id,
            autor: this.nome,
            alvoId: alvo.id,
            alvo: alvo.nome,
            habilidade: 'Defender',
            mensagem: `${this.nome} protege ${alvo.nome} e absorve parte do próximo golpe.`
        };
    }
    /**
     * Usa um item consumível. O controle de quantidade do inventário fica
     * fora do personagem (Inventario/Batalha), mantendo o domínio desacoplado.
     */
    usarItem(itemId, alvo, contexto) {
        this.garantirVivo();
        const item = obterItem(itemId);
        const efeito = item.efeito;
        if (!efeito) {
            throw new DadosInvalidosError(`${item.nome} não pode ser usado como consumível.`);
        }
        const resultados = [];
        const destino = alvo ?? this;
        if (efeito.reviver !== undefined) {
            if (destino.estaVivo()) {
                throw new AlvoInvalidoError('Selecione um aliado caído para reviver.');
            }
            const pv = destino.reviver(efeito.reviver);
            resultados.push({
                tipo: 'reviver',
                autorId: this.id,
                autor: this.nome,
                alvoId: destino.id,
                alvo: destino.nome,
                habilidade: item.nome,
                cura: pv,
                vidaRestante: Math.floor(destino.pv),
                mensagem: `${destino.nome} retorna à batalha com ${pv} de PV.`
            });
        }
        if (efeito.cura || efeito.percentualCura) {
            if (!destino.estaVivo() && efeito.reviver === undefined) {
                throw new JogadorDerrotadoError(destino.nome);
            }
            if (destino.estaVivo()) {
                const quantidade = efeito.percentualCura !== undefined
                    ? destino.pvMaximo * efeito.percentualCura
                    : efeito.cura ?? 0;
                const curado = destino.recuperarVida(quantidade);
                resultados.push({
                    tipo: 'cura',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: destino.id,
                    alvo: destino.nome,
                    habilidade: item.nome,
                    cura: curado,
                    vidaRestante: Math.floor(destino.pv),
                    mensagem: `${destino.nome} recupera ${curado} de PV com ${item.nome}.`
                });
            }
        }
        if (efeito.mana && destino.estaVivo()) {
            const recuperado = destino.recuperarMana(efeito.mana);
            resultados.push({
                tipo: 'recurso',
                autorId: this.id,
                autor: this.nome,
                alvoId: destino.id,
                alvo: destino.nome,
                habilidade: item.nome,
                recursoRecuperado: recuperado,
                manaRestante: Math.floor(destino.mana),
                mensagem: `${destino.nome} recupera ${recuperado} de mana.`
            });
        }
        if (efeito.limparNegativos && destino.estaVivo()) {
            const removidos = destino.limparEfeitosNegativos();
            resultados.push({
                tipo: 'efeito',
                autorId: this.id,
                autor: this.nome,
                alvoId: destino.id,
                alvo: destino.nome,
                habilidade: item.nome,
                mensagem: removidos > 0
                    ? `${destino.nome} foi purificado de ${removidos} efeito(s) negativo(s).`
                    : `${destino.nome} não tinha efeitos negativos.`
            });
        }
        if (efeito.dano) {
            const alvos = efeito.alvoDano === 'todosInimigos'
                ? contexto.inimigos.filter((jogador) => jogador.estaVivo())
                : alvo
                    ? [alvo]
                    : [];
            for (const inimigo of alvos) {
                const dano = inimigo.receberDano(efeito.dano, 'verdadeiro', this.rng(contexto));
                resultados.push({
                    tipo: 'item',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: inimigo.id,
                    alvo: inimigo.nome,
                    habilidade: item.nome,
                    dano: dano.danoRecebido,
                    vidaRestante: Math.floor(inimigo.pv),
                    mensagem: `${item.nome} atinge ${inimigo.nome} e causa ${dano.danoRecebido} de dano.`
                });
            }
        }
        if (efeito.aplicar) {
            const alvos = efeito.alvoDano === 'todosInimigos'
                ? contexto.inimigos.filter((jogador) => jogador.estaVivo())
                : [destino];
            for (const alvoEfeito of alvos) {
                if (!alvoEfeito.estaVivo()) {
                    continue;
                }
                const efeitoAplicado = alvoEfeito.aplicarEfeito(efeito.aplicar.id, efeito.aplicar.duracao, efeito.aplicar.potencia ?? 0.3, this.id);
                resultados.push({
                    tipo: 'efeito',
                    autorId: this.id,
                    autor: this.nome,
                    alvoId: alvoEfeito.id,
                    alvo: alvoEfeito.nome,
                    habilidade: item.nome,
                    efeitoAplicado: efeitoAplicado.nome,
                    mensagem: `${alvoEfeito.nome} recebe ${efeitoAplicado.nome}.`
                });
            }
        }
        if (resultados.length === 0) {
            throw new AlvoInvalidoError(`${item.nome} não teve efeito no alvo escolhido.`);
        }
        for (const resultado of resultados) {
            resultado.recursoGasto = 0;
        }
        return resultados;
    }
    // ------------------------------- PROGRESSÃO -------------------------------
    adicionarXp(quantidade) {
        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            return { niveis: 0, habilidadesNovas: [] };
        }
        const antes = new Set(this.habilidades.map((habilidade) => habilidade.id));
        this._xp += Math.floor(quantidade);
        let niveis = 0;
        while (this._xp >= this.xpProximo) {
            this._xp -= this.xpProximo;
            this._nivel += 1;
            niveis += 1;
            this._pv = this.pvMaximo;
            this._mana = this.manaMaximo;
        }
        const habilidadesNovas = this.habilidades.filter((habilidade) => !antes.has(habilidade.id));
        return { niveis, habilidadesNovas };
    }
    // ------------------------------- CLONAGEM -------------------------------
    clonar() {
        const clone = new Jogador(this._id, this._nome, this._classeId, { ...this._base }, { ...this._crescimento }, this._nivel, this._xp);
        clone.restaurarEstado({
            classe: this._classeId,
            nome: this._nome,
            nivel: this._nivel,
            xp: this._xp,
            vida: this._pv,
            mana: this._mana,
            equipamento: { ...this._equipamento }
        });
        return clone;
    }
    paraDados() {
        return {
            classe: this._classeId,
            nome: this._nome,
            nivel: this._nivel,
            xp: this._xp,
            vida: Math.floor(this._pv),
            mana: Math.floor(this._mana),
            equipamento: { ...this._equipamento }
        };
    }
    restaurarEstado(dados) {
        this._nivel = Math.max(1, Math.floor(dados.nivel));
        this._xp = Math.max(0, Math.floor(dados.xp));
        this._equipamento = {
            arma: dados.equipamento.arma ?? null,
            armadura: dados.equipamento.armadura ?? null,
            acessorio: dados.equipamento.acessorio ?? null
        };
        this._pv = Math.max(0, Math.min(this.pvMaximo, Math.floor(dados.vida)));
        this._mana = Math.max(0, Math.min(this.manaMaximo, Math.floor(dados.mana)));
    }
    resumo() {
        return `${this.nome} — ${this.classe} Nv.${this._nivel} | PV ${Math.floor(this._pv)}/${this.pvMaximo} | Mana ${Math.floor(this._mana)}/${this.manaMaximo} | Vel. ${this.velocidade}`;
    }
}
