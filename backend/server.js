const express = require('express');
const cors = require('cors');

const db = require('./src/database/db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ mensagem: 'Servidor administrativo rodando com sucesso!' });
});

const rotasUsuarios = require('./src/routes/usuarios');
app.use('/usuarios', rotasUsuarios);

const rotasPacientes = require('./src/routes/pacientes');
app.use('/pacientes', rotasPacientes);

const rotasConsultas = require('./src/routes/consultas');
app.use('/consultas', rotasConsultas);

const rotasProntuarios = require('./src/routes/prontuarios');
app.use('/prontuarios', rotasProntuarios);

const rotasDashboard = require('./src/routes/dashboard');
app.use('/dashboard', rotasDashboard);


app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT} `);
});
