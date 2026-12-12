// --- NIVEL 5: COCINA MEDIEVAL - PREPARAR PIE EN PRIMERA PERSONA ---
const imgFondoNivel5 = new Image();
imgFondoNivel5.src = "img/fondos/fondo 5.png";

const imgDragonChefGrande = new Image();
imgDragonChefGrande.src = "img/expresiones y poses/dragonChef.png";

const imgDragonCocinando = new Image();
imgDragonCocinando.src = "img/expresiones y poses/cocinando.png";

const imgBoltNivel5 = new Image();
imgBoltNivel5.src = "img/sprites/bolt.png";

const imgPieEntregado = new Image();
imgPieEntregado.src = "img/sprites/pie.png";

const spritesIngredientesNivel5 = {
    manzana: (() => { const i = new Image(); i.src = "img/sprites/manzana.png"; return i; })(),
    harina: (() => { const i = new Image(); i.src = "img/sprites/harina.png"; return i; })(),
    azucar: (() => { const i = new Image(); i.src = "img/sprites/azucar.png"; return i; })(),
    huevo: (() => { const i = new Image(); i.src = "img/sprites/huevo.png"; return i; })(),
    mantequilla: (() => { const i = new Image(); i.src = "img/sprites/mantequilla.png"; return i; })()
};

const RECETA_PIE_MANZANA = [
    { id: "manzana", nombre: "Manzana" },
    { id: "harina", nombre: "Harina" },
    { id: "azucar", nombre: "Azúcar" },
    { id: "huevo", nombre: "Huevo" },
    { id: "mantequilla", nombre: "Mantequilla" }
];

// Fases del Nivel 5:
// "INTRO_CHEF" -> "COCINANDO_PRIMERA_PERSONA" -> "HORNEANDO_CHEF" -> "PIE_ENTREGADO"
let faseNivel5 = "INTRO_CHEF";
let ingredientesEnEscena = [];
let ingredientesAnadidos = [];
let ingredienteVolando = null;
let timerHorneandoNivel5 = 0;
let recordGuardadoNivel5 = false;

const btnIniciarPieNivel5 = { x: 290, y: 475, ancho: 220, alto: 54 };
const btnVolverMenuNivel5 = { x: 280, y: 435, ancho: 240, alto: 52 };
const boltAreaNivel5 = { x: 335, y: 330, ancho: 130, alto: 105 };

function obtenerLayoutNivel5() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC  = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    const btnAncho = Math.min(220, Math.max(170, anchoC * 0.34));
    const btnAlto = 54;
    btnIniciarPieNivel5.ancho = btnAncho;
    btnIniciarPieNivel5.alto = btnAlto;
    btnIniciarPieNivel5.x = (anchoC - btnAncho) / 2;
    btnIniciarPieNivel5.y = Math.min(altoC - 95, Math.max(430, altoC * 0.59));

    const volverAncho = Math.min(240, Math.max(180, anchoC * 0.38));
    const volverAlto = 52;
    btnVolverMenuNivel5.ancho = volverAncho;
    btnVolverMenuNivel5.alto = volverAlto;
    btnVolverMenuNivel5.x = (anchoC - volverAncho) / 2;
    btnVolverMenuNivel5.y = Math.min(altoC - 85, Math.max(420, altoC * 0.56));

    boltAreaNivel5.ancho = 130;
    boltAreaNivel5.alto = 105;
    boltAreaNivel5.x = (anchoC - boltAreaNivel5.ancho) / 2;
    boltAreaNivel5.y = Math.min(altoC - 170, Math.max(310, altoC * 0.42));

    const posicionesBase = [
        { rx: 0.16, ry: 0.29 },
        { rx: 0.33, ry: 0.23 },
        { rx: 0.50, ry: 0.22 },
        { rx: 0.67, ry: 0.24 },
        { rx: 0.83, ry: 0.30 }
    ];

    const tamIng = anchoC < 500 ? 48 : 56;
    ingredientesEnEscena.forEach((ing, idx) => {
        const p = posicionesBase[idx] || { rx: 0.5, ry: 0.25 };
        ing.ancho = tamIng;
        ing.alto = tamIng;
        ing.x = anchoC * p.rx - tamIng / 2;
        ing.y = altoC * p.ry;
    });

    return { anchoC, altoC };
}

