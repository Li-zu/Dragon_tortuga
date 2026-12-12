function crearPiedra() {
    let xAleatoria = camaraX + Math.random() * canvas.width;
    let velocidadAleatoria = 3 + Math.random() * 4;
    piedras.push({ x: xAleatoria, y: -40, ancho: 40, alto: 40, velocidad: velocidadAleatoria });
}

function crearHojaDecorativa() {
    let xAleatoria = camaraX + Math.random() * canvas.width;
    let velocidadY = 1 + Math.random() * 1.5;
    let velocidadX = (Math.random() - 0.5) * 0.5;
    hojasDecorativas.push({ x: xAleatoria, y: -10, radio: 3 + Math.random() * 3, vy: velocidadY, vx: velocidadX });
}

function posicionarEnHongoInicial(listaHongos) {
    if (listaHongos && listaHongos.length > 0) {
        const hongoInicio = listaHongos[0];
        jugador.x = hongoInicio.x + (hongoInicio.ancho - jugador.ancho) / 2;
        jugador.y = hongoInicio.y + 6 - (jugador.alto - 22);
        jugador.vx = 0;
        jugador.vy = 0;
        jugador.enSuelo = true;
    }
}

function iniciarNivelRama() {
    pantallaActual = "RAMA";
    pantallaJuegoAnterior = "RAMA";
    posicionarEnHongoInicial(hongosNivel2);
    camaraX = 0;
    piedras = [];
    hojasDecorativas = [];
    monedasNivel2.forEach(m => m.recolectada = false);
    abrirCartelNivel(2);
}

function registrarFinDelJuego(completadoExitoso) {
    juegoTerminadoEn = ((Date.now() - tiempoInicio) / 1000).toFixed(2);
    let tiempoFinal = completadoExitoso ? parseFloat(juegoTerminadoEn) : 9999;

    let nuevaMarca = {
        nombre: nombreJugador,
        monedas: puntuacionMonedas,
        tiempo: tiempoFinal,
        victoria: completadoExitoso
    };

    listaRecords.push(nuevaMarca);
    listaRecords.sort((a, b) => {
        if (b.monedas !== a.monedas) return b.monedas - a.monedas;
        return a.tiempo - b.tiempo;
    });

    listaRecords = listaRecords.slice(0, 5);
    localStorage.setItem("top5Records", JSON.stringify(listaRecords));
}

function resolverPlataformaHongo(hongo, moverConHongo = false) {
    const offsetPies = 22;
    const offsetHongoY = 6;

    const piesActuales = jugador.y + jugador.alto - offsetPies;
    const piesAnteriores = (jugador.y - jugador.vy) + jugador.alto - offsetPies;
    const superficieHongoY = hongo.y + offsetHongoY;

    const dentroX = (jugador.x + jugador.ancho - 10) > hongo.x &&
                      (jugador.x + 10) < (hongo.x + hongo.ancho);

    if (jugador.vy >= 0 && dentroX && piesActuales >= superficieHongoY && piesAnteriores <= superficieHongoY + 18) {
        jugador.y = superficieHongoY - (jugador.alto - offsetPies);
        jugador.vy = 0;
        jugador.enSuelo = true;
        if (moverConHongo && hongo.vx !== 0) {
            jugador.x += hongo.vx;
        }
    }
}

// Portal y estado del Nivel 3 (sin ventanas alert)
const metaNivel3 = { x: 690, y: 245, ancho: 65, alto: 85 };
let portalNivel3Activo = false;
let nivel3PosicionInicialLista = false;

// --- FÍSICAS DEL NIVEL 3 (MANZANAS DORADAS Y BOMBAS FIJAS) ---
function actualizarFisicasNivel3(teclas) {
    if (!nivel3PosicionInicialLista) {
        posicionarEnHongoInicial(hongosNivel3);
        portalNivel3Activo = false;
        nivel3PosicionInicialLista = true;
        abrirCartelNivel(3);
    }

    tiempoTranscurrido = ((Date.now() - tiempoInicio) / 1000).toFixed(1);

    // Activa el portal cuando atrapa al menos 6 manzanas o termina el tiempo
    if (!portalNivel3Activo && (manzanasRecolectadasNivel3 >= 5 || parseFloat(tiempoTranscurrido) >= tiempoLimiteMinijuego)) {
        portalNivel3Activo = true;
    }

    jugador.vx = 0;
    if (teclas["ArrowLeft"] || teclas["KeyA"]) { jugador.vx = -6; jugador.direccion = "izquierda"; }
    if (teclas["ArrowRight"] || teclas["KeyD"]) { jugador.vx = 6; jugador.direccion = "derecha"; }
    jugador.x += jugador.vx;

    if (jugador.x < 0) jugador.x = 0;
    if (jugador.x + jugador.ancho > canvas.width) jugador.x = canvas.width - jugador.ancho;

    jugador.vy += jugador.gravedad;
    jugador.y += jugador.vy;
    jugador.enSuelo = false;

    // Solo se sostiene sobre los hongos (sin piso invisible)
    hongosNivel3.forEach(hongo => resolverPlataformaHongo(hongo, false));

    // Si cae al vacío por debajo de los hongos, pierde 1 vida y reaparece en el primer hongo
    if (jugador.y > canvas.height + 20) {
        jugador.vidas--;
        if (jugador.vidas <= 0) {
            nivel3PosicionInicialLista = false;
            registrarFinDelJuego(false);
            pantallaActual = "GAME_OVER";
            return;
        }
        posicionarEnHongoInicial(hongosNivel3);
    }

    temporizadorManzanas++;
    let frecuenciaSpawn = Math.max(18, 45 - Math.floor(tiempoTranscurrido / 4));
    if (temporizadorManzanas > frecuenciaSpawn) {
        generarElementoNivel3();
        temporizadorManzanas = 0;
    }

    for (let i = manzanasJuego.length - 1; i >= 0; i--) {
        let m = manzanasJuego[i];
        m.vidaUtil--;

        if (m.vidaUtil <= 0) {
            manzanasJuego.splice(i, 1);
            continue;
        }

        if (jugador.x < m.x + m.ancho && jugador.x + jugador.ancho > m.x &&
            jugador.y < m.y + m.alto && jugador.y + jugador.alto > m.y) {

            manzanasJuego.splice(i, 1);

            if (m.tipo === "bomba") {
                jugador.vidas--;
                puntuacionMonedas = Math.max(0, puntuacionMonedas - 3);
                if (jugador.vidas <= 0) {
                    nivel3PosicionInicialLista = false;
                    registrarFinDelJuego(false);
                    pantallaActual = "GAME_OVER";
                    return;
                }
                posicionarEnHongoInicial(hongosNivel3);
            } else {
                manzanasRecolectadasNivel3 += 1;
                puntuacionMonedas += 6;
            }
        }
    }

    // Al tocar el portal del Nivel 3 avanza fluido al Nivel 4
    if (portalNivel3Activo) {
        if (jugador.x < metaNivel3.x + metaNivel3.ancho &&
            jugador.x + jugador.ancho > metaNivel3.x &&
            jugador.y < metaNivel3.y + metaNivel3.alto &&
            jugador.y + jugador.alto > metaNivel3.y) {
            nivel3PosicionInicialLista = false;
            portalNivel3Activo = false;
            iniciarNivel4();
        }
    }
}

function actualizarFisicasJuego(teclas) {
    if (typeof cartelNivelActivo !== "undefined" && cartelNivelActivo !== null) {
    return;
}
    
    if (pantallaActual === "ESCALADA" || pantallaActual === "RAMA") {
        tiempoTranscurrido = ((Date.now() - tiempoInicio) / 1000).toFixed(1);
    }

    if (pantallaActual === "NIVEL_3") {
        actualizarFisicasNivel3(teclas);
        return;
    }

    if (pantallaActual === "NIVEL_4") {
        actualizarFisicasNivel4(teclas);
        return;
    }

    if (pantallaActual === "NIVEL_5") {
        actualizarFisicasNivel5(teclas);
        return;
    }

    if (pantallaActual === "ESCALADA") {
        hongos.forEach(h => {
            if (h.vx !== 0) {
                h.x += h.vx;
                if (h.x <= h.limiteX1 || h.x + h.ancho >= h.limiteX2) h.vx *= -1;
            }
        });
        monedas.forEach(m => {
            if (m.vx !== 0) {
                m.x += m.vx;
                if (m.x <= m.limiteX1 || m.x + m.ancho >= m.limiteX2) m.vx *= -1;
            }
        });

        jugador.vx = 0;
        if (teclas["ArrowLeft"] || teclas["KeyA"]) { jugador.vx = -4; jugador.direccion = "izquierda"; }
        if (teclas["ArrowRight"] || teclas["KeyD"]) { jugador.vx = 4; jugador.direccion = "derecha"; }
        jugador.x += jugador.vx;
        if (jugador.x < 0) jugador.x = 0;
        if (jugador.x + jugador.ancho > canvas.width) jugador.x = canvas.width - jugador.ancho;

        jugador.vy += jugador.gravedad; jugador.y += jugador.vy; jugador.enSuelo = false;

        if (jugador.y + jugador.alto >= ALTO_MUNDO) {
            jugador.y = ALTO_MUNDO - jugador.alto;
            jugador.vy = 0;
            jugador.enSuelo = true;
            jugador.vidas--;
            if (jugador.vidas <= 0) {
                registrarFinDelJuego(false);
                pantallaActual = "GAME_OVER";
            } else {
                jugador.x = 380; jugador.y = 1300;
            }
        }

        hongos.forEach(hongo => resolverPlataformaHongo(hongo, true));

        monedas.forEach(m => {
            if (!m.recolectada && jugador.x < m.x + m.ancho && jugador.x + jugador.ancho > m.x && jugador.y < m.y + m.alto && jugador.y + jugador.alto > m.y) {
                m.recolectada = true; puntuacionMonedas += m.valor;
            }
        });

        camaraY = jugador.y - canvas.height / 2;
        if (camaraY < 0) camaraY = 0;
        if (camaraY > ALTO_MUNDO - canvas.height) camaraY = ALTO_MUNDO - canvas.height;

        if (jugador.x < metaEscalada.x + metaEscalada.ancho && jugador.x + jugador.ancho > metaEscalada.x &&
            jugador.y < metaEscalada.y + metaEscalada.alto && jugador.y + jugador.alto > metaEscalada.y) {
            iniciarNivelRama();
        }
    }
    else if (pantallaActual === "RAMA") {
        jugador.vx = 0;
        if (teclas["ArrowLeft"] || teclas["KeyA"]) { jugador.vx = -4; jugador.direccion = "izquierda"; }
        if (teclas["ArrowRight"] || teclas["KeyD"]) { jugador.vx = 4; jugador.direccion = "derecha"; }
        jugador.x += jugador.vx;

        if (jugador.x < 0) jugador.x = 0;
        if (jugador.x + jugador.ancho > ANCHO_MUNDO_RAMA) jugador.x = ANCHO_MUNDO_RAMA - jugador.ancho;

        jugador.vy += jugador.gravedad;
        jugador.y += jugador.vy;
        jugador.enSuelo = false;

        // Solo se sostiene sobre los hongos (sin suelo invisible)
        hongosNivel2.forEach(hongo => resolverPlataformaHongo(hongo, false));

        // Si cae al vacío fuera de los hongos, pierde 1 vida y vuelve al primer hongo
        if (jugador.y > canvas.height + 20) {
            jugador.vidas--;
            if (jugador.vidas <= 0) {
                registrarFinDelJuego(false);
                pantallaActual = "GAME_OVER";
                return;
            }
            posicionarEnHongoInicial(hongosNivel2);
            camaraX = 0;
        }

        monedasNivel2.forEach(m => {
            if (!m.recolectada &&
                jugador.x < m.x + m.ancho && jugador.x + jugador.ancho > m.x &&
                jugador.y < m.y + m.alto && jugador.y + jugador.alto > m.y) {
                m.recolectada = true;
                puntuacionMonedas += m.valor;
            }
        });

        if (Math.random() < 0.05) crearPiedra();
        if (Math.random() < 0.08) crearHojaDecorativa();

        for (let i = piedras.length - 1; i >= 0; i--) {
            let p = piedras[i];
            p.y += p.velocidad;
            if (jugador.x < p.x + p.ancho && jugador.x + jugador.ancho > p.x &&
                jugador.y < p.y + p.alto && jugador.y + jugador.alto > p.y) {
                jugador.vidas--;
                piedras.splice(i, 1);
                if (jugador.vidas <= 0) {
                    registrarFinDelJuego(false);
                    pantallaActual = "GAME_OVER";
                }
                continue;
            }
            if (p.y > canvas.height) piedras.splice(i, 1);
        }

        for (let i = hojasDecorativas.length - 1; i >= 0; i--) {
            let h = hojasDecorativas[i];
            h.y += h.vy;
            h.x += h.vx;
            if (h.y > canvas.height) hojasDecorativas.splice(i, 1);
        }

        camaraX = jugador.x - canvas.width / 2;
        if (camaraX < 0) camaraX = 0;
        if (camaraX > ANCHO_MUNDO_RAMA - canvas.width) camaraX = ANCHO_MUNDO_RAMA - canvas.width;

        if (jugador.x + jugador.ancho >= metaRama.x && jugador.y + jugador.alto >= metaRama.y) {
            nivel3PosicionInicialLista = false;
            portalNivel3Activo = false;
            iniciarNivel3Manzanas();
        }
    }
}