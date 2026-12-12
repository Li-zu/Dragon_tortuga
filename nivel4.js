// --- NIVEL 4: BATALLA CONTRA LAS ORUGAS SOBRE HONGOS ---
const imgFondoNivel4 = new Image();
imgFondoNivel4.src = "img/fondos/fondo 4.png";

const imgOruga = new Image();
imgOruga.src = "img/sprites/oruga.png";

const imgDragonGolpe = new Image();
imgDragonGolpe.src = "img/expresiones y poses/dragonGolpe.png";

// 8 hongos repartidos para saltar por toda la copa sin flotar
const hongosNivel4 = [
    { x: 40,  y: 470, ancho: 95, alto: 70 }, // [0] Hongo inicial del dragón
    { x: 175, y: 410, ancho: 95, alto: 70 }, // [1]
    { x: 320, y: 475, ancho: 95, alto: 70 }, // [2]
    { x: 465, y: 400, ancho: 95, alto: 70 }, // [3]
    { x: 615, y: 460, ancho: 95, alto: 70 }, // [4]
    { x: 145, y: 285, ancho: 95, alto: 70 }, // [5]
    { x: 345, y: 265, ancho: 95, alto: 70 }, // [6]
    { x: 545, y: 275, ancho: 95, alto: 70 }  // [7] Hongo del portal al Nivel 5
];

const metaNivel4 = { x: 565, y: 195, ancho: 65, alto: 85 };

let orugasNivel4 = [];
let proyectilesOruga = [];
let bolasFuegoDragon = [];
let ondasMartillo = [];
let cooldownAtaqueDragon = 0;
let timerAnimacionGolpe = 0;
let invulnerabilidadDragon = 0;

const btnTouchAtacar = { x: 530, y: 690, ancho: 90, alto: 90 };
let touchAtacarActivo = false;

function actualizarPosicionBotonAtaqueNivel4() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC  = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    if (typeof actualizarPosicionBotonesTactiles === "function") {
        actualizarPosicionBotonesTactiles();
    }

    const esEstrecho = anchoC < 500;
    const tamSal = (typeof btnTouchSal !== "undefined" && btnTouchSal.ancho)
        ? btnTouchSal.ancho
        : (esEstrecho ? 72 : 90);
    const yBase = (typeof btnTouchSal !== "undefined" && btnTouchSal.y)
        ? btnTouchSal.y
        : (altoC - tamSal - (esEstrecho ? 18 : 24));
    const sep = esEstrecho ? 10 : 14;

    btnTouchAtacar.ancho = tamSal;
    btnTouchAtacar.alto = tamSal;
    btnTouchAtacar.y = yBase;
    btnTouchAtacar.x = (typeof btnTouchSal !== "undefined" && btnTouchSal.x)
        ? (btnTouchSal.x - tamSal - sep)
        : (anchoC - tamSal * 2 - sep - 20);
}

function resetearToqueNivel4() {
    touchAtacarActivo = false;
    if (typeof teclas !== "undefined") {
        teclas["KeyF"] = false;
    }
}

function manejarToqueNivel4(touches, dispararAhora = false) {
    actualizarPosicionBotonAtaqueNivel4();

    let atacando = false;
    if (touches && touches.length > 0 && typeof obtenerCoordenadasCanvas === "function") {
        for (let i = 0; i < touches.length; i++) {
            const pos = obtenerCoordenadasCanvas(touches[i].clientX, touches[i].clientY);
            if (pos.x >= btnTouchAtacar.x && pos.x <= btnTouchAtacar.x + btnTouchAtacar.ancho &&
                pos.y >= btnTouchAtacar.y && pos.y <= btnTouchAtacar.y + btnTouchAtacar.alto) {
                atacando = true;
                break;
            }
        }
    }

    const recienPresionado = atacando && !touchAtacarActivo;
    touchAtacarActivo = atacando;

    if (typeof teclas !== "undefined") {
        teclas["KeyF"] = atacando;
    }

    if ((atacando && (dispararAhora || recienPresionado)) &&
        (typeof cartelNivelActivo === "undefined" || cartelNivelActivo === null)) {
        dispararFuegoDragon(false);
    }

    return atacando;
}

function posicionarDragonEnHongoNivel4() {
    const hongoInicio = hongosNivel4[0];
    jugador.x = hongoInicio.x + (hongoInicio.ancho - jugador.ancho) / 2;
    jugador.y = hongoInicio.y - jugador.alto + 10;
    jugador.vx = 0;
    jugador.vy = 0;
    jugador.enSuelo = true;
}

