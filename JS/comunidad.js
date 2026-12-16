const feed = document.getElementById("feed-comunidad");

const form = document.getElementById("form-publicacion");

const contador = document.getElementById("total-publicaciones");

let publicaciones =
    JSON.parse(localStorage.getItem("publicaciones"))
    || [];

function obtenerClaveLikesUsuario() {
    const usuarioId =
        localStorage.getItem("usuarioUID")
        || localStorage.getItem("usuarioCorreo")
        || localStorage.getItem("usuarioNombre")
        || localStorage.getItem("coliber-token");

    return usuarioId
        ? `likes-${encodeURIComponent(usuarioId)}`
        : null;
}

function obtenerLikesUsuario() {
    const clave = obtenerClaveLikesUsuario();

    return clave
        ? JSON.parse(localStorage.getItem(clave) || "[]")
        : [];
}

renderizarPublicaciones();

if (form) {

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        const titulo =
            document.getElementById("titulo-publicacion").value;

        const contenido =
            document.getElementById("contenido-publicacion").value;

        const nombreUsuario =
            localStorage.getItem("usuarioNombre")
            || "Lector Coliber";

        const fotoUsuario =
            localStorage.getItem("usuarioFoto")
            || "../../IMG/default-user.png";

        const nuevaPublicacion = {

            id: Date.now(),

            usuario: nombreUsuario,

            foto: fotoUsuario,

            fecha: new Date().toLocaleString(),

            titulo,

            contenido,

            likes: 0,

            comentarios: []

        };

        publicaciones.unshift(nuevaPublicacion);

        localStorage.setItem(
            "publicaciones",
            JSON.stringify(publicaciones)
        );

        form.reset();

        renderizarPublicaciones();

    });

}


// Función de Renderizar

function renderizarPublicaciones() {

    if (!feed) return;

    feed.innerHTML = "";

    if (contador) {

        contador.textContent =
            publicaciones.length;

    }

    const likesUsuario = new Set(
        obtenerLikesUsuario().map(String)
    );

    publicaciones.forEach(post => {

        if (!post.comentarios) {

            post.comentarios = [];

        }

        if (!post.foto) {

            post.foto =
                "../../IMG/default-user.png";

        }

        feed.innerHTML += `
            <article class="publicacion">

                <div class="publicacion-header">

                    <img
                        src="${post.foto}"
                        alt="Usuario"
                        onerror="this.src='../../IMG/default-user.png'">

                    <div>

                        <h3>${post.usuario}</h3>

                        <span>${post.fecha}</span>

                    </div>

                </div>

                <h4>${post.titulo}</h4>

                <p>${post.contenido}</p>

                <div class="acciones-post">

                    <button
                        onclick="darLike(${post.id})"
                        class="${likesUsuario.has(String(post.id)) ? "like-activo" : ""}"
                        aria-pressed="${likesUsuario.has(String(post.id)) ? "true" : "false"}">

                        ❤️ ${post.likes}

                    </button>

                    <button onclick="mostrarComentarios(${post.id})">

                        💬 Comentarios (${post.comentarios.length})

                    </button>

                </div>

                <div
                    id="comentarios-${post.id}"
                    class="comentarios d-none">

                    <input
                        type="text"
                        id="nuevo-comentario-${post.id}"
                        class="form-control my-2"
                        placeholder="Escribe un comentario">

                    <button
                        class="btn btn-primary btn-sm"
                        onclick="agregarComentario(${post.id})">

                        Comentar

                    </button>

                    <div class="lista-comentarios mt-2">

                        ${post.comentarios
                            .map(comentario => `
                                <p class="comentario-item">
                                    💬 ${comentario}
                                </p>
                            `)
                            .join("")}

                    </div>

                </div>

            </article>
        `;

    });

}


// Función de Likes

window.darLike = function(id) {

    const publicacion =
        publicaciones.find(
            p => p.id === id
        );

    if (!publicacion) return;

    const claveLikes = obtenerClaveLikesUsuario();
    if (!claveLikes) return;

    const likesUsuario = obtenerLikesUsuario().map(String);
    const idPublicacion = String(id);
    const indiceLike = likesUsuario.indexOf(idPublicacion);

    if (indiceLike !== -1) {
        likesUsuario.splice(indiceLike, 1);
        publicacion.likes = Math.max(0, (publicacion.likes || 0) - 1);
    } else {
        likesUsuario.push(idPublicacion);
        publicacion.likes = (publicacion.likes || 0) + 1;
    }

    localStorage.setItem(claveLikes, JSON.stringify(likesUsuario));

    localStorage.setItem(
        "publicaciones",
        JSON.stringify(publicaciones)
    );

    renderizarPublicaciones();

};


// Mostrar comentarios

window.mostrarComentarios = function(id) {

    const contenedor =
        document.getElementById(
            `comentarios-${id}`
        );

    if (!contenedor) return;

    contenedor.classList.toggle("d-none");

};


// Agregar comentario

window.agregarComentario = function(id) {

    const input =
        document.getElementById(
            `nuevo-comentario-${id}`
        );

    if (!input) return;

    const comentario =
        input.value.trim();

    if (!comentario) return;

    const publicacion =
        publicaciones.find(
            p => p.id === id
        );

    if (!publicacion) return;

    if (!publicacion.comentarios) {

        publicacion.comentarios = [];

    }

    publicacion.comentarios.push(comentario);

    localStorage.setItem(
        "publicaciones",
        JSON.stringify(publicaciones)
    );

    renderizarPublicaciones();

};

// Clubes de lectura (Estado)

const botonesClubes =
    document.querySelectorAll(".unirse-club");

botonesClubes.forEach(boton => {

    const club =
        boton.dataset.club;

    const contador =
        document.getElementById(
            `club-${club}`
        );

    let unido =
        localStorage.getItem(
            `club-${club}`
        ) === "true";

    if (unido) {

        boton.textContent = "✓ Unido";

        boton.classList.add("club-unido");

    }

    boton.addEventListener("click", () => {

        let miembros =
            parseInt(
                contador.textContent
            );

        if (!unido) {

            miembros++;

            boton.textContent = "✓ Unido";

            boton.classList.add("club-unido");

            localStorage.setItem(
                `club-${club}`,
                true
            );

            unido = true;

        } else {

            miembros--;

            boton.textContent =
                "Unirme";

            boton.classList.remove(
                "club-unido"
            );

            localStorage.setItem(
                `club-${club}`,
                false
            );

            unido = false;

        }

        contador.textContent =
            miembros;

    });

});

const CONFIG = {
    usarBackend: false, // API  a true
    apiUrl: "http://localhost:8080/api/comunidad"
};

function tieneSesionActiva() {
    return Boolean(
        localStorage.getItem("coliberToken") ||
        localStorage.getItem("usuarioNombre") ||
        localStorage.getItem("usuarioCorreo")
    );
}

function aplicarEstadoComunidad() {
    const aviso = document.getElementById("aviso-sesion-comunidad");
    const zonaAutenticada = document.getElementById("zona-autenticada-comunidad");
    const autenticado = tieneSesionActiva();

    if (!aviso || !zonaAutenticada) return;

    if (autenticado) {
        aviso.classList.add("d-none");
        zonaAutenticada.classList.remove("d-none");
        renderizarPublicaciones();
    } else {
        aviso.classList.remove("d-none");
        zonaAutenticada.classList.add("d-none");
    }
}

window.aplicarEstadoComunidad = aplicarEstadoComunidad;

document.addEventListener("DOMContentLoaded", () => {
    aplicarEstadoComunidad();
});