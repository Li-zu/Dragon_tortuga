// --- PANTALLA DE AJUSTES Y EXTRAS (PANTALLA COMPLETA) ---
const imgAjustesExtras = new Image();
imgAjustesExtras.src = "img/ajustes_extras.png";

if (typeof window.volumenAjustes === "undefined") {
    window.volumenAjustes = 80;
}
if (typeof window.brilloAjustes === "undefined") {
    window.brilloAjustes = 50;
}

function obtenerLayoutAjustesExtras() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    // Ocupa todo el ancho y alto del canvas
    const panelX = 0;
    const panelY = 0;
    const panelAncho = anchoC;
    const panelAlto = altoC;

    const btnAncho = panelAncho * 0.11;
    const btnAlto = panelAlto * 0.085;

    return {
        anchoC,
        altoC,
        panelX,
        panelY,
        panelAncho,
        panelAlto,
        volMenos: { x: panelX + panelAncho * 0.37, y: panelY + panelAlto * 0.36, ancho: btnAncho, alto: btnAlto },
        volMas:   { x: panelX + panelAncho * 0.62, y: panelY + panelAlto * 0.36, ancho: btnAncho, alto: btnAlto },
        briMenos: { x: panelX + panelAncho * 0.37, y: panelY + panelAlto * 0.51, ancho: btnAncho, alto: btnAlto },
        briMas:   { x: panelX + panelAncho * 0.62, y: panelY + panelAlto * 0.51, ancho: btnAncho, alto: btnAlto },
        guardar:  { x: panelX + panelAncho * 0.32, y: panelY + panelAlto * 0.68, ancho: panelAncho * 0.36, alto: panelAlto * 0.095 }
    };
}

function aplicarBrilloAjustes() {
    if (typeof canvas !== "undefined" && canvas && canvas.style) {
        const factor = Math.max(0.2, Math.min(1.5, window.brilloAjustes / 50));
        canvas.style.filter = `brightness(${factor})`;
    }
}

function centroHuecoX(cajaIzq, cajaDer) {
    const inicio = cajaIzq.x + cajaIzq.ancho;
    const fin = cajaDer.x;
    return inicio + (fin - inicio) / 2;
}

function dibujarPantallaAjustes() {
    if (typeof ctx === "undefined" || !ctx) return;

    const l = obtenerLayoutAjustesExtras();

    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, l.anchoC, l.altoC);

    if (imgAjustesExtras.complete && imgAjustesExtras.naturalWidth > 0) {
        ctx.drawImage(imgAjustesExtras, l.panelX, l.panelY, l.panelAncho, l.panelAlto);
    } else {
        ctx.fillStyle = "#24160c";
        ctx.fillRect(l.panelX, l.panelY, l.panelAncho, l.panelAlto);
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 4;
        ctx.strokeRect(l.panelX + 10, l.panelY + 10, l.panelAncho - 20, l.panelAlto - 20);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(window.volumenAjustes + "%", centroHuecoX(l.volMenos, l.volMas), l.volMenos.y + l.volMenos.alto / 2);
    ctx.fillText(window.brilloAjustes + "%",  centroHuecoX(l.briMenos, l.briMas), l.briMenos.y + l.briMenos.alto / 2);

    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function manejarClicsAjustes(clickX, clickY) {
    const l = obtenerLayoutAjustesExtras();

    const dentro = (c) =>
        clickX >= c.x && clickX <= c.x + c.ancho &&
        clickY >= c.y && clickY <= c.y + c.alto;

    if (dentro(l.volMenos)) {
        window.volumenAjustes = Math.max(0, window.volumenAjustes - 10);
        return;
    }
    if (dentro(l.volMas)) {
        window.volumenAjustes = Math.min(100, window.volumenAjustes + 10);
        return;
    }
    if (dentro(l.briMenos)) {
        window.brilloAjustes = Math.max(10, window.brilloAjustes - 10);
        aplicarBrilloAjustes();
        return;
    }
    if (dentro(l.briMas)) {
        window.brilloAjustes = Math.min(100, window.brilloAjustes + 10);
        aplicarBrilloAjustes();
        return;
    }
    if (dentro(l.guardar)) {
        try {
            localStorage.setItem("volumenAjustes", String(window.volumenAjustes));
            localStorage.setItem("brilloAjustes", String(window.brilloAjustes));
        } catch (err) {}
        aplicarBrilloAjustes();
        pantallaActual = "MENU";
    }
}