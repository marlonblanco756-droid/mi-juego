const BASE_URL = "https://raw.githubusercontent.com/marlonblanco756-droid/mi-juego/main/contenido/";
let seriesCache = [];
let serieActual = null;

async function init() {
  mostrarVista("feed");
  await cargarSeries();
}

async function cargarSeries() {
  const index = await fetch(BASE_URL + "series/index.json").then(r => r.json());
  seriesCache = await Promise.all(
    index.series.map(s => fetch(BASE_URL + `series/${s.id}/info.json`).then(r => r.json()))
  );
  renderizarSeries();
}

function renderizarSeries() {
  const cont = document.getElementById("lista-series");
  cont.innerHTML = seriesCache.map(s => `
    <div class="serie-card" onclick="abrirSerie('${s.id}')">
      <img src="${BASE_URL}series/${s.id}/${s.portada}" alt="${s.titulo}"
           onerror="this.style.background='#2a3050';this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22/>'">
      <div class="info">
        <h3>${s.titulo}</h3>
        <p>${s.autor}</p>
      </div>
    </div>
  `).join("");
}

function abrirSerie(id) {
  serieActual = seriesCache.find(s => s.id === id);
  document.getElementById("serie-titulo").textContent = serieActual.titulo;
  document.getElementById("serie-desc").textContent = serieActual.descripcion;
  document.getElementById("lista-capitulos").innerHTML = serieActual.capitulos
    .sort((a, b) => a.orden - b.orden)
    .map(c => `
      <div class="capitulo-item" onclick="abrirCapitulo('${c.archivo}', '${c.titulo}')">
        ${c.titulo}
      </div>
    `).join("");
  mostrarVista("serie");
}

function volverASerie() {
  if (serieActual) mostrarVista("serie");
  else mostrarVista("feed");
}

async function abrirCapitulo(archivo, titulo) {
  const texto = await fetch(BASE_URL + `series/${serieActual.id}/${archivo}`).then(r => r.text());
  document.getElementById("lector-titulo").textContent = titulo;
  document.getElementById("lector-texto").textContent = texto;
  textoActual = texto;
  detenerLectura();
  mostrarVista("lector");
}

function mostrarVista(nombre) {
  ["feed", "serie", "lector", "podio", "contacto"].forEach(v => {
    document.getElementById(`vista-${v}`).classList.toggle("oculto", v !== nombre);
  });
  if (nombre === "podio") cargarPodio();
}

init();