const knex = require('knex');
const configuration = require('../../knexfile'); // Sobe dois níveis para achar o knexfile na raiz

const connection = knex(configuration.development);

module.exports = connection;