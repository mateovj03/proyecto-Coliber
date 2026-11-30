import {
    initializeApp
}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile
}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


// Configuración de nuestro Firebase

const firebaseConfig = {
    apiKey: "AIzaSyCdO26UYecjc41AZylP4yIQeOBmPzCebgI",
    authDomain: "coliber-b2231.firebaseapp.com",
    projectId: "coliber-b2231",
    storageBucket: "coliber-b2231.firebasestorage.app",
    messagingSenderId: "950292873584",
    appId: "1:950292873584:web:45cc9d03d06c2e2c4b0fb5"
};


// Inicio

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);


// ingreso con Google

const googleBtn = document.getElementById("google-login-btn");

if (googleBtn) {

    googleBtn.addEventListener("click", async () => {

        try {

            const provider = new GoogleAuthProvider();

            const result = await signInWithPopup(
                auth,
                provider
            );

            const user = result.user;

            localStorage.setItem(
                "usuarioNombre",
                user.displayName || ""
            );

            localStorage.setItem(
                "usuarioCorreo",
                user.email || ""
            );

            localStorage.setItem(
                "usuarioFoto",
                user.photoURL || ""
            );

            localStorage.setItem(
                "usuarioUID",
                user.uid
            );
            localStorage.setItem("usuarioNombre", user.displayName);
            localStorage.setItem("usuarioCorreo", user.email);
            localStorage.setItem("usuarioFoto", user.photoURL);
            localStorage.setItem("usuarioUID", user.uid);
            window.actualizarUsuarioNav();

            alert(`Bienvenido ${user.displayName}`);

            location.reload();

        } catch (error) {

            if (
                error.code ===
                "auth/popup-closed-by-user"
            ) {
                return;
            }

            console.error(error);

            alert(
                "No se pudo iniciar sesión con Google."
            );
        }
    });
}


// Registro de Usuario Manual

const formularioRegistro =
    document.getElementById("form-registro");

if (formularioRegistro) {

    formularioRegistro.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const nombre =
                document.getElementById("reg-nombre");

            const correo =
                document.getElementById("reg-email");

            const telefono =
                document.getElementById("reg-telefono");

            const password =
                document.getElementById("reg-password");

            const confirmarPassword =
                document.getElementById("reg-confirm-password");

            const mensajeRegistro =
                document.getElementById("mensajeRegistro");

            mensajeRegistro.textContent = "";

            if (
                password.value !==
                confirmarPassword.value
            ) {

                mensajeRegistro.classList.add(
                    "text-danger"
                );

                mensajeRegistro.textContent =
                    "Las contraseñas no coinciden.";

                return;
            }

            try {

                const userCredential =
                    await createUserWithEmailAndPassword(
                        auth,
                        correo.value.trim(),
                        password.value
                    );

                const user =
                    userCredential.user;

                await updateProfile(user, {
                    displayName:
                        nombre.value.trim()
                });

                localStorage.setItem(
                    "usuarioNombre",
                    nombre.value.trim()
                );

                localStorage.setItem(
                    "usuarioCorreo",
                    correo.value.trim()
                );

                localStorage.setItem(
                    "usuarioUID",
                    user.uid
                );

                localStorage.setItem(
                    "usuarioTelefono",
                    telefono.value.trim()
                );

                alert(
                    "Registro exitoso. Bienvenido a Coliber."
                );

                formularioRegistro.reset();

                location.reload();

            } catch (error) {

                console.error(error);

                mensajeRegistro.classList.add(
                    "text-danger"
                );

                switch (error.code) {

                    case "auth/email-already-in-use":
                        mensajeRegistro.textContent =
                            "Este correo ya se encuentra registrado.";
                        break;

                    case "auth/invalid-email":
                        mensajeRegistro.textContent =
                            "El correo no es válido.";
                        break;

                    case "auth/weak-password":
                        mensajeRegistro.textContent =
                            "La contraseña es demasiado débil.";
                        break;

                    default:
                        mensajeRegistro.textContent =
                            "No fue posible crear la cuenta.";
                }
            }
        }
    );
}



// Ingreso con Usuario y Contraseña

const formularioLogin =
    document.getElementById("form-login");

if (formularioLogin) {

    formularioLogin.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const correo =
                document.getElementById("login-email");

            const password =
                document.getElementById("login-password");

            const mensajeLogin =
                document.getElementById("mensajeLogin");

            mensajeLogin.textContent = "";

            try {

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        correo.value.trim(),
                        password.value
                    );

                const user =
                    userCredential.user;

                localStorage.setItem(
                    "usuarioUID",
                    user.uid
                );

                localStorage.setItem(
                    "usuarioCorreo",
                    user.email || ""
                );

                localStorage.setItem(
                    "usuarioNombre",
                    user.displayName || ""
                );

                alert(
                    "Inicio de sesión correcto."
                );

                location.reload();

            } catch (error) {

                console.error(error);

                mensajeLogin.classList.add(
                    "text-danger"
                );

                mensajeLogin.textContent =
                    "Correo o contraseña incorrectos.";
            }
        }
    );
}



// Visualización de Usuario

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const nombreCompleto =
            localStorage.getItem(
                "usuarioNombre"
            );

        const foto =
            localStorage.getItem(
                "usuarioFoto"
            );

        if (!nombreCompleto) return;

        const primerNombre =
            nombreCompleto.split(" ")[0];

        const textoUsuario =
            document.querySelector(
                ".usuario span"
            );

        if (textoUsuario) {

            textoUsuario.textContent =
                primerNombre;
        }

        const fotoUsuario =
            document.getElementById(
                "foto-usuario"
            );

        const iconoUsuario =
            document.getElementById(
                "icono-usuario"
            );

        if (
            fotoUsuario &&
            foto
        ) {

            fotoUsuario.src = foto;

            fotoUsuario.classList.remove(
                "d-none"
            );

            if (iconoUsuario) {
                iconoUsuario.style.display =
                    "none";
            }
        }
    }
);
