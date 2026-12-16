import { createChat } from "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js";

const urlChat = "https://automatizacion.colvatel.com/webhook/41f94be3-5eec-424a-8ab0-651391f72600/chat";

function obtenerTextoBoton(urlStr) {
    try {
        const url = new URL(urlStr);
        const path = url.pathname.toLowerCase();

        if (path.includes("detallelibro.html")) {
            const id = url.searchParams.get("id");
            return id ? `Ver libro #${id}` : "Ver detalle del libro";
        }
        if (path.includes("catalogo.html")) return "Ir al catálogo";
        if (path.includes("comunidad.html")) return "Ir a comunidad";
        if (path.includes("autores.html")) return "Ver autores";
        if (path.includes("resenasnovedades.html")) return "Ver reseñas y novedades";
        if (path.includes("contacto.html")) return "Ir a contacto";
        if (path.includes("acercadenosotros.html")) return "Acerca de Coliber";
        if (path.includes("inicio.html")) return "Ir al inicio";

        return "Abrir enlace";
    } catch {
        return "Abrir enlace";
    }
}

function esUrlPermitida(urlStr) {
    try {
        const url = new URL(urlStr);
        return (
            url.protocol === "https:" &&
            url.origin === "https://mateovj03.github.io" &&
            url.pathname.startsWith("/proyecto-Coliber/")
        );
    } catch {
        return false;
    }
}

function transformarEnlacesEnBotones(containerSelector = "#chat-coliber") {
    const root = document.querySelector(containerSelector);
    if (!root) return;

    const regexNavegarGlobal = /\[NAVEGAR:\s*(https?:\/\/[^\s\]]+)\s*\]/gi;
    const regexNavegarSingle = /\[NAVEGAR:\s*(https?:\/\/[^\s\]]+)\s*\]/i;

    const procesarMensajes = () => {
        const mensajesBot = root.querySelectorAll(".chat-message-from-bot");

        mensajesBot.forEach((msgEl) => {
            if (msgEl.dataset.btnProcessed === "true") return;

            const contenidoEl =
                msgEl.querySelector(".chat-message-markdown") || msgEl;
            const htmlOriginal = contenidoEl.innerHTML;

            const urlsEncontradas = [];
            let match;
            const regexLoop = new RegExp(regexNavegarGlobal.source, "gi");
            while ((match = regexLoop.exec(htmlOriginal)) !== null) {
                const urlLimpia = match[1].trim();
                if (esUrlPermitida(urlLimpia) && !urlsEncontradas.includes(urlLimpia)) {
                    urlsEncontradas.push(urlLimpia);
                }
            }

            if (urlsEncontradas.length > 0) {
                contenidoEl.innerHTML = htmlOriginal
                    .replace(regexNavegarGlobal, "")
                    .replace(/<p>\s*<\/p>/gi, "")
                    .trim();

                let botonesWrapper = msgEl.querySelector(".coliber-nav-actions");
                if (!botonesWrapper) {
                    botonesWrapper = document.createElement("div");
                    botonesWrapper.className = "coliber-nav-actions";
                    msgEl.appendChild(botonesWrapper);
                }

                urlsEncontradas.forEach((url) => {
                    const btn = document.createElement("a");
                    btn.href = url;
                    btn.className = "coliber-nav-btn";
                    btn.rel = "noopener noreferrer";
                    // Si quieres que abra en nueva pestaña, descomenta la siguiente línea:
                    // btn.target = "_blank";
                    btn.innerHTML = `
                        <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
                        <span>${obtenerTextoBoton(url)}</span>
                    `;
                    botonesWrapper.appendChild(btn);
                });
            } else if (regexNavegarSingle.test(htmlOriginal)) {
                contenidoEl.innerHTML = htmlOriginal.replace(regexNavegarGlobal, "").trim();
            }

            msgEl.dataset.btnProcessed = "true";
        });
    };

    procesarMensajes();

    const observer = new MutationObserver(() => {
        procesarMensajes();
    });

    observer.observe(root, { childList: true, subtree: true });
}

createChat({
    webhookUrl: urlChat,
    target: "#chat-coliber",
    mode: "window",
    loadPreviousSession: true,
    showWelcomeScreen: false,
    defaultLanguage: "en",
    initialMessages: [
        "¡Hola! 👋",
        "Soy el asistente virtual de Coliber. ¿En qué puedo ayudarte?"
    ],
    i18n: {
        en: {
            title: "Asistente Coliber 📚",
            subtitle: "Pregúntame sobre Coliber y nuestros libros.",
            footer: "",
            getStarted: "Nueva conversación",
            inputPlaceholder: "Escribe tu pregunta..."
        }
    }
});

transformarEnlacesEnBotones("#chat-coliber");

document.addEventListener("click", (evento) => {
    const chat = document.querySelector(".n8n-chat");

    if (!chat) return;
    if (evento.target.closest("#chat-coliber, .n8n-chat")) return;

    chat.classList.add("chatbot-cerrado");

    const botonCerrar = chat.querySelector(
        '[aria-label*="cerrar" i], [aria-label*="close" i], [data-action="close"], .chat-window-close'
    );

    if (botonCerrar) {
        botonCerrar.click();
    }
});

document.addEventListener("pointerdown", (evento) => {
    if (evento.target.closest("#chat-coliber, .n8n-chat")) {
        const chat = document.querySelector(".n8n-chat");
        if (chat) chat.classList.remove("chatbot-cerrado");
    }
});
