const connection = require('../database/connection');
// infomando que este arquivo fara conexao com o banco de dados

module.exports = {
// informa que os comando a seguir estao disponiveis para ouitros arquivos 
    async create(req, res) {
// primeiro comand, o de criar, esque informando que esta sendo criado uma função de crianção e que por ela
// usar recursos do banco de dados, que é um sistema externo a esse programa, vamos usar o comando async para ele não trancar
        const { cliente_id, servico_id, valor_pago, agendamento_id } = req.body;
//apos o preenchimento do front, esse passo é o que extrai essas informações do front para passa para a logica do back
        try {
// Bloco de segurança que tenta executar o código e captura qualquer erro inesperado para evitar que o sistema trave
            await connection.transaction(async trx => {
//informa que essa conxão pode demorar mas que não pode cair, e por cuidar de mais de uma requisição o transaction
// informa ao sistema, ou me entrega tudo ou nao me entrega nada, e manda a mensagem descrita no catch
//dentro deste tentativa(try) estacolocando ela como uma função assincrona e informando que sera revisado 
// mais de um comando por vez
                await trx('atendimentos').insert({
// aqui estou mostrando onde o sistema vai buscar e levar fora dele(banco de dados) as informações, nesse caso estamos fazendo essa ponte
// para inserir informações na tabela atendimentos, nas colunas cliente, serviço, valor pago
                    cliente_id,
                    servico_id,
                    valor_pago
                });
// informa quais colunas da tabela atendimentos vamos
                if (agendamento_id) {
// condicional que pegunta, se existir agendamento faça isso 
                    await trx('agendamentos')
// aqui informa que esse processo pode ser demorado, então não trave, e por essa função estar trabalhando com duas tabelas
// o trx garante que o processo só sera realizado com sucesso se tudo for entregue
                        .where('id', agendamento_id)
// este comando diz o seguinte, va na coluna id('id') e encontre o agendamento(agendamento_id)
                        .update({ status: 'concluído' });
// após ter encontrado o agendamento exato, va na coluna status e mude sua condição de pendente para concluído
                }
            });

            return res.status(201).json({ message: "Atendimento registrado!" });
// essa é a mensage de retorno quando tudo ocorreu como esperado
        } catch (error) {
// essa é a alternativa ao try, caso ele tenha tentado rodar o que esta no try e algo deu errado, o 
// codigo pula direto para o catch
            console.error(error);
            return res.status(500).json({ error: "Erro ao registrar atendimento." });
// esta é a mensagem de retorno caso caso o comando catch se fizer necessario
        }
    },

    async index(req, res) {
// estou informando que teremos um fução de listagem, leitura ou consulta assincrona
        const { cliente_id } = req.params;
// usuario ira solicitar parametro do cliente que abaixo sera descrito

        try {
// procure os dados a seguir pedidos
            const historico = await connection('atendimentos')
// aqui esta sendo pedido o seguinte, va ate a tabela atendimento que esta no banco de dados e monte um historico
// e não esqueça essa requisição pode demorar a ser respondida então não trave(await)
                .join('servicos', 'servicos.id', '=', 'atendimentos.servico_id')
// o join informa que para essa busca seram unidas duas tabelas e esta estabelecendo uma regra de 
// conexao de quais colunas estaram participando dessa uniao
                .where('atendimentos.cliente_id', cliente_id)
// estou indo na tabela atendimento, coluna cliente_id e fazendo a busca pelo cliente_id digitado pelo usuario
                .select([
// farei a seleção de quais colunas eu quero para responder a requisição do usuario
                    'atendimentos.id',
                    'atendimentos.data_atendimento',
                    'servicos.nome as procedimento',
                    'atendimentos.valor_pago'
                ])
// aqui então estoiu evidenciando quais colunas e tabelas eu quero para dar a resposta ao usuario
                .orderBy('atendimentos.data_atendimento', 'desc');
// aqui estou dizendo a ordem que eu quero que  resposta seja enviada ao usuario e o 'desc' informa que sera feito 
// a apresentação de forma decrescente, se foss crescete o comando seria asc

                return res.json(historico);
    // dando tudo certo, est sera a mensagem de retorno, junto com o que foi solicitado
        } catch (error) {
            return res.status(500).json({ error: "Erro ao buscar histórico." });
// esse catch é a alternativa caso o try falhe
        }
    },

    async revenue(req, res) {
// informando que vamos buscar valores no banco de dados, dos atendimentos para montar um relatório
// esse é o papel do revenue função especial de soma
        const { mes, ano } = req.query;
//informando que vou querer meu relatorio com filtros de mes e ano

        try {
// primeira tentativa
            const resultado = await connection('atendimentos')
// informando que vamos buscar dados no banco de dados tabela atendimentos, o o await assegura que o sistema não ira 
// travar fazendo essa busca
                .whereRaw('MONTH(data_atendimento) = ?', [mes])
//[mes] armazena o dados mes passado pelo usuario, esse dado é carregado no sinal '?' que em
//  seguida vai ser comparado pelo sinal '=' com todas as celulas da coluna data atendimento, 
// mas ira retorna uma parte especifica da celula nessa caso o mes, e esse superfiltro é o whereRaw
                .whereRaw('YEAR(data_atendimento) = ?', [ano])
//[ano] armazena dado fornecido pelo usuario, esse dado é repassado para comparação de todas as 
// celulas da coluna data atendimento pelo superfiltro whereRaw
                .sum('valor_pago as faturamento')
//sum(somar) todos o valores da coluna valor_pago que foram encontrados no filtro ano e mes 
                .first();

            return res.json({
                periodo: `${mes}/${ano}`,
                faturamento: resultado.faturamento || 0
            });
// tudo ocorrendo denro do try, o sistema me retorna o periodo selecionado e o resultado
        } catch (error) {
            return res.status(500).json({ error: "Erro ao calcular faturamento." });
        }
    },

    async revenueByService(req, res) {
        const { mes, ano } = req.query;

        try {
            const relatorio = await connection('atendimentos')
                .join('servicos', 'servicos.id', '=', 'atendimentos.servico_id')
                .whereRaw('MONTH(data_atendimento) = ?', [mes])
                .whereRaw('YEAR(data_atendimento) = ?', [ano])
                .groupBy('servicos.nome')
                .select('servicos.nome as servico')
                .sum('atendimentos.valor_pago as total')
                .count('atendimentos.id as quantidade');

            return res.json(relatorio);
        } catch (error) {
            return res.status(500).json({ error: "Erro no relatório." });
        }
    }
};
