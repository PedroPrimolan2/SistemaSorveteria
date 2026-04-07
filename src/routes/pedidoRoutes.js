const express = require('express');
const router = express.Router();
const PedidoController = require('../controllers/PedidoController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware); 

router.post('/pedidos', PedidoController.criarPedido);
router.post('/pedidos/itens', PedidoController.adicionarItem);
router.patch('/pedidos/:id/status', PedidoController.atualizarStatus);
router.post('/venda-completa', PedidoController.finalizarVendaCompleta);
router.get('/pedidos/:id/resumo', PedidoController.obterResumo);

module.exports = router;