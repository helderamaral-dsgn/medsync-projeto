const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = express.Router();


router.post('/cadastrar', async (req, res) => {
    const { nome, email, senha, cpf, papel } = req.body;

    try {
    
        const salt = await bcrypt.genSalt(10);
        const senhaCriptografada = await bcrypt.hash(senha, salt);

        const sql = `INSERT INTO usuarios (nome, email, senha, cpf, papel) VALUES (?, ?, ?, ?, ?)`;
        
        db.run(sql, [nome, email, senhaCriptografada, cpf, papel], function(err) {
            if (err) {
                return res.status(400).json({ erro: 'Erro ao cadastrar. E-mail ou CPF já podem estar em uso.' });
            }
            res.status(201).json({ 
                mensagem: 'Usuário cadastrado com sucesso!', 
                id: this.lastID 
            });
        });

    } catch (error) {
        res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});


router.post('/login', (req, res) => {
    const { email, senha } = req.body;

    const sql = `SELECT * FROM usuarios WHERE email = ?`;
    
    db.get(sql, [email], async (err, usuario) => {
        if (err) return res.status(500).json({ erro: 'Erro no banco de dados' });
        if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado' });


        const senhaValida = await bcrypt.compare(senha, usuario.senha);
        if (!senhaValida) return res.status(401).json({ erro: 'Senha incorreta' });


        const token = jwt.sign(
            { id: usuario.id, papel: usuario.papel }, 
            'chave_secreta_clinica_123', 
            { expiresIn: '8h' } 
        );

        res.status(200).json({ 
            mensagem: 'Login realizado com sucesso!', 
            token: token,
            papel: usuario.papel
        });
    });
});


module.exports = router;