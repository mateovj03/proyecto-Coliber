window.actualizarUsuarioNav = () => {
    const nombreCompleto = localStorage.getItem("usuarioNombre");
    const foto = localStorage.getItem("usuarioFoto");
    const correo = localStorage.getItem("usuarioCorreo");
    const uid = localStorage.getItem("usuarioUID");
    const textoUsuario = document.querySelector(".usuario span");
    const fotoUsuario = document.getElementById("foto-usuario");
    const iconoUsuario = document.getElementById("icono-usuario");
    const botonUsuario = document.getElementById("boton-usuario");
    const flechaUsuario = document.getElementById("flecha-usuario");
    const sesionActiva = Boolean(nombreCompleto || correo || uid);

    if (textoUsuario) {
        const primerNombre = nombreCompleto ? nombreCompleto.trim().split(/\s+/)[0] : "";
        textoUsuario.textContent = primerNombre || "Únete";
    }

    if (fotoUsuario) {
        fotoUsuario.onload = () => {
            fotoUsuario.classList.remove("d-none");
            if (iconoUsuario) {
                iconoUsuario.style.display = "none";
            }
        };

        fotoUsuario.onerror = () => {
            fotoUsuario.removeAttribute("src");
            fotoUsuario.classList.add("d-none");
            if (iconoUsuario) {
                iconoUsuario.style.display = "";
            }
        };

        if (foto) {
            fotoUsuario.referrerPolicy = "no-referrer";
            fotoUsuario.alt = nombreCompleto
                ? `Foto de perfil de ${nombreCompleto}`
                : "Foto de perfil";
            fotoUsuario.src = foto;
        } else {
            fotoUsuario.removeAttribute("src");
            fotoUsuario.classList.add("d-none");
        }
    }

    if (iconoUsuario) {
        iconoUsuario.style.display = foto ? "none" : "";
    }

    if (botonUsuario) {
        botonUsuario.removeAttribute("data-bs-toggle");
        botonUsuario.removeAttribute("data-bs-target");
        botonUsuario.removeAttribute("aria-controls");

        if (sesionActiva) {
            botonUsuario.setAttribute("data-bs-toggle", "dropdown");
            botonUsuario.setAttribute("aria-expanded", "false");
        } else {
            botonUsuario.setAttribute("data-bs-toggle", "offcanvas");
            botonUsuario.setAttribute("data-bs-target", "#offcanvasUnete");
            botonUsuario.setAttribute("aria-controls", "offcanvasUnete");
            botonUsuario.setAttribute("aria-expanded", "false");
        }
    }

    if (flechaUsuario) {
        flechaUsuario.classList.toggle("d-none", !sesionActiva);
    }
};

document.addEventListener("DOMContentLoaded", () => {
    window.actualizarUsuarioNav();

    const botonCerrarSesion = document.getElementById("cerrar-sesion");

    if (botonCerrarSesion) {
        botonCerrarSesion.addEventListener("click", async () => {
            try {
                if (typeof window.cerrarSesionFirebase === "function") {
                    await window.cerrarSesionFirebase();
                }
            } catch (error) {
                console.error("No se pudo cerrar la sesión de Firebase:", error);
                alert("No se pudo cerrar la sesión. Intenta nuevamente.");
                return;
            }

            [
                "coliber-token",
                "usuarioId",
                "usuarioNombre",
                "usuarioCorreo",
                "usuarioFoto",
                "usuarioUID"
            ].forEach(clave => localStorage.removeItem(clave));

            window.actualizarUsuarioNav();
            window.location.reload();
        });
    }
});

window.addEventListener("storage", (event) => {
    if (!event.key || ["usuarioNombre", "usuarioCorreo", "usuarioFoto", "usuarioUID"].includes(event.key)) {
        window.actualizarUsuarioNav();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const formularioLogin = document.getElementById("form-login");

    if (!formularioLogin) {
        return;
    }

    const correo = document.getElementById("login-email");
    const contrasena = document.getElementById("login-password");
    const errorCorreo = document.getElementById("login-email-error");
    const errorContrasena = document.getElementById("login-password-error");
    const mensajeLogin = document.getElementById("mensajeLogin");
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    formularioLogin.addEventListener("submit", async (event) => {
        event.preventDefault();

        const correoIngresado = correo.value.trim().toLowerCase();
        const contrasenaIngresada = contrasena.value;
        const correoValido = formatoCorreo.test(correoIngresado) && correo.validity.valid;
        const contrasenaValida = contrasenaIngresada !== "";

        correo.classList.toggle("is-invalid", !correoValido);
        contrasena.classList.toggle("is-invalid", !contrasenaValida);
        correo.setAttribute("aria-invalid", String(!correoValido));
        contrasena.setAttribute("aria-invalid", String(!contrasenaValida));
        errorCorreo.textContent = correoIngresado === ""
            ? "Ingresa tu correo electronico."
            : "Ingresa un correo electronico valido.";
        errorContrasena.textContent = "Ingresa tu contrasena.";
        mensajeLogin.classList.remove("text-success", "text-danger");

        if (!correoValido || !contrasenaValida || !formularioLogin.checkValidity()) {
            mensajeLogin.classList.add("text-danger");
            mensajeLogin.textContent = "Revisa los campos marcados e intenta nuevamente.";
            return;
        }

        let respuesta;
        try {
            respuesta = await window.ColiberApi.iniciarSesion({
                correo: correoIngresado,
                contrasena: contrasenaIngresada
            });
        } catch (error) {
            correo.classList.add("is-invalid");
            contrasena.classList.add("is-invalid");
            mensajeLogin.classList.add("text-danger");
            mensajeLogin.textContent = error.message || "El correo o la contrasena no son validos.";
            return;
        }

        correo.classList.remove("is-invalid");
        contrasena.classList.remove("is-invalid");
        correo.removeAttribute("aria-invalid");
        contrasena.removeAttribute("aria-invalid");
        localStorage.setItem("coliber-token", respuesta.token);
        localStorage.setItem("usuarioId", respuesta.usuario.idUsuario);
        localStorage.setItem("usuarioNombre", respuesta.usuario.nombre);
        localStorage.setItem("usuarioCorreo", respuesta.usuario.correo);
        localStorage.setItem("usuarioTelefono", respuesta.usuario.telefono || "");
        localStorage.setItem("usuarioRol", respuesta.usuario.rol);
        localStorage.setItem("usuarioUID", respuesta.usuario.id || respuesta.usuario.uid || respuesta.usuario.correo);
        window.actualizarUsuarioNav();
        if (typeof window.aplicarEstadoComunidad === "function") {
            window.aplicarEstadoComunidad();
        }
        window.dispatchEvent(new Event("coliber:sesion-iniciada"));
        mensajeLogin.textContent = "";
        formularioLogin.reset();

        const offcanvasUnete = document.getElementById("offcanvasUnete");
        if (offcanvasUnete && window.bootstrap) {
            window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasUnete).hide();
        }
    });
});
