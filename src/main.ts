import { JogoController } from './controller/JogoController.js';

/**
 * Ponto de composição: a View é criada dentro do Controller e o loop
 * principal usa requestAnimationFrame. Nenhuma regra de negócio mora aqui.
 */
new JogoController();
