const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ erro: 'Acesso negado! Token não fornecido.' });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2) {
        return res.status(401).json({ erro: 'Token com formato inválido!' });
    }

    const [scheme, token] = parts;

    jwt.verify(token, 'chave_secreta_clinica_123', (err, decoded) => {
        if (err) {
            return res.status(401).json({ erro: 'Token inválido ou expirado!' });
        }

        req.usuarioId = decoded.id;
        req.usuarioPapel = decoded.papel;
        
        return next();
    });
};