const db = require('../config/database');

module.exports = {
    // 1. Criar o pedido (Apenas abre o registro no banco)
    async criarPedido(req, res) {
        try {
            const usuario_id = req.usuarioId; 
            const sql = 'INSERT INTO pedidos (usuario_id, status) VALUES (?, "aberto")';
            
            const [result] = await db.query(sql, [usuario_id]);
            return res.status(201).json({ message: 'Pedido aberto!', pedido_id: result.insertId });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao abrir pedido.' });
        }
    },

    // 2. Adicionar item ao pedido (Um por um)
    async adicionarItem(req, res) {
        try {
            const { pedido_id, produto_id, quantidade } = req.body;
            
            const [produtos] = await db.query('SELECT preco FROM produtos WHERE id = ?', [produto_id]);
            if (produtos.length === 0) return res.status(404).json({ error: 'Sabor não encontrado.' });

            const valor_total = produtos[0].preco * quantidade;

            const sql = 'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, valor_unitario) VALUES (?, ?, ?, ?)';
            await db.query(sql, [pedido_id, produto_id, quantidade, valor_total]);

            return res.status(201).json({ message: 'Item adicionado ao pedido!' });
        } catch (error) {
            console.error(error);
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
            console.error(error);
            return res.status(500).json({ error: 'Erro ao atualizar status.' });
        }
    },

    // 4. VENDA COMPLETA (Lógica de Transação SQL)
    async finalizarVendaCompleta(req, res) {
        const connection = await db.getConnection(); 

        try {
            const { itens } = req.body; 
            const usuario_id = req.usuarioId;

            await connection.beginTransaction(); 

            const [pedidoResult] = await connection.execute(
                'INSERT INTO pedidos (usuario_id, status) VALUES (?, "concluido")',
                [usuario_id]
            );
            const pedidoId = pedidoResult.insertId;

            for (const item of itens) {
                const [prod] = await connection.execute('SELECT preco FROM produtos WHERE id = ?', [item.produto_id]);
                
                if (prod.length === 0) throw new Error(`Produto ${item.produto_id} não existe.`);

                const subtotal = prod[0].preco * item.quantidade;

                await connection.execute(
                    'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, valor_unitario) VALUES (?, ?, ?, ?)',
                    [pedidoId, item.produto_id, item.quantidade, subtotal]
                );
            }

            await connection.commit(); 

            return res.status(201).json({ 
                message: "Venda completa realizada!", 
                pedido_id: pedidoId 
            });

        } catch (error) {
            await connection.rollback(); 
            console.error(error);
            return res.status(500).json({ error: "Erro na transação. Nada foi salvo." });
        } finally {
            connection.release(); 
        }
    },

    // 5. RESUMO DA VENDA (Extrato com JOIN)
    async obterResumo(req, res) {
        try {
            const { id } = req.params;

            const sql = `
                SELECT 
                    p.id AS pedido_id,
                    p.data_pedido,
                    p.status,
                    u.nome AS cliente,
                    prod.nome AS produto,
                    ip.quantidade,
                    ip.valor_unitario AS subtotal
                FROM pedidos p
                JOIN usuarios u ON p.usuario_id = u.id
                JOIN itens_pedido ip ON p.id = ip.pedido_id
                JOIN produtos prod ON ip.produto_id = prod.id
                WHERE p.id = ?;
            `;

            const [rows] = await db.query(sql, [id]);

            if (rows.length === 0) {
                return res.status(404).json({ error: 'Pedido não encontrado ou vazio.' });
            }

            const totalGeral = rows.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

            const resumo = {
                pedido_n: rows[0].pedido_id,
                data: rows[0].data_pedido,
                cliente: rows[0].cliente,
                status: rows[0].status,
                itens: rows.map(r => ({
                    produto: r.produto,
                    qtd: r.quantidade,
                    subtotal: r.subtotal
                })),
                total_da_venda: totalGeral.toFixed(2)
            };

            return res.json(resumo);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao gerar resumo da venda.' });
        }
    }
};