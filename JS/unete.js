//NAVEGACIÓN ENTRE PANELES MODAL ÚNETE
document.addEventListener("DOMContentLoaded", () => {
    const botonRegistro = document.getElementById("register-btn");
    const botonLogin = document.getElementById("login-btn");
    const backButtons = document.querySelectorAll(".back-to-main-btn");

    const panelPrincipal = document.getElementById("panel-principal");
    const panelRegistro = document.getElementById("panel-registro");
    const panelLogin = document.getElementById("panel-login");
    const offcanvasUnete = document.getElementById("offcanvasUnete");
    const botonAyuda = document.getElementById("registro-ayuda-btn");
    const ayudaPassword = document.getElementById("reg-password-help");


    // mostrar lid contraseña
    if (botonAyuda && ayudaPassword) {
        botonAyuda.addEventListener("click", () => {
            const mostrar = ayudaPassword.hidden;
            ayudaPassword.hidden = !mostrar;
            botonAyuda.setAttribute("aria-expanded", String(mostrar));
        });
    }

    function cambiarPanel(panelDestino) {
        if (panelPrincipal) panelPrincipal.classList.add("d-none");
        if (panelRegistro) panelRegistro.classList.add("d-none");
        if (panelLogin) panelLogin.classList.add("d-none");

        if (panelDestino) panelDestino.classList.remove("d-none");
    }

    if (botonRegistro && panelRegistro) {
        botonRegistro.addEventListener("click", () => {
            cambiarPanel(panelRegistro);
        });
    }

    if (botonLogin && panelLogin) {
        botonLogin.addEventListener("click", () => {
            cambiarPanel(panelLogin);
        });
    }

    backButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            cambiarPanel(panelPrincipal);
        });
    });

    if (offcanvasUnete) {
        // Agregar clase cuan do se abre prerrequisitos
        offcanvasUnete.addEventListener("show.bs.offcanvas", () => {
            document.body.classList.add("unete-abierto");
        });
        offcanvasUnete.addEventListener("hidden.bs.offcanvas", () => {
            document.body.classList.remove("unete-abierto");
            cambiarPanel(panelPrincipal);
        });
    }


    //Visibilidad de contraseña (ojito)
    const togglePasswordButtons = document.querySelectorAll(".toggle-password-btn");
    togglePasswordButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetId = btn.dataset.target;
            const campoPassword = targetId ? document.getElementById(targetId) : null;
            const icono = btn.querySelector("i");

            if (!campoPassword || !icono) return;

            const estabaOculta = campoPassword.type === "password";
            campoPassword.type = estabaOculta ? "text" : "password";

            icono.classList.toggle("bi-eye", estabaOculta);
            icono.classList.toggle("bi-eye-slash", !estabaOculta);

            btn.setAttribute("aria-pressed", String(estabaOculta));
            btn.setAttribute(
                "aria-label",
                estabaOculta ? "Ocultar contraseña" : "Mostrar contraseña"
            );
        });
    });

    const formularioRegistro = document.getElementById("form-registro");
    if (formularioRegistro) {
        const nombre = document.getElementById("reg-nombre");
        const correo = document.getElementById("reg-email");
        const telefono = document.getElementById("reg-telefono");
        const password = document.getElementById("reg-password");
        const confirmarPassword = document.getElementById("reg-confirm-password");
        const errorPassword = document.getElementById("reg-password-error");
        const errorConfirmarPassword = document.getElementById("reg-confirm-password-error");
        const mensajeRegistro = document.getElementById("mensajeRegistro");
        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        formularioRegistro.addEventListener("submit", async (event) => {
            event.preventDefault();

            const digitosTelefono = telefono.value.replace(/\s/g, "");
            const nombreValido = nombre.value.trim() !== "";
            const correoValido = formatoCorreo.test(correo.value.trim()) && correo.validity.valid;
            const telefonoValido = digitosTelefono !== "" && /^\d+$/.test(digitosTelefono);
            const passwordValido = password.validity.valid;
            const confirmarPasswordValido = confirmarPassword.value !== ""
                && confirmarPassword.value === password.value;

            nombre.classList.toggle("is-invalid", !nombreValido);
            correo.classList.toggle("is-invalid", !correoValido);
            telefono.classList.toggle("is-invalid", !telefonoValido);
            password.classList.toggle("is-invalid", !passwordValido);
            confirmarPassword.classList.toggle("is-invalid", !confirmarPasswordValido);
            password.setAttribute("aria-invalid", String(!passwordValido));
            confirmarPassword.setAttribute("aria-invalid", String(!confirmarPasswordValido));
            errorPassword.textContent = password.value === "" ? "Ingresa una contraseña." : "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial.";
            errorConfirmarPassword.textContent = confirmarPassword.value === "" ? "Confirma tu contraseña." : "Las contraseñas no coinciden.";

            mensajeRegistro.classList.remove("text-success", "text-danger");
            if (!nombreValido || !correoValido || !telefonoValido || !passwordValido
                || !confirmarPasswordValido
                || !formularioRegistro.checkValidity()) {
                mensajeRegistro.classList.add("text-danger");
                mensajeRegistro.textContent = "Revisa los campos marcados e intenta nuevamente.";
                return;
            }

            const registro = {
                nombre: nombre.value.trim(),
                correo: correo.value.trim(),
                telefono: telefono.value.trim(),
                contrasena: password.value
            };

            try {
                const respuesta = await window.ColiberApi.registrar({
                    nombre: nombre.value.trim(),
                    correo: correo.value.trim(),
                    contrasena: password.value
                });

                localStorage.setItem("usuarioId", respuesta.idUsuario);
                localStorage.setItem("usuarioNombre", nombre.value.trim());
                localStorage.setItem("usuarioCorreo", correo.value.trim());
                localStorage.setItem("usuarioTelefono", telefono.value.trim());
                if (respuesta?.token) {
                    localStorage.setItem("coliber-token", respuesta.token);
                }
                if (respuesta?.usuario) {
                    localStorage.setItem("usuarioNombre", respuesta.usuario.nombre || nombre.value.trim());
                    localStorage.setItem("usuarioCorreo", respuesta.usuario.correo || correo.value.trim());
                    localStorage.setItem("usuarioTelefono", respuesta.usuario.telefono || telefono.value.trim());
                    localStorage.setItem("usuarioRol", respuesta.usuario.rol || "");
                    localStorage.setItem("usuarioUID", respuesta.usuario.id || respuesta.usuario.uid || respuesta.usuario.correo || correo.value.trim());
                }
            } catch (error) {
                mensajeRegistro.classList.add("text-danger");
                if (error.name === "QuotaExceededError") {
                    mensajeRegistro.textContent = "No hay espacio disponible para guardar el registro.";
                } else {
                    mensajeRegistro.textContent = error.message || "No se pudo guardar el registro.";
                }
                return;
            }

            if (typeof window.actualizarUsuarioNav === "function") {
                window.actualizarUsuarioNav();
            }
            if (typeof window.aplicarEstadoComunidad === "function") {
                window.aplicarEstadoComunidad();
            }

            formularioRegistro.reset();
            [nombre, correo, telefono, password, confirmarPassword].forEach((campo) => {
                campo.classList.remove("is-invalid");
                campo.removeAttribute("aria-invalid");
            });
            mensajeRegistro.classList.remove("text-success", "text-danger");
            mensajeRegistro.textContent = "";
            if (offcanvasUnete && window.bootstrap) {
                window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasUnete).hide();
            }

            formularioRegistro.reset();
            [nombre, correo, telefono, password, confirmarPassword].forEach((campo) => {
                campo.classList.remove("is-invalid");
                campo.removeAttribute("aria-invalid");
            });
            mensajeRegistro.classList.remove("text-success", "text-danger");
            mensajeRegistro.textContent = "";
            if (offcanvasUnete && window.bootstrap) {
                window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasUnete).hide();
            }
        });
    }

});

//REGISTRATE
