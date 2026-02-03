
const connection = require('../database/connection');
//importa a conexão do banco de dados para que os crontrollers possam fazer o crud

module.exports = {
//esse comando é a ponte entre as funções deste arquivo para outros arquivos
  async index(req, res) {
//esta sendo criado uma função assincroma(enquanto busca a requisição de um usuario,
// tb busca a requisição do segundo usuario para dar mais seleridade
    const userId = req.user.id;
//essa variavel garante que somente o usuario tera acesso as suas informações
    const role = req.user.role;
//define o nível de autoridade do usuário. Ela garante que apenas o Admin tenha visão total do sistema, 
// enquanto os outros usuários ficam restritos às suas próprias informações.

    let query = connection('agendamentos')
//Cria uma variável flexível (let) que inicia a comunicação com a tabela de agendamentos, 
// permitindo que a busca seja moldada ou filtrada de acordo com as permissões do usuário
      .join('clientes', 'clientes.id', 'agendamentos.cliente_id')
//Une as informações de duas listas (tabelas) diferentes. Ele permite que o sistema
//  'enxergue' os dados do cliente e do agendamento como se fossem uma única lista gigante 
      .join('servicos', 'servicos.id', 'agendamentos.servico_id')
//Faz a mesma função do join anterior, mas agora conecta a tabela de serviços. 
// Ele usa o ID do serviço que está no agendamento para buscar o nome e o preço lá na tabela de serviços
      .select(
//É a função que escolhe quais campos específicos das tabelas (que foram unidas pelo join) 
// serão retornados. Ela evita que o sistema traga dados desnecessários (como senhas ou datas de criação), 
// focando apenas no que é importante para aquela lista.
        'agendamentos.id',
        'agendamentos.cliente_id',
        'agendamentos.servico_id',
        'agendamentos.data_hora',
        'agendamentos.status',
        'clientes.nome as cliente',
        'servicos.nome as servico'
      );
// parametros selecionados na função select

    if (role !== 'admin') {
//condicional, informando que se a variavel role for não for admin
      query = query.where('agendamentos.cliente_id', userId);
    }
//Atualiza a variável query (que é um let) para incluir uma restrição: o banco de dados agora 
// está proibido de retornar agendamentos que não pertençam ao ID do usuário logado. Isso garante 
// que um cliente nunca veja o agendamento de outro.
    const agendamentos = await query;
//Cria a variável que guardará os dados. O await serve como um 'sinal de pare' inteligente: ele faz 
// o código esperar a resposta do banco de dados, mas permite que o servidor continue atendendo outros 
// usuários ao mesmo tempo (assincronismo). Isso só funciona porque a função pai foi marcada como async
    return res.json(agendamentos);
  },
//É o ponto final da função. Ele envia a "encomenda" (os dados) de volta para quem a solicitou.
//  O .json() garante que os dados do banco sejam formatados como texto organizado para que o 
// aplicativo do usuário consiga exibir as informações corretamente
  async create(req, res) {
// inicio do CRUD com create, informando que sera um comando assincrono de comando do usuario(req) e resposta do sistema(res)
    const { servico_id, data_hora } = req.body;
// parte que recebe a requisição do front e filtra somente o serviço e a data /hora
    const cliente_id = req.user.id;
// essa parte faz a identificação do usuario que esta fazendo a requisição e a guardando dentro da variavel cliente_id
    const conflito = await connection('agendamentos')
// criando uma variavel que tem um comando de não travar(await connection) aos fazer a busca se há duplicidade do agendamento
      .where({ servico_id, data_hora })
// em quais colunas o sistem vai confirmar se há essa duplicidade
      .first();
// para a busca por duplicidade quando encontra o agendamento de mesma data e serviço

    if (conflito) {
// condicional / se variavel conflito retornar status 400 mande esta mensagem 
      return res.status(400).json({
// a propria condição
        error: 'Conflito de horário',
        message: 'Este horário já está reservado.'
// mensagem de resposta
      });
    }

      const [id] = await connection('agendamentos').insert({
  // criação de um array (ID) que informa que essa conexao pode demorar, entao não trave nela, e essa conxao tem a finalidade de
  // inserir informações dentro das seguintes tabelas
      cliente_id,
      servico_id,
      data_hora,
      status: 'pendente'
// as colunas a serem preenchidas dentro da tabela agendamentos e uma mensagem automatica de status 
    });

    return res.status(201).json({ id });
// informa que sera enviado um retorna ao cliente, após a operação encerrada 
  },

  async updateStatus(req, res) {
// informar que essa é uma função asincrona de atualização de status, que recebe requisição dos cliente e os responde
    const { id } = req.params;
// esta linha serve para coletar e guardar o id do agendamento fornecido pelo usuario
    const { status } = req.body;
// Coleta a nova situação (status) que o usuário deseja atribuir a este agendamento específico.
    await connection('agendamentos')
// Informa ao sistema para não travar enquanto ele acessa a tabela de agendamentos para realizar uma alteração nos status 
      .where('id', id)
// faz a busca pela coluna id agendamentos ilustrado pelo id com aspas e o id sem aspas informa que estamos pegando o id 
// fornecido pelo usuario
      .update({ status });
//comando que muda os status dentro do banco de dados deste agendamento
    return res.json({ message: 'Status atualizado com sucesso' });
// mensagem que retorna ao usuario após ser traduzido pelo arquivo json
  },

  async delete(req, res) {
// função assincrona de deletar
    const { id } = req.params;
// usa os paramentros da pessoa que esta fazendo a requisição para e guarda o id deste agendamento
    const cliente_id = req.user.id;
// busca o id do cliente com o comando re.user.id(id do usuario que fez a requisição e atribui a cliente_id)
    const agendamento = await connection('agendamentos')
//informa que vamos entrar no banco de dados e que essa atividade pode demorar, então await combinado 
//com async não permite que isso aconteça
      .where({ id, cliente_id })
// este comando informa quais colunas vamos mesclar para obter o usuario correto, com o id do agendamento
//e o id do cliente
      .first();
//este comando informa que ao se achar essas condições a busca deve parar
    if (!agendamento) {
// condicional, se agendamento não existir faço o seguinte comando...
      return res.status(404).json({
// retorno quando requisição não atendida e como o docigo é 404 significa que não foi encontrado
        message: 'Agendamento não encontrado'
// mensagem para o usuario
      });
    }

      await connection('agendamentos')
  // mas caso tenha sido encontrado então vamos para o banco de dados achar esse agendamento para poder cancela-lo
  // mas nunca esquencendo, caso o comando demore com a resposta, não trave nele
      .where({ id })
//informa que, esta informação sera apagado do id de agendamento
      .delete();
// aqui a ação de deletar em si a informaçãop repassada pela limha de comando anterior
    return res.json({message: 'Agendamento cancelado com sucesso'
// linha que faz o comando de retornar uma mesagem para o usuario 'Agendamento cancelado com sucesso'
    });
  }
};
