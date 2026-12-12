const teclas = {};
let ultimoToqueTiempo = 0;

// Detecta si el entorno es táctil para mostrar los botones en pantalla solo cuando aplica
const esDispositivoTactil = () =>
    ("ontouchstart" in window) ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

// Controles táctiles en pantalla (se reajustan dinámicamente según el canvas)
const btnTouchIzq = { x: 24,  y: 690, ancho: 86, alto: 86 };
const btnTouchDer = { x: 124, y: 690, ancho: 86, alto: 86 };
const btnTouchSal = { x: 636, y: 690, ancho: 90, alto: 90 };

let touchIzqActivo = false;
let touchDerActivo = false;
let touchSalActivo = false;

function resetearControlesTactiles() {
    touchIzqActivo = false;
    touchDerActivo = false;
    touchSalActivo = false;
    teclas["ArrowLeft"] = false;
    teclas["ArrowRight"] = false;
    teclas["ArrowUp"] = false;
    if (typeof resetearToqueNivel4 === "function") {
        resetearToqueNivel4();
    }
}

function actualizarPosicionBotonesTactiles() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC  = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    const esEstrecho = anchoC < 500;
    const tam = esEstrecho ? 68 : 86;
    const tamSal = esEstrecho ? 72 : 90;
    const sep = esEstrecho ? 12 : 14;
    const margenX = esEstrecho ? 16 : 24;
    const margenInferior = esEstrecho ? 18 : 24;

    btnTouchIzq.x = margenX;
    btnTouchIzq.y = altoC - tam - margenInferior;
    btnTouchIzq.ancho = tam;
    btnTouchIzq.alto = tam;

    btnTouchDer.x = margenX + tam + sep;
    btnTouchDer.y = altoC - tam - margenInferior;
    btnTouchDer.ancho = tam;
    btnTouchDer.alto = tam;

    btnTouchSal.x = anchoC - tamSal - margenX;
    btnTouchSal.y = altoC - tamSal - margenInferior;
    btnTouchSal.ancho = tamSal;
    btnTouchSal.alto = tamSal;
}

function esNivelJugable() {
    return pantallaActual === "ESCALADA" ||
           pantallaActual === "RAMA" ||
           pantallaActual === "NIVEL_3" ||
           pantallaActual === "NIVEL_4" ||
           pantallaActual === "NIVEL_5";
}

function hayCartelActivo() {
    return (typeof cartelNivelActivo !== "undefined" && cartelNivelActivo !== null);
}

function ejecutarSaltoSiCorresponde() {
    if (!hayCartelActivo() && esNivelJugable() && typeof jugador !== "undefined" && jugador.enSuelo) {
        jugador.vy = jugador.fuerzaSalto;
        jugador.enSuelo = false;
    }
}

function obtenerCoordenadasCanvas(clienteX, clienteY) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((clienteX - rect.left) / rect.width) * canvas.width,
        y: ((clienteY - rect.top) / rect.height) * canvas.height
    };
}

function dentroDeCaja(px, py, caja) {
    return caja &&
           px >= caja.x && px <= caja.x + caja.ancho &&
           py >= caja.y && py <= caja.y + caja.alto;
}

window.addEventListener("keydown", (e) => {
    if (pantallaActual === "MENU" && typeof inputActivo !== "undefined" && inputActivo) {
        if (e.key === "Backspace") {
            nombreJugador = nombreJugador.slice(0, -1);
        } else if (e.key === "Enter" || e.key === "Escape") {
            inputActivo = false;
        } else if (e.key.length === 1 && nombreJugador.length < 10) {
            if (/[a-zA-Z0-9 ]/.test(e.key)) nombreJugador += e.key.toUpperCase();
        }
        localStorage.setItem("nombreJugador", nombreJugador);
        return;
    }

    if (e.key === "Escape") {
        if (esNivelJugable()) {
            resetearControlesTactiles();
            pantallaJuegoAnterior = pantallaActual;
            tiempoInicioPausa = Date.now();
            pantallaActual = "PAUSA";
            return;
        } else if (pantallaActual === "PAUSA") {
            tiempoInicio += (Date.now() - tiempoInicioPausa);
            pantallaActual = pantallaJuegoAnterior;
            return;
        }
    }

    teclas[e.code] = true;
    if ((e.code === "Space" || e.code === "ArrowUp") && typeof jugador !== "undefined" && jugador.enSuelo) {
        ejecutarSaltoSiCorresponde();
    }
});

