// --- ESTADO Y ASSETS DE DORMIR ---
const imgFondoDormir = new Image();
imgFondoDormir.src = "img/dormir/fondo.png"; // Fondo sin el dragón

const imgFondoDragonDurmiendo = new Image();
imgFondoDragonDurmiendo.src = "img/dormir/fondo_durmiendo.png"; // Fondo con el dragón durmiendo[cite: 12]

const btnImgDormirAccion = new Image();
btnImgDormirAccion.src = "img/dormir/dormir.png"; // Botón "dormir al dragón"[cite: 12]

const btnImgCancionDormir = new Image();
btnImgCancionDormir.src = "img/dormir/cancion.png"; // Botón "canción de dormir"[cite: 12]

// Coordenadas de botones en la pantalla de dormir
const botonAccionDormir = { x: 170, y: 475, ancho: 210, alto: 50 };
const botonCancionDormir = { x: 420, y: 475, ancho: 210, alto: 50 };
const botonVolverDormir = { x: 300, y: 535, ancho: 200, alto: 40 };

// Botones cuando el dragón ya está durmiendo
const botonDespertarDragon = { x: 170, y: 515, ancho: 210, alto: 45 };
const botonCancionDurmiendo = { x: 420, y: 515, ancho: 210, alto: 45 };

// --- MELODÍA SUAVE DE CUNA (Web Audio API) ---
let audioCtxCancion = null;
let intervaloCancion = null;
let cancionActiva = false;

// Notas de una melodía suave tipo canción de cuna (en Hz)
const notasCuna = [
    261.63, 329.63, 392.00, 523.25, // Do4, Mi4, Sol4, Do5
    493.88, 392.00, 329.63, 293.66, // Si4, Sol4, Mi4, Re4
    261.63, 329.63, 392.00, 440.00, // Do4, Mi4, Sol4, La4
    392.00, 329.63, 293.66, 261.63  // Sol4, Mi4, Re4, Do4
];
let indiceNotaCuna = 0;

function reproducirNotaSuave(frecuencia) {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioCtxCancion) {
            audioCtxCancion = new AudioContextClass();
        }
        if (audioCtxCancion.state === "suspended") {
            audioCtxCancion.resume();
        }

        const ahora = audioCtxCancion.currentTime;
        const osc = audioCtxCancion.createOscillator();
        const ganancia = audioCtxCancion.createGain();

        osc.type = "sine"; // Onda suave y cálida
        osc.frequency.setValueAtTime(frecuencia, ahora);

        ganancia.gain.setValueAtTime(0.001, ahora);
        ganancia.gain.exponentialRampToValueAtTime(0.06, ahora + 0.08);
        ganancia.gain.exponentialRampToValueAtTime(0.0008, ahora + 0.75);

        osc.connect(ganancia);
        ganancia.connect(audioCtxCancion.destination);

        osc.start(ahora);
        osc.stop(ahora + 0.8);
    } catch (err) {
        // Ignorar si el navegador bloquea audio antes de interacción
    }
}

function alternarCancionCuna() {
    if (cancionActiva) {
        cancionActiva = false;
        if (intervaloCancion) {
            clearInterval(intervaloCancion);
            intervaloCancion = null;
        }
    } else {
        cancionActiva = true;
        indiceNotaCuna = 0;
        reproducirNotaSuave(notasCuna[indiceNotaCuna]);
        indiceNotaCuna = (indiceNotaCuna + 1) % notasCuna.length;

        intervaloCancion = setInterval(() => {
            if (!cancionActiva) return;
            reproducirNotaSuave(notasCuna[indiceNotaCuna]);
            indiceNotaCuna = (indiceNotaCuna + 1) % notasCuna.length;
        }, 650);
    }
}

function detenerCancionCuna() {
    cancionActiva = false;
    if (intervaloCancion) {
        clearInterval(intervaloCancion);
        intervaloCancion = null;
    }
}

function puntoEnRectDormir(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.ancho &&
           py >= rect.y && py <= rect.y + rect.alto;
}

function manejarHoverDormir(mouseX, mouseY) {
    let sobreClicable = false;

    if (pantallaActual === "DORMIR") {
        if (puntoEnRectDormir(mouseX, mouseY, botonAccionDormir) ||
            puntoEnRectDormir(mouseX, mouseY, botonCancionDormir) ||
            puntoEnRectDormir(mouseX, mouseY, botonVolverDormir)) {
            sobreClicable = true;
        }
    } else if (pantallaActual === "DRAGON_DURMIENDO") {
        if (puntoEnRectDormir(mouseX, mouseY, botonDespertarDragon) ||
            puntoEnRectDormir(mouseX, mouseY, botonCancionDurmiendo)) {
            sobreClicable = true;
        }
    }

    canvas.style.cursor = sobreClicable ? "pointer" : "default";
}

function manejarClicsDormir(clickX, clickY) {
    if (pantallaActual === "DORMIR") {
        // Botón "dormir al dragón" -> cambia a fondo_durmiendo.png[cite: 12]
        if (puntoEnRectDormir(clickX, clickY, botonAccionDormir)) {
            canvas.style.cursor = "default";
            pantallaActual = "DRAGON_DURMIENDO";
            return;
        }

        // Botón "canción de dormir"[cite: 12]
        if (puntoEnRectDormir(clickX, clickY, botonCancionDormir)) {
            alternarCancionCuna();
            return;
        }

        // Volver al menú principal
        if (puntoEnRectDormir(clickX, clickY, botonVolverDormir)) {
            detenerCancionCuna();
            canvas.style.cursor = "default";
            pantallaActual = "MENU";
        }
    } else if (pantallaActual === "DRAGON_DURMIENDO") {
        // Despertar / volver a la vista de dormir
        if (puntoEnRectDormir(clickX, clickY, botonDespertarDragon)) {
            pantallaActual = "DORMIR";
            return;
        }

        // Alternar canción mientras duerme
        if (puntoEnRectDormir(clickX, clickY, botonCancionDurmiendo)) {
            alternarCancionCuna();
        }
    }
}

