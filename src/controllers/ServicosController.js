const connection = require('../database/connection');

module.exports = {
    // Listar todos os serviços
    async index(req, res) {
        try {
            const servicos = await connection('servicos').select('*');
            return res.json(servicos);
        } catch (error) {
            console.error("ERRO NO INDEX:", error);
            return res.status(500).json({ error: "Erro ao listar serviços." });
        }
    },

    // Criar um novo serviço (Ajustado para sua migration)
    async create(req, res) {
        const { nome, preco } = req.body; 

        try {
            // Verifica se os campos obrigatórios foram enviados
            if (!nome || !preco) {
                return res.status(400).json({ error: "Nome e preço são obrigatórios." });
            }

            await connection('servicos').insert({ 
                nome, 
                preco 
            });

            return res.status(201).json({ message: "Serviço cadastrado com sucesso!" });
        } catch (error) {
            // Exibe o erro no terminal para facilitar o diagnóstico
            console.error("ERRO NO CREATE:", error); 
            return res.status(500).json({ error: "Erro ao cadastrar serviço." });
        }
    },

    // Atualizar um serviço existente
    async update(req, res) {
        const { id } = req.params;
        const { nome, preco } = req.body;

        try {
            const result = await connection('servicos')
                .where('id', id)
                .update({ nome, preco });

            if (result === 0) {
                return res.status(404).json({ error: "Serviço não encontrado." });
            }

            return res.json({ message: "Serviço atualizado com sucesso!" });
        } catch (error) {
            console.error("ERRO NO UPDATE:", error);
            return res.status(500).json({ error: "Erro ao atualizar serviço." });
        }
    },

    // Excluir um serviço
    async delete(req, res) {
        const { id } = req.params;

        try {
            const result = await connection('servicos').where('id', id).delete();

            if (result === 0) {
                return res.status(404).json({ error: "Serviço não encontrado." });
            }

            return res.status(204).send();
        } catch (error) {
            console.error("ERRO NO DELETE:", error);
            return res.status(500).json({ error: "Erro ao excluir serviço." });
        }
    }
};