window.addEventListener("keyup", (e) => {
    teclas[e.code] = false;
});

window.addEventListener("blur", () => {
    resetearControlesTactiles();
    Object.keys(teclas).forEach(k => { teclas[k] = false; });
});

canvas.addEventListener("mousemove", (e) => {
    const pos = obtenerCoordenadasCanvas(e.clientX, e.clientY);

    if ((pantallaActual === "VESTUARIO" || pantallaActual === "VESTUARIO_EQUIPADO") &&
        typeof manejarHoverVestuario === "function") {
        manejarHoverVestuario(pos.x, pos.y);
    } else if ((pantallaActual === "DORMIR" || pantallaActual === "DRAGON_DURMIENDO") &&
               typeof manejarHoverDormir === "function") {
        manejarHoverDormir(pos.x, pos.y);
    } else if (canvas.style.cursor !== "default") {
        canvas.style.cursor = "default";
    }
});

function actualizarControlesTactilesDesdeToques(touches, dispararSaltoNuevo = false) {
    if (hayCartelActivo() || !esNivelJugable()) {
        resetearControlesTactiles();
        return;
    }

    actualizarPosicionBotonesTactiles();

    let izq = false;
    let der = false;
    let sal = false;

    for (let i = 0; i < touches.length; i++) {
        const pos = obtenerCoordenadasCanvas(touches[i].clientX, touches[i].clientY);
        if (dentroDeCaja(pos.x, pos.y, btnTouchIzq)) izq = true;
        if (dentroDeCaja(pos.x, pos.y, btnTouchDer)) der = true;
        if (dentroDeCaja(pos.x, pos.y, btnTouchSal)) sal = true;
    }

    const saltoRecienIniciado = sal && !touchSalActivo;

    touchIzqActivo = izq;
    touchDerActivo = der;
    touchSalActivo = sal;

    teclas["ArrowLeft"] = izq;
    teclas["ArrowRight"] = der;
    teclas["ArrowUp"] = sal;

    if (pantallaActual === "NIVEL_4" && typeof manejarToqueNivel4 === "function") {
        manejarToqueNivel4(touches, dispararSaltoNuevo);
    }

    if (sal && (dispararSaltoNuevo || saltoRecienIniciado)) {
        ejecutarSaltoSiCorresponde();
    }
}

canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    ultimoToqueTiempo = Date.now();

    if (e.touches.length === 0) return;
    const posPrimero = obtenerCoordenadasCanvas(e.touches[0].clientX, e.touches[0].clientY);

    if (typeof manejarClicCartelTutorial === "function" && manejarClicCartelTutorial(posPrimero.x, posPrimero.y)) {
        resetearControlesTactiles();
        return;
    }

    if (esNivelJugable()) {
        if (typeof botonPausa !== "undefined" && dentroDeCaja(posPrimero.x, posPrimero.y, botonPausa)) {
            resetearControlesTactiles();
            pantallaJuegoAnterior = pantallaActual;
            tiempoInicioPausa = Date.now();
            pantallaActual = "PAUSA";
            return;
        }
        if (pantallaActual === "NIVEL_5" && typeof manejarClicNivel5 === "function") {
            manejarClicNivel5(posPrimero.x, posPrimero.y);
            return;
        }
        actualizarControlesTactilesDesdeToques(e.touches, true);
        return;
    }

    procesarInteraccionClick(posPrimero.x, posPrimero.y);
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
    if (!esNivelJugable()) return;
    e.preventDefault();
    if (pantallaActual === "NIVEL_5") return;
    actualizarControlesTactilesDesdeToques(e.touches, false);
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
    if (!esNivelJugable()) return;
    e.preventDefault();
    if (pantallaActual === "NIVEL_5") return;
    actualizarControlesTactilesDesdeToques(e.touches, false);
}, { passive: false });

canvas.addEventListener("touchcancel", (e) => {
    e.preventDefault();
    resetearControlesTactiles();
}, { passive: false });

window.addEventListener("touchend", (e) => {
    if (e.touches.length === 0) {
        resetearControlesTactiles();
    }
}, { passive: true });

