const db = require('../config/database');

module.exports = {
    // 1. Criar o pedido
    async criarPedido(req, res) {
        try {
            const usuario_id = req.usuarioId; // Pego do token JWT
            const sql = 'INSERT INTO pedidos (usuario_id, status) VALUES (?, "aberto")';
            
            const [result] = await db.query(sql, [usuario_id]);
            return res.status(201).json({ message: 'Pedido aberto!', pedido_id: result.insertId });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao abrir pedido.' });
        }
    },

    // 2. Adicionar item ao pedido
    async adicionarItem(req, res) {
        try {
            const { pedido_id, produto_id, quantidade } = req.body;
            
            // buscamos o preço do produto para calcular o total do item
            const [produtos] = await db.query('SELECT preco FROM produtos WHERE id = ?', [produto_id]);
            if (produtos.length === 0) return res.status(404).json({ error: 'Sabor não encontrado.' });

            const valor_total = produtos[0].preco * quantidade;

            const sql = 'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, valor_unitario) VALUES (?, ?, ?, ?)';
            await db.query(sql, [pedido_id, produto_id, quantidade, valor_total]);

            return res.status(201).json({ message: 'Item adicionado ao pedido!' });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao adicionar item.' });
        }
    },

    // 3. Atualizar Status (Concluir ou Cancelar)
    async atualizarStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            await db.query('UPDATE pedidos SET status = ? WHERE id = ?', [status, id]);
            return res.json({ message: `Pedido atualizado para ${status}` });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao atualizar status.' });
        }
    }
};