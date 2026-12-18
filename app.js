// =========================================================
// CONFIGURACIÓN DE JUEGOS (Amplía este listado en el futuro)
// =========================================================
const JOCS_NADAL = [
  {
    id: "taller-elfs",
    titol: "Taller dels elfs",
    icona: "📖",
    x: 43, // Porcentaje horizontal en la imagen (zona caldera/tren/elfos)
    y: 48, // Porcentaje vertical en la imagen
    url: "./taller-dels-elfs/"
  },
  {
    id: "lectura-nadalenca",
    titol: "Lectura nadalenca",
    icona: "📖",
    x: 61, // Porcentaje horizontal (zona elfo leyendo sobre los escalones del libro)
    y: 59, // Porcentaje vertical
    url: "lectura-nadalenca.html" // Sustituye por la URL real del juego
  },
  {
    id: "ratoliBiblio",
    titol: "Ratolí a la biblio",
    icona: "📖",
    x: 22, // Porcentaje horizontal (zona elfo leyendo sobre los escalones del libro)
    y: 65, // Porcentaje vertical
    url: "ratoliBiblio.html" // Sustituye por la URL real del juego
  }
];

// 1. Renderizar puntos interactivos y barra inferior
const hotspotsLayer = document.getElementById("hotspotsLayer");
const quickNav = document.getElementById("quickNav");

JOCS_NADAL.forEach((joc) => {
  // Punto sobre la escena
  const link = document.createElement("a");
  link.className = "hotspot";
  link.href = joc.url;
  link.target = "_top"; // Abre en la ventana principal de Magnolia, no atrapado en el iframe
  link.style.left = `${joc.x}%`;
  link.style.top = `${joc.y}%`;
  link.setAttribute("aria-label", `Obrir ${joc.titol}`);

  link.innerHTML = `
    <span class="hotspot-pulse">${joc.icona}</span>
    <span class="hotspot-card">${joc.titol}</span>
  `;
  hotspotsLayer.appendChild(link);

  // Botón en la barra accesible inferior
  const navBtn = document.createElement("a");
  navBtn.href = joc.url;
  navBtn.target = "_top";
  navBtn.textContent = `${joc.icona} ${joc.titol}`;
  quickNav.appendChild(navBtn);
});

// 2. Efecto sutil de profundidad (Parallax con ratón y con scroll desde Magnolia)
const scene = document.getElementById("scene");
const sceneBg = document.querySelector(".scene-bg");

scene.addEventListener("mousemove", (e) => {
  const rect = scene.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / rect.width - 0.5;
  const relY = (e.clientY - rect.top) / rect.height - 0.5;
  sceneBg.style.transform = `scale(1.03) translate(${-relX * 14}px, ${-relY * 10}px)`;
});

scene.addEventListener("mouseleave", () => {
  sceneBg.style.transform = "scale(1) translate(0, 0)";
});

// Escucha opcional si Magnolia envía el desplazamiento de scroll por postMessage
window.addEventListener("message", (event) => {
  if (event.data && typeof event.data.scrollProgress === "number") {
    const offset = (event.data.scrollProgress - 0.5) * 18;
    sceneBg.style.transform = `scale(1.03) translateY(${offset}px)`;
  }
});

// 3. Nieve suave en Canvas
const canvas = document.getElementById("snowCanvas");
const ctx = canvas.getContext("2d");
let flakes = [];

function resizeCanvas() {
  canvas.width = scene.clientWidth;
  canvas.height = scene.clientHeight;
  const count = Math.floor(canvas.width / 16);
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.7 + 0.3,
    drift: Math.random() * 0.5 - 0.25
  }));
}

function animateSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();

  flakes.forEach((f) => {
    ctx.moveTo(f.x, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    f.y += f.speedY;
    f.x += f.drift + Math.sin(f.y * 0.02) * 0.2;

    if (f.y > canvas.height) {
      f.y = -5;
      f.x = Math.random() * canvas.width;
    }
    if (f.x > canvas.width) f.x = 0;
    if (f.x < 0) f.x = canvas.width;
  });

  ctx.fill();
  requestAnimationFrame(animateSnow);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animateSnow();
