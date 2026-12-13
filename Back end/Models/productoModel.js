// =====================================================================
// productoModel.js  -  MODELO DE PRODUCTO (los autos)
// =====================================================================
// Igual que usuarioModel.js: aquí se hace la consulta SQL y se le regresa
// el resultado al controlador. Usa la conexión de database.js.
// =====================================================================

const pool = require('../Config/database'); // la conexión a la base

// ---------------------------------------------------------------------
// FUNCIÓN obtenerTodos
// Para qué sirve: traer todos los autos de la tabla "productos".
// Quién la llama: productoController.listar.
// Qué recibe: nada.
// A dónde manda los datos: a MySQL (consulta SQL sin datos extra, por eso no lleva ?).
// Qué devuelve (al controlador): una lista [{id, nombre, precio, imagen}, ...]
// ---------------------------------------------------------------------
async function obtenerTodos() {
    const [rows] = await pool.query('SELECT * FROM productos ORDER BY id'); // trae todos los autos, ordenados por id
    return rows; // regreso la lista completa
}

module.exports = { obtenerTodos }; // exporto la función

// fin del camino: aquí termina el recorrido del login
