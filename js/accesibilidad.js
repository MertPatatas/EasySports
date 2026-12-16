// Tamaño inicial del texto

let tamano = 100;

// Opciones de accesibilidad disponibles

const opciones = [
    "modoOscuro",
    "altoContraste",
    "modoFoco",
    "lecturaBionica",
    "resaltarEnlaces",
    "reducirAnimaciones",
    "espaciadoTexto"
];

// AUMENTAR TAMAÑO DEL TEXTO

document.getElementById("aumentarTexto").onclick = function () {

    if (tamano < 150) {
        tamano += 10;
    }

    cambiarTamano();
    guardarPreferencias();

};

// REDUCIR TAMAÑO DEL TEXTO

document.getElementById("reducirTexto").onclick = function () {

    if (tamano > 100) {
        tamano -= 10;
    }

    cambiarTamano();
    guardarPreferencias();

};

// Aplicar el tamaño del texto

function cambiarTamano() {

    document.documentElement.style.fontSize = tamano + "%";

    document.documentElement.classList.toggle(
        "texto-ampliado",
        tamano > 100
    );

    document.getElementById("porcentajeTexto").textContent =
        tamano + "%";

}

// MODO OSCURO

function aplicarModoOscuro() {

    const oscuro = document.getElementById("modoOscuro").checked;

    document.body.classList.toggle("modo-oscuro", oscuro);

}

// ALTO CONTRASTE

function aplicarAltoContraste() {

    const contraste = document.getElementById("altoContraste").checked;

    document.body.classList.toggle("alto-contraste", contraste);

}

// MODO FOCO

function aplicarModoFoco() {

    const foco = document.getElementById("modoFoco").checked;

    document.body.classList.toggle("modo-foco", foco);

}

// RESALTAR ENLACES

function resaltarEnlaces() {

    const enlaces = document.getElementById("resaltarEnlaces").checked;

    document.body.classList.toggle("resaltar-enlaces", enlaces);

}

// REDUCIR ANIMACIONES

function reducirAnimaciones() {

    const animaciones =
        document.getElementById("reducirAnimaciones").checked;

    document.body.classList.toggle(
        "reducir-animaciones",
        animaciones
    );

}

// ESPACIADO DEL TEXTO

function aplicarEspaciado() {

    const espaciado = document.getElementById("espaciadoTexto").checked;

    document.body.classList.toggle("espaciado-texto", espaciado);

}

// LECTURA BIÓNICA

function aplicarLecturaBionica() {

    // Comprobamos si la opción está activada

    const activada =
        document.getElementById("lecturaBionica").checked;

    // Eliminamos los resaltados anteriores

    document.querySelectorAll(".bionica").forEach(function (elemento) {

        const padre = elemento.parentNode;

        elemento.replaceWith(
            document.createTextNode(elemento.textContent)
        );

        padre.normalize();

    });

    // Si está desactivada, terminamos la función

    if (!activada) {
        return;
    }

    // Seleccionamos textos del contenido principal

    const textos = document.querySelectorAll(
        "main p, main h1, main h2, main h3, main p a"
    );

    textos.forEach(function (texto) {

        // Trabajamos solo con los nodos de texto
        // para no eliminar imágenes, etiquetas ni enlaces

        const nodos = Array.from(texto.childNodes);

        nodos.forEach(function (nodo) {

            if (nodo.nodeType !== Node.TEXT_NODE) {
                return;
            }

            // Separamos las palabras conservando los espacios

            const palabras = nodo.textContent.split(/(\p{L}{3,})/u);

            const fragmento = document.createDocumentFragment();

            palabras.forEach(function (palabra, posicion) {

                if (posicion % 2 !== 0) {

                    const mitad = Math.ceil(palabra.length / 2);

                    // usamos b y no span, porque algunos span de la pagina
                    // van en bloque y partian las palabras en dos lineas
                    const negrita = document.createElement("b");

                    negrita.className = "bionica";

                    negrita.textContent = palabra.slice(0, mitad);

                    fragmento.appendChild(negrita);

                    fragmento.appendChild(
                        document.createTextNode(palabra.slice(mitad))
                    );

                } else {

                    fragmento.appendChild(
                        document.createTextNode(palabra)
                    );

                }

            });

            nodo.replaceWith(fragmento);

        });

    });

}

