const formulario = document.getElementById("loginForm");
const usuario = document.getElementById("usuario");
const password = document.getElementById("password");
const recordar = document.getElementById("recordar");
const mensaje = document.getElementById("mensaje");

const mostrarPassword = document.getElementById("mostrarPassword");
const iconoPassword = document.getElementById("iconoPassword");

// Mostrar y ocultar contraseña

mostrarPassword.addEventListener("click", function () {

    if (password.type === "password") {

        password.type = "text";
        iconoPassword.className = "bi bi-eye-slash"; // Con bi eye-slash se muestra el icono de ojo tachado
        mostrarPassword.setAttribute("aria-label", "Ocultar contraseña");

    } else {

        password.type = "password";
        iconoPassword.className = "bi bi-eye"; // Con bi eye se muestra el icono de ojo normal
        mostrarPassword.setAttribute("aria-label", "Mostrar contraseña");

    }

});

// Recuperar usuario recordado

const usuarioGuardado = localStorage.getItem("easySportsUsuario");

if (usuarioGuardado) {

    usuario.value = usuarioGuardado;
    recordar.checked = true;

}

// Validar formulario

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    if (usuario.value.trim() === "" || password.value.trim() === "") {

        mensaje.textContent = "Debes completar todos los campos.";
        return;

    }

    if (recordar.checked) {

        localStorage.setItem("easySportsUsuario", usuario.value.trim());

    } else {

        localStorage.removeItem("easySportsUsuario");

    }

    mensaje.textContent = "Formulario correcto. Autenticación pendiente de implementar.";

});

// Funcionalidades pendientes

const botonesPendientes = document.querySelectorAll(".pendiente");

botonesPendientes.forEach(function (boton) {

    boton.addEventListener("click", function () {

        mensaje.textContent = "Esta funcionalidad estará disponible próximamente.";

    });

});