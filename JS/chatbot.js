import { createChat } from "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js";

const urlChat = "https://automatizacion.colvatel.com/webhook/41f94be3-5eec-424a-8ab0-651391f72600/chat";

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