function procesarInteraccionClick(clickX, clickY) {
    if (typeof manejarClicCartelTutorial === "function" && manejarClicCartelTutorial(clickX, clickY)) {
        resetearControlesTactiles();
        return;
    }

    if (pantallaActual === "MENU") {
        if (typeof inputNombreBox !== "undefined" && dentroDeCaja(clickX, clickY, inputNombreBox)) {
            inputActivo = true;
        } else if (typeof inputActivo !== "undefined") {
            inputActivo = false;
        }

        if (typeof botonJugar !== "undefined" && dentroDeCaja(clickX, clickY, botonJugar)) {
            if (typeof inputActivo !== "undefined") inputActivo = false;
            resetearControlesTactiles();
            pantallaActual = "ESCALADA";
            pantallaJuegoAnterior = "ESCALADA";
            jugador.x = 380;
            jugador.y = 1540;
            jugador.vy = 0;
            jugador.vidas = vidasIniciales;
            puntuacionMonedas = 0;
            jugador.direccion = "derecha";
            if (typeof monedas !== "undefined" && Array.isArray(monedas)) {
                monedas.forEach(m => { m.recolectada = false; });
            }
            if (typeof ALTO_MUNDO !== "undefined") {
                camaraY = ALTO_MUNDO - canvas.height;
            }
            tiempoInicio = Date.now();
            if (typeof abrirCartelNivel === "function") abrirCartelNivel(1);
        }

        if (typeof botonVestuario !== "undefined" && dentroDeCaja(clickX, clickY, botonVestuario)) {
            if (typeof inputActivo !== "undefined") inputActivo = false;
            pantallaActual = "VESTUARIO";
        }

        if (typeof botonDormir !== "undefined" && dentroDeCaja(clickX, clickY, botonDormir)) {
            if (typeof inputActivo !== "undefined") inputActivo = false;
            pantallaActual = "DORMIR";
        }

        if (typeof botonTienda !== "undefined" && dentroDeCaja(clickX, clickY, botonTienda)) {
            if (typeof inputActivo !== "undefined") inputActivo = false;
            pantallaActual = "TIENDA";
        }

        if (typeof botonDecorar !== "undefined" && dentroDeCaja(clickX, clickY, botonDecorar)) {
            if (typeof inputActivo !== "undefined") inputActivo = false;
            pantallaActual = "DECORAR";
        }

        if (typeof botonTabla !== "undefined" && dentroDeCaja(clickX, clickY, botonTabla)) {
            pantallaActual = "TOP_SCORES";
        }

        if (typeof botonAjustes !== "undefined" && dentroDeCaja(clickX, clickY, botonAjustes)) {
            pantallaActual = "AJUSTES";
        }
    }
    else if (esNivelJugable()) {
        if (typeof botonPausa !== "undefined" && dentroDeCaja(clickX, clickY, botonPausa)) {
            resetearControlesTactiles();
            pantallaJuegoAnterior = pantallaActual;
            tiempoInicioPausa = Date.now();
            pantallaActual = "PAUSA";
            return;
        }

        if (pantallaActual === "NIVEL_4") {
            if (typeof actualizarPosicionBotonAtaqueNivel4 === "function") {
                actualizarPosicionBotonAtaqueNivel4();
            }
            if (typeof btnTouchAtacar !== "undefined" && dentroDeCaja(clickX, clickY, btnTouchAtacar)) {
                if (typeof dispararFuegoDragon === "function") {
                    dispararFuegoDragon(false);
                }
                return;
            }
        }

        if (pantallaActual === "NIVEL_5" && typeof manejarClicNivel5 === "function") {
            manejarClicNivel5(clickX, clickY);
        }
    }
    else if (pantallaActual === "PAUSA") {
        if (typeof botonReanudar !== "undefined" && dentroDeCaja(clickX, clickY, botonReanudar)) {
            tiempoInicio += (Date.now() - tiempoInicioPausa);
            pantallaActual = pantallaJuegoAnterior;
        }
        if (typeof botonMenuPausa !== "undefined" && dentroDeCaja(clickX, clickY, botonMenuPausa)) {
            resetearControlesTactiles();
            pantallaActual = "MENU";
        }
    }
    else if (pantallaActual === "AJUSTES" && typeof manejarClicsAjustes === "function") {
        manejarClicsAjustes(clickX, clickY);
    }
    else if ((pantallaActual === "VESTUARIO" || pantallaActual === "VESTUARIO_EQUIPADO") &&
             typeof manejarClicsVestuario === "function") {
        manejarClicsVestuario(clickX, clickY);
    }
    else if ((pantallaActual === "DORMIR" || pantallaActual === "DRAGON_DURMIENDO") &&
             typeof manejarClicsDormir === "function") {
        manejarClicsDormir(clickX, clickY);
    }
    else if (pantallaActual === "TOP_SCORES" || pantallaActual === "GAME_OVER") {
        resetearControlesTactiles();
        pantallaActual = "MENU";
    }
    else if (pantallaActual === "TIENDA" && typeof manejarClicsTienda === "function") {
        manejarClicsTienda(clickX, clickY);
    }
    else if (pantallaActual === "DECORAR" && typeof manejarClicsDecorar === "function") {
        manejarClicsDecorar(clickX, clickY);
    }
}

