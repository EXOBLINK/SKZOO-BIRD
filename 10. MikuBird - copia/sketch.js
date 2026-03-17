// RECURSOS VISUALES DEL JUEGO
let fondoJuego, fondoInicio, personaje, pared;
let wallX = [];
let wallY = [];
let x = 0;
let despX = 5;
let posX = 100;
let posY = 100;
let despY = 3;
let estado = 0;   // 0 = Bienvenida, 1 = Juego
let puntaje = 0;
let puntajeMax = 0;
let puntajeRecordAnterior = 0;
let musicaJuego, musicaRecord;
let puedesSonar = true;
let skzoos = [];        // GIFs normales
let skzoosHover = [];   // GIFs cuando pasas el mouse
let nombres = ["Wolf Chan", "Leebit", "Dwaekki", "Jiniret", "Han Quokka", "BbokAri", "PuppyM", "Foxl.Ny"];
let skzooSeleccionado = 0; // Para saber cuál eligió


function preload() {
  fondoJuego = loadImage("./images/fondo.jpg");
  fondoInicio = createVideo(['./video/SKZCODE.mp4']);
  fondoInicio.hide();
  
  personaje = loadImage("./images/chan.gif");
  pared = loadImage("./images/pared.png");
  
  musicaJuego = loadSound("./sounds/Get Cool.mp3");
  musicaRecord = loadSound("./sounds/Congratulations.mp3");
   
  // Llenamos los arreglos usando tus variables o rutas directas
  skzoos[0] = loadImage("./images/chan.gif");
  skzoos[1] = loadImage("./images/lee.gif");
  skzoos[2] = loadImage("./images/bin.gif");
  skzoos[3] = loadImage("./images/jini.gif");
  skzoos[4] = loadImage("./images/han.gif");
  skzoos[5] = loadImage("./images/felix.gif");
  skzoos[6] = loadImage("./images/mini.gif");
  skzoos[7] = loadImage("./images/in.gif");

  skzoosHover[0] = loadImage("./images/ChanS.gif");
  skzoosHover[1] = loadImage("./images/LeeS.gif"); // Asegúrate de que el nombre coincida
  skzoosHover[2] = loadImage("./images/BinS.gif");
  skzoosHover[3] = loadImage("./images/JiniS.gif");
  skzoosHover[4] = loadImage("./images/HanS.gif");
  skzoosHover[5] = loadImage("./images/FelixS.gif");
  skzoosHover[6] = loadImage("./images/MiniS.gif");
  skzoosHover[7] = loadImage("./images/InS.gif");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // AJUSTE DE VOLUMEN (0.0 a 1.0)
  musicaJuego.setVolume(0.6); // 20% de volumen para que no sature
  musicaRecord.setVolume(0.3);
  fondoInicio.volume(0.6);
  
  fondoInicio.loop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  if (estado == 0) {
    bienvenida();
  } else if (estado == 0.5) {
    seleccionPersonaje();
  } else if (estado == 1) {
    jugando();
  } else if (estado == 2) {
    pantallaResultados(); // <-- Importante
  }
}

function bienvenida() {
  background(0);
  cursor();
  imageMode(CORNER);
  image(fondoInicio, 0, 0, width, height);
  
  textAlign(CENTER, CENTER);
  textSize(height * 0.05);
  fill(255);
  text("¡Bienvenido al juego!", width / 2, height * 0.4);
  text("Haz clic para empezar", width / 2, height * 0.5);
}

function seleccionPersonaje() {
  imageMode(CORNER);
  image(fondoJuego, 0, 0, width, height); 
  background(0, 180); 
  
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(height * 0.04);
  text("Escoge a tu personaje SKZOO", width / 2, height * 0.1);

  let tam = height * 0.18; 
  let espacioX = width / 5;
  let espacioY = height * 0.3;

  for (let i = 0; i < 8; i++) {
    let col = i % 4;
    let fila = floor(i / 4);
    let xIcono = espacioX * (col + 1);
    let yIcono = espacioY * (fila + 1) + 50; // Mantenemos este +50

    imageMode(CENTER);
    if (dist(mouseX, mouseY, xIcono, yIcono) < tam / 2) {
      image(skzoosHover[i], xIcono, yIcono, tam * 1.3, tam * 1.3);
      textSize(24);
      fill(255, 255, 100);
      text(nombres[i], xIcono, yIcono + tam/1.5);
    } else {
      image(skzoos[i], xIcono, yIcono, tam, tam);
      textSize(18);
      fill(255);
      text(nombres[i], xIcono, yIcono + tam/1.5);
    }
  }
}

