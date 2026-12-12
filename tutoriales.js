// --- CARTELES DE INICIO DE NIVEL (TUTORIALES) ---
const cartelesTutorialNivel = {
    1: (() => { const img = new Image(); img.src = "img/tutorialN1.png"; return img; })(),
    2: (() => { const img = new Image(); img.src = "img/tutorialN2.png"; return img; })(),
    3: (() => { const img = new Image(); img.src = "img/tutorialN3.jpeg"; return img; })(),
    4: (() => { const img = new Image(); img.src = "img/tutorialN4.jpeg"; return img; })(),
    5: (() => { const img = new Image(); img.src = "img/tutorialN5.png"; return img; })()
};

let cartelNivelActivo = null; // 1, 2, 3, 4, 5 o null cuando ya aceptó

// Área aproximada del botón "Aceptar" en la parte inferior del cartel centrado
function obtenerCajaBotonAceptarCartel() {
    const cartelAncho = Math.min(340, canvas.width * 0.44);
    const cartelAlto = Math.min(540, canvas.height * 0.76);
    const cartelX = (canvas.width - cartelAncho) / 2;
    const cartelY = (canvas.height - cartelAlto) / 2;

    return {
        cartelX,
        cartelY,
        cartelAncho,
        cartelAlto,
        btnX: cartelX + cartelAncho * 0.30,
        btnY: cartelY + cartelAlto * 0.84,
        btnAncho: cartelAncho * 0.40,
        btnAlto: cartelAlto * 0.09
    };
}

function abrirCartelNivel(numeroNivel) {
    cartelNivelActivo = numeroNivel;
    tiempoTranscurrido = "0.0";
}

function aceptarCartelNivel() {
    const nivel = cartelNivelActivo;
    cartelNivelActivo = null;
    tiempoInicio = Date.now();
    tiempoTranscurrido = "0.0";

    if (nivel === 5 && typeof faseNivel5 !== "undefined") {
        faseNivel5 = "INTRO_CHEF";
    }
}

function dibujarCartelTutorialSiActivo() {
    if (!cartelNivelActivo) return;

    const img = cartelesTutorialNivel[cartelNivelActivo];
    const layout = obtenerCajaBotonAceptarCartel();

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, layout.cartelX, layout.cartelY, layout.cartelAncho, layout.cartelAlto);
    } else {
        ctx.fillStyle = "#1c2541";
        ctx.fillRect(layout.cartelX, layout.cartelY, layout.cartelAncho, layout.cartelAlto);
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 3;
        ctx.strokeRect(layout.cartelX, layout.cartelY, layout.cartelAncho, layout.cartelAlto);

        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 20px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`NIVEL ${cartelNivelActivo}`, canvas.width / 2, layout.cartelY + 60);

        ctx.fillStyle = "#2ecc71";
        ctx.fillRect(layout.btnX, layout.btnY, layout.btnAncho, layout.btnAlto);
        ctx.fillStyle = "#000";
        ctx.font = "bold 16px monospace";
        ctx.fillText("Aceptar", layout.btnX + layout.btnAncho / 2, layout.btnY + layout.btnAlto / 2 + 5);
    }
    ctx.restore();
    ctx.textAlign = "left";
}

function manejarClicCartelTutorial(clickX, clickY) {
    if (!cartelNivelActivo) return false;

    const layout = obtenerCajaBotonAceptarCartel();
    // Acepta si pulsa sobre el área del botón "Aceptar" o dentro del cartel
    const enBoton = clickX >= layout.btnX && clickX <= layout.btnX + layout.btnAncho &&
                    clickY >= layout.btnY && clickY <= layout.btnY + layout.btnAlto;
    const enCartel = clickX >= layout.cartelX && clickX <= layout.cartelX + layout.cartelAncho &&
                     clickY >= layout.cartelY && clickY <= layout.cartelY + layout.cartelAlto;

    if (enBoton || enCartel) {
        aceptarCartelNivel();
    }
    return true;
}