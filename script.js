// 1. INICIALIZACIÓN, VARIABLES Y ESTADO GLOBAL
// Variables para el estado del juego
let nombreJugador = "";
let puntaje = 0;
let respuestaCorrecta = 0;
const PUNTAJE_MAXIMO = 200; // Objetivo para terminar el juego
const PUNTOS_RECOMPENSA = 50; // Cada 50 puntos se gana una estrella
// Referencias a los elementos del DOM (Necesarios para JS)
const pantallas = {
    inicio: document.getElementById('inicio-juego'),
    juego: document.getElementById('area-juego'),
    fin: document.getElementById('fin-juego')
};

const elementos = {
    // Inicio
    formularioNombre: document.getElementById('formulario-nombre'),
    inputNombre: document.getElementById('nombre-jugador'),
    // Juego
    saludoJugador: document.getElementById('saludo-jugador'),
    puntajeActual: document.getElementById('puntaje-actual'),
    recompensasVisuales: document.getElementById('recompensas-visuales'),
    preguntaOperacion: document.getElementById('pregunta-operacion'),
    inputRespuesta: document.getElementById('respuesta-nino'),
    botonComprobar: document.getElementById('boton-comprobar'),
    mensajeFeedback: document.getElementById('mensaje-feedback'),
    // Fin
    mensajeFinal: document.getElementById('mensaje-final'),
    botonReiniciar: document.getElementById('boton-reiniciar'),
    botonContinuar: document.getElementById('boton-continuar')
};

// Establece el año actual en el footer (código del paso anterior)
document.addEventListener('DOMContentLoaded', () => {
    const anioSpan = document.getElementById('anio-actual');
    if (anioSpan) {
        anioSpan.textContent = new Date().getFullYear();
    }
    cargarProgreso(); // Carga el progreso al iniciar
    mostrarPantalla('inicio'); // Asegura que la pantalla de inicio sea la primera
});

// Función genérica para mostrar una sola pantalla

function mostrarPantalla(nombre) {
    // Oculta todas las pantallas
    Object.values(pantallas).forEach(p => p.classList.add('oculta'));
    // Muestra la pantalla solicitada

    pantallas[nombre].classList.remove('oculta');
    // Limpia el input de respuesta cada vez que se muestra la pantalla de juego
    if (nombre === 'juego') {
        elementos.inputRespuesta.value = '';
        elementos.inputRespuesta.focus(); // Enfoca el input automáticamente
    }
}


// Genera números aleatorios entre 1 y un límite (para evitar ceros y resultados triviales)

function generarNumero(limite = 10) {
    return Math.floor(Math.random() * limite) + 1;
}

// Genera una nueva operación y la muestra en la pantalla
function generarOperacion() {
    const num1 = generarNumero(10); // Números pequeños (1 a 10)
    const num2 = generarNumero(10);
    // Selecciona una operación aleatoria (0: +, 1: -, 2: x)
    const operacionTipo = Math.floor(Math.random() * 3);
    let operador, resultado, pregunta;
    switch (operacionTipo) {
        case 0: // Suma (+)

            operador = "+";
            resultado = num1 + num2;
            break;
        case 1: // Resta (-)
            // Asegura que el resultado de la resta no sea negativo
            operador = "−"; // Usamos el carácter Unicode para la resta
            resultado = Math.max(num1, num2) - Math.min(num1, num2);
            // Reajusta la pregunta para que el número mayor vaya primero
            const mayor = Math.max(num1, num2);
            const menor = Math.min(num1, num2);
            pregunta = `${mayor} ${operador} ${menor} = ?`;
            break;
        case 2: // Multiplicación (x)
            operador = "×"; // Usamos el carácter Unicode para la multiplicación
            resultado = num1 * num2;
            break;
    }
    if (operacionTipo !== 1) {
        pregunta = `${num1} ${operador} ${num2} = ?`;
    }
    elementos.preguntaOperacion.textContent = pregunta;
    respuestaCorrecta = resultado; // Guarda la respuesta correcta globalmente
    elementos.inputRespuesta.value = ''; // Limpia el campo
}

// Actualiza el marcador y las recompensas visuales
function actualizarPuntajeVisual() {
    elementos.puntajeActual.textContent = puntaje;
    // Calcula cuántas estrellas ha ganado el niño
    const numRecompensas = Math.floor(puntaje / PUNTOS_RECOMPENSA);
    let estrellas = '';
    // Genera la cadena de estrellas/trofeos (ej: "🌟🌟")
    for (let i = 0; i < numRecompensas; i++) {
        estrellas += '🌟';
    }
    elementos.recompensasVisuales.textContent = estrellas;
    // Comprueba si el niño ha alcanzado el puntaje máximo
    if (puntaje >= PUNTAJE_MAXIMO) {
        elementos.mensajeFinal.textContent = `¡Felicidades ${nombreJugador}! Has superado el Desafío Matemático con ${puntaje} puntos.`;
        mostrarPantalla('fin');
    }
}