function crearOrugaSobreHongo(indiceHongo, vida, timerInicial) {
    const h = hongosNivel4[indiceHongo];
    const anchoOruga = 48;
    const altoOruga = 42;
    return {
        x: h.x + (h.ancho - anchoOruga) / 2,
        y: h.y - altoOruga + 8,
        ancho: anchoOruga,
        alto: altoOruga,
        vx: (indiceHongo % 2 === 0 ? 0.85 : -0.85),
        limiteX1: h.x + 6,
        limiteX2: h.x + h.ancho - 6,
        vida: vida,
        vidaMax: vida,
        direccion: indiceHongo % 2 === 0 ? "derecha" : "izquierda",
        timerDisparo: timerInicial,
        golpeadoConMartilloActual: false
    };
}

function iniciarNivel4() {
    pantallaActual = "NIVEL_4";
    pantallaJuegoAnterior = "NIVEL_4";
    jugador.direccion = "derecha";
    tiempoInicio = Date.now();
    resetearToqueNivel4();
    abrirCartelNivel(4);

    posicionarDragonEnHongoNivel4();

    proyectilesOruga = [];
    bolasFuegoDragon = [];
    ondasMartillo = [];
    cooldownAtaqueDragon = 0;
    timerAnimacionGolpe = 0;
    invulnerabilidadDragon = 0;

    // 5 orugas dispersas en distintos hongos (nunca en el hongo inicial [0])
    orugasNivel4 = [
        crearOrugaSobreHongo(2, 2, 160),
        crearOrugaSobreHongo(4, 2, 210),
        crearOrugaSobreHongo(5, 2, 185),
        crearOrugaSobreHongo(6, 2, 240),
        crearOrugaSobreHongo(7, 3, 200)
    ];
}

function dispararFuegoDragon(forzarArriba = false) {
    if (pantallaActual !== "NIVEL_4" || cooldownAtaqueDragon > 0) return;

    const refTeclas = (typeof teclas !== "undefined") ? teclas : {};
    const apuntandoArriba = forzarArriba || Boolean(refTeclas["ArrowUp"]) || Boolean(refTeclas["KeyW"]);
    const dirX = jugador.direccion === "izquierda" ? -1 : 1;

    timerAnimacionGolpe = 18;

    if (apuntandoArriba) {
        ondasMartillo.push({
            x: jugador.x + 4,
            y: jugador.y - 44,
            ancho: jugador.ancho - 8,
            alto: 46,
            vidaUtil: 10
        });

        bolasFuegoDragon.push({
            x: jugador.x + jugador.ancho / 2,
            y: jugador.y - 10,
            vx: 0,
            vy: -8.5,
            radio: 9,
            vidaUtil: 75
        });
    } else {
        ondasMartillo.push({
            x: dirX === 1 ? jugador.x + jugador.ancho - 4 : jugador.x - 42,
            y: jugador.y + 6,
            ancho: 46,
            alto: jugador.alto - 8,
            vidaUtil: 10
        });

        bolasFuegoDragon.push({
            x: dirX === 1 ? jugador.x + jugador.ancho - 6 : jugador.x - 14,
            y: jugador.y + jugador.alto * 0.42,
            vx: dirX * 8.5,
            vy: 0,
            radio: 9,
            vidaUtil: 75
        });
    }

    cooldownAtaqueDragon = 22;
}

