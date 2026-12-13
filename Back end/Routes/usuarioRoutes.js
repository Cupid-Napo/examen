// =====================================================================
// usuarioRoutes.js  -  RUTAS DE USUARIO
// =====================================================================
// Una ruta junta dos cosas: el método (GET o POST) y la dirección.
// Este archivo NO hace la lógica: solo decide a qué función del controlador
// mandar cada petición. Es como el recepcionista que dirige a cada persona.
//
// De dónde llegan las peticiones: de server.js (app.use('/', usuarioRoutes)).
// A dónde las manda: a usuarioController.js.
//
//   POST /login   -> login   (lo llama login.js al presionar Entrar)
//   GET  /perfil  -> perfil  (lo llama catalogo.js al abrir el catálogo)
//   POST /logout  -> logout  (lo llama catalogo.js al cerrar sesión)
// =====================================================================

const express = require('express'); // traigo Express
const router = express.Router(); // router = un mini-servidor solo para las rutas

const usuarioController = require('../Controllers/usuarioController'); // traigo el controlador

router.post('/login', usuarioController.login); // POST /login -> función login (POST = mando datos). Lo llama login.js
router.get('/perfil', usuarioController.perfil); // GET /perfil -> función perfil (GET = solo pido datos). Lo llama catalogo.js
router.post('/logout', usuarioController.logout); // POST /logout -> función logout. Lo llama catalogo.js

module.exports = router; // exporto el router para conectarlo en server.js

// sigue: usuarioController.js