// Muestra mensajes de feedback y aplica estilos
function mostrarFeedback(esCorrecto) {
    elementos.mensajeFeedback.classList.remove('feedback-exito', 'feedback-error');
    if (esCorrecto){
        const mensajesExito = ["🎉 ¡Excelente!", "⭐ ¡Eres un genio!", "¡Perfecto, sigue así! 💪"];
        elementos.mensajeFeedback.textContent = mensajesExito[Math.floor(Math.random() * mensajesExito.length)];
        elementos.mensajeFeedback.classList.add('feedback-exito');
    }else{
        elementos.mensajeFeedback.textContent = "¡Inténtalo de nuevo! 😄";
        elementos.mensajeFeedback.classList.add('feedback-error');
    }
    // Limpia el mensaje después de un tiempo
    setTimeout(() => {
        elementos.mensajeFeedback.textContent = "¡A resolver!";
        elementos.mensajeFeedback.classList.remove('feedback-exito', 'feedback-error');
    },1500);
}
// Función principal para validar la respuesta del niño
function comprobarRespuesta() {
    const respuestaNino = parseInt(elementos.inputRespuesta.value, 10);
    // Validación básica: si el campo está vacío o no es un número
    if (isNaN(respuestaNino)){
        mostrarFeedback(false);
        return;
    }
    if (respuestaNino === respuestaCorrecta){
        // Respuesta Correcta
        puntaje += 10;
        mostrarFeedback(true);
        // Espera un momento antes de la siguiente pregunta para que el niño vea el feedback
        setTimeout(() => {
            if (puntaje < PUNTAJE_MAXIMO) {
                generarOperacion();
            }
        },1500);
    } else{
        // Respuesta Incorrecta (puntaje no cambia, solo feedback)
        mostrarFeedback(false);
    }
    actualizarPuntajeVisual();
    guardarProgreso(); // Guarda el puntaje después de cada intento
}

// Guarda el nombre y el puntaje en el navegador
function guardarProgreso() {
    localStorage.setItem('nombreJugador', nombreJugador);
    localStorage.setItem('puntajeMatematicas', puntaje.toString());
}

// Carga el progreso guardado al iniciar el juego
function cargarProgreso(){
    const nombreGuardado = localStorage.getItem('nombreJugador');
    const puntajeGuardado = localStorage.getItem('puntajeMatematicas');
    if (nombreGuardado){
        // Si hay nombre, lo usamos para personalizar el saludo
        nombreJugador = nombreGuardado;
        elementos.inputNombre.value = nombreGuardado;
    }
    if (puntajeGuardado && !isNaN(parseInt(puntajeGuardado))){
        // Si hay puntaje, lo usamos para iniciar donde se quedó
        puntaje = parseInt(puntajeGuardado, 10);
        actualizarPuntajeVisual();
        elementos.mensajeFeedback.textContent = `¡Bienvenido de nuevo, ${nombreJugador}! Continúa practicando.`;
    }
}

// Reinicia el juego, borrando el puntaje
function reiniciarJuego(mantenerNombre = false) {
    puntaje = 0;
    actualizarPuntajeVisual();
    // Si no se mantiene el nombre, borra el nombre también
    if (!mantenerNombre) {
        nombreJugador = "";
        localStorage.removeItem('nombreJugador');
        elementos.inputNombre.value = "";
    }
    localStorage.setItem('puntajeMatematicas', '0'); // Reinicia el puntaje
    
    elementos.mensajeFeedback.textContent = "¡A resolver!";
    mostrarPantalla('juego');
    generarOperacion();
}

//MANEJADORES DE EVENTOS
// Evento: Formulario de Inicio (Captura el nombre y comienza)
elementos.formularioNombre.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita que la página se recargue
    nombreJugador = elementos.inputNombre.value.trim();
    if (nombreJugador) {
        // Personaliza el saludo
        elementos.saludoJugador.textContent = `Hola, ${nombreJugador} 👋`;
        guardarProgreso();
        // Carga el puntaje (si existe) y comienza el juego
        cargarProgreso(); 
        generarOperacion();
        mostrarPantalla('juego');
    }
});

// Evento: Botón Comprobar (Valida la respuesta)
elementos.botonComprobar.addEventListener('click', comprobarRespuesta);
// Permite comprobar la respuesta también al presionar Enter en el input
elementos.inputRespuesta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter'){
        e.preventDefault(); // Previene el envío de formulario por defecto
        comprobarRespuesta();
    }
});

// Evento: Botón Reiniciar (Al final del juego)
elementos.botonReiniciar.addEventListener('click', () => {
    reiniciarJuego(false); // Borra el nombre y el puntaje
});
// Evento: Botón Seguir Practicando (Al final del juego)
elementos.botonContinuar.addEventListener('click', () => {
    reiniciarJuego(true); // Mantiene el nombre, borra solo el puntaje
});