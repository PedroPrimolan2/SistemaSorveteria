const db = require('../config/database');

module.exports = {
    // Listar sabores
    async listarTodos(req, res) {
        try {
            const [rows] = await db.query('SELECT * FROM produtos');
            return res.status(200).json(rows);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao buscar sabOOOOres.' });
        }
    },

    // Criar sabor
    async criar(req, res) {
        const { nome, descricao, preco, categoria } = req.body;
        
        const sql = 'INSERT INTO produtos (nome, descricao, preco, categoria) VALUES (?, ?, ?, ?)';
        
        try {
            const [result] = await db.query(sql, [nome, descricao, preco, categoria]);
            return res.status(201).json({ 
                message: 'SabOOOr cadastrado!', 
                id: result.insertId 
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao cadastrar sabOOOOOor.' });
        }
    }
};