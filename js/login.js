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

        // el mensaje sale en la caja que se esta viendo
        const aviso = panelRegistro.hidden ? mensaje : mensajeRegistro;
        aviso.textContent = "Esta funcionalidad estará disponible próximamente.";

    });

});

// Cambiar entre iniciar sesion y crear cuenta

const panelLogin = document.getElementById("panelLogin");
const panelRegistro = document.getElementById("panelRegistro");

function mostrarPanel(registro) {

    panelLogin.hidden = registro;
    panelRegistro.hidden = !registro;

    // limpiamos los mensajes al cambiar
    mensaje.textContent = "";
    mensajeRegistro.textContent = "";

    // ponemos el foco en el primer campo de la caja nueva
    document.getElementById(registro ? "regNombre" : "usuario").focus();

}

document.querySelectorAll(".ir-registro").forEach(function (boton) {

    boton.addEventListener("click", function () {
        mostrarPanel(true);
    });

});

document.querySelectorAll(".ir-login").forEach(function (boton) {

    boton.addEventListener("click", function () {
        mostrarPanel(false);
    });

});

// Formulario de crear cuenta

const registroForm = document.getElementById("registroForm");
const regNombre = document.getElementById("regNombre");
const regCorreo = document.getElementById("regCorreo");
const regPassword = document.getElementById("regPassword");
const regPassword2 = document.getElementById("regPassword2");
const terminos = document.getElementById("terminos");
const mensajeRegistro = document.getElementById("mensajeRegistro");

const mostrarRegPassword = document.getElementById("mostrarRegPassword");
const iconoRegPassword = document.getElementById("iconoRegPassword");

// el ojo cambia las dos contraseñas a la vez
mostrarRegPassword.addEventListener("click", function () {

    const ver = regPassword.type === "password";

    regPassword.type = ver ? "text" : "password";
    regPassword2.type = ver ? "text" : "password";
    iconoRegPassword.className = ver ? "bi bi-eye-slash" : "bi bi-eye";
    mostrarRegPassword.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");

});

registroForm.addEventListener("submit", function (evento) {

    evento.preventDefault();

    if (regNombre.value.trim() === "" || regCorreo.value.trim() === "" ||
        regPassword.value === "" || regPassword2.value === "") {

        mensajeRegistro.textContent = "Debes completar todos los campos.";
        return;

    }

    if (!regCorreo.checkValidity()) {

        mensajeRegistro.textContent = "El correo no es válido.";
        return;

    }

    if (regPassword.value.length < 6) {

        mensajeRegistro.textContent = "La contraseña debe tener al menos 6 caracteres.";
        return;

    }

    if (regPassword.value !== regPassword2.value) {

        mensajeRegistro.textContent = "Las contraseñas no coinciden.";
        return;

    }

    if (!terminos.checked) {

        mensajeRegistro.textContent = "Debes aceptar los términos y condiciones.";
        return;

    }

    mensajeRegistro.textContent = "Formulario correcto. Registro pendiente de implementar.";

});