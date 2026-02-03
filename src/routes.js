const express = require('express');
const { celebrate, Segments, Joi } = require('celebrate');

const routes = express.Router();

const ClientesController = require('./controllers/ClientesController');
const ServicosController = require('./controllers/ServicosController');
const AtendimentosController = require('./controllers/AtendimentosController');
const AgendamentosController = require('./controllers/AgendamentosController');
const AuthController = require('./controllers/AuthController');

const authMiddleware = require('./middlewares/auth');

routes.get('/health', (req, res) => {
  return res.json({ status: 'OK' });
});

routes.post(
  '/registrar',
  celebrate({
    [Segments.BODY]: Joi.object({
      nome: Joi.string().required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      whatsapp: Joi.string().required(),
      role: Joi.string().valid('cliente', 'admin')
    })
  }),
  ClientesController.create
);

routes.post('/login', AuthController.login);

routes.get('/servicos', authMiddleware(), ServicosController.index);
routes.post('/servicos', authMiddleware(['admin']), ServicosController.create);

routes.get('/agendamentos', authMiddleware(), AgendamentosController.index);

routes.post(
  '/agendamentos',
  authMiddleware(),
  celebrate({
    [Segments.BODY]: Joi.object({
      servico_id: Joi.number().required(),
      data_hora: Joi.date().required()
    })
  }),
  AgendamentosController.create
);

routes.patch(
  '/agendamentos/:id/status',
  authMiddleware(['admin']),
  AgendamentosController.updateStatus
);

routes.delete(
  '/agendamentos/:id',
  authMiddleware(),
  AgendamentosController.delete
);

routes.post('/atendimentos', authMiddleware(['admin']), AtendimentosController.create);
routes.get('/atendimentos/:cliente_id', authMiddleware(), AtendimentosController.index);

routes.get('/relatorios/faturamento', authMiddleware(['admin']), AtendimentosController.revenue);
routes.get('/relatorios/faturamento/servicos', authMiddleware(['admin']), AtendimentosController.revenueByService);

module.exports = routes;
