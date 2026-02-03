exports.up = function(knex) {
  return knex.schema
    // 1. Tabela de Clientes/Usuários
    .createTable('clientes', table => {
        table.increments('id').primary();
        table.string('nome').notNullable();
        table.string('email').unique().notNullable();
        table.string('password').notNullable();
        table.string('whatsapp');
        table.string('role').defaultTo('cliente');
    })
    // 2. Tabela de Serviços (Apenas nome e preço)
    .createTable('servicos', table => {
        table.increments('id').primary();
        table.string('nome').notNullable();
        table.decimal('preco', 10, 2).notNullable();
    })
    // 3. Tabela de Agendamentos (Sem observações)
    .createTable('agendamentos', table => {
        table.increments('id').primary();
        table.integer('cliente_id').unsigned().notNullable()
            .references('id').inTable('clientes').onDelete('CASCADE');
        table.integer('servico_id').unsigned().notNullable()
            .references('id').inTable('servicos').onDelete('CASCADE');
        table.datetime('data_hora').notNullable().unique(); 
        table.string('status').defaultTo('pendente');
    })
    // 4. Tabela de Atendimentos (Histórico Clínico/Financeiro)
    .createTable('atendimentos', table => {
        table.increments('id').primary();
        table.integer('cliente_id').unsigned().notNullable()
            .references('id').inTable('clientes').onDelete('CASCADE');
        table.integer('servico_id').unsigned().notNullable()
            .references('id').inTable('servicos').onDelete('CASCADE');
        table.decimal('valor_pago', 10, 2).notNullable();
        table.timestamp('data_atendimento').defaultTo(knex.fn.now());
    });
};

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('atendimentos')
    .dropTableIfExists('agendamentos')
    .dropTableIfExists('servicos')
    .dropTableIfExists('clientes');
};