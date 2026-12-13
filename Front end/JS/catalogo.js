// =====================================================================
// catalogo.js  -  JAVASCRIPT DE LA PÁGINA DEL CATÁLOGO (catalogo.html)
// =====================================================================
// Corre en el NAVEGADOR (no en el servidor). Hace cuatro cosas:
//   1. Revisa que haya sesión iniciada (GET /perfil).
//   2. Si hay sesión, pide los autos al servidor (GET /api/productos) y dibuja las tarjetas.
//   3. Si NO hay sesión, esconde el catálogo y muestra "Debes iniciar sesión previamente".
//   4. Cierra la sesión (POST /logout) con el botón.
//
// ORDEN EN QUE SE EJECUTA TODO:
//   cargarPerfil() -> (si hay sesión) cargarProductos() -> mostrarProductos()
//
// A DÓNDE VAN LOS DATOS:
//   GET  /perfil        -> usuarioRoutes -> usuarioController.perfil (lee la sesión)
//   GET  /api/productos -> productoRoutes -> productoController.listar -> productoModel -> MySQL
//   POST /logout        -> usuarioRoutes -> usuarioController.logout (destruye la sesión)
// =====================================================================

const mensaje = document.getElementById('mensaje'); // aquí se escriben los avisos
const contenido = document.getElementById('contenido'); // la caja de todo el catálogo (empieza oculta)
const nombre = document.getElementById('nombre'); // aquí va el nombre del usuario
const btnCerrar = document.getElementById('btnCerrar'); // el botón de cerrar sesión
const lista = document.getElementById('productos'); // la caja donde van las tarjetas de los autos

// ---------------------------------------------------------------------
// FUNCIÓN mostrarMensaje
// Para qué sirve: escribir un aviso en el cuadro de mensajes de la página.
// Qué recibe: texto (lo que se escribe) y tipo ('error' = rojo, 'exito' = verde).
// Quién la llama: sinSesion, cargarProductos y cargarPerfil.
// ---------------------------------------------------------------------
// escribe un texto en el cuadro de mensajes. tipo = 'error' (rojo) o 'exito' (verde)
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto; // textContent = el texto del elemento
    mensaje.className = 'mensaje ' + tipo; // className = las clases del CSS: "mensaje error" o "mensaje exito"
}

// ---------------------------------------------------------------------
// FUNCIÓN sinSesion
// Para qué sirve: avisar que hay que iniciar sesión y mandar al login. Esconde el catálogo para
//   que alguien sin sesión nunca lo vea.
// Qué recibe: texto (el mensaje que mandó el servidor: "Debes iniciar sesión previamente").
// Quién la llama: cargarPerfil y cargarProductos, cuando el servidor responde 401.
// Detalle: espera 3 segundos antes de redirigir para que alcance a leerse el aviso.
// ---------------------------------------------------------------------
// se usa cuando el servidor dice 401 (no hay sesión): avisa y manda al login
function sinSesion(texto) {
    contenido.className = 'oculto'; // escondo el catálogo para que no se vea
    mostrarMensaje(texto, 'error'); // muestro el aviso en rojo
    // setTimeout = ejecuta la función después de cierto tiempo (3000 ms = 3 segundos), para que alcance a leerse el aviso
    setTimeout(function () {
        window.location.href = '/'; // window.location.href = redirige al login
    }, 3000);
}

// ---------------------------------------------------------------------
// FUNCIÓN mostrarProductos
// Para qué sirve: dibujar en la página una tarjeta por cada auto.
// Qué recibe: productos = la lista que mandó el servidor [{id, nombre, precio, imagen}, ...]
//   (esos datos vienen de la tabla "productos" de MySQL).
// Quién la llama: cargarProductos.
// Cada tarjeta lleva: etiqueta "Modelo 0X", nombre, texto de garantía, imagen y precio.
// ---------------------------------------------------------------------
// recibe la lista de autos y crea una tarjeta por cada uno
function mostrarProductos(productos) {
    lista.innerHTML = ''; // innerHTML = '' deja la caja vacía antes de pintar lo nuevo

    // forEach = repite esto por CADA auto de la lista
    productos.forEach(function (producto) {
        const tarjeta = document.createElement('div'); // createElement = crea un elemento nuevo del HTML
        tarjeta.className = 'producto'; // className = la clase del CSS

        let numero = producto.id; // let = variable que SÍ puede cambiar
        if (producto.id < 10) { // si el id es de un solo dígito
            numero = '0' + producto.id; // le agrego el cero: 1 queda "01"
        }
        const etiqueta = document.createElement('span');
        etiqueta.className = 'etiqueta';
        etiqueta.textContent = 'Modelo ' + numero;

        const titulo = document.createElement('h3');
        titulo.textContent = producto.nombre; // el nombre viene de la base de datos

        const texto = document.createElement('p');
        texto.innerHTML = 'Garantía de 3 años<br>Entrega personalizada'; // innerHTML (y no textContent) porque lleva un <br>

        const imagen = document.createElement('img');
        imagen.src = '../IMG/' + producto.imagen; // src = la ruta de la imagen; el nombre del archivo viene de la base de datos
        imagen.alt = producto.nombre; // alt = texto por si la imagen no carga

        const precio = document.createElement('span');
        precio.className = 'precio';
        precio.innerHTML = '<small>$</small>' + producto.precio; // el precio viene de la base de datos

        // appendChild = mete un elemento dentro de otro
        tarjeta.appendChild(etiqueta);
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(texto);
        tarjeta.appendChild(imagen);
        tarjeta.appendChild(precio);
        lista.appendChild(tarjeta); // meto la tarjeta ya armada en la lista y es cuando aparece en pantalla
    });
}

