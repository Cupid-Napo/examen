// =====================================================================
// usuarioController.js  -  CONTROLADOR DE USUARIO
// =====================================================================
// Aquí está la lógica del login. Cada función recibe req (lo que mandó el
// navegador), valida, le pide datos al modelo y responde con res (JSON).
//
// DE DÓNDE LLEGAN LOS DATOS: de usuarioRoutes.js.
// A DÓNDE VAN: al modelo (usuarioModel.js) para consultar MySQL, y la
//   respuesta regresa al navegador (login.js o catalogo.js).
// =====================================================================

const Usuario = require('../Models/usuarioModel'); // traigo el modelo

// ---------------------------------------------------------------------
// FUNCIÓN login
// Para qué sirve: revisar el correo y la contraseña y, si son correctos, iniciar la sesión.
// Quién la llama: la ruta POST /login (la dispara login.js con fetch).
// Qué recibe: req.body con { correo, password }.
// A dónde manda los datos: al modelo usuarioModel.buscarPorCredenciales.
// Qué responde (y a quién le llega, a login.js):
//   400 -> faltan datos | 401 -> credenciales incorrectas
//   200 -> { mensaje, usuario } y además guarda la sesión | 500 -> error del servidor
// ---------------------------------------------------------------------
// POST /login
async function login(req, res) { // async = la función va a esperar a la base de datos. req = la petición que llega, res = la respuesta que mando
    try { // try = intento esto; si algo falla, salta al catch
        const { correo, password } = req.body; // req.body = los datos que mandó el front (login.js)

        // validación en el servidor (el front ya validó, pero aquí se vuelve a revisar porque el front se puede saltar)
        if (!correo || !password || !correo.trim() || !password.trim()) { // si falta alguno o viene vacío (|| significa "o", ! significa "no")
            return res.status(400).json({ mensaje: 'Por favor llena todos los campos' }); // res.status pone el código (400 = petición incorrecta), res.json responde en JSON
        }

        const usuario = await Usuario.buscarPorCredenciales(correo.trim(), password); // le pregunto al modelo. await = espero la respuesta. trim() quita los espacios de los lados

        if (!usuario) { // si NO existe un usuario con ese correo y contraseña
            return res.status(401).json({ mensaje: 'Credenciales incorrectas' }); // 401 = no autorizado
        }

        req.session.usuario = { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo }; // req.session = la sesión (se guarda en el servidor). Aquí nace la cookie
        res.json({ mensaje: 'Inicio de sesión exitoso', usuario: req.session.usuario }); // respondo éxito con sus datos
    } catch (error) { // catch = si truena algo (ej. MySQL apagado)
        console.error(error); // muestro el error en la terminal para verlo
        res.status(500).json({ mensaje: 'Error al iniciar sesión' }); // 500 = error del servidor
    }
}

// ---------------------------------------------------------------------
// FUNCIÓN perfil
// Para qué sirve: decir quién tiene la sesión iniciada. También sirve para
//   saber si hay sesión: si no la hay, catalogo.js avisa y regresa al login.
// Quién la llama: la ruta GET /perfil (la dispara catalogo.js al abrir la página).
// Qué recibe: nada en el cuerpo; usa la cookie de sesión (req.session).
// A dónde manda los datos: a ningún modelo; los datos ya están guardados en la sesión.
// Qué responde (a catalogo.js): 401 -> { mensaje } | 200 -> { usuario }
// ---------------------------------------------------------------------
// GET /perfil (sin async porque no va a la base; los datos ya están en la sesión)
function perfil(req, res) {
    if (!req.session.usuario) { // si no hay sesión (no hizo login o ya expiró)
        return res.status(401).json({ mensaje: 'Debes iniciar sesión previamente' }); // este mensaje es el que muestra catalogo.js
    }
    res.json({ usuario: req.session.usuario }); // si sí hay, regreso los datos del usuario
}

// ---------------------------------------------------------------------
// FUNCIÓN logout
// Para qué sirve: cerrar la sesión (borrarla del servidor y borrar la cookie del navegador).
// Quién la llama: la ruta POST /logout (la dispara catalogo.js al presionar Cerrar sesión).
// A dónde manda los datos: a ningún modelo; solo trabaja con la sesión.
// Qué responde (a catalogo.js): 200 -> { mensaje } | 500 -> si no se pudo cerrar
// ---------------------------------------------------------------------
// POST /logout
function logout(req, res) {
    req.session.destroy(function (err) { // destroy = destruyo la sesión del servidor
        if (err) { // si no se pudo
            return res.status(500).json({ mensaje: 'No se pudo cerrar la sesión' });
        }
        res.clearCookie('connect.sid'); // borro la cookie del navegador (connect.sid es el nombre que le da express-session)
        res.json({ mensaje: 'Sesión cerrada' });
    });
}

module.exports = { login, perfil, logout }; // exporto las 3 funciones para las rutas

// sigue: usuarioModel.js
