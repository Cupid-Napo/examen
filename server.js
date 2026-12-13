// =====================================================================
// server.js  -  ARCHIVO PRINCIPAL DEL SERVIDOR (aquí empieza todo)
// =====================================================================
// Es el primer archivo que corre cuando escribes "npm start" (así lo
// indica package.json). No hace consultas SQL: solo configura el
// servidor y reparte el trabajo a los demás archivos.
//
// CÓMO ARRANCA (en este orden):
//   1. Lee el .env (dotenv) y guarda sus datos en process.env.
//   2. Importa usuarioRoutes.js y productoRoutes.js. Esos archivos a su vez
//      importan los controladores, los controladores importan los modelos
//      y los modelos importan database.js (que abre la conexión a MySQL).
//   3. Activa 3 middlewares: express.json, session y express.static.
//   4. Conecta las rutas y deja el servidor escuchando en el puerto 3000.
//
// CÓMO ATIENDE UNA PETICIÓN (el camino de los datos):
//   navegador (login.js / catalogo.js, con fetch)
//     -> server.js (middlewares)
//     -> Routes (decide qué función atiende esa dirección)
//     -> Controller (valida, decide y responde)
//     -> Model (consulta SQL a MySQL, a través de database.js)
//     -> y la respuesta (JSON) regresa por el mismo camino al navegador.
// =====================================================================

const express = require('express'); // const = variable que no cambia. require = trae una librería. Aquí traigo Express (el servidor)
const session = require('express-session'); // traigo express-session (para las sesiones)
const path = require('path'); // path ayuda a armar rutas de carpetas
require('dotenv').config(); // lee el archivo .env y deja sus valores en process.env

const usuarioRoutes = require('./Back end/Routes/usuarioRoutes'); // traigo mis rutas de usuario (/login, /perfil, /logout)
const productoRoutes = require('./Back end/Routes/productoRoutes'); // traigo mis rutas de producto (los autos)

const app = express(); // creo la aplicación (el servidor)

// ---------- MIDDLEWARE 1: express.json() ----------
// Qué hace: cuando el front manda datos en formato JSON (por ejemplo el
// correo y la contraseña del login), los convierte en un objeto y los deja
// en req.body. Sin esta línea, req.body llegaría vacío al controlador.
// El orden de los app.use importa: cada petición pasa por ellos de arriba
// hacia abajo antes de llegar a las rutas.
app.use(express.json()); // app.use = usa un MIDDLEWARE (código que corre entre la petición y la respuesta). Este lee el JSON que manda el front

// ---------- MIDDLEWARE 2: session ----------
// Qué hace: crea la "memoria" del servidor sobre cada visitante. Cuando el
// login es correcto, el controlador guarda en req.session.usuario quién es.
// Los datos de la sesión se quedan en el SERVIDOR; al navegador solo se le
// manda una cookie (connect.sid) con un identificador. En cada petición
// siguiente el navegador manda esa cookie y así el servidor sabe quién es.
// Configuro la sesión: los datos se guardan en el servidor y al navegador solo le llega una cookie
app.use(session({
    secret: process.env.SESSION_SECRET, // clave para firmar la cookie (sale del .env, nunca del código)
    resave: false, // no vuelve a guardar la sesión si no cambió
    saveUninitialized: false, // no crea sesiones vacías; solo se crea al hacer login
    cookie: {
        httpOnly: true, // el JavaScript del navegador no puede leer la cookie
        secure: false, // false porque es local con HTTP (true sería solo con HTTPS)
        maxAge: 1000 * 60 * 30 // dura 30 minutos (1000 ms x 60 = 1 minuto, x 30 = 30 minutos)
    }
}));

// ---------- MIDDLEWARE 3: express.static ----------
// Qué hace: convierte la carpeta "Front end" en pública. Todo lo que está
// dentro se puede pedir desde el navegador, por ejemplo:
//   /HTML/index.html, /HTML/catalogo.html, /CSS/estilos.css,
//   /JS/login.js, /JS/catalogo.js e /IMG/producto01.png
// Por eso el navegador puede descargar el HTML, el CSS, el JS y las imágenes.
app.use(express.static(path.join(__dirname, 'Front end'))); // middleware que deja públicos los archivos de la carpeta "Front end" (HTML, CSS, JS e imágenes)

// ---------- RUTA DE LA PÁGINA INICIAL ----------
// GET / : cuando alguien entra a http://localhost:3000 se le entrega la página del login
app.get('/', function (req, res) { // req = lo que pide el navegador, res = lo que responde el servidor
    res.sendFile(path.join(__dirname, 'Front end/HTML/index.html')); // sendFile = responde con ese archivo
});

// ---------- CONEXIÓN DE LAS RUTAS (las APIs del proyecto) ----------
// Con estas dos líneas existen estas APIs. Cada una la llama un archivo del front:
//
//   API               Quién la llama               Función que corre
//   POST /login       login.js (al dar Entrar)     usuarioController.login
//   GET  /perfil      catalogo.js (al abrir)       usuarioController.perfil
//   POST /logout      catalogo.js (Cerrar sesión)  usuarioController.logout
//   GET  /api/productos  catalogo.js (al abrir)    productoController.listar
//
// Primero se revisa si la dirección coincide con las de usuarioRoutes y, si
// no, con las de productoRoutes (a las que se les antepone /api/productos).
app.use('/', usuarioRoutes); // conecto las rutas de usuario: POST /login, GET /perfil y POST /logout
app.use('/api/productos', productoRoutes); // conecto las rutas de productos: todas empiezan con /api/productos

// ---------- ENCENDER EL SERVIDOR ----------
// listen deja el servidor esperando peticiones en el puerto 3000. Por eso la
// página se abre en http://localhost:3000. Esto es lo último que corre al arrancar.
app.listen(3000, function () { // function = define una función. Prendo el servidor en el puerto 3000
    console.log('Servidor en http://localhost:3000'); // mensaje que sale en la terminal
});

// sigue: usuarioRoutes.js
