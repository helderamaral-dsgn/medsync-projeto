const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/registrar', (req, res) => {
    if (req.usuarioPapel !== 'medico' && req.usuarioPapel !== 'admin') {
        return res.status(403).json({ erro: 'Acesso negado. Apenas médicos podem registar prontuários.' });
    }

    const { consulta_id, queixa_principal, diagnostico, prescricao, observacoes } = req.body;
    const sqlInsert = `INSERT INTO prontuarios (consulta_id, queixa_principal, diagnostico, prescricao, observacoes) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sqlInsert, [consulta_id, queixa_principal, diagnostico, prescricao, observacoes], function(err) {
        if (err) return res.status(400).json({ erro: 'Erro ao registar prontuário. A consulta já tem um registro.' });
        
        db.run(`UPDATE consultas SET status = 'Realizada' WHERE id = ?`, [consulta_id]);
        res.status(201).json({ mensagem: 'Prontuário registado e consulta finalizada com sucesso!', prontuario_id: this.lastID });
    });
});

// Rota para o Médico/Atendente buscar o histórico de terceiros
router.get('/paciente/:id', (req, res) => {
    if (req.usuarioPapel === 'paciente') {
        return res.status(403).json({ erro: 'Acesso negado. Use a rota /meus.' });
    }
    const sql = `
        SELECT consultas.data_horario, usuarios.nome AS medico, prontuarios.* FROM prontuarios
        JOIN consultas ON prontuarios.consulta_id = consultas.id
        JOIN usuarios ON consultas.medico_id = usuarios.id
        WHERE consultas.paciente_id = ?
    `;
    db.all(sql, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ erro: 'Erro ao buscar o histórico.' });
        res.status(200).json(rows);
    });
});

// NOVA ROTA: Exclusiva para o Paciente ver seus próprios laudos cruzando o CPF
router.get('/meus', (req, res) => {
    if (req.usuarioPapel !== 'paciente') {
        return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const sql = `
        SELECT consultas.data_horario, usuarios.nome AS medico, prontuarios.* 
        FROM prontuarios
        JOIN consultas ON prontuarios.consulta_id = consultas.id
        JOIN usuarios ON consultas.medico_id = usuarios.id
        JOIN pacientes ON consultas.paciente_id = pacientes.id
        WHERE pacientes.cpf = (SELECT cpf FROM usuarios WHERE id = ?)
    `;

    db.all(sql, [req.usuarioId], (err, rows) => {
        if (err) return res.status(500).json({ erro: 'Erro ao buscar seu histórico.' });
        res.status(200).json(rows);
    });
});

module.exports = router;