// Aplicar todas las preferencias de accesibilidad

function aplicarPreferencias() {

    cambiarTamano();
    aplicarModoOscuro();
    aplicarAltoContraste();
    aplicarModoFoco();
    aplicarLecturaBionica();
    resaltarEnlaces();
    reducirAnimaciones();
    aplicarEspaciado();

}

// EVENTOS DE LOS CHECKBOX

opciones.forEach(function (opcion) {

    document.getElementById(opcion).onchange = function () {

        // Evitamos activar ambos temas simultáneamente

        if (opcion === "modoOscuro" && this.checked) {

            document.getElementById("altoContraste").checked = false;

        }

        if (opcion === "altoContraste" && this.checked) {

            document.getElementById("modoOscuro").checked = false;

        }

        aplicarPreferencias();
        guardarPreferencias();

    };

});

// LECTURA EN VOZ ALTA

if ("speechSynthesis" in window) {

    document.getElementById("leerTexto").onclick = function () {

        // Obtenemos el texto del contenido principal

        const texto = document.querySelector("main").innerText;

        // Creamos la lectura utilizando la voz del navegador

        const mensaje = new SpeechSynthesisUtterance(texto);

        mensaje.lang = "es-ES";
        mensaje.rate = 0.9;

        // Detenemos lecturas anteriores

        speechSynthesis.cancel();
        speechSynthesis.speak(mensaje);

    };

    // Detener la lectura

    document.getElementById("detenerLectura").onclick = function () {

        speechSynthesis.cancel();

    };

} else {

    // Desactivamos los botones si el navegador no admite lectura por voz

    document.getElementById("leerTexto").disabled = true;
    document.getElementById("detenerLectura").disabled = true;

}

// GUARDAR PREFERENCIAS

function guardarPreferencias() {

    // Creamos un objeto con el tamaño del texto

    const preferencias = {
        tamano: tamano
    };

    // Guardamos el estado de cada checkbox

    opciones.forEach(function (opcion) {

        preferencias[opcion] =
            document.getElementById(opcion).checked;

    });

    // Convertimos el objeto a JSON y lo guardamos

    localStorage.setItem(
        "accesibilidadEasySports",
        JSON.stringify(preferencias)
    );

}

// CARGAR PREFERENCIAS

function cargarPreferencias() {

    const datos = localStorage.getItem("accesibilidadEasySports");

    // Comprobamos si hay preferencias guardadas

    if (datos !== null) {

        const preferencias = JSON.parse(datos);

        tamano = preferencias.tamano;

        opciones.forEach(function (opcion) {

            document.getElementById(opcion).checked =
                preferencias[opcion];

        });

    }

    aplicarPreferencias();

}

// RESTABLECER CONFIGURACIÓN

document.getElementById("restablecer").onclick = function () {

    tamano = 100;

    // Desmarcamos todas las opciones

    opciones.forEach(function (opcion) {

        document.getElementById(opcion).checked = false;

    });

    // Eliminamos únicamente las preferencias de accesibilidad

    localStorage.removeItem("accesibilidadEasySports");

    aplicarPreferencias();

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }

};

// ACTUALIZAR LECTURA BIÓNICA AL CAMBIAR DE VISTA
// EasySports genera las diferentes vistas mediante JavaScript.
// Comprobamos cuándo cambia el contenido principal.

const observador = new MutationObserver(function () {

    if (document.getElementById("lecturaBionica").checked) {

        aplicarLecturaBionica();

    }

});

observador.observe(document.querySelector("main"), {
    childList: true
});

// Cargamos las preferencias al abrir la página

cargarPreferencias();