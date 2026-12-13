// =====================================================================
// productoRoutes.js  -  RUTAS DE PRODUCTO (los autos)
// =====================================================================
// De dónde llegan las peticiones: de server.js (app.use('/api/productos', ...)).
// A dónde las manda: a productoController.js.
//
//   GET /api/productos -> listar (lo llama catalogo.js para traer los autos)
// =====================================================================
// Rutas de producto: en server.js se conectaron con '/api/productos', así que aquí '/' ya significa /api/productos

const express = require('express'); // traigo Express
const router = express.Router(); // router = un mini-servidor solo para las rutas

const productoController = require('../Controllers/productoController'); // traigo el controlador

router.get('/', productoController.listar); // GET /api/productos -> función listar. Lo llama catalogo.js

module.exports = router; // exporto el router para conectarlo en server.js

// sigue: productoController.js
