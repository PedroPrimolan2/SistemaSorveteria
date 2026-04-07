const express = require('express');
const router = express.Router();
const ProdutoController = require('../controllers/ProdutoController');
const authMiddleware = require('../middlewares/authMiddleware'); 

router.get('/produtos', ProdutoController.listarTodos);

router.post('/produtos', authMiddleware, ProdutoController.criar);

module.exports = router;