function iniciarNivel5() {
    pantallaActual = "NIVEL_5";
    pantallaJuegoAnterior = "NIVEL_5";
    jugador.vx = 0;
    jugador.vy = 0;
    tiempoInicio = Date.now();
    abrirCartelNivel(5);

    faseNivel5 = "INTRO_CHEF";
    ingredientesAnadidos = [];
    ingredienteVolando = null;
    timerHorneandoNivel5 = 0;
    recordGuardadoNivel5 = false;

    ingredientesEnEscena = RECETA_PIE_MANZANA.map((item) => ({
        id: item.id,
        nombre: item.nombre,
        x: 0,
        y: 0,
        ancho: 56,
        alto: 56,
        anadido: false
    }));

    obtenerLayoutNivel5();
}

function actualizarFisicasNivel5(teclas) {
    obtenerLayoutNivel5();

    if (faseNivel5 === "COCINANDO_PRIMERA_PERSONA" || faseNivel5 === "HORNEANDO_CHEF") {
        tiempoTranscurrido = ((Date.now() - tiempoInicio) / 1000).toFixed(1);
    }

    if (ingredienteVolando) {
        ingredienteVolando.progreso += 0.12;
        const t = Math.min(1, ingredienteVolando.progreso);
        ingredienteVolando.x = ingredienteVolando.startX + (ingredienteVolando.targetX - ingredienteVolando.startX) * t;
        ingredienteVolando.y = ingredienteVolando.startY + (ingredienteVolando.targetY - ingredienteVolando.startY) * t;

        if (t >= 1) {
            ingredienteVolando = null;
            if (ingredientesAnadidos.length >= RECETA_PIE_MANZANA.length) {
                faseNivel5 = "HORNEANDO_CHEF";
                timerHorneandoNivel5 = 130;
            }
        }
    }

    if (faseNivel5 === "HORNEANDO_CHEF") {
        timerHorneandoNivel5--;
        if (timerHorneandoNivel5 <= 0) {
            faseNivel5 = "PIE_ENTREGADO";
            puntuacionMonedas += 25;
            if (!recordGuardadoNivel5) {
                recordGuardadoNivel5 = true;
                registrarFinDelJuego(true);
            }
        }
    }
}

function manejarClicNivel5(clickX, clickY) {
    if (pantallaActual !== "NIVEL_5") return false;
    obtenerLayoutNivel5();

    // 1. Botón "INICIAR PIE"
    if (faseNivel5 === "INTRO_CHEF") {
        const margen = 12;
        if (clickX >= btnIniciarPieNivel5.x - margen &&
            clickX <= btnIniciarPieNivel5.x + btnIniciarPieNivel5.ancho + margen &&
            clickY >= btnIniciarPieNivel5.y - margen &&
            clickY <= btnIniciarPieNivel5.y + btnIniciarPieNivel5.alto + margen) {
            faseNivel5 = "COCINANDO_PRIMERA_PERSONA";
            tiempoInicio = Date.now();
            return true;
        }
        return true;
    }

    // 2. Primera persona: toque/clic sobre ingredientes para añadirlos al bolt.png
    if (faseNivel5 === "COCINANDO_PRIMERA_PERSONA") {
        const pad = 10;
        for (let i = 0; i < ingredientesEnEscena.length; i++) {
            const ing = ingredientesEnEscena[i];
            if (!ing.anadido &&
                clickX >= ing.x - pad && clickX <= ing.x + ing.ancho + pad &&
                clickY >= ing.y - pad && clickY <= ing.y + ing.alto + pad) {

                ing.anadido = true;
                ingredientesAnadidos.push(ing.id);
                puntuacionMonedas += 5;

                const sp = spritesIngredientesNivel5[ing.id];
                ingredienteVolando = {
                    sprite: sp,
                    startX: ing.x,
                    startY: ing.y,
                    x: ing.x,
                    y: ing.y,
                    targetX: boltAreaNivel5.x + boltAreaNivel5.ancho / 2 - 20,
                    targetY: boltAreaNivel5.y + 10,
                    progreso: 0
                };
                return true;
            }
        }
        return true;
    }

    // 3. Al entregarse el pie: toque/clic para volver al menú principal
    if (faseNivel5 === "PIE_ENTREGADO") {
        faseNivel5 = "INTRO_CHEF";
        ingredientesAnadidos = [];
        ingredienteVolando = null;
        pantallaActual = "MENU";
        return true;
    }

    return true;
}

