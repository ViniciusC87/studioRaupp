const connection = require('../database/connection');
const bcrypt = require('bcryptjs');

module.exports = {
    async create(req, res) {
        const { nome, email, password, whatsapp, role = 'cliente' } = req.body;

        try {
            // Verifica se email já existe
            const exists = await connection('clientes')
                .where('email', email)
                .first();

            if (exists) {
                return res.status(409).json({
                    error: 'Email já cadastrado'
                });
            }

            const passwordHash = await bcrypt.hash(password, 8);

            await connection('clientes').insert({
                nome,
                email,
                password: passwordHash,
                whatsapp,
                role
            });

            return res.status(201).json({
                message: 'Usuário criado com sucesso!'
            });

        } catch (error) {
            console.error('ERRO AO CRIAR USUÁRIO:', error);
            return res.status(500).json({
                error: 'Erro interno ao criar usuário'
            });
        }
    }
};
