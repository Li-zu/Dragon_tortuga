const canvas = document.getElementById("gameCanvas");
canvas.width = 800;
canvas.height = 600; 
const ctx = canvas.getContext("2d");

// --- CONTROL DE PANTALLAS ---
let pantallaActual = "MENU"; // MENU, ESCALADA, RAMA, NIVEL_3, PAUSA, TOP_SCORES, GAME_OVER
let pantallaJuegoAnterior = "ESCALADA"; // Guarda el nivel actual antes de pausar

// --- CONFIGURACIÓN DEL MUNDO ---
const ALTO_MUNDO = 1600; 
const ANCHO_MUNDO_RAMA = 2400; 
let camaraY = 0; 
let camaraX = 0; 
let puntuacionMonedas = 0;

// --- SISTEMA DE TIEMPO (Con soporte para pausa) ---
let tiempoInicio = Date.now();
let tiempoTranscurrido = 0;
let juegoTerminadoEn = 0;
let tiempoInicioPausa = 0;

// Objeto Jugador (Configurado con 4 vidas)
const vidasIniciales = 12;
const jugador = {
    x: 380, y: 1540, ancho: 55, alto: 60,
    vx: 0, vy: 0, gravedad: 0.5, fuerzaSalto: -12, enSuelo: false,
    vidas: vidasIniciales, direccion: "derecha"
};

// --- NIVEL 1: ESCALADA ---
const hongos = [
    { x: 340, y: 1460, ancho: 90, alto: 80, vx: 0 }, 
    { x: 200, y: 1380, ancho: 90, alto: 80, vx: 0 },
    { x: 100, y: 1300, ancho: 90, alto: 80, vx: 1.5, limiteX1: 40, limiteX2: 300 },  
    { x: 220, y: 1220, ancho: 90, alto: 80, vx: 0 },
    { x: 380, y: 1140, ancho: 90, alto: 80, vx: -2,  limiteX1: 200, limiteX2: 550 }, 
    { x: 520, y: 1060, ancho: 90, alto: 80, vx: 0 },
    { x: 640, y: 980,  ancho: 90, alto: 80, vx: 0 },
    { x: 500, y: 900,  ancho: 90, alto: 80, vx: 2.5, limiteX1: 300, limiteX2: 700 }, 
    { x: 350, y: 820,  ancho: 90, alto: 80, vx: 0 },
    { x: 200, y: 740,  ancho: 90, alto: 80, vx: 0 },
    { x: 100, y: 660,  ancho: 90, alto: 80, vx: -1.5, limiteX1: 50, limiteX2: 400 }, 
    { x: 240, y: 580,  ancho: 90, alto: 80, vx: 0 },
    { x: 380, y: 500,  ancho: 90, alto: 80, vx: 0 },
    { x: 520, y: 420,  ancho: 90, alto: 80, vx: 2,   limiteX1: 400, limiteX2: 700 }, 
    { x: 620, y: 340,  ancho: 90, alto: 80, vx: 0 },
    { x: 480, y: 260,  ancho: 90, alto: 80, vx: 0 },
    { x: 320, y: 180,  ancho: 90, alto: 80, vx: 0 }  
];

const monedas = hongos.map((hongo, indice) => {
    let esEspecial = (indice % 4 === 0 && indice > 0); 
    let velocidadMoneda = hongo.vx !== 0 ? 1 : 0;
    return {
        x: hongo.x + hongo.ancho / 2 - 12, y: hongo.y - 40, ancho: 24, alto: 24, recolectada: false,
        valor: esEspecial ? 3 : 1, tipo: esEspecial ? "platino" : "oro", vx: velocidadMoneda,
        limiteX1: hongo.vx !== 0 ? hongo.limiteX1 + 10 : 0, limiteX2: hongo.vx !== 0 ? hongo.limiteX2 - 30 : 0
    };
});

const metaEscalada = { x: 310, y: 20, ancho: 100, alto: 100 };


// --- NIVEL 2: RAMAS ---
let piedras = [];
const sueloBosqueY = 540; 
const alturaTroncoY = 380; 


const hongosNivel2 = [
    { x: 260, y: 465, ancho: 90, alto: 75 },
    { x: 420, y: 405, ancho: 90, alto: 75 },
    { x: 590, y: 350, ancho: 90, alto: 75 },
    { x: 760, y: 410, ancho: 90, alto: 75 },
    { x: 930, y: 340, ancho: 90, alto: 75 },
    { x: 1100, y: 285, ancho: 90, alto: 75 },
    { x: 1240, y: 365, ancho: 90, alto: 75 },
    { x: 1400, y: 420, ancho: 90, alto: 75 },
    { x: 1560, y: 355, ancho: 90, alto: 75 },
    { x: 1720, y: 295, ancho: 90, alto: 75 },
    { x: 1880, y: 370, ancho: 90, alto: 75 },
    { x: 2040, y: 325, ancho: 90, alto: 75 },
    { x: 2170, y: 310, ancho: 90, alto: 75 }
];

const monedasNivel2 = hongosNivel2.map((hongo, indice) => {
    const esEspecial = indice % 3 === 0 && indice > 0;
    return {
        x: hongo.x + hongo.ancho / 2 - 12,
        y: hongo.y - 38,
        ancho: 24,
        alto: 24,
        recolectada: false,
        valor: esEspecial ? 3 : 1,
        tipo: esEspecial ? "platino" : "oro"
    };
});

const metaRama = { x: 2320, y: 300, ancho: 50, alto: 80 }; 