function dibujarBotonSpriteOEstilo(imgSprite, rect, textoRespaldo, activo = false) {
    if (imgSprite && imgSprite.complete && imgSprite.naturalWidth > 0) {
        ctx.drawImage(imgSprite, rect.x, rect.y, rect.ancho, rect.alto);
        if (activo) {
            ctx.save();
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 3;
            ctx.strokeRect(rect.x, rect.y, rect.ancho, rect.alto);
            ctx.restore();
        }
    } else {
        ctx.fillStyle = activo ? "#2e5a27" : "#2b3354";
        ctx.fillRect(rect.x, rect.y, rect.ancho, rect.alto);
        ctx.strokeStyle = activo ? "#4ade80" : "#93c5fd";
        ctx.lineWidth = 2;
        ctx.strokeRect(rect.x, rect.y, rect.ancho, rect.alto);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(textoRespaldo, rect.x + rect.ancho / 2, rect.y + rect.alto / 2 + 5);
        ctx.textAlign = "left";
    }
}

function dibujarPantallaDormir() {
    // Fondo principal sin el dragón (img/dormir/fondo.png)[cite: 12]
    if (imgFondoDormir.complete && imgFondoDormir.naturalWidth > 0) {
        ctx.drawImage(imgFondoDormir, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Título superior
    ctx.fillStyle = "#e0e7ff";
    ctx.font = "bold 26px monospace";
    ctx.textAlign = "center";
    ctx.fillText("🌙 HORA DE DESCANSAR — " + nombreJugador + " 🌙", canvas.width / 2, 55);

    if (cancionActiva) {
        ctx.fillStyle = "#86efac";
        ctx.font = "bold 14px monospace";
        ctx.fillText("🎵 Canción de cuna sonando... (clic en canción para pausar)", canvas.width / 2, 85);
    }

    // Dos botones principales con tus sprites[cite: 12]
    dibujarBotonSpriteOEstilo(btnImgDormirAccion, botonAccionDormir, "😴 DORMIR AL DRAGÓN", false);
    dibujarBotonSpriteOEstilo(btnImgCancionDormir, botonCancionDormir, "🎵 CANCIÓN DE DORMIR", cancionActiva);

    // Botón discreto para volver al menú
    ctx.fillStyle = "rgba(25, 30, 50, 0.85)";
    ctx.fillRect(botonVolverDormir.x, botonVolverDormir.y, botonVolverDormir.ancho, botonVolverDormir.alto);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(botonVolverDormir.x, botonVolverDormir.y, botonVolverDormir.ancho, botonVolverDormir.alto);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 13px monospace";
    ctx.fillText("⬅ VOLVER AL MENÚ", botonVolverDormir.x + botonVolverDormir.ancho / 2, botonVolverDormir.y + 25);

    ctx.textAlign = "left";
}

function dibujarPantallaDragonDurmiendo() {
    // Segunda imagen de fondo con el dragón durmiendo (img/dormir/fondo_durmiendo.png)[cite: 12]
    if (imgFondoDragonDurmiendo.complete && imgFondoDragonDurmiendo.naturalWidth > 0) {
        ctx.drawImage(imgFondoDragonDurmiendo, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#090d1e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // "Zzz..." suave en la esquina superior derecha
    const zFase = Math.floor(Date.now() / 500) % 3;
    const zTexto = zFase === 0 ? "z" : (zFase === 1 ? "z Z" : "z Z Z");

    ctx.fillStyle = "rgba(5, 10, 25, 0.72)";
    ctx.fillRect(canvas.width / 2 - 220, 24, 440, 44);
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width / 2 - 220, 24, 440, 44);

    ctx.fillStyle = "#bfdbfe";
    ctx.font = "bold 19px monospace";
    ctx.textAlign = "center";
    ctx.fillText("💤 " + nombreJugador + " está durmiendo... " + zTexto, canvas.width / 2, 52);

    if (cancionActiva) {
        ctx.fillStyle = "#86efac";
        ctx.font = "bold 13px monospace";
        ctx.fillText("🎶 Sonando canción de dormir...", canvas.width / 2, 88);
    }

    // Botón para despertar / regresar
    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.fillRect(botonDespertarDragon.x, botonDespertarDragon.y, botonDespertarDragon.ancho, botonDespertarDragon.alto);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.strokeRect(botonDespertarDragon.x, botonDespertarDragon.y, botonDespertarDragon.ancho, botonDespertarDragon.alto);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 13px monospace";
    ctx.fillText("☀️ DESPERTAR", botonDespertarDragon.x + botonDespertarDragon.ancho / 2, botonDespertarDragon.y + 27);

    // Botón canción también disponible mientras duerme
    dibujarBotonSpriteOEstilo(btnImgCancionDormir, botonCancionDurmiendo, "🎵 CANCIÓN DE DORMIR", cancionActiva);

    ctx.textAlign = "left";
}