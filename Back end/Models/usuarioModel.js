// =====================================================================
// usuarioModel.js  -  MODELO DE USUARIO
// =====================================================================
// El modelo es el único que habla con MySQL (solo SQL, nada de req ni res).
// Recibe pedidos del controlador, hace la consulta y le regresa el resultado.
// Usa la conexión que se creó en database.js.
// =====================================================================

const pool = require('../Config/database'); // traigo la conexión (../ sale de Models y entra a Config)

// ---------------------------------------------------------------------
// FUNCIÓN buscarPorCredenciales
// Para qué sirve: buscar en la tabla "usuarios" a la persona que tenga ese correo Y esa contraseña.
// Quién la llama: usuarioController.login.
// Qué recibe: correo y password (texto).
// A dónde manda los datos: a MySQL, en la consulta SQL.
// Qué devuelve (al controlador): { id, nombre, correo } si existe, o undefined si no.
// ---------------------------------------------------------------------
// async = función que va a esperar algo (la consulta tarda)
async function buscarPorCredenciales(correo, password) {
    // await = espera a que MySQL responda. Los ? son huecos que se llenan con [correo, password] (evita inyección SQL)
    const [rows] = await pool.query( // pool.query = hace la consulta a MySQL
        'SELECT id, nombre, correo FROM usuarios WHERE correo = ? AND password = ?',
        [correo, password]
    );
    return rows[0]; // rows es una lista; regreso el primero. Si no encontró nada, es undefined
}

module.exports = { buscarPorCredenciales }; // exporto la función para el controlador

// sigue: database.js (y de ahí a MySQL)