function actualizarFisicasNivel4(teclas) {
    const estadoTeclas = teclas || (typeof window.teclas !== "undefined" ? window.teclas : {});
    tiempoTranscurrido = ((Date.now() - tiempoInicio) / 1000).toFixed(1);

    if (cooldownAtaqueDragon > 0) cooldownAtaqueDragon--;
    if (timerAnimacionGolpe > 0) timerAnimacionGolpe--;
    if (invulnerabilidadDragon > 0) invulnerabilidadDragon--;

    if (estadoTeclas["KeyF"] || estadoTeclas["KeyX"] || estadoTeclas["Enter"] || touchAtacarActivo) {
        dispararFuegoDragon(false);
    }
    if (estadoTeclas["KeyU"]) {
        dispararFuegoDragon(true);
    }

    jugador.vx = 0;
    if (estadoTeclas["ArrowLeft"] || estadoTeclas["KeyA"]) { jugador.vx = -5; jugador.direccion = "izquierda"; }
    if (estadoTeclas["ArrowRight"] || estadoTeclas["KeyD"]) { jugador.vx = 5; jugador.direccion = "derecha"; }
    jugador.x += jugador.vx;

    if (jugador.x < 0) jugador.x = 0;
    if (jugador.x + jugador.ancho > canvas.width) jugador.x = canvas.width - jugador.ancho;

    jugador.vy += jugador.gravedad;
    jugador.y += jugador.vy;
    jugador.enSuelo = false;

    // Solo puede pararse sobre los hongos (sin suelo invisible)
    hongosNivel4.forEach(hongo => resolverPlataformaHongo(hongo, false));

    // Si cae fuera de los hongos, pierde 1 vida y reaparece sobre el hongo inicial
    if (jugador.y > canvas.height + 20) {
        jugador.vidas--;
        if (jugador.vidas <= 0) {
            resetearToqueNivel4();
            registrarFinDelJuego(false);
            pantallaActual = "GAME_OVER";
            return;
        }
        invulnerabilidadDragon = 65;
        posicionarDragonEnHongoNivel4();
    }

    // --- 1. ACTUALIZAR ORUGAS ---
    for (let i = orugasNivel4.length - 1; i >= 0; i--) {
        const o = orugasNivel4[i];
        o.x += o.vx;
        if (o.x <= o.limiteX1) { o.x = o.limiteX1; o.vx *= -1; }
        if (o.x + o.ancho >= o.limiteX2) { o.x = o.limiteX2 - o.ancho; o.vx *= -1; }
        o.direccion = o.vx >= 0 ? "derecha" : "izquierda";

        o.timerDisparo--;
        if (o.timerDisparo <= 0) {
            if (proyectilesOruga.length < 2) {
                const centroOrugaX = o.x + o.ancho / 2;
                const centroOrugaY = o.y + o.alto / 2;
                const centroDragonX = jugador.x + jugador.ancho / 2;
                const centroDragonY = jugador.y + jugador.alto / 2;

                const dx = centroDragonX - centroOrugaX;
                const dy = centroDragonY - centroOrugaY;
                const dist = Math.hypot(dx, dy) || 1;
                const velocidadProyectil = 2.4;

                proyectilesOruga.push({
                    x: centroOrugaX,
                    y: centroOrugaY,
                    radio: 7,
                    vx: (dx / dist) * velocidadProyectil,
                    vy: (dy / dist) * velocidadProyectil
                });
            }
            o.timerDisparo = 195 + Math.floor(Math.random() * 65);
        }

        const colisiona = jugador.x < o.x + o.ancho &&
                          jugador.x + jugador.ancho > o.x &&
                          jugador.y < o.y + o.alto &&
                          jugador.y + jugador.alto > o.y;

        if (colisiona) {
            const piesDragon = jugador.y + jugador.alto;
            if (jugador.vy > 0 && piesDragon - jugador.vy <= o.y + 18) {
                o.vida--;
                jugador.vy = -9;
                if (o.vida <= 0) {
                    puntuacionMonedas += 4;
                    orugasNivel4.splice(i, 1);
                }
            } else if (invulnerabilidadDragon === 0) {
                jugador.vidas--;
                invulnerabilidadDragon = 65;
                if (jugador.vidas <= 0) {
                    resetearToqueNivel4();
                    registrarFinDelJuego(false);
                    pantallaActual = "GAME_OVER";
                    return;
                }
            }
        }
    }

    // --- 2. ACTUALIZAR ONDAS DE MARTILLO ---
    orugasNivel4.forEach(o => { o.golpeadoConMartilloActual = false; });

    for (let i = ondasMartillo.length - 1; i >= 0; i--) {
        const onda = ondasMartillo[i];
        onda.vidaUtil--;
        if (onda.vidaUtil <= 0) {
            ondasMartillo.splice(i, 1);
            continue;
        }

        for (let j = orugasNivel4.length - 1; j >= 0; j--) {
            const o = orugasNivel4[j];
            if (!o.golpeadoConMartilloActual &&
                onda.x < o.x + o.ancho && onda.x + onda.ancho > o.x &&
                onda.y < o.y + o.alto && onda.y + onda.alto > o.y) {
                o.vida--;
                o.golpeadoConMartilloActual = true;
                if (o.vida <= 0) {
                    puntuacionMonedas += 4;
                    orugasNivel4.splice(j, 1);
                }
            }
        }

        for (let k = proyectilesOruga.length - 1; k >= 0; k--) {
            const p = proyectilesOruga[k];
            if (p.x + p.radio > onda.x && p.x - p.radio < onda.x + onda.ancho &&
                p.y + p.radio > onda.y && p.y - p.radio < onda.y + onda.alto) {
                proyectilesOruga.splice(k, 1);
            }
        }
    }

    // --- 3. ACTUALIZAR BOLAS DE FUEGO ---
    for (let i = bolasFuegoDragon.length - 1; i >= 0; i--) {
        const b = bolasFuegoDragon[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vidaUtil--;

        if (b.vidaUtil <= 0 || b.x < -20 || b.x > canvas.width + 20 || b.y < -20 || b.y > canvas.height + 20) {
            bolasFuegoDragon.splice(i, 1);
            continue;
        }

        for (let j = orugasNivel4.length - 1; j >= 0; j--) {
            const o = orugasNivel4[j];
            if (b.x + b.radio > o.x && b.x - b.radio < o.x + o.ancho &&
                b.y + b.radio > o.y && b.y - b.radio < o.y + o.alto) {
                o.vida--;
                bolasFuegoDragon.splice(i, 1);
                if (o.vida <= 0) {
                    puntuacionMonedas += 4;
                    orugasNivel4.splice(j, 1);
                }
                break;
            }
        }
    }

    // --- 4. ACTUALIZAR PROYECTILES DE LAS ORUGAS ---
    for (let i = proyectilesOruga.length - 1; i >= 0; i--) {
        const p = proyectilesOruga[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20 || p.x > canvas.width + 20 || p.y < -20 || p.y > canvas.height + 20) {
            proyectilesOruga.splice(i, 1);
            continue;
        }

        if (p.x + p.radio > jugador.x + 8 && p.x - p.radio < jugador.x + jugador.ancho - 8 &&
            p.y + p.radio > jugador.y + 8 && p.y - p.radio < jugador.y + jugador.alto - 8) {
            proyectilesOruga.splice(i, 1);
            if (invulnerabilidadDragon === 0) {
                jugador.vidas--;
                invulnerabilidadDragon = 65;
                if (jugador.vidas <= 0) {
                    resetearToqueNivel4();
                    registrarFinDelJuego(false);
                    pantallaActual = "GAME_OVER";
                    return;
                }
            }
        }
    }

    // --- 5. PORTAL AL NIVEL 5 ---
    if (orugasNivel4.length === 0) {
        if (jugador.x < metaNivel4.x + metaNivel4.ancho &&
            jugador.x + jugador.ancho > metaNivel4.x &&
            jugador.y < metaNivel4.y + metaNivel4.alto &&
            jugador.y + jugador.alto > metaNivel4.y) {
            resetearToqueNivel4();
            iniciarNivel5();
        }
    }
}

function dibujarDragonNivel4() {
    const spriteActual = (timerAnimacionGolpe > 0 && imgDragonGolpe.complete && imgDragonGolpe.naturalWidth > 0)
        ? imgDragonGolpe
        : imgDragon;

    const dibAncho = timerAnimacionGolpe > 0 ? jugador.ancho + 14 : jugador.ancho;
    const dibAlto = timerAnimacionGolpe > 0 ? jugador.alto + 6 : jugador.alto;
    const dibX = jugador.direccion === "izquierda" ? jugador.x - (dibAncho - jugador.ancho) : jugador.x;
    const dibY = jugador.y - (dibAlto - jugador.alto);

    ctx.save();
    if (spriteActual.complete && spriteActual.naturalWidth > 0) {
        if (jugador.direccion === "izquierda") {
            ctx.translate(dibX + dibAncho, dibY);
            ctx.scale(-1, 1);
            ctx.drawImage(spriteActual, 0, 0, dibAncho, dibAlto);
        } else {
            ctx.drawImage(spriteActual, dibX, dibY, dibAncho, dibAlto);
        }
    }
    ctx.restore();
}

function dibujarNivel4() {
    if (imgFondoNivel4.complete && imgFondoNivel4.naturalWidth > 0) {
        ctx.drawImage(imgFondoNivel4, 0, 0, canvas.width, canvas.height);
    }

    hongosNivel4.forEach(h => {
        if (typeof imgHongo !== "undefined" && imgHongo.complete && imgHongo.naturalWidth > 0) {
            ctx.drawImage(imgHongo, h.x, h.y, h.ancho, h.alto);
        }
    });

    if (orugasNivel4.length === 0) {
        if (typeof imgPortal !== "undefined" && imgPortal.complete && imgPortal.naturalWidth > 0) {
            ctx.drawImage(imgPortal, metaNivel4.x, metaNivel4.y, metaNivel4.ancho, metaNivel4.alto);
        } else {
            ctx.fillStyle = "#00FF88";
            ctx.fillRect(metaNivel4.x, metaNivel4.y, metaNivel4.ancho, metaNivel4.alto);
        }
    }

    orugasNivel4.forEach(o => {
        ctx.save();
        if (imgOruga.complete && imgOruga.naturalWidth > 0) {
            if (o.direccion === "izquierda") {
                ctx.translate(o.x + o.ancho, o.y);
                ctx.scale(-1, 1);
                ctx.drawImage(imgOruga, 0, 0, o.ancho, o.alto);
            } else {
                ctx.drawImage(imgOruga, o.x, o.y, o.ancho, o.alto);
            }
        } else {
            ctx.fillStyle = "#55aa33";
            ctx.fillRect(o.x, o.y, o.ancho, o.alto);
        }
        ctx.restore();

        const anchoBarra = o.ancho;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(o.x, o.y - 10, anchoBarra, 6);
        ctx.fillStyle = "#ff4444";
        ctx.fillRect(o.x, o.y - 10, anchoBarra * (o.vida / o.vidaMax), 6);
    });

    ondasMartillo.forEach(onda => {
        ctx.save();
        ctx.fillStyle = "rgba(255, 215, 64, 0.45)";
        ctx.strokeStyle = "#ffaa00";
        ctx.lineWidth = 2;
        ctx.fillRect(onda.x, onda.y, onda.ancho, onda.alto);
        ctx.strokeRect(onda.x, onda.y, onda.ancho, onda.alto);
        ctx.restore();
    });

    bolasFuegoDragon.forEach(b => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radio, 0, Math.PI * 2);
        ctx.fillStyle = "#ff6600";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radio * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = "#ffee55";
        ctx.fill();
        ctx.restore();
    });

    proyectilesOruga.forEach(p => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fillStyle = "#77ff33";
        ctx.fill();
        ctx.strokeStyle = "#1d4d08";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    });

    ctx.save();
    if (invulnerabilidadDragon > 0 && Math.floor(invulnerabilidadDragon / 4) % 2 === 0) {
        ctx.globalAlpha = 0.45;
    }
    dibujarDragonNivel4();
    ctx.restore();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px monospace";
    ctx.fillText("Héroe: " + nombreJugador, 20, 35);
    ctx.fillText("Orugas restantes: " + orugasNivel4.length + " 🐛", 20, 65);
    ctx.fillText("Vidas: " + "❤️".repeat(Math.max(0, jugador.vidas)), 20, 95);
    ctx.fillText("Atacar: F / Enter | Arriba: Arriba+F o tecla U", 20, 125);

    if (orugasNivel4.length === 0) {
        ctx.fillStyle = "#88ff88";
        ctx.fillText("¡Camino despejado! Entra al portal ✨", 20, 155);
    }

    dibujarBotonPausaHUD();
    dibujarControlesTactilesHUD();

    const mostrarBotonTactil = (typeof esDispositivoTactil === "function" ? esDispositivoTactil() : true) &&
                                (typeof cartelNivelActivo === "undefined" || cartelNivelActivo === null);

    if (mostrarBotonTactil) {
        actualizarPosicionBotonAtaqueNivel4();
        ctx.save();
        ctx.fillStyle = touchAtacarActivo ? "rgba(255, 102, 0, 0.7)" : "rgba(180, 50, 0, 0.55)";
        ctx.fillRect(btnTouchAtacar.x, btnTouchAtacar.y, btnTouchAtacar.ancho, btnTouchAtacar.alto);
        ctx.strokeStyle = "#ffaa33";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(btnTouchAtacar.x, btnTouchAtacar.y, btnTouchAtacar.ancho, btnTouchAtacar.alto);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 26px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔨", btnTouchAtacar.x + btnTouchAtacar.ancho / 2, btnTouchAtacar.y + btnTouchAtacar.alto / 2 + 2);
        ctx.restore();
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }
}