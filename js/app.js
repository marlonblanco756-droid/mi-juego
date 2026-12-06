import { API } from "./api.js";
import { TTS } from "./tts.js";
import { Podio } from "./podio.js";

// ===== Estado global =====
let config = null;
let series = [];
let serieActual = null;
let capituloActual = null;
let estadoTTS = "detenido";
let audioActual = null;

// ===== Referencias DOM =====
const $ = sel => document.querySelector(sel);

// ===== Utilidades =====
function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("visible");
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.remove("visible"), 2500);
}

function mostrarVista(nombre) {
  ["feed", "serie", "lector", "podio", "contacto"].forEach(v => {
    const el = $(`#vista-${v}`);
    if (el) el.classList.toggle("oculto", v !== nombre);
  });
  document.querySelectorAll(".nav-link").forEach(a => {
    a.classList.toggle("activo", a.dataset.nav === nombre);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function detenerAudio() {
  if (audioActual) {
    audioActual.pause();
    audioActual.currentTime = 0;
    audioActual = null;
  }
}

// ===== Router por hash =====
function parsearHash() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const partes = hash.split("/").filter(Boolean);

  if (partes[0] === "serie" && partes[1]) {
    if (partes[2]) return abrirCapitulo(partes[1], decodeURIComponent(partes[2]));
    return abrirSerie(partes[1]);
  }
  if (hash === "/podio") { mostrarVista("podio"); return renderPodio(); }
  if (hash === "/contacto") { mostrarVista("contacto"); return; }
  mostrarVista("feed");
}

window.addEventListener("hashchange", parsearHash);

// ===== Feed =====
async function cargarFeed() {
  try {
    config = await API.getConfig();
    series = await API.getSeries();
    renderFeed();
  } catch (e) {
    console.error(e);
    const lista = $("#lista-series");
    if (lista) {
      lista.innerHTML = `<p style="color:#f88;grid-column:1/-1;padding:20px;text-align:center">
        No se pudieron cargar las series. Revisa que existan <code>contenido/config/app.json</code> y los <code>info.json</code> de cada serie.
      </p>`;
    }
  }
}

function renderFeed() {
  const lista = $("#lista-series");
  if (!lista) return;
  lista.innerHTML = series.map((s, i) => {
    const portada = API.urlPortada(s.id, s.portada);
    return `
      <a href="#/serie/${s.id}" class="serie-card" style="animation-delay:${i * 0.05}s">
        <div class="portada" style="background-image:url('${portada}'), linear-gradient(135deg, #4a2fb8, #b8860b)"></div>
        <div class="overlay">
          <h3>${s.titulo}</h3>
          <div class="autor">${s.autor}</div>
          ${s.genero && s.genero.length ? `<span class="genero">${s.genero[0]}</span>` : ""}
        </div>
      </a>
    `;
  }).join("");
  const contador = $("#contador-series");
  if (contador) contador.textContent = `${series.length} ${series.length === 1 ? "serie" : "series"}`;
}

// ===== Serie =====
async function abrirSerie(id) {
  const vista = $("#vista-serie");
  if (!vista) return;
  vista.innerHTML = `<p style="text-align:center;padding:40px;color:#8a8fa8">Cargando…</p>`;
  mostrarVista("serie");

  try {
    serieActual = series.find(s => s.id === id) || await API.getSerie(id);
    const portada = API.urlPortada(serieActual.id, serieActual.portada);
    const caps = [...serieActual.capitulos].sort((a, b) => a.orden - b.orden);

    vista.innerHTML = `
      <a href="#/" class="volver" style="display:inline-block;margin-bottom:16px;color:#8a8fa8">← Volver a series</a>
      <div class="serie-hero">
        <div class="portada-grande" style="background-image:url('${portada}'), linear-gradient(135deg, #4a2fb8, #b8860b)"></div>
        <div>
          <h1>${serieActual.titulo}</h1>
          <div class="meta">
            ${serieActual.autor} · ${caps.length} capítulos · ${serieActual.estado || "En emisión"}
          </div>
          <p>${serieActual.descripcion}</p>
          ${serieActual.genero ? serieActual.genero.map(g => `<span class="genero">${g}</span>`).join(" ") : ""}
        </div>
      </div>
      <div class="seccion-titulo"><h2>Capítulos</h2></div>
      <div class="lista-capitulos">
        ${caps.map((c, i) => `
          <a href="#/serie/${serieActual.id}/${encodeURIComponent(c.archivo)}" class="capitulo-item">
            <div class="capitulo-num">${i + 1}</div>
            <div class="capitulo-info">
              <h4>${c.titulo}</h4>
              <small>Capítulo ${i + 1}${c.audio ? " · 🔊 Audio" : ""}</small>
            </div>
          </a>
        `).join("")}
      </div>
    `;
  } catch (e) {
    console.error(e);
    vista.innerHTML = `<p style="color:#f88;padding:20px">Error cargando la serie.</p>`;
  }
}

// ===== Lector =====
async function abrirCapitulo(serieId, archivo) {
  const vista = $("#vista-lector");
  if (!vista) return;
  vista.innerHTML = `<p style="text-align:center;padding:40px;color:#8a8fa8">Cargando capítulo…</p>`;
  mostrarVista("lector");

  // Detener cualquier reproducción previa
  detenerAudio();
  TTS.detener();
  estadoTTS = "detenido";

  try {
    if (!serieActual || serieActual.id !== serieId) {
      serieActual = series.find(s => s.id === serieId) || await API.getSerie(serieId);
    }
    const capInfo = serieActual.capitulos.find(c => c.archivo === archivo);
    const texto = await API.getCapitulo(serieId, archivo);

    capituloActual = {
      titulo: capInfo?.titulo || archivo,
      texto,
      audio: capInfo?.audio || null
    };

    vista.innerHTML = `
      <div class="lector-container">
        <div class="lector-header">
          <a href="#/serie/${serieId}" class="volver">← ${serieActual.titulo}</a>
          <h1>${capituloActual.titulo}</h1>
          <div class="progreso"><div id="barra-progreso"></div></div>
        </div>
        <div class="lector-texto" id="texto-capitulo">${texto}</div>
      </div>
    `;

    // Barra de progreso de scroll
    const barra = $("#barra-progreso");
    const cont = $("#texto-capitulo");
    if (barra && cont) {
      setTimeout(() => {
        barra.style.width = "0%";
        cont.scrollTop = 0;
        cont.addEventListener("scroll", () => {
          const max = cont.scrollHeight - cont.clientHeight;
          const p = max > 0 ? (cont.scrollTop / max) * 100 : 0;
          barra.style.width = Math.min(100, Math.max(0, p)) + "%";
        });
      }, 100);
    }

    // Configurar reproductor
    $("#rep-titulo").textContent = capituloActual.titulo;
    $("#rep-estado").textContent = capituloActual.audio ? "Listo para reproducir" : "Listo para leer";
    $("#reproductor").classList.remove("oculto");
    actualizarBotonPlay();
  } catch (e) {
    console.error(e);
    vista.innerHTML = `<p style="color:#f88;padding:20px">Error cargando el capítulo.</p>`;
  }
}

// ===== Podio =====
async function renderPodio() {
  if (!config) {
    try {
      config = await API.getConfig();
    } catch {
      config = { podio: { minutosIniciales: 100, minutosMinDiarios: 30, minutosMaxDiarios: 90 } };
    }
  }
  await Podio.render($("#podio-top3"), $("#podio-resto"), config.podio);
}

// ===== Reproductor =====
function actualizarBotonPlay() {
  const btn = $("#btn-play");
  if (!btn) return;
  if (estadoTTS === "reproduciendo") {
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
    btn.classList.add("reproduciendo");
  } else {
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    btn.classList.remove("reproduciendo");
  }
}

$("#btn-play").addEventListener("click", () => {
  if (!capituloActual) return toast("Abre un capítulo primero");

  // === Modo MP3 ===
  if (capituloActual.audio) {
    if (!audioActual) {
      audioActual = new Audio(API.urlAudio(serieActual.id, capituloActual.audio));
      audioActual.preload = "auto";

      audioActual.addEventListener("play", () => {
        estadoTTS = "reproduciendo";
        $("#rep-estado").textContent = "Reproduciendo…";
        actualizarBotonPlay();
      });
      audioActual.addEventListener("pause", () => {
        if (!audioActual.ended) {
          estadoTTS = "pausado";
          $("#rep-estado").textContent = "Pausado";
          actualizarBotonPlay();
        }
      });
      audioActual.addEventListener("ended", () => {
        estadoTTS = "detenido";
        $("#rep-estado").textContent = "Listo";
        actualizarBotonPlay();
      });
      audioActual.addEventListener("error", () => {
        toast("No se pudo cargar el audio. Verifica el archivo MP3.");
        estadoTTS = "detenido";
        $("#rep-estado").textContent = "Error de audio";
        actualizarBotonPlay();
      });
    }

    if (audioActual.paused) {
      audioActual.play().catch(() => toast("No se pudo reproducir el audio"));
    } else {
      audioActual.pause();
    }
    return;
  }

  // === Modo TTS (sin MP3) ===
  if (estadoTTS === "reproduciendo") {
    TTS.pausar();
    estadoTTS = "pausado";
    $("#rep-estado").textContent = "Pausado";
  } else if (estadoTTS === "pausado") {
    TTS.reanudar();
    estadoTTS = "reproduciendo";
    $("#rep-estado").textContent = "Reproduciendo…";
  } else {
    TTS.leer(capituloActual.texto, {
      onEstado: (e) => {
        estadoTTS = e;
        $("#rep-estado").textContent = e === "reproduciendo" ? "Reproduciendo…" : "Listo";
        actualizarBotonPlay();
      }
    });
    estadoTTS = "reproduciendo";
    $("#rep-estado").textContent = "Reproduciendo…";
  }
  actualizarBotonPlay();
});

$("#btn-pause").addEventListener("click", () => {
  if (capituloActual?.audio && audioActual && !audioActual.paused) {
    audioActual.pause();
    return;
  }
  if (estadoTTS === "reproduciendo") {
    TTS.pausar();
    estadoTTS = "pausado";
    $("#rep-estado").textContent = "Pausado";
    actualizarBotonPlay();
  }
});

$("#btn-stop").addEventListener("click", () => {
  detenerAudio();
  TTS.detener();
  estadoTTS = "detenido";
  $("#rep-estado").textContent = "Listo";
  actualizarBotonPlay();
});

// ===== Init =====
(async function init() {
  await cargarFeed();
  parsearHash();
})();