function jugando() {
  background(255);
  imageMode(CORNER);
  
  let ratioFondo = fondoJuego.width / fondoJuego.height;
  let anchoFondo = height * ratioFondo;
  image(fondoJuego, x, 0, anchoFondo, height);
  image(fondoJuego, x + anchoFondo, 0, anchoFondo, height);
  
  x = x - despX;
  if (x <= -anchoFondo) x = 0;

  // AJUSTE DE PAREDES Y COLISIONES
  let anchoPared = height * 0.30; // Tamaño visual de la tubería
  let espacioHueco = height * 0.60; // El espacio para pasar (en el hueco)

  for (let i = 0; i < wallX.length; i++) {
    imageMode(CENTER);
    // Dibujamos las paredes
    image(pared, wallX[i], wallY[i] - height * 0.6, anchoPared, height); 
    image(pared, wallX[i], wallY[i] + height * 0.6, anchoPared, height);

    wallX[i] = wallX[i] - despX;

    // Reinicio de paredes (se generan más "adentro" a la derecha)
    if (wallX[i] < -anchoPared) {
      wallX[i] = width + 200; 
      wallY[i] = random(height * 0.3, height * 0.7);
    }

    // --- LÓGICA DE COLISIÓN MEJORADA ---
    let tamPersonaje = height * 0.20; // Tamaño aproximado del SKZOO
    
    // Si el personaje está dentro del rango horizontal de la pared
    if (posX + tamPersonaje/2 > wallX[i] - anchoPared/2 && 
        posX - tamPersonaje/2 < wallX[i] + anchoPared/2) {
      
      // Si NO está en el hueco central, entonces chocó
      if (posY - tamPersonaje/2 < wallY[i] - espacioHueco/2 || 
          posY + tamPersonaje/2 > wallY[i] + espacioHueco/2) {
        morir();
      }
    }

    // Puntaje
    if (wallX[i] < posX && wallX[i] > posX - despX) {
      puntaje++;
      puntajeMax = max(puntaje, puntajeMax);
    }
  }

  despY = despY + 0.8;
  posY = posY + despY;

  if (posY > height || posY < 0) morir();

  imageMode(CENTER);
  image(personaje, posX, posY, height * 0.12, height * 0.12);
  
  textAlign(CENTER);
  fill(255);
  textSize(32);
  text("Puntaje: " + puntaje, width / 2, 50);
}

function morir() {
  musicaJuego.stop();
  // Solo reproducir Congratulations si realmente superó el récord anterior
  if (puntaje > puntajeRecordAnterior) {
    puntajeMax = puntaje;
    musicaRecord.play(); 
  }
  
  // Actualizamos el récord histórico para la siguiente partida
  puntajeRecordAnterior = puntajeMax;
  
  cursor(); // Recuperamos el mouse
  estado = 2; // Estado de resultados
}

function pantallaResultados() {
  imageMode(CORNER);
  image(fondoJuego, 0, 0, width, height);
  background(0, 200); // Fondo oscuro traslúcido
  
  textAlign(CENTER, CENTER);
  fill(255);
  
  // Título principal
  textSize(height * 0.08);
  if (puntaje >= puntajeMax && puntaje > 0) {
    fill(255, 215, 0); // Dorado para el récord
    text("¡NUEVO RÉCORD!", width / 2, height * 0.3);
  } else {
    fill(255, 100, 100);
    text("GAME OVER", width / 2, height * 0.3);
  }

  // Puntajes
  fill(255);
  textSize(height * 0.05);
  text("Tu puntaje: " + puntaje, width / 2, height * 0.45);
  
  textSize(height * 0.03);
  fill(200);
  text("Puntaje Máximo: " + puntajeMax, width / 2, height * 0.52);

  // Instrucción para reiniciar
  fill(255);
  textSize(height * 0.04);
  text("Haz clic para volver a jugar", width / 2, height * 0.7);
}

function mousePressed() {
  if (estado == 0) {
    estado = 0.5;
  } 
  else if (estado == 0.5) {
    let tam = height * 0.18;
    let espacioX = width / 5;
    let espacioY = height * 0.3; 

    for (let i = 0; i < 8; i++) {
      let col = i % 4;
      let fila = floor(i / 4);
      let xIcono = espacioX * (col + 1);
      let yIcono = espacioY * (fila + 1) + 50; 

      if (dist(mouseX, mouseY, xIcono, yIcono) < tam / 2) {
        personaje = skzoos[i]; 
        iniciarJuego();        
      }
    }
  }
  // --- AÑADE ESTO PARA QUE EL PERSONAJE SALTE ---
  else if (estado == 1) {
    despY = -height * 0.015; // Ajuste de fuerza de salto
  }
  // ----------------------------------------------
  else if (estado == 2) {
    musicaRecord.stop();
    fondoInicio.loop(); // Reiniciamos el video de bienvenida si regresamos
    estado = 0; 
  }
}

function iniciarJuego() {
    estado = 1;
    fondoInicio.stop(); // Detiene el video de SKZ
    
    // Reinicio de variables físicas
    x = 0;
    posX = width * 0.2;
    posY = height / 2;
    despY = 0;
    
    // Posicionamiento de paredes
    wallX = [width, width * 1.6, width * 2.2];
    wallY[0] = random(height * 0.3, height * 0.7);
    wallY[1] = random(height * 0.3, height * 0.7);
    wallY[2] = random(height * 0.3, height * 0.7);
    
    puntaje = 0;
    noCursor(); // Desaparece el mouse para no estorbar
    
    if (!musicaJuego.isPlaying()) {
      musicaJuego.loop(); // Empieza "Get Cool"
    }
}