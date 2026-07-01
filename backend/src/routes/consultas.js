const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();

router.use(authMiddleware);


router.post('/agendar', (req, res) => {
    const { paciente_id, medico_id, data_horario } = req.body;

    const sqlVerifica = `SELECT * FROM consultas WHERE medico_id = ? AND data_horario = ?`;
    
    db.get(sqlVerifica, [medico_id, data_horario], (err, consultaExistente) => {
        if (err) return res.status(500).json({ erro: 'Erro no banco de dados' });
        
        if (consultaExistente) {
            return res.status(400).json({ erro: 'O médico já possui uma consulta agendada para este horário!' });
        }

        const sqlInsert = `INSERT INTO consultas (paciente_id, medico_id, data_horario) VALUES (?, ?, ?)`;
        
        db.run(sqlInsert, [paciente_id, medico_id, data_horario], function(err) {
            if (err) {
                return res.status(500).json({ erro: 'Erro ao agendar a consulta.' });
            }
            res.status(201).json({ 
                mensagem: 'Consulta agendada com sucesso!', 
                id_consulta: this.lastID 
            });
        });
    });
});


router.get('/', (req, res) => {
    const sql = `
        SELECT consultas.id, pacientes.nome AS paciente, usuarios.nome AS medico, consultas.data_horario, consultas.status
        FROM consultas
        JOIN pacientes ON consultas.paciente_id = pacientes.id
        JOIN usuarios ON consultas.medico_id = usuarios.id
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar consultas.' });
        }
        res.status(200).json(rows);
    });
});

module.exports = router;