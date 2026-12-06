import { JogoController } from './Controller/JogoController.js';
import { Jogo } from './model/Jogo.js';
/**
 * Ponto de composição da aplicação: cria o domínio, popula um elenco inicial
 * de demonstração e conecta o Controller à View.
 */
function popularElencoInicial(jogo) {
    if (jogo.listarPersonagens().length > 0) {
        return;
    }
    const aldric = jogo.cadastrarPersonagem({
        nome: 'Sir Aldric',
        tipo: 'Guerreiro',
        vida: 125,
        forcaAtaque: 20,
        ataqueBonus: 8
    });
    const lyra = jogo.cadastrarPersonagem({
        nome: 'Lyra, a Arcana',
        tipo: 'Mago',
        vida: 95,
        forcaAtaque: 18,
        mana: 120
    });
    const kael = jogo.cadastrarPersonagem({
        nome: 'Kael Pé-de-Vento',
        tipo: 'Arqueiro',
        vida: 105,
        forcaAtaque: 19,
        chanceCritico: 0.3
    });
    const seraphine = jogo.cadastrarPersonagem({
        nome: 'Seraphine',
        tipo: 'Curandeiro',
        vida: 100,
        forcaAtaque: 12,
        poderCura: 38
    });
    const brann = jogo.cadastrarPersonagem({
        nome: 'Brann Muralha',
        tipo: 'Tanque',
        vida: 160,
        forcaAtaque: 14,
        resistencia: 0.4
    });
    jogo.criarEquipe('Vanguarda da Aurora', [aldric.id, lyra.id, seraphine.id]);
    jogo.criarEquipe('Guardiões de Ferro', [brann.id, kael.id]);
}
const jogo = new Jogo();
popularElencoInicial(jogo);
new JogoController(jogo);
