// =====================================================================
// login.js  -  JAVASCRIPT DE LA PÁGINA DE LOGIN (index.html)
// =====================================================================
// Corre en el NAVEGADOR (no en el servidor). Hace tres cosas:
//   1. Valida el formulario (campos vacíos y arroba).
//   2. Manda el correo y la contraseña al servidor con fetch.
//   3. Según la respuesta, muestra el error o cambia a la página del catálogo.
//
// A DÓNDE VAN LOS DATOS:
//   login.js --fetch POST /login--> server.js -> usuarioRoutes.js
//   -> usuarioController.login -> usuarioModel -> MySQL
//   y la respuesta (JSON) regresa hasta login.js.
// =====================================================================

const formulario = document.getElementById('formulario'); // getElementById = busca un elemento del HTML por su id
const mensaje = document.getElementById('mensaje'); // aquí se escriben los errores

// ---------------------------------------------------------------------
// FUNCIÓN mostrarMensaje
// Para qué sirve: escribir un aviso en el cuadro de mensajes de la página.
// Qué recibe: texto (lo que se escribe) y tipo ('error' = rojo, 'exito' = verde).
// Quién la llama: el evento submit de este mismo archivo.
// ---------------------------------------------------------------------
// escribe un texto en el cuadro de mensajes. tipo = 'error' (rojo) o 'exito' (verde)
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto; // textContent = el texto del elemento
    mensaje.className = 'mensaje ' + tipo; // className = las clases del CSS: "mensaje error" o "mensaje exito"
}

// ---------------------------------------------------------------------
// EVENTO submit del formulario (se ejecuta al presionar Entrar)
// Paso a paso:
//   1. Lee lo que escribió la persona en las cajas de texto.
//   2. Valida: si falta algo o el correo no tiene @, muestra el error y se detiene (no se manda nada).
//   3. Si todo está bien, manda { correo, password } al servidor con fetch POST /login.
//   4. El servidor responde con un JSON; aquí se convierte a objeto con .json().
//   5. Si la respuesta es ok (200) -> redirige al catálogo. Si no -> muestra el mensaje de error del servidor.
//   6. Si el servidor no contesta (está apagado) -> el catch muestra "Error al conectar con el servidor".
// ---------------------------------------------------------------------
// addEventListener = "cuando pase algo (enviar el formulario), ejecuta esta función"
formulario.addEventListener('submit', async function (e) { // async = la función va a esperar al servidor
    e.preventDefault(); // evita que la página se recargue (lo normal de un formulario)

    const correo = document.getElementById('correo').value.trim(); // .value = lo que escribió el usuario. trim() = quita los espacios de los lados
    const password = document.getElementById('password').value;

    // VALIDACIÓN 1: campos vacíos
    if (correo === '' || password.trim() === '') { // === significa "igual a", || significa "o"
        mostrarMensaje('Por favor llena todos los campos', 'error');
        return; // corta aquí: no se manda nada al servidor
    }

    // VALIDACIÓN 2: que el correo tenga arroba
    if (!correo.includes('@')) { // includes = "¿trae este texto?". El ! significa "no": si NO trae @
        mostrarMensaje('El correo no es válido', 'error');
        return;
    }

    try {
        // fetch = desde el front, le pido algo al servidor. await = espero la respuesta
        const respuesta = await fetch('/login', { // '/login' = la ruta POST /login de usuarioRoutes.js
            method: 'POST', // POST porque estoy enviando datos
            headers: { 'Content-Type': 'application/json' }, // aviso que mando JSON
            body: JSON.stringify({ correo, password }) // convierto los datos a texto JSON (llegan al controlador en req.body)
        });

        const datos = await respuesta.json(); // convierto la respuesta del servidor a objeto

        if (respuesta.ok) { // ok = salió bien (código 200)
            window.location.href = '/HTML/catalogo.html'; // window.location.href = redirige a otra página
        } else {
            mostrarMensaje(datos.mensaje, 'error'); // muestro el error que mandó el servidor (ej. Credenciales incorrectas)
        }
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor', 'error'); // si el servidor no contesta
    }
});

// sigue: server.js
