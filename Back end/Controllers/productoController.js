// =====================================================================
// productoController.js  -  CONTROLADOR DE PRODUCTO (los autos)
// =====================================================================
// DE DÓNDE LLEGAN LOS DATOS: de productoRoutes.js.
// A DÓNDE VAN: al modelo productoModel.js (consulta a MySQL) y la lista
//   regresa al navegador (catalogo.js).
// =====================================================================

const Producto = require('../Models/productoModel'); // traigo el modelo

// ---------------------------------------------------------------------
// FUNCIÓN listar
// Para qué sirve: entregar la lista de autos, pero solo a quien tenga sesión iniciada.
// Quién la llama: la ruta GET /api/productos (la dispara catalogo.js con fetch).
// A dónde manda los datos: al modelo productoModel.obtenerTodos.
// Qué responde (a catalogo.js): 401 -> sin sesión | 200 -> la lista de autos
//   [{id, nombre, precio, imagen}, ...] | 500 -> error del servidor
// ---------------------------------------------------------------------
// GET /api/productos
async function listar(req, res) {
    if (!req.session.usuario) { // protegido: sin sesión, 401
        return res.status(401).json({ mensaje: 'Debes iniciar sesión previamente' });
    }
    try {
        const productos = await Producto.obtenerTodos(); // le pido al modelo todos los autos
        res.json(productos); // los mando al front (catalogo.js)
    } catch (error) {
        console.error(error); // muestro el error en la terminal para verlo
        res.status(500).json({ mensaje: 'Error al cargar el catálogo' });
    }
}

module.exports = { listar }; // exporto la función para las rutas

// sigue: productoModel.js
