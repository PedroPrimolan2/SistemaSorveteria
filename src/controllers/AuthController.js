const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = {
    // Registro de usuário
    async registrar(req, res) {
        try {
            const { nome, email, senha, regra } = req.body;
            
            // Criptografando a senha
            const salt = await bcrypt.genSalt(10);
            const senhaHash = await bcrypt.hash(senha, salt);

            const sql = 'INSERT INTO usuarios (nome, email, senha, regra) VALUES (?, ?, ?, ?)';
            await db.query(sql, [nome, email, senhaHash, regra || 'cliente']);

            return res.status(201).json({ message: 'Usuário criado com sucesso!' });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao registrar usuário.' });
        }
    },

    // Login do usuário
    async login(req, res) {
        try {
            const { email, senha } = req.body;

            // Busca o usuário no banco
            const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
            const usuario = rows[0];

            if (!usuario) return res.status(401).json({ error: 'Email ou senha inválidos.' });

            // Compara a senha digitada com a do banco
            const senhaValida = await bcrypt.compare(senha, usuario.senha);
            if (!senhaValida) return res.status(401).json({ error: 'Email ou senha inválidos.' });

            // Gera o Token JWT (expira em 24h)
            const token = jwt.sign(
                { id: usuario.id, regra: usuario.regra },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({ auth: true, token });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao fazer login.' });
        }
    }
};