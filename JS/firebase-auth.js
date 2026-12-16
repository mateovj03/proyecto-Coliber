import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

window.cerrarSesionFirebase = () => signOut(auth);

const guardarUsuarioSesion = (user) => {
    localStorage.setItem("usuarioNombre", user.displayName || "");
    localStorage.setItem("usuarioCorreo", user.email || "");
    localStorage.setItem("usuarioFoto", user.photoURL || "");
    localStorage.setItem("usuarioUID", user.uid);

    if (typeof window.actualizarUsuarioNav === "function") {
        window.actualizarUsuarioNav();
    }
    if (typeof window.aplicarEstadoComunidad === "function") {
        window.aplicarEstadoComunidad();
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) {
        guardarUsuarioSesion(user);
    }
});


// ingreso con Google

const googleBtn = document.getElementById("google-login-btn");

if (googleBtn) {
    googleBtn.addEventListener("click", async () => {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            localStorage.setItem("usuarioNombre", user.displayName || "");
            localStorage.setItem("usuarioCorreo", user.email || "");
            localStorage.setItem("usuarioFoto", user.photoURL || "");
            localStorage.setItem("usuarioUID", user.uid);

            window.actualizarUsuarioNav();
            if (typeof window.aplicarEstadoComunidad === "function") {
                window.aplicarEstadoComunidad();
            }

            const offcanvasUnete = document.getElementById("offcanvasUnete");
            if (offcanvasUnete && window.bootstrap) {
                window.bootstrap.Offcanvas.getOrCreateInstance(offcanvasUnete).hide();
            }

        } catch (error) {
            if (error.code === "auth/popup-closed-by-user") {
                return;
            }

            console.error(error);
            alert("No se pudo iniciar sesión con Google.");
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    window.actualizarUsuarioNav();
    const foto = localStorage.getItem("usuarioFoto");
    const fotoUsuario = document.getElementById("foto-usuario");
    const iconoUsuario = document.getElementById("icono-usuario");

    if (fotoUsuario && foto) {
        fotoUsuario.src = foto;
        fotoUsuario.classList.remove("d-none");
        if (iconoUsuario) {
            iconoUsuario.style.display = "none";
        }
    }
});
