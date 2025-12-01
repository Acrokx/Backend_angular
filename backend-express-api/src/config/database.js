require('dotenv').config();
const { Sequelize } = require('sequelize');

const dialect = process.env.DB_DIALECT || 'mysql';

let sequelizeConfig = {
  dialect: dialect,
  logging: false, // Deshabilita logs SQL en consola
};

if (dialect === 'sqlite') {
  sequelizeConfig.storage = process.env.DB_STORAGE || './database.sqlite';
} else {
  sequelizeConfig = {
    ...sequelizeConfig,
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'backend_laravel_api',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    pool: {
      max: 10,      // Máximo de conexiones
      min: 0,       // Mínimo de conexiones
      acquire: 30000, // Tiempo máximo para adquirir conexión (ms)
      idle: 10000   // Tiempo máximo de inactividad (ms)
    }
  };
}

const sequelize = new Sequelize(sequelizeConfig);
module.exports = sequelize;