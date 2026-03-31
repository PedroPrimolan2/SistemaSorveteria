const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // Busca o token
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({ error: 'Token não fornecido!' });
    }

    // Organizando o token
    const parts = authHeader.split(' ');
    const token = parts[1];

    try {
        // Verifica se o token é válido usando a chave secreta que tá la no .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Salva os dados do usuário dentro da requisição para usar depois
        req.usuarioId = decoded.id;
        req.usuarioRegra = decoded.regra;

        return next(); // Autorizado
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido ou expirado!' });
    }
};