canvas.addEventListener("click", (e) => {
    if (Date.now() - ultimoToqueTiempo < 450) return;
    const pos = obtenerCoordenadasCanvas(e.clientX, e.clientY);
    procesarInteraccionClick(pos.x, pos.y);
});

// --- TABLA DE LOS 5 MEJORES RECORDS CON IMAGEN (PANTALLA COMPLETA) ---
const imgTablaPuntaje = new Image();
imgTablaPuntaje.src = "img/tabla_puntaje.png";

function dibujarTablaPuntajes() {
    if (typeof ctx === "undefined" || !ctx) return;

    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, anchoC, altoC);

    const tablaX = 0;
    const tablaY = 0;
    const tablaAncho = anchoC;
    const tablaAlto = altoC;

    if (imgTablaPuntaje.complete && imgTablaPuntaje.naturalWidth > 0) {
        ctx.drawImage(imgTablaPuntaje, tablaX, tablaY, tablaAncho, tablaAlto);
    } else {
        ctx.fillStyle = "#1f1a17";
        ctx.fillRect(tablaX, tablaY, tablaAncho, tablaAlto);
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 4;
        ctx.strokeRect(tablaX + 10, tablaY + 10, tablaAncho - 20, tablaAlto - 20);
    }

    const inicioFilasY = tablaAlto * 0.375;
    const separacionFilaY = tablaAlto * 0.088;

    const colJugadorX = tablaAncho * 0.39;
    const colMonedasX = tablaAncho * 0.61;
    const colTiempoX  = tablaAncho * 0.80;

    ctx.font = "bold 20px monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    const registros = (typeof listaRecords !== "undefined" && Array.isArray(listaRecords))
        ? listaRecords.slice(0, 5)
        : [];

    for (let i = 0; i < 5; i++) {
        const yFila = inicioFilasY + i * separacionFilaY;
        const item = registros[i];

        if (i === 0) ctx.fillStyle = "#ffd700";
        else if (i === 1) ctx.fillStyle = "#e0e6ed";
        else if (i === 2) ctx.fillStyle = "#cd7f32";
        else ctx.fillStyle = "#f5f5f5";

        if (item) {
            const tiempoTexto = item.victoria === false
                ? "Murió 💀"
                : (item.tiempo !== undefined && item.tiempo !== null && item.tiempo < 9999
                    ? `${Number(item.tiempo).toFixed(2)}s`
                    : "---");

            ctx.fillText(String(item.nombre || "---").toUpperCase(), colJugadorX, yFila);
            ctx.fillText(`${item.monedas ?? 0}`, colMonedasX, yFila);
            ctx.fillText(tiempoTexto, colTiempoX, yFila);
        } else {
            ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
            ctx.fillText("---", colJugadorX, yFila);
            ctx.fillText("-", colMonedasX, yFila);
            ctx.fillText("-", colTiempoX, yFila);
        }
    }

    ctx.fillStyle = "#cccccc";
    ctx.font = "bold 16px monospace";
    ctx.fillText("Haz clic en cualquier lado para regresar", anchoC / 2, altoC - 22);

    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function dibujarBotonPausaHUD() {
    const tam = 64;
    const x = canvas.width - tam - 20;
    const y = 20;

    if (typeof botonPausa !== "undefined") {
        botonPausa.x = x;
        botonPausa.y = y;
        botonPausa.ancho = tam;
        botonPausa.alto = tam;
    }

    if (typeof btnImgPausa !== "undefined" && btnImgPausa.complete && btnImgPausa.naturalWidth > 0) {
        ctx.drawImage(btnImgPausa, x, y, tam, tam);
    } else {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(x, y, tam, tam);
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, tam, tam);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⏸", x + tam / 2, y + tam / 2 + 1);
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }
}