// ---------------------------------------------------------------------
// FUNCIÓN cargarProductos
// Para qué sirve: pedirle al servidor la lista de autos.
// Quién la llama: cargarPerfil (solo cuando ya comprobó que hay sesión).
// A dónde manda la petición: GET /api/productos (productoRoutes -> productoController.listar).
// Qué hace con la respuesta: si es 401 llama a sinSesion; si no, llama a mostrarProductos con la lista.
// ---------------------------------------------------------------------
// pide los autos al servidor (GET /api/productos)
async function cargarProductos() {
    try {
        const respuesta = await fetch('/api/productos'); // fetch = pido datos al servidor (sin method es GET); la cookie de sesión viaja sola
        const datos = await respuesta.json(); // convierto la respuesta a objeto

        if (respuesta.status === 401) { // status = el código de respuesta. 401 = no hay sesión
            sinSesion(datos.mensaje); // aviso "Debes iniciar sesión previamente" y regreso al login
            return; // corta aquí para que no siga
        }

        mostrarProductos(datos); // si todo salió bien, dibujo las tarjetas
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor', 'error'); // si el servidor no contesta
    }
}

// ---------------------------------------------------------------------
// FUNCIÓN cargarPerfil
// Para qué sirve: comprobar que la persona inició sesión. Es la PRIMERA función que corre
//   al abrir la página; por eso entrar directo a /HTML/catalogo.html sin login muestra el aviso.
// A dónde manda la petición: GET /perfil (usuarioRoutes -> usuarioController.perfil).
// Qué hace con la respuesta: si es 401 llama a sinSesion; si no, escribe el nombre en el saludo,
//   muestra el catálogo y llama a cargarProductos.
// ---------------------------------------------------------------------
// revisa si hay sesión (GET /perfil). Si hay, muestra el nombre y carga los autos
async function cargarPerfil() {
    try {
        const respuesta = await fetch('/perfil'); // pido los datos del usuario (GET); la cookie de sesión viaja sola
        const datos = await respuesta.json();

        if (respuesta.status === 401) { // 401 = no hay sesión
            sinSesion(datos.mensaje); // aviso "Debes iniciar sesión previamente" y regreso al login
            return;
        }

        nombre.textContent = datos.usuario.nombre; // pongo el nombre en el saludo
        contenido.className = ''; // le quito la clase "oculto": ahora sí se ve el catálogo
        cargarProductos(); // pido los autos
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor', 'error');
    }
}

// ---------------------------------------------------------------------
// EVENTO click del botón "Cerrar sesión"
// Para qué sirve: cerrar la sesión y regresar al login.
// A dónde manda la petición: POST /logout (usuarioRoutes -> usuarioController.logout),
//   que destruye la sesión del servidor y borra la cookie.
// Después redirige de inmediato a "/" (la página de login).
// ---------------------------------------------------------------------
// botón de cerrar sesión: manda POST /logout y regresa al login
btnCerrar.addEventListener('click', async function () { // addEventListener = "cuando pase algo (click), ejecuta esta función"
    await fetch('/logout', { method: 'POST' }); // POST /logout: el servidor destruye la sesión
    window.location.href = '/'; // regreso al login
});

// ---------------------------------------------------------------------
// ARRANQUE: esta es la línea que pone todo en marcha al abrir la página.
// ---------------------------------------------------------------------
cargarPerfil(); // la llamo en cuanto carga la página

// fin del camino: aquí se muestran los datos que vinieron desde la base de datos
