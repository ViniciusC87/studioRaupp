const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const connection = require('../database/connection');

module.exports = {
    async login(req, res) {
        const { email, password } = req.body;

        const user = await connection('clientes')
            .where('email', email)
            .first();

        if (!user) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const senhaValida = await bcrypt.compare(password, user.password);

        if (!senhaValida) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.json({
            user: {
                id: user.id,
                nome: user.nome,
                role: user.role
            },
            token
        });
    }
};
