const NOMBRES = [
  "Kaito", "Rina", "Sora", "Yuki", "Haru", "Akira", "Hikari", "Ren",
  "Sakura", "Takeshi", "Mio", "Kenji", "Natsumi", "Ryota", "Aiko",
  "Daiki", "Emi", "Fuyu", "Goro", "Hana"
];

const COLORES = ["#7c5cff", "#d4af37", "#22c55e", "#ec4899", "#06b6d4", "#f97316", "#8b5cf6", "#14b8a6"];

function inicial(nombre) { return nombre[0].toUpperCase(); }

function colorAvatar(nombre) {
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
  return COLORES[Math.abs(hash) % COLORES.length];
}

function cargarEstado(configPodio) {
  const { minutosIniciales, minutosMinDiarios, minutosMaxDiarios } = configPodio;
  let lectores = JSON.parse(localStorage.getItem("podio") || "null");

  if (!lectores) {
    lectores = NOMBRES.map(n => ({
      nombre: n,
      minutos: minutosIniciales,
      ultimaFecha: new Date().toISOString().slice(0, 10)
    }));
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
  }
  localStorage.setItem("podio", JSON.stringify(lectores));
  return lectores.sort((a, b) => b.minutos - a.minutos);
}

export const Podio = {
  async render(contenedorTop3, contenedorResto, configPodio) {
    const lectores = cargarEstado(configPodio);
    const top3 = lectores.slice(0, 3);
    const resto = lectores.slice(3);

    const medallas = ["🥇", "🥈", "🥉"];
    const clases = ["oro", "plata", "bronce"];

    contenedorTop3.innerHTML = top3.map((l, i) => `
      <div class="podio-card ${clases[i]}" style="animation-delay:${i * 0.1}s">
        <div class="medalla">${medallas[i]}</div>
        <div class="avatar" style="color:${colorAvatar(l.nombre)}">${inicial(l.nombre)}</div>
        <div class="nombre">${l.nombre}</div>
        <div class="minutos">${l.minutos.toLocaleString("es")} min</div>
      </div>
    `).join("");

    contenedorResto.innerHTML = resto.map((l, i) => `
      <div class="fila-podio">
        <span class="pos">#${i + 4}</span>
        <div class="avatar-mini" style="color:${colorAvatar(l.nombre)}">${inicial(l.nombre)}</div>
        <span class="nombre">${l.nombre}</span>
        <span class="minutos">${l.minutos.toLocaleString("es")} min</span>
      </div>
    `).join("");
  }
};