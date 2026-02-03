require('dotenv').config(); // Sempre na primeira linha
const express = require('express');
const cors = require('cors'); // Segurança para conexões externas
const routes = require('./routes');

const app = express();

app.use(cors()); // Libera o acesso para o Front-end
app.use(express.json());
app.use(routes);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
    console.log(`🚀 Studio Raupp online na porta ${PORT}`);
});