const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();

router.use(authMiddleware);


router.get('/', (req, res) => {
    db.get(`SELECT COUNT(*) as totalPacientes FROM pacientes`, [], (err, row1) => {
        if (err) return res.status(500).json({ erro: 'Erro ao contar pacientes' });

        db.get(`SELECT COUNT(*) as totalMedicos FROM usuarios WHERE papel = 'medico'`, [], (err, row2) => {
            if (err) return res.status(500).json({ erro: 'Erro ao contar médicos' });

            db.get(`SELECT COUNT(*) as totalConsultas FROM consultas`, [], (err, row3) => {
                if (err) return res.status(500).json({ erro: 'Erro ao contar consultas' });

                res.status(200).json({
                    pacientes_cadastrados: row1.totalPacientes,
                    medicos_disponiveis: row2.totalMedicos,
                    consultas_totais: row3.totalConsultas
                });
            });
        });
    });
});

module.exports = router;