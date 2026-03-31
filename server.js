const express = require('express');
const produtoRoutes = require('./src/routes/produtoRoutes');
const authRoutes = require('./src/routes/authRoutes');
const pedidoRoutes = require('./src/routes/pedidoRoutes');

const app = express();

app.use(express.json());

app.use('/api', produtoRoutes);

 //rotas de login e cadastro
app.use('/api/auth', authRoutes);

app.use('/api', produtoRoutes);

app.use('/api', pedidoRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`
    Servidor rodando em http://localhost:${PORT}`);   
});