function dibujarNivel5() {
    const { anchoC, altoC } = obtenerLayoutNivel5();

    if (imgFondoNivel5.complete && imgFondoNivel5.naturalWidth > 0) {
        ctx.drawImage(imgFondoNivel5, 0, 0, anchoC, altoC);
    }

    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px monospace";
    ctx.fillText("Chef: " + nombreJugador, 16, 32);
    ctx.fillText("Monedas: " + puntuacionMonedas + " 🪙", 16, 56);
    ctx.fillText("Vidas: " + "❤️".repeat(Math.max(0, jugador.vidas)), 16, 80);
    ctx.fillText("Nivel 5 - Tiempo: " + tiempoTranscurrido + "s ⏱️", 16, 104);

    // --- FASE 1: DRAGÓN CHEF GRANDE + BOTÓN INICIAR PIE ---
    if (faseNivel5 === "INTRO_CHEF") {
        const chefW = Math.min(200, anchoC * 0.34);
        const chefH = chefW * 1.1;
        const chefX = (anchoC - chefW) / 2;
        const chefY = Math.max(195, btnIniciarPieNivel5.y - chefH - 16);

        if (imgDragonChefGrande.complete && imgDragonChefGrande.naturalWidth > 0) {
            ctx.drawImage(imgDragonChefGrande, chefX, chefY, chefW, chefH);
        }

        const cartelW = Math.min(500, anchoC - 32);
        const cartelX = (anchoC - cartelW) / 2;
        const cartelY = Math.max(120, chefY - 76);

        ctx.save();
        ctx.fillStyle = "rgba(18, 12, 8, 0.85)";
        ctx.fillRect(cartelX, cartelY, cartelW, 64);
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cartelX, cartelY, cartelW, 64);

        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 16px monospace";
        ctx.textAlign = "center";
        ctx.fillText("¡HORA DE PREPARAR EL PIE DE MANZANA!", anchoC / 2, cartelY + 26);
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px monospace";
        ctx.fillText("Toca 'Iniciar Pie' para cocinar en primera persona", anchoC / 2, cartelY + 48);

        ctx.fillStyle = "#e67e22";
        ctx.fillRect(btnIniciarPieNivel5.x, btnIniciarPieNivel5.y, btnIniciarPieNivel5.ancho, btnIniciarPieNivel5.alto);
        ctx.strokeStyle = "#fff3b0";
        ctx.lineWidth = 3;
        ctx.strokeRect(btnIniciarPieNivel5.x, btnIniciarPieNivel5.y, btnIniciarPieNivel5.ancho, btnIniciarPieNivel5.alto);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px monospace";
        ctx.fillText("INICIAR PIE", btnIniciarPieNivel5.x + btnIniciarPieNivel5.ancho / 2, btnIniciarPieNivel5.y + btnIniciarPieNivel5.alto / 2 + 6);
        ctx.restore();
        ctx.textAlign = "left";
    }

    // --- FASE 2: PRIMERA PERSONA + INGREDIENTES + BOLT.PNG ---
    else if (faseNivel5 === "COCINANDO_PRIMERA_PERSONA") {
        const recW = Math.min(210, anchoC * 0.44);
        const recX = anchoC - recW - 14;
        const recY = 86;
        const recH = 142;

        ctx.save();
        ctx.fillStyle = "rgba(18, 12, 8, 0.82)";
        ctx.fillRect(recX, recY, recW, recH);
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.strokeRect(recX, recY, recW, recH);

        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 13px monospace";
        ctx.fillText("RECETA PIE MANZANA", recX + 10, recY + 20);

        ctx.font = "12px monospace";
        RECETA_PIE_MANZANA.forEach((item, idx) => {
            const listo = ingredientesAnadidos.includes(item.id);
            ctx.fillStyle = listo ? "#7bed9f" : "#ffffff";
            ctx.fillText(`${listo ? "[✓]" : "[ ]"} ${item.nombre}`, recX + 10, recY + 42 + idx * 19);
        });
        ctx.restore();

        if (imgBoltNivel5.complete && imgBoltNivel5.naturalWidth > 0) {
            ctx.drawImage(imgBoltNivel5, boltAreaNivel5.x, boltAreaNivel5.y, boltAreaNivel5.ancho, boltAreaNivel5.alto);
        }

        ingredientesAnadidos.forEach((idIng, idx) => {
            const sp = spritesIngredientesNivel5[idIng];
            if (sp && sp.complete && sp.naturalWidth > 0) {
                const miniX = boltAreaNivel5.x + 22 + (idx % 3) * 26;
                const miniY = boltAreaNivel5.y + 18 + Math.floor(idx / 3) * 20;
                ctx.drawImage(sp, miniX, miniY, 26, 26);
            }
        });

        ingredientesEnEscena.forEach(ing => {
            if (!ing.anadido) {
                const sp = spritesIngredientesNivel5[ing.id];
                ctx.save();
                ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
                ctx.fillRect(ing.x - 4, ing.y - 4, ing.ancho + 8, ing.alto + 8);
                ctx.strokeStyle = "#ffd166";
                ctx.lineWidth = 2;
                ctx.strokeRect(ing.x - 4, ing.y - 4, ing.ancho + 8, ing.alto + 8);

                if (sp && sp.complete && sp.naturalWidth > 0) {
                    ctx.drawImage(sp, ing.x, ing.y, ing.ancho, ing.alto);
                }

                ctx.fillStyle = "#fff";
                ctx.font = "bold 11px monospace";
                ctx.textAlign = "center";
                ctx.fillText(ing.nombre, ing.x + ing.ancho / 2, ing.y + ing.alto + 14);
                ctx.restore();
                ctx.textAlign = "left";
            }
        });

        if (ingredienteVolando && ingredienteVolando.sprite && ingredienteVolando.sprite.complete) {
            ctx.drawImage(ingredienteVolando.sprite, ingredienteVolando.x, ingredienteVolando.y, 40, 40);
        }

        ctx.fillStyle = "#ffeaa7";
        ctx.font = "bold 13px monospace";
        ctx.fillText("Toca cada ingrediente para añadirlo al bolt", 16, 132);
    }

    // --- FASE 3: DRAGÓN COCINANDO ---
    else if (faseNivel5 === "HORNEANDO_CHEF") {
        const boltW = 115;
        const boltH = 92;
        const boltX = anchoC * 0.24;
        const boltY = boltAreaNivel5.y;

        if (imgBoltNivel5.complete && imgBoltNivel5.naturalWidth > 0) {
            ctx.drawImage(imgBoltNivel5, boltX, boltY, boltW, boltH);
        }

        const temblor = Math.sin(timerHorneandoNivel5 * 0.6) * 3;
        const chefW = Math.min(180, anchoC * 0.36);
        const chefH = chefW * 1.1;
        const chefX = anchoC * 0.52 + temblor;
        const chefY = boltY - 55;

        if (imgDragonCocinando.complete && imgDragonCocinando.naturalWidth > 0) {
            ctx.drawImage(imgDragonCocinando, chefX, chefY, chefW, chefH);
        }

        const cajaW = Math.min(440, anchoC - 28);
        const cajaX = (anchoC - cajaW) / 2;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(cajaX, 145, cajaW, 52);
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.strokeRect(cajaX, 145, cajaW, 52);
        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 15px monospace";
        ctx.textAlign = "center";
        ctx.fillText("¡Mezclando y horneando el pie!", anchoC / 2, 176);
        ctx.restore();
        ctx.textAlign = "left";
    }

    // --- FASE 4: ENTREGA DEL PIE ---
    else if (faseNivel5 === "PIE_ENTREGADO") {
        const panelW = Math.min(520, anchoC - 24);
        const panelX = (anchoC - panelW) / 2;
        const panelY = 135;
        const panelH = Math.min(375, altoC - 175);

        ctx.save();
        ctx.fillStyle = "rgba(15, 12, 10, 0.88)";
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = "#7bed9f";
        ctx.lineWidth = 3;
        ctx.strokeRect(panelX, panelY, panelW, panelH);

        if (imgPieEntregado.complete && imgPieEntregado.naturalWidth > 0) {
            ctx.drawImage(imgPieEntregado, anchoC / 2 - 55, panelY + 18, 110, 100);
        }

        ctx.fillStyle = "#7bed9f";
        ctx.font = "bold 18px monospace";
        ctx.textAlign = "center";
        ctx.fillText("¡PIE DE MANZANA LISTO!", anchoC / 2, panelY + 150);

        ctx.fillStyle = "#ffffff";
        ctx.font = "13px monospace";
        ctx.fillText(`Tiempo: ${tiempoTranscurrido}s | Monedas: ${puntuacionMonedas}`, anchoC / 2, panelY + 180);

        ctx.fillStyle = "#ffd166";
        ctx.font = "12px monospace";
        ctx.fillText("Toca para volver al menú principal", anchoC / 2, panelY + 210);

        ctx.fillStyle = "#2ecc71";
        ctx.fillRect(btnVolverMenuNivel5.x, btnVolverMenuNivel5.y, btnVolverMenuNivel5.ancho, btnVolverMenuNivel5.alto);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(btnVolverMenuNivel5.x, btnVolverMenuNivel5.y, btnVolverMenuNivel5.ancho, btnVolverMenuNivel5.alto);

        ctx.fillStyle = "#0b1f14";
        ctx.font = "bold 16px monospace";
        ctx.fillText("VOLVER AL MENÚ", btnVolverMenuNivel5.x + btnVolverMenuNivel5.ancho / 2, btnVolverMenuNivel5.y + btnVolverMenuNivel5.alto / 2 + 6);
        ctx.restore();
        ctx.textAlign = "left";
    }

    dibujarBotonPausaHUD();
}