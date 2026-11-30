const express = require('express');
const cors = require('cors');
const { validarEvento } = require('./validacao');

/**
 * Cria o app Express da API de eventos.
 * @param repo objeto com listar() e criar(evento), ambos assíncronos.
 * @param options.corsOrigins origens liberadas no CORS; ['*'] (padrão) libera todas.
 */
function createApp(repo, { corsOrigins = ['*'] } = {}) {
  const app = express();

  app.use(cors({
    origin: corsOrigins.includes('*') ? '*' : corsOrigins,
    methods: ['GET', 'POST'],
  }));
  app.use(express.json());

  app.get('/', (req, res) => {
    res.json({ status: 'ok', mensagem: 'API de Eventos Acadêmicos', rotas: ['GET /eventos', 'POST /eventos'] });
  });

  app.get('/eventos', async (req, res, next) => {
    try {
      res.json(await repo.listar());
    } catch (err) {
      next(err);
    }
  });

  app.post('/eventos', async (req, res, next) => {
    const { evento, erro } = validarEvento(req.body);
    if (erro) return res.status(400).json({ erro });
    try {
      res.status(201).json(await repo.criar(evento));
    } catch (err) {
      next(err);
    }
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'JSON inválido.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro interno ao acessar o banco de dados.' });
  });

  return app;
}

module.exports = { createApp };
