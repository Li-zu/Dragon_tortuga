// --- MERCADER MEDIEVAL (tienda.js) ---
const imgFondoTienda = new Image();
imgFondoTienda.src = "img/Tienda medieval pixel art con interfaz de inventario.png";

// Estado persistente de mejoras y adornos comprados
window.mejorasCompradas = JSON.parse(localStorage.getItem("mejorasCompradas") || "{}");
window.adornosComprados = JSON.parse(localStorage.getItem("adornosComprados") || '{"estandarte":true,"antorcha":true}');

const CATALOGO_TIENDA = [
    // Página 0: Mejoras jugables
    [
        { id: "vidaExtra",   categoria: "mejora", nombre: "Corazón Rubí",   precio: 15, desc: "+1 Vida inicial en la aventura", icono: "❤️" },
        { id: "saltoAlto",   categoria: "mejora", nombre: "Botas Aladas",   precio: 20, desc: "Impulso de salto mejorado",      icono: "👢" },
        { id: "imanMonedas", categoria: "mejora", nombre: "Imán Dorado",    precio: 25, desc: "Atrae monedas cercanas",         icono: "🧲" },
        { id: "tiempoExtra", categoria: "mejora", nombre: "Reloj Arcano",   precio: 18, desc: "+10s en minijuego de manzanas",  icono: "⏳" },
        { id: "escudoMagico",categoria: "mejora", nombre: "Escudo Escama",  precio: 30, desc: "Bloquea el primer impacto",      icono: "🛡️" }
    ],
    // Página 1: Adornos para el Castillo
    [
        { id: "estandarte",  categoria: "adorno", nombre: "Estandarte",     precio: 10, desc: "Bandera real para los muros",    icono: "🚩" },
        { id: "antorcha",    categoria: "adorno", nombre: "Fuego Azul",     precio: 12, desc: "Antorchas mágicas en columnas",  icono: "🔥" },
        { id: "cofre",       categoria: "adorno", nombre: "Cofre Real",     precio: 22, desc: "Cofre lleno de oro en el salón", icono: "🧰" },
        { id: "alfombra",    categoria: "adorno", nombre: "Alfombra Oro",   precio: 16, desc: "Tapete imperial en el centro",   icono: "🟥" },
        { id: "cristal",     categoria: "adorno", nombre: "Orbe de Maná",   precio: 28, desc: "Cristal flotante iluminado",     icono: "🔮" }
    ]
];

let paginaTienda = 0;
let slotSeleccionadoTienda = 0;
let feedbackTienda = "Selecciona una casilla del mostrador para ver detalles";

function obtenerGeometriaTienda() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    // Las 5 casillas del mostrador de la imagen
    const slotW = 86;
    const slotH = 86;
    const gap = 16;
    const totalW = 5 * slotW + 4 * gap;
    const inicioX = (anchoC - totalW) / 2;
    const slotY = altoC * 0.505;

    const slots = [];
    for (let i = 0; i < 5; i++) {
        slots.push({
            index: i,
            x: inicioX + i * (slotW + gap),
            y: slotY,
            ancho: slotW,
            alto: slotH
        });
    }

    const flechaIzq = { x: inicioX - 58, y: slotY + 14, ancho: 46, alto: 58 };
    const flechaDer = { x: inicioX + totalW + 12, y: slotY + 14, ancho: 46, alto: 58 };

    const botonComprar = { x: anchoC / 2 - 235, y: altoC - 115, ancho: 220, alto: 48 };
    const botonMenu    = { x: anchoC / 2 + 15,  y: altoC - 115, ancho: 220, alto: 48 };

    return { anchoC, altoC, slots, flechaIzq, flechaDer, botonComprar, botonMenu };
}

function estaCompradoItem(item) {
    if (item.categoria === "mejora") return !!window.mejorasCompradas[item.id];
    return !!window.adornosComprados[item.id];
}

function dibujarPantallaTienda() {
    if (typeof ctx === "undefined" || !ctx) return;
    const g = obtenerGeometriaTienda();
    const monedasActuales = (typeof puntuacionMonedas !== "undefined") ? puntuacionMonedas : 0;
    const listaActual = CATALOGO_TIENDA[paginaTienda];
    const itemActivo = listaActual[slotSeleccionadoTienda];

    ctx.save();
    ctx.fillStyle = "#0d0a08";
    ctx.fillRect(0, 0, g.anchoC, g.altoC);

    if (imgFondoTienda.complete && imgFondoTienda.naturalWidth > 0) {
        ctx.drawImage(imgFondoTienda, 0, 0, g.anchoC, g.altoC);
    }

    // Cabecera superior limpia
    ctx.fillStyle = "rgba(18, 12, 8, 0.86)";
    ctx.fillRect(g.anchoC / 2 - 270, 22, 540, 74);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(g.anchoC / 2 - 270, 22, 540, 74);

    ctx.fillStyle = "#ffcc00";
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText(paginaTienda === 0 ? "MERCADER: MEJORAS" : "MERCADER: ADORNOS", g.anchoC / 2, 52);

    ctx.fillStyle = "#ffe680";
    ctx.font = "bold 16px monospace";
    ctx.fillText("Tus monedas: " + monedasActuales + " 🪙  |  Página " + (paginaTienda + 1) + "/2", g.anchoC / 2, 80);

    // Dibuja los 5 ítems dentro de las 5 ranuras de la imagen
    g.slots.forEach((slot, i) => {
        const item = listaActual[i];
        const comprado = estaCompradoItem(item);
        const seleccionado = (i === slotSeleccionadoTienda);

        if (seleccionado) {
            ctx.strokeStyle = "#ffcc00";
            ctx.lineWidth = 3.5;
            ctx.strokeRect(slot.x - 3, slot.y - 3, slot.ancho + 6, slot.alto + 6);
        }

        // Icono centrado en la ranura
        ctx.font = "38px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.icono, slot.x + slot.ancho / 2, slot.y + slot.alto / 2 - 6);

        // Etiqueta inferior dentro de la ranura
        ctx.font = "bold 12px monospace";
        ctx.fillStyle = comprado ? "#66ff99" : "#ffd700";
        ctx.fillText(comprado ? "LISTO ✓" : item.precio + "🪙", slot.x + slot.ancho / 2, slot.y + slot.alto - 12);
    });

    // Panel inferior con descripción del ítem seleccionado
    ctx.fillStyle = "rgba(20, 14, 9, 0.92)";
    ctx.fillRect(g.anchoC / 2 - 290, g.altoC - 215, 580, 82);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2;
    ctx.strokeRect(g.anchoC / 2 - 290, g.altoC - 215, 580, 82);

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffcc00";
    ctx.font = "bold 18px monospace";
    ctx.fillText(itemActivo.icono + " " + itemActivo.nombre.toUpperCase(), g.anchoC / 2, g.altoC - 185);

    ctx.fillStyle = "#f2e6d0";
    ctx.font = "14px monospace";
    ctx.fillText(itemActivo.desc, g.anchoC / 2, g.altoC - 160);

    ctx.fillStyle = "#88ffaa";
    ctx.font = "bold 12px monospace";
    ctx.fillText(feedbackTienda, g.anchoC / 2, g.altoC - 140);

    // Botón Comprar
    const yaLoTiene = estaCompradoItem(itemActivo);
    ctx.fillStyle = yaLoTiene ? "#2a4a2a" : (monedasActuales >= itemActivo.precio ? "#6b4418" : "#3a2a24");
    ctx.fillRect(g.botonComprar.x, g.botonComprar.y, g.botonComprar.ancho, g.botonComprar.alto);
    ctx.strokeStyle = yaLoTiene ? "#66ff99" : "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(g.botonComprar.x, g.botonComprar.y, g.botonComprar.ancho, g.botonComprar.alto);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px monospace";
    ctx.textBaseline = "middle";
    ctx.fillText(yaLoTiene ? "✔ ADQUIRIDO" : "COMPRAR (" + itemActivo.precio + " 🪙)", g.botonComprar.x + g.botonComprar.ancho / 2, g.botonComprar.y + g.botonComprar.alto / 2);

    // Botón Menú Principal
    ctx.fillStyle = "#3b2312";
    ctx.fillRect(g.botonMenu.x, g.botonMenu.y, g.botonMenu.ancho, g.botonMenu.alto);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(g.botonMenu.x, g.botonMenu.y, g.botonMenu.ancho, g.botonMenu.alto);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("🏠 MENÚ PRINCIPAL", g.botonMenu.x + g.botonMenu.ancho / 2, g.botonMenu.y + g.botonMenu.alto / 2);

    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function manejarClicsTienda(clickX, clickY) {
    const g = obtenerGeometriaTienda();

    // Clic en flechas laterales de la imagen
    if (clickX >= g.flechaIzq.x && clickX <= g.flechaIzq.x + g.flechaIzq.ancho &&
        clickY >= g.flechaIzq.y && clickY <= g.flechaIzq.y + g.flechaIzq.alto) {
        paginaTienda = (paginaTienda + 1) % CATALOGO_TIENDA.length;
        slotSeleccionadoTienda = 0;
        return;
    }
    if (clickX >= g.flechaDer.x && clickX <= g.flechaDer.x + g.flechaDer.ancho &&
        clickY >= g.flechaDer.y && clickY <= g.flechaDer.y + g.flechaDer.alto) {
        paginaTienda = (paginaTienda + 1) % CATALOGO_TIENDA.length;
        slotSeleccionadoTienda = 0;
        return;
    }

    // Clic en alguna de las 5 casillas
    for (let i = 0; i < g.slots.length; i++) {
        const s = g.slots[i];
        if (clickX >= s.x && clickX <= s.x + s.ancho &&
            clickY >= s.y && clickY <= s.y + s.alto) {
            slotSeleccionadoTienda = i;
            const item = CATALOGO_TIENDA[paginaTienda][i];
            feedbackTienda = item.nombre + ": " + item.desc;
            return;
        }
    }

    // Clic en Comprar
    const bc = g.botonComprar;
    if (clickX >= bc.x && clickX <= bc.x + bc.ancho &&
        clickY >= bc.y && clickY <= bc.y + bc.alto) {
        const item = CATALOGO_TIENDA[paginaTienda][slotSeleccionadoTienda];
        if (estaCompradoItem(item)) {
            feedbackTienda = "Ya tienes " + item.nombre + " desbloqueado";
            return;
        }
        const monedasActuales = (typeof puntuacionMonedas !== "undefined") ? puntuacionMonedas : 0;
        if (monedasActuales >= item.precio) {
            if (typeof puntuacionMonedas !== "undefined") puntuacionMonedas -= item.precio;
            if (item.categoria === "mejora") {
                window.mejorasCompradas[item.id] = true;
                localStorage.setItem("mejorasCompradas", JSON.stringify(window.mejorasCompradas));
                feedbackTienda = "¡" + item.nombre + " activado para tus partidas!";
            } else {
                window.adornosComprados[item.id] = true;
                localStorage.setItem("adornosComprados", JSON.stringify(window.adornosComprados));
                feedbackTienda = "¡" + item.nombre + " enviado a Decorar Castillo!";
            }
        } else {
            feedbackTienda = "Necesitas " + item.precio + " monedas para " + item.nombre;
        }
        return;
    }

    // Clic en Menú Principal
    const bm = g.botonMenu;
    if (clickX >= bm.x && clickX <= bm.x + bm.ancho &&
        clickY >= bm.y && clickY <= bm.y + bm.alto) {
        pantallaActual = "MENU";
    }
}