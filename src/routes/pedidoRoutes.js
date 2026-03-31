const express = require('express');
const router = express.Router();
const PedidoController = require('../controllers/PedidoController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware); // Protege TODAS as rotas abaixo

router.post('/pedidos', PedidoController.criarPedido);
router.post('/pedidos/itens', PedidoController.adicionarItem);
router.patch('/pedidos/:id/status', PedidoController.atualizarStatus);

module.exports = router;