function dibujarControlesTactilesHUD() {
    if (!esDispositivoTactil() || hayCartelActivo()) return;

    actualizarPosicionBotonesTactiles();

    const botones = [
        { caja: btnTouchIzq, label: "◀", activa: touchIzqActivo },
        { caja: btnTouchDer, label: "▶", activa: touchDerActivo },
        { caja: btnTouchSal, label: "▲", activa: touchSalActivo }
    ];

    ctx.save();
    botones.forEach(b => {
        ctx.fillStyle = b.activa ? "rgba(212, 175, 55, 0.55)" : "rgba(0, 0, 0, 0.42)";
        ctx.fillRect(b.caja.x, b.caja.y, b.caja.ancho, b.caja.alto);
        ctx.strokeStyle = b.activa ? "#ffcc00" : "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.caja.x, b.caja.y, b.caja.ancho, b.caja.alto);

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.font = "bold 28px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.label, b.caja.x + b.caja.ancho / 2, b.caja.y + b.caja.alto / 2 + 2);
    });
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (pantallaActual === "MENU") {
        if (typeof imgMenu !== "undefined" && imgMenu.complete) {
            ctx.drawImage(imgMenu, 0, 0, canvas.width, canvas.height);
        }

        if (typeof inputNombreBox !== "undefined") {
            ctx.fillStyle = "#DEC714";
            ctx.shadowColor = "#000000";
            ctx.shadowBlur = 6;
            ctx.font = "15px monospace";
            ctx.textAlign = "left";
            ctx.fillText("NOMBRE DEL PERSONAJE:", inputNombreBox.x, inputNombreBox.y - 6);

            if (typeof btnImgNombre !== "undefined" && btnImgNombre.complete && btnImgNombre.naturalWidth > 0) {
                ctx.drawImage(btnImgNombre, inputNombreBox.x, inputNombreBox.y, inputNombreBox.ancho, inputNombreBox.alto);
            } else {
                ctx.fillStyle = "rgba(42, 26, 14, 0.85)";
                ctx.fillRect(inputNombreBox.x, inputNombreBox.y, inputNombreBox.ancho, inputNombreBox.alto);
            }

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px monospace";
            ctx.textAlign = "center";
            if (typeof timerCursor !== "undefined") timerCursor++;
            let cursor = (typeof inputActivo !== "undefined" && inputActivo && typeof timerCursor !== "undefined" && Math.floor(timerCursor / 30) % 2 === 0) ? "|" : "";
            ctx.fillText((typeof nombreJugador !== "undefined" ? nombreJugador : "") + cursor, inputNombreBox.x + inputNombreBox.ancho / 2, inputNombreBox.y + 26);
        }

        if (typeof botonJugar !== "undefined" && typeof btnImgAventura !== "undefined" && btnImgAventura.complete && btnImgAventura.naturalWidth > 0) ctx.drawImage(btnImgAventura, botonJugar.x, botonJugar.y, botonJugar.ancho, botonJugar.alto);
        if (typeof botonTabla !== "undefined" && typeof btnImgPuntuacion !== "undefined" && btnImgPuntuacion.complete && btnImgPuntuacion.naturalWidth > 0) ctx.drawImage(btnImgPuntuacion, botonTabla.x, botonTabla.y, botonTabla.ancho, botonTabla.alto);
        if (typeof botonVestuario !== "undefined" && typeof btnImgVestuario !== "undefined" && btnImgVestuario.complete && btnImgVestuario.naturalWidth > 0) ctx.drawImage(btnImgVestuario, botonVestuario.x, botonVestuario.y, botonVestuario.ancho, botonVestuario.alto);
        if (typeof botonTienda !== "undefined" && typeof btnImgTienda !== "undefined" && btnImgTienda.complete && btnImgTienda.naturalWidth > 0) ctx.drawImage(btnImgTienda, botonTienda.x, botonTienda.y, botonTienda.ancho, botonTienda.alto);
        if (typeof botonDecorar !== "undefined" && typeof btnImgDecorar !== "undefined" && btnImgDecorar.complete && btnImgDecorar.naturalWidth > 0) ctx.drawImage(btnImgDecorar, botonDecorar.x, botonDecorar.y, botonDecorar.ancho, botonDecorar.alto);
        if (typeof botonAjustes !== "undefined" && typeof btnImgAjustes !== "undefined" && btnImgAjustes.complete && btnImgAjustes.naturalWidth > 0) ctx.drawImage(btnImgAjustes, botonAjustes.x, botonAjustes.y, botonAjustes.ancho, botonAjustes.alto);
        if (typeof botonDormir !== "undefined" && typeof btnImgDormir !== "undefined" && btnImgDormir.complete && btnImgDormir.naturalWidth > 0) ctx.drawImage(btnImgDormir, botonDormir.x, botonDormir.y, botonDormir.ancho, botonDormir.alto);

        ctx.textAlign = "left";
    }
    else if (pantallaActual === "TOP_SCORES") {
        dibujarTablaPuntajes();
    }
    else if (pantallaActual === "ESCALADA") {
        ctx.save();
        ctx.translate(0, -camaraY);
        if (typeof imgEscalada !== "undefined" && imgEscalada.complete) ctx.drawImage(imgEscalada, 0, 0, canvas.width, ALTO_MUNDO);
        if (typeof imgPortal !== "undefined" && imgPortal.complete && imgPortal.naturalWidth > 0) {
            ctx.drawImage(imgPortal, metaEscalada.x, metaEscalada.y, metaEscalada.ancho, metaEscalada.alto);
        } else if (typeof metaEscalada !== "undefined") {
            ctx.fillStyle = "#00FF88";
            ctx.fillRect(metaEscalada.x, metaEscalada.y, metaEscalada.ancho, metaEscalada.alto);
        }
        if (typeof hongos !== "undefined") hongos.forEach(h => { if (imgHongo.complete) ctx.drawImage(imgHongo, h.x, h.y, h.ancho, h.alto); });
        if (typeof monedas !== "undefined") {
            monedas.forEach(m => {
                if (!m.recolectada) {
                    if (imgMoneda.complete) ctx.drawImage(imgMoneda, m.x, m.y, m.ancho, m.alto);
                    if (m.tipo === "platino") { ctx.fillStyle = "rgba(0, 220, 255, 0.3)"; ctx.fillRect(m.x - 2, m.y - 2, m.ancho + 4, m.alto + 4); }
                }
            });
        }
        dibujarJugador();
        ctx.restore();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 18px monospace";
        ctx.fillText("Héroe: " + nombreJugador, 20, 35);
        ctx.fillText("Monedas: " + puntuacionMonedas + " 🪙", 20, 65);
        ctx.fillText("Vidas: " + "❤️".repeat(Math.max(0, jugador.vidas)), 20, 95);
        ctx.fillText("Tiempo: " + tiempoTranscurrido + "s ⏱️", 20, 125);

        dibujarBotonPausaHUD();
        dibujarControlesTactilesHUD();
    }
    else if (pantallaActual === "RAMA") {
        ctx.save();
        ctx.translate(-camaraX, 0);
        for (let i = 0; i < ANCHO_MUNDO_RAMA; i += canvas.width) {
            if (typeof imgRama !== "undefined" && imgRama.complete) ctx.drawImage(imgRama, i, 0, canvas.width, canvas.height);
        }
        if (typeof hongosNivel2 !== "undefined") hongosNivel2.forEach(h => { if (imgHongo.complete) ctx.drawImage(imgHongo, h.x, h.y, h.ancho, h.alto); });
        if (typeof imgPortal !== "undefined" && imgPortal.complete && imgPortal.naturalWidth > 0) {
            ctx.drawImage(imgPortal, metaRama.x, metaRama.y, metaRama.ancho, metaRama.alto);
        }

        if (typeof monedasNivel2 !== "undefined") {
            monedasNivel2.forEach(m => {
                if (!m.recolectada) {
                    if (imgMoneda.complete) ctx.drawImage(imgMoneda, m.x, m.y, m.ancho, m.alto);
                    if (m.tipo === "platino") { ctx.fillStyle = "rgba(0, 220, 255, 0.3)"; ctx.fillRect(m.x - 2, m.y - 2, m.ancho + 4, m.alto + 4); }
                }
            });
        }

        if (typeof piedras !== "undefined") piedras.forEach(p => { if (imgPiedra.complete) ctx.drawImage(imgPiedra, p.x, p.y, p.ancho, p.alto); });
        dibujarJugador();
        if (typeof hojasDecorativas !== "undefined") {
            ctx.fillStyle = "#47761e";
            hojasDecorativas.forEach(h => { ctx.beginPath(); ctx.arc(h.x, h.y, h.radio, 0, Math.PI * 2); ctx.fill(); });
        }
        ctx.restore();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 18px monospace";
        ctx.fillText("Héroe: " + nombreJugador, 20, 35);
        ctx.fillText("Monedas: " + puntuacionMonedas + " 🪙", 20, 65);
        ctx.fillText("Vidas: " + "❤️".repeat(Math.max(0, jugador.vidas)), 20, 95);
        ctx.fillText("Tiempo: " + tiempoTranscurrido + "s ⏱️", 20, 125);

        dibujarBotonPausaHUD();
        dibujarControlesTactilesHUD();
    }
    else if (pantallaActual === "NIVEL_3") {
        if (typeof imgFondoManzanas !== "undefined" && imgFondoManzanas.complete) {
            ctx.drawImage(imgFondoManzanas, 0, 0, canvas.width, canvas.height);
        }

        if (typeof hongosNivel3 !== "undefined") {
            hongosNivel3.forEach(h => {
                if (typeof imgHongo !== "undefined" && imgHongo.complete && imgHongo.naturalWidth > 0) {
                    ctx.drawImage(imgHongo, h.x, h.y, h.ancho, h.alto);
                }
            });
        }

        if (typeof manzanasJuego !== "undefined") {
            manzanasJuego.forEach(m => {
                const parpadeando = m.vidaUtil < 40 && Math.floor(m.vidaUtil / 4) % 2 === 0;
                ctx.save();
                if (parpadeando) ctx.globalAlpha = 0.45;

                if (m.tipo === "bomba") {
                    if (typeof imgBomba !== "undefined" && imgBomba.complete && imgBomba.naturalWidth > 0) {
                        ctx.drawImage(imgBomba, m.x, m.y, m.ancho, m.alto);
                    } else {
                        ctx.fillStyle = "#333"; ctx.fillRect(m.x, m.y, m.ancho, m.alto);
                    }
                } else {
                    if (typeof imgManzanaDorada !== "undefined" && imgManzanaDorada.complete && imgManzanaDorada.naturalWidth > 0) {
                        ctx.drawImage(imgManzanaDorada, m.x, m.y, m.ancho, m.alto);
                    } else {
                        ctx.fillStyle = "#ffd700"; ctx.fillRect(m.x, m.y, m.ancho, m.alto);
                    }
                }
                ctx.restore();
            });
        }

        dibujarJugador();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 18px monospace";
        ctx.fillText("Héroe: " + nombreJugador, 20, 35);
        ctx.fillText("Manzanas: " + manzanasRecolectadasNivel3 + " 🍎", 20, 65);
        ctx.fillText("Vidas: " + "❤️".repeat(Math.max(0, jugador.vidas)), 20, 95);
        ctx.fillText("Tiempo restante: " + Math.max(0, (tiempoLimiteMinijuego - parseFloat(tiempoTranscurrido))).toFixed(1) + "s ⏱️", 20, 125);

        if (typeof portalNivel3Activo !== "undefined" && portalNivel3Activo) {
            if (typeof imgPortal !== "undefined" && imgPortal.complete && imgPortal.naturalWidth > 0) {
                ctx.drawImage(imgPortal, metaNivel3.x, metaNivel3.y, metaNivel3.ancho, metaNivel3.alto);
            } else {
                ctx.fillStyle = "#00FF88";
                ctx.fillRect(metaNivel3.x, metaNivel3.y, metaNivel3.ancho, metaNivel3.alto);
            }
            ctx.fillStyle = "#88ff88";
            ctx.font = "bold 16px monospace";
            ctx.fillText("¡Portal abierto! Entra al portal ✨", 20, 155);
        }

        dibujarBotonPausaHUD();
        dibujarControlesTactilesHUD();
    }
    else if (pantallaActual === "PAUSA") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 36px monospace";
        ctx.textAlign = "center";
        ctx.fillText("JUEGO PAUSADO", canvas.width / 2, 180);

        if (typeof botonReanudar !== "undefined") {
            ctx.fillStyle = "#5c3a21";
            ctx.fillRect(botonReanudar.x, botonReanudar.y, botonReanudar.ancho, botonReanudar.alto);
            ctx.strokeStyle = "#d4af37";
            ctx.lineWidth = 3;
            ctx.strokeRect(botonReanudar.x, botonReanudar.y, botonReanudar.ancho, botonReanudar.alto);
            ctx.fillStyle = "#fff";
            ctx.font = "bold 16px monospace";
            ctx.fillText("▶ REANUDAR", botonReanudar.x + botonReanudar.ancho / 2, botonReanudar.y + 31);
        }

        if (typeof botonMenuPausa !== "undefined") {
            ctx.fillStyle = "#5c3a21";
            ctx.fillRect(botonMenuPausa.x, botonMenuPausa.y, botonMenuPausa.ancho, botonMenuPausa.alto);
            ctx.strokeStyle = "#d4af37";
            ctx.lineWidth = 3;
            ctx.strokeRect(botonMenuPausa.x, botonMenuPausa.y, botonMenuPausa.ancho, botonMenuPausa.alto);
            ctx.fillStyle = "#fff";
            ctx.fillText("🏠 MENÚ PRINCIPAL", botonMenuPausa.x + botonMenuPausa.ancho / 2, botonMenuPausa.y + 31);
        }

        ctx.textAlign = "left";
    }
    else if (pantallaActual === "AJUSTES" && typeof dibujarPantallaAjustes === "function") {
        dibujarPantallaAjustes();
    }
    else if (pantallaActual === "VESTUARIO" && typeof dibujarPantallaVestuario === "function") {
        dibujarPantallaVestuario();
    }
    else if (pantallaActual === "VESTUARIO_EQUIPADO" && typeof dibujarPantallaVestuarioEquipado === "function") {
        dibujarPantallaVestuarioEquipado();
    }
    else if (pantallaActual === "DORMIR" && typeof dibujarPantallaDormir === "function") {
        dibujarPantallaDormir();
    }
    else if (pantallaActual === "DRAGON_DURMIENDO" && typeof dibujarPantallaDragonDurmiendo === "function") {
        dibujarPantallaDragonDurmiendo();
    }
    else if (pantallaActual === "NIVEL_4" && typeof dibujarNivel4 === "function") {
        dibujarNivel4();
    }
    else if (pantallaActual === "NIVEL_5" && typeof dibujarNivel5 === "function") {
        dibujarNivel5();
    }
    else if (pantallaActual === "TIENDA" && typeof dibujarPantallaTienda === "function") {
        dibujarPantallaTienda();
    }
    else if (pantallaActual === "DECORAR" && typeof dibujarPantallaDecorar === "function") {
        dibujarPantallaDecorar();
    }
    else if (pantallaActual === "GAME_OVER") {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ff2222";
        ctx.font = "bold 40px monospace";
        ctx.fillText("GAME OVER", 280, 240);
        ctx.fillStyle = "#fff";
        ctx.font = "18px monospace";
        ctx.fillText("Puntuación final de " + nombreJugador + ": " + puntuacionMonedas + " 🪙", 220, 310);
        ctx.fillText("Tiempo registrado: " + tiempoTranscurrido + " segundos", 220, 350);
        ctx.fillStyle = "#888";
        ctx.fillText("Haz clic para volver al Menú", 240, 420);
    }

    if (typeof dibujarCartelTutorialSiActivo === "function") {
        dibujarCartelTutorialSiActivo();
    }
}

function dibujarJugador() {
    ctx.save();
    if (typeof imgDragon !== "undefined" && imgDragon.complete) {
        if (jugador.direccion === "izquierda") {
            ctx.translate(jugador.x + jugador.ancho, jugador.y);
            ctx.scale(-1, 1);
            ctx.drawImage(imgDragon, 0, 0, jugador.ancho, jugador.alto);
        } else {
            ctx.drawImage(imgDragon, jugador.x, jugador.y, jugador.ancho, jugador.alto);
        }
    }
    ctx.restore();
}

function buclePrincipal() {
    if (esNivelJugable() && typeof actualizarFisicasJuego === "function") {
        actualizarFisicasJuego(teclas);
    }
    dibujar();
    requestAnimationFrame(buclePrincipal);
}

buclePrincipal();