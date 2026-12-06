const NOMBRES = [
  "Kaito", "Rina", "Sora", "Yuki", "Haru", "Akira", "Hikari", "Ren",
  "Sakura", "Takeshi", "Mio", "Kenji", "Natsumi", "Ryota", "Aiko",
  "Daiki", "Emi", "Fuyu", "Goro", "Hana"
];

const BASE_URL = "https://raw.githubusercontent.com/marlonblanco756-droid/mi-juego/main/contenido/";

async function cargarPodio() {
  const config = await fetch(BASE_URL + "config/app.json").then(r => r.json());
  const { minutosIniciales, minutosMinDiarios, minutosMaxDiarios } = config.podio;

  let lectores = JSON.parse(localStorage.getItem("podio") || "null");

  if (!lectores) {
    lectores = NOMBRES.map((nombre, i) => ({
      nombre,
      minutos: minutosIniciales,
      ultimaFecha: new Date().toISOString().slice(0, 10)
    }));
    localStorage.setItem("podio", JSON.stringify(lectores));
  } else {
    const hoy = new Date().toISOString().slice(0, 10);
    lectores.forEach(l => {
      if (l.ultimaFecha !== hoy) {
        const dias = Math.max(1, Math.floor((new Date(hoy) - new Date(l.ultimaFecha)) / 86400000));
        for (let i = 0; i < dias; i++) {
          l.minutos += Math.floor(Math.random() * (minutosMaxDiarios - minutosMinDiarios + 1)) + minutosMinDiarios;
        }
        l.ultimaFecha = hoy;
      }
    });
    localStorage.setItem("podio", JSON.stringify(lectores));
  }

  renderizarPodio(lectores);
}

function renderizarPodio(lectores) {
  const ordenados = [...lectores].sort((a, b) => b.minutos - a.minutos);
  const top3 = ordenados.slice(0, 3);
  const resto = ordenados.slice(3);

  const medallas = ["🥇", "🥈", "🥉"];
  const clases = ["oro", "plata", "bronce"];

  document.getElementById("podio-top3").innerHTML = top3.map((l, i) => `
    <div class="podio-item ${clases[i]}">
      <div style="font-size:1.5rem">${medallas[i]}</div>
      <strong>${l.nombre}</strong>
      <span>${l.minutos} min</span>
    </div>
  `).join("");

  document.getElementById("podio-resto").innerHTML = resto.map((l, i) => `
    <div class="podio-item">
      <span>#${i + 4} ${l.nombre}</span>
      <span>${l.minutos} min</span>
    </div>
  `).join("");
}