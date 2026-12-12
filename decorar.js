// --- DECORAR CASTILLO (decorar.js) ---
// Usa el salón del castillo del menú principal, sin dibujar al dragón
const imgSalonCastillo = new Image();
imgSalonCastillo.src = "img/fondos/fondo_menu_principal.jpg";

window.decoracionActivaCastillo = JSON.parse(localStorage.getItem("decoracionActivaCastillo") || JSON.stringify({
    estandarte: true,
    antorcha: true,
    cofre: false,
    alfombra: true,
    cristal: false
}));

const ADORNOS_CASTILLO = [
    { id: "estandarte", nombre: "Estandartes" },
    { id: "antorcha",   nombre: "Antorchas"   },
    { id: "alfombra",   nombre: "Alfombra"    },
    { id: "cofre",      nombre: "Cofre Oro"   },
    { id: "cristal",    nombre: "Orbe Maná"   }
];

function dibujarAdornosEnSalon(anchoC, altoC) {
    const estado = window.decoracionActivaCastillo || {};

    // 1. Alfombra imperial en el centro del suelo
    if (estado.alfombra) {
        ctx.save();
        ctx.fillStyle = "#7a1622";
        ctx.beginPath();
        ctx.moveTo(anchoC * 0.34, altoC * 0.62);
        ctx.lineTo(anchoC * 0.66, altoC * 0.62);
        ctx.lineTo(anchoC * 0.74, altoC * 0.82);
        ctx.lineTo(anchoC * 0.26, altoC * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    // 2. Estandartes reales colgados en las columnas izquierda y derecha
    if (estado.estandarte) {
        [anchoC * 0.14, anchoC * 0.81].forEach(bx => {
            const by = altoC * 0.24;
            ctx.save();
            ctx.fillStyle = "#1d3b6e";
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + 44, by);
            ctx.lineTo(bx + 44, by + 95);
            ctx.lineTo(bx + 22, by + 115);
            ctx.lineTo(bx, by + 95);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#ffd700";
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.fillStyle = "#ffd700";
            ctx.font = "bold 22px serif";
            ctx.textAlign = "center";
            ctx.fillText("⚜", bx + 22, by + 62);
            ctx.restore();
        });
    }

    // 3. Antorchas con llama azul mágica
    if (estado.antorcha) {
        [anchoC * 0.25, anchoC * 0.75].forEach(ax => {
            const ay = altoC * 0.39;
            ctx.save();
            // Soporte
            ctx.fillStyle = "#4a3219";
            ctx.fillRect(ax - 5, ay, 10, 34);
            // Halo de luz
            const grad = ctx.createRadialGradient(ax, ay - 6, 4, ax, ay - 6, 42);
            grad.addColorStop(0, "rgba(100, 220, 255, 0.85)");
            grad.addColorStop(1, "rgba(100, 220, 255, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(ax, ay - 6, 42, 0, Math.PI * 2);
            ctx.fill();
            // Llama
            ctx.fillStyle = "#66e0ff";
            ctx.beginPath();
            ctx.arc(ax, ay - 6, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    // 4. Cofre del tesoro a la izquierda del salón
    if (estado.cofre) {
        const cx = anchoC * 0.17;
        const cy = altoC * 0.64;
        ctx.save();
        ctx.fillStyle = "#5c3317";
        ctx.fillRect(cx, cy, 88, 56);
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 4;
        ctx.strokeRect(cx, cy, 88, 56);
        // Franja de oro y cerradura
        ctx.fillStyle = "#ffd700";
        ctx.fillRect(cx, cy + 20, 88, 7);
        ctx.fillRect(cx + 37, cy + 15, 14, 18);
        ctx.restore();
    }

    // 5. Orbe de Maná flotante a la derecha del salón
    if (estado.cristal) {
        const ox = anchoC * 0.79;
        const oy = altoC * 0.60 + Math.sin(Date.now() / 350) * 6;
        ctx.save();
        const halo = ctx.createRadialGradient(ox, oy, 5, ox, oy, 46);
        halo.addColorStop(0, "rgba(180, 100, 255, 0.85)");
        halo.addColorStop(1, "rgba(180, 100, 255, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ox, oy, 46, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(ox, oy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }
}

function obtenerLayoutDecorar() {
    const anchoC = (typeof canvas !== "undefined" && canvas.width) ? canvas.width : 750;
    const altoC = (typeof canvas !== "undefined" && canvas.height) ? canvas.height : 800;

    const btnAncho = 132;
    const btnAlto = 44;
    const gap = 8;
    const total = ADORNOS_CASTILLO.length;
    const inicioX = (anchoC - (total * btnAncho + (total - 1) * gap)) / 2;
    const filaY = altoC - 115;

    const botones = ADORNOS_CASTILLO.map((ad, idx) => ({
        ...ad,
        x: inicioX + idx * (btnAncho + gap),
        y: filaY,
        ancho: btnAncho,
        alto: btnAlto
    }));

    const botonMenu = {
        x: (anchoC - 250) / 2,
        y: altoC - 58,
        ancho: 250,
        alto: 44
    };

    return { anchoC, altoC, botones, botonMenu };
}

function dibujarPantallaDecorar() {
    if (typeof ctx === "undefined" || !ctx) return;
    const l = obtenerLayoutDecorar();

    ctx.save();
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, l.anchoC, l.altoC);

    if (imgSalonCastillo.complete && imgSalonCastillo.naturalWidth > 0) {
        ctx.drawImage(imgSalonCastillo, 0, 0, l.anchoC, l.altoC);
    }

    // Dibuja los adornos activos en el salón (sin dragón)
    dibujarAdornosEnSalon(l.anchoC, l.altoC);

    // Cabecera
    ctx.fillStyle = "rgba(18, 12, 8, 0.82)";
    ctx.fillRect(l.anchoC / 2 - 260, 20, 520, 48);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(l.anchoC / 2 - 260, 20, 520, 48);

    ctx.fillStyle = "#ffcc00";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SALÓN DEL CASTILLO — DECORACIÓN", l.anchoC / 2, 44);

    // Botones de adornos
    l.botones.forEach(btn => {
        const desbloqueado = !!(window.adornosComprados && window.adornosComprados[btn.id]);
        const activo = !!(window.decoracionActivaCastillo && window.decoracionActivaCastillo[btn.id]);

        ctx.fillStyle = !desbloqueado
            ? "rgba(35, 30, 30, 0.88)"
            : (activo ? "rgba(45, 95, 45, 0.92)" : "rgba(42, 26, 14, 0.9)");
        ctx.fillRect(btn.x, btn.y, btn.ancho, btn.alto);

        ctx.strokeStyle = !desbloqueado ? "#777777" : (activo ? "#66ff99" : "#d4af37");
        ctx.lineWidth = 2;
        ctx.strokeRect(btn.x, btn.y, btn.ancho, btn.alto);

        ctx.fillStyle = !desbloqueado ? "#aaaaaa" : "#ffffff";
        ctx.font = "bold 12px monospace";
        const texto = !desbloqueado ? "🔒 " + btn.nombre : (activo ? "✓ " + btn.nombre : "+ " + btn.nombre);
        ctx.fillText(texto, btn.x + btn.ancho / 2, btn.y + btn.alto / 2);
    });

    // Botón Menú Principal
    ctx.fillStyle = "rgba(74, 46, 22, 0.95)";
    ctx.fillRect(l.botonMenu.x, l.botonMenu.y, l.botonMenu.ancho, l.botonMenu.alto);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(l.botonMenu.x, l.botonMenu.y, l.botonMenu.ancho, l.botonMenu.alto);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px monospace";
    ctx.fillText("🏠 MENÚ PRINCIPAL", l.botonMenu.x + l.botonMenu.ancho / 2, l.botonMenu.y + l.botonMenu.alto / 2);

    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function manejarClicsDecorar(clickX, clickY) {
    const l = obtenerLayoutDecorar();

    for (let i = 0; i < l.botones.length; i++) {
        const btn = l.botones[i];
        if (clickX >= btn.x && clickX <= btn.x + btn.ancho &&
            clickY >= btn.y && clickY <= btn.y + btn.alto) {
            const desbloqueado = !!(window.adornosComprados && window.adornosComprados[btn.id]);
            if (!desbloqueado) return; // Se desbloquea en la tienda
            window.decoracionActivaCastillo[btn.id] = !window.decoracionActivaCastillo[btn.id];
            localStorage.setItem("decoracionActivaCastillo", JSON.stringify(window.decoracionActivaCastillo));
            return;
        }
    }

    const m = l.botonMenu;
    if (clickX >= m.x && clickX <= m.x + m.ancho &&
        clickY >= m.y && clickY <= m.y + m.alto) {
        pantallaActual = "MENU";
    }
}