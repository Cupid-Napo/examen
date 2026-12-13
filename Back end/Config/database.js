// =====================================================================
// database.js  -  CONEXIÓN A MYSQL
// =====================================================================
// QUIÉN LO USA: usuarioModel.js y productoModel.js (los dos lo importan).
// DE DÓNDE SACA LOS DATOS: del archivo .env (por dotenv), por eso el
//   nombre de la base (DB_NAME) debe ser igual al que creaste en phpMyAdmin.
// QUÉ HACE: crea el "pool" una sola vez cuando arranca el servidor. Después,
//   cada consulta de los modelos le pide una conexión prestada al pool.
// =====================================================================

const mysql = require('mysql2/promise'); // traigo mysql2 (versión con promesas, para poder usar await)
require('dotenv').config(); // lee los datos del .env

// pool = grupo de conexiones listas; en vez de abrir y cerrar cada vez, presta una y la recupera
const pool = mysql.createPool({
    host: process.env.DB_HOST, // process.env = lee del .env. Dónde está MySQL (localhost = mi compu con XAMPP)
    user: process.env.DB_USER, // usuario (root en XAMPP)
    password: process.env.DB_PASSWORD, // contraseña (vacía en XAMPP)
    database: process.env.DB_NAME, // nombre de la base de datos (el mismo que creaste en phpMyAdmin)
    port: process.env.DB_PORT // puerto de MySQL: 3306
});

module.exports = pool; // module.exports = exporto esto para usarlo en otros archivos (aquí, el pool)

// sigue: .env
