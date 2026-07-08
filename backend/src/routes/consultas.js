const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/agendar', (req, res) => {
    // Regra de Negócio: Pacientes não podem agendar por conta própria
    if (req.usuarioPapel === 'paciente') {
        return res.status(403).json({ erro: 'Acesso negado. Apenas a recepção pode agendar consultas.' });
    }

    const { paciente_id, medico_id, data_horario } = req.body;
    const sqlVerifica = `SELECT * FROM consultas WHERE medico_id = ? AND data_horario = ?`;
    
    db.get(sqlVerifica, [medico_id, data_horario], (err, consultaExistente) => {
        if (err) return res.status(500).json({ erro: 'Erro no banco de dados' });
        if (consultaExistente) return res.status(400).json({ erro: 'O médico já possui uma consulta agendada para este horário!' });

        const sqlInsert = `INSERT INTO consultas (paciente_id, medico_id, data_horario) VALUES (?, ?, ?)`;
        db.run(sqlInsert, [paciente_id, medico_id, data_horario], function(err) {
            if (err) return res.status(500).json({ erro: 'Erro ao agendar a consulta.' });
            res.status(201).json({ mensagem: 'Consulta agendada com sucesso!', id_consulta: this.lastID });
        });
    });
});

router.get('/', (req, res) => {
    let sql = `
        SELECT consultas.id, pacientes.nome AS paciente, usuarios.nome AS medico, consultas.data_horario, consultas.status
        FROM consultas
        JOIN pacientes ON consultas.paciente_id = pacientes.id
        JOIN usuarios ON consultas.medico_id = usuarios.id
    `;
    let params = [];

    // MÁGICA DA SEGURANÇA: Se for paciente, filtra a tabela usando o CPF do login
    if (req.usuarioPapel === 'paciente') {
        sql += ` WHERE pacientes.cpf = (SELECT cpf FROM usuarios WHERE id = ?)`;
        params.push(req.usuarioId);
    }

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ erro: 'Erro ao buscar consultas.' });
        res.status(200).json(rows);
    });
});

module.exports = router;