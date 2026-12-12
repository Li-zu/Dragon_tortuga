// --- ESTADO Y ASSETS DE VESTUARIO ---
const imgFondoVestuario = new Image();
imgFondoVestuario.src = "img/Vestuario/fondo_vestuario.png";

// Sprite especial del dragón con pijama
const imgDragonPijama = new Image();
imgDragonPijama.src = "img/Vestuario/dragon_pijama.png";

// Fondos sin el traje correspondiente
const imgFondosSinTraje = {
    granjero: new Image(),
    pijama: new Image(),
    caballero: new Image()
};
imgFondosSinTraje.granjero.src  = "img/Vestuario/1000947527.png"; // Fondo sin el traje de granjero (izquierda vacía)
imgFondosSinTraje.pijama.src    = "img/Vestuario/1000947528.png"; // Fondo sin el traje de pijama (centro vacío)
imgFondosSinTraje.caballero.src = "img/Vestuario/fondo_vestuario.png"; // Usa el fondo general si aún no hay fondo sin armadura

// Sprites del dragón con atuendos completos
const spritesTrajes = {
    granjero: new Image(),
    pijama: imgDragonPijama,
    caballero: new Image()
};
spritesTrajes.granjero.src  = "img/Vestuario/granjero.png";
spritesTrajes.caballero.src = "img/Vestuario/caballero.png";

// Botones de navegación dentro de vestuario
const botonAceptarTraje    = { x: 150, y: 530, ancho: 200, alto: 45 };
const botonVolverVestuario = { x: 450, y: 530, ancho: 200, alto: 45 };

// Botones en la vista del dragón ya equipado
const botonCambiarTraje   = { x: 260, y: 515, ancho: 200, alto: 45 };
const botonMenuDesdeTraje = { x: 480, y: 515, ancho: 205, alto: 45 };

// Zonas interactivas de los 3 arcos (todos disponibles)
const opcionesTrajes = [
    { id: "granjero",  nombre: "Granjero",  x: 195, y: 140, ancho: 125, alto: 380, disponible: true },
    { id: "pijama",    nombre: "Pijama",    x: 338, y: 140, ancho: 125, alto: 380, disponible: true },
    { id: "caballero", nombre: "Caballero", x: 480, y: 140, ancho: 125, alto: 380, disponible: true }
];

let trajeHover = null;
let trajeSeleccionado = localStorage.getItem("trajeSeleccionado") || null;
let trajeEquipado = localStorage.getItem("trajeEquipado") || null;

function puntoEnRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.ancho &&
           py >= rect.y && py <= rect.y + rect.alto;
}

function manejarHoverVestuario(mouseX, mouseY) {
    trajeHover = null;
    let sobreClicable = false;

    if (pantallaActual === "VESTUARIO") {
        for (let traje of opcionesTrajes) {
            if (puntoEnRect(mouseX, mouseY, traje)) {
                trajeHover = traje.id;
                if (traje.disponible) sobreClicable = true;
                break;
            }
        }

        if (trajeSeleccionado && puntoEnRect(mouseX, mouseY, botonAceptarTraje)) {
            sobreClicable = true;
        }
        if (puntoEnRect(mouseX, mouseY, botonVolverVestuario)) {
            sobreClicable = true;
        }
    } else if (pantallaActual === "VESTUARIO_EQUIPADO") {
        if (puntoEnRect(mouseX, mouseY, botonCambiarTraje) || puntoEnRect(mouseX, mouseY, botonMenuDesdeTraje)) {
            sobreClicable = true;
        }
    }

    canvas.style.cursor = sobreClicable ? "pointer" : "default";
}

function manejarClicsVestuario(clickX, clickY) {
    if (pantallaActual === "VESTUARIO") {
        for (let traje of opcionesTrajes) {
            if (puntoEnRect(clickX, clickY, traje)) {
                if (traje.disponible) {
                    trajeSeleccionado = traje.id;
                    localStorage.setItem("trajeSeleccionado", trajeSeleccionado);
                }
                return;
            }
        }

        if (trajeSeleccionado && puntoEnRect(clickX, clickY, botonAceptarTraje)) {
            trajeEquipado = trajeSeleccionado;
            localStorage.setItem("trajeEquipado", trajeEquipado);
            canvas.style.cursor = "default";
            pantallaActual = "VESTUARIO_EQUIPADO";
            return;
        }

        if (puntoEnRect(clickX, clickY, botonVolverVestuario)) {
            canvas.style.cursor = "default";
            pantallaActual = "MENU";
        }
    } else if (pantallaActual === "VESTUARIO_EQUIPADO") {
        if (puntoEnRect(clickX, clickY, botonCambiarTraje)) {
            pantallaActual = "VESTUARIO";
        } else if (puntoEnRect(clickX, clickY, botonMenuDesdeTraje)) {
            canvas.style.cursor = "default";
            pantallaActual = "MENU";
        }
    }
}

function dibujarPantallaVestuario() {
    if (typeof imgFondoVestuario !== "undefined" && imgFondoVestuario.complete && imgFondoVestuario.naturalWidth > 0) {
        ctx.drawImage(imgFondoVestuario, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#1a1410";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    opcionesTrajes.forEach(traje => {
        const estaEnHover = (trajeHover === traje.id);
        const estaSeleccionado = (trajeSeleccionado === traje.id);

        if (estaEnHover || estaSeleccionado) {
            ctx.save();
            ctx.fillStyle = estaEnHover ? "rgba(255, 215, 0, 0.18)" : "rgba(0, 255, 136, 0.14)";
            ctx.fillRect(traje.x, traje.y, traje.ancho, traje.alto);

            ctx.shadowColor = estaEnHover ? "#ffcc00" : "#00ff88";
            ctx.shadowBlur = estaEnHover ? 18 : 10;
            ctx.strokeStyle = estaEnHover ? "#ffcc00" : "#00ff88";
            ctx.lineWidth = estaEnHover ? 3 : 2;
            ctx.strokeRect(traje.x, traje.y, traje.ancho, traje.alto);

            ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
            ctx.fillRect(traje.x + 10, traje.y + traje.alto - 32, traje.ancho - 20, 24);
            ctx.fillStyle = estaEnHover ? "#ffcc00" : "#00ff88";
            ctx.font = "bold 12px monospace";
            ctx.textAlign = "center";
            let etiqueta = estaSeleccionado ? "★ " + traje.nombre.toUpperCase() : traje.nombre.toUpperCase();
            ctx.fillText(etiqueta, traje.x + traje.ancho / 2, traje.y + traje.alto - 16);
            ctx.restore();
        }
    });

    ctx.fillStyle = "#ffcc00";
    ctx.font = "bold 28px monospace";
    ctx.textAlign = "center";
    ctx.fillText("🛡️ VESTUARIO DE " + nombreJugador + " 🛡️", canvas.width / 2, 65);

    const puedeAceptar = Boolean(trajeSeleccionado);
    ctx.fillStyle = puedeAceptar ? "#2e5a27" : "#3a3532";
    ctx.fillRect(botonAceptarTraje.x, botonAceptarTraje.y, botonAceptarTraje.ancho, botonAceptarTraje.alto);
    ctx.strokeStyle = puedeAceptar ? "#4ade80" : "#6b7280";
    ctx.lineWidth = 3;
    ctx.strokeRect(botonAceptarTraje.x, botonAceptarTraje.y, botonAceptarTraje.ancho, botonAceptarTraje.alto);

    ctx.fillStyle = puedeAceptar ? "#ffffff" : "#9ca3af";
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.fillText("✔ ACEPTAR SELECCIÓN", botonAceptarTraje.x + botonAceptarTraje.ancho / 2, botonAceptarTraje.y + 28);

    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(botonVolverVestuario.x, botonVolverVestuario.y, botonVolverVestuario.ancho, botonVolverVestuario.alto);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(botonVolverVestuario.x, botonVolverVestuario.y, botonVolverVestuario.ancho, botonVolverVestuario.alto);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 15px monospace";
    ctx.fillText("⬅ VOLVER AL MENÚ", botonVolverVestuario.x + botonVolverVestuario.ancho / 2, botonVolverVestuario.y + 28);

    ctx.textAlign = "left";
}

function dibujarPantallaVestuarioEquipado() {
    const fondoActual = imgFondosSinTraje[trajeEquipado];

    if (fondoActual && fondoActual.complete && fondoActual.naturalWidth > 0) {
        ctx.drawImage(fondoActual, 0, 0, canvas.width, canvas.height);
    } else if (typeof imgFondoVestuario !== "undefined" && imgFondoVestuario.complete && imgFondoVestuario.naturalWidth > 0) {
        ctx.drawImage(imgFondoVestuario, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = "#1a1410";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Dragón equipado grande (250x250) para Pijama, Granjero y Caballero
    const dragonX = 25;
    const dragonY = 345;
    const dragonAncho = 250;
    const dragonAlto = 250;

    const spriteActual = spritesTrajes[trajeEquipado];
    if (spriteActual && spriteActual.complete && spriteActual.naturalWidth > 0) {
        ctx.drawImage(spriteActual, dragonX, dragonY, dragonAncho, dragonAlto);
    } else if (typeof imgDragon !== "undefined" && imgDragon.complete && imgDragon.naturalWidth > 0) {
        ctx.drawImage(imgDragon, dragonX, dragonY, dragonAncho, dragonAlto);
    }

    const nombreTraje = trajeEquipado ? trajeEquipado.toUpperCase() : "NINGUNO";
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(canvas.width / 2 - 230, 32, 460, 44);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width / 2 - 230, 32, 460, 44);

    ctx.fillStyle = "#ffcc00";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("✨ " + nombreJugador + " — TRAJE: " + nombreTraje + " ✨", canvas.width / 2, 60);

    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(botonCambiarTraje.x, botonCambiarTraje.y, botonCambiarTraje.ancho, botonCambiarTraje.alto);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(botonCambiarTraje.x, botonCambiarTraje.y, botonCambiarTraje.ancho, botonCambiarTraje.alto);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px monospace";
    ctx.fillText("🔄 CAMBIAR TRAJE", botonCambiarTraje.x + botonCambiarTraje.ancho / 2, botonCambiarTraje.y + 28);

    ctx.fillStyle = "#2a1a0e";
    ctx.fillRect(botonMenuDesdeTraje.x, botonMenuDesdeTraje.y, botonMenuDesdeTraje.ancho, botonMenuDesdeTraje.alto);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(botonMenuDesdeTraje.x, botonMenuDesdeTraje.y, botonMenuDesdeTraje.ancho, botonMenuDesdeTraje.alto);
    ctx.fillStyle = "#fff";
    ctx.fillText("🏠 MENÚ PRINCIPAL", botonMenuDesdeTraje.x + botonMenuDesdeTraje.ancho / 2, botonMenuDesdeTraje.y + 28);

    ctx.textAlign = "left";
}