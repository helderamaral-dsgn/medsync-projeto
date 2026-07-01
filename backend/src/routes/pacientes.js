const express = require('express');
const db = require('../database/db');

const router = express.Router();

const authMiddleware = require('../middlewares/auth');
router.use(authMiddleware);


router.post('/cadastrar', (req, res) => {
    const { nome, data_nascimento, cpf, telefone, convenio } = req.body;

    const sql = `INSERT INTO pacientes (nome, data_nascimento, cpf, telefone, convenio) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [nome, data_nascimento, cpf, telefone, convenio], function(err) {
        if (err) {
            return res.status(400).json({ erro: 'Erro ao cadastrar. O CPF já pode estar registrado.' });
        }
        res.status(201).json({ 
            mensagem: 'Paciente cadastrado com sucesso!', 
            id: this.lastID 
        });
    });
});


router.get('/', (req, res) => {
    const sql = `SELECT * FROM pacientes`;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar pacientes no banco de dados.' });
        }
        res.status(200).json(rows);
    });
});

module.exports = router;