// --- NIVEL 3: MANZANAS (DORADAS Y BOMBA FIJAS) ---
let manzanasJuego = [];
let temporizadorManzanas = 0;
let manzanasRecolectadasNivel3 = 0;
let tiempoLimiteMinijuego = 30; // 30 segundos

const puntosAparicionNivel3 = [
    { x: 110, y: 450 },
    { x: 230, y: 360 },
    { x: 350, y: 270 },
    { x: 470, y: 410 },
    { x: 590, y: 310 },
    { x: 700, y: 220 },
    { x: 760, y: 440 }
];

const hongosNivel3 = [
    { x: 140, y: 470, ancho: 85, alto: 70 },
    { x: 270, y: 390, ancho: 85, alto: 70 },
    { x: 410, y: 315, ancho: 85, alto: 70 },
    { x: 555, y: 375, ancho: 85, alto: 70 },
    { x: 645, y: 275, ancho: 85, alto: 70 }
];

function generarElementoNivel3() {
    if (manzanasJuego.length >= 6) return;
    const punto = puntosAparicionNivel3[Math.floor(Math.random() * puntosAparicionNivel3.length)];
    const ocupado = manzanasJuego.some(item => Math.hypot(item.x - punto.x, item.y - punto.y) < 45);
    if (ocupado) return;

    const esBomba = Math.random() < 0.35; // 35% bomba, 65% dorada
    manzanasJuego.push({
        x: punto.x,
        y: punto.y,
        ancho: 30,
        alto: 30,
        vidaUtil: esBomba ? 150 : 180,
        tipo: esBomba ? "bomba" : "dorada"
    });
}

function iniciarNivel3Manzanas() {
    pantallaActual = "NIVEL_3";
    pantallaJuegoAnterior = "NIVEL_3";
    jugador.x = 380;
    jugador.y = 500;
    jugador.vx = 0; jugador.vy = 0;
    manzanasJuego = [];
    temporizadorManzanas = 0;
    manzanasRecolectadasNivel3 = 0;
    tiempoInicio = Date.now();
}

// --- INTERFAZ DEL MENÚ ---
const inputNombreBox = { x: 290, y: 500, ancho: 217, alto: 40 }; 
const botonJugar =     { x: 290, y: 220, ancho: 217, alto: 50 }; 
const botonTabla =     { x: 290, y: 60, ancho: 217, alto: 50 }; 
const botonVestuario = { x: 60, y: 53, ancho: 240, alto: 65 }; 
const botonTienda =    { x: 71, y: 123, ancho: 217, alto: 50 }; 
const botonDecorar =   { x: 520, y: 123, ancho: 217, alto: 50 }; 
const botonAjustes =   { x: 520, y: 60, ancho: 217, alto: 50 }; 
const botonDormir =   { x: 290, y: 123, ancho: 217, alto: 50 };


// --- INTERFAZ DE PAUSA ---
const botonPausa =     { x: 730, y: 15, ancho: 50, alto: 35 };
const botonReanudar =  { x: 300, y: 240, ancho: 200, alto: 50 };
const botonMenuPausa = { x: 300, y: 310, ancho: 200, alto: 50 };

let nombreJugador = localStorage.getItem("nombreJugador") || "JENNI";
let inputActivo = false; 
let timerCursor = 0;     

let listaRecords = JSON.parse(localStorage.getItem("top5Records")) || [];

// --- CARGA DE ASSETS ---
const imgMenu = new Image(); imgMenu.src = "img/fondos/fondo_menu_principal.jpg";
const imgEscalada = new Image(); imgEscalada.src = "img/fondos/fondo_principal_1.jfif";
const imgRama = new Image(); imgRama.src = "img/fondos/nivel_2.jpg";
const imgFondoManzanas = new Image(); imgFondoManzanas.src = "img/fondos/fondo 3.png";
const imgDragon = new Image(); imgDragon.src = "img/dragon.png";
const imgHongo = new Image(); imgHongo.src = "img/hongo.png";
const imgMoneda = new Image(); imgMoneda.src = "img/moneda.png";
const imgPiedra = new Image(); imgPiedra.src = "img/piedra.png";

const btnImgPausa = new Image(); btnImgPausa.src = "img/botones/pausa.png";
const imgPortal = new Image(); imgPortal.src = "img/portal.png";

const btnImgAventura = new Image(); btnImgAventura.src = "img/botones/jugar.png";
const btnImgPuntuacion = new Image(); btnImgPuntuacion.src = "img/botones/puntuacion.png";
const btnImgVestuario = new Image(); btnImgVestuario.src = "img/botones/vestuario.png";
const btnImgTienda = new Image(); btnImgTienda.src = "img/botones/tienda.png";
const btnImgDecorar = new Image(); btnImgDecorar.src = "img/botones/decorar.png";
const btnImgAjustes = new Image(); btnImgAjustes.src = "img/botones/ajustes.png";
const btnImgDormir = new Image(); btnImgDormir.src = "img/botones/dormir.png";
const btnImgNombre = new Image();btnImgNombre.src = "img/botones/nombre.png";

// --- ASSETS PARA EL NIVEL 3 (MANZANAS Y BOMBAS) ---
const imgManzanaNormal = new Image(); imgManzanaNormal.src = "img/sprites/manzana.png";
const imgManzanaDorada = new Image(); imgManzanaDorada.src = "img/sprites/manzanaDorada.png";
const imgBomba = new Image(); imgBomba.src = "img/sprites/manzanaBomba.png";

let hojasDecorativas = [];