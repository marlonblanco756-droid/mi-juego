const BASE_URL = "https://raw.githubusercontent.com/marlonblanco756-droid/mi-juego/main/contenido/";

async function obtenerJSON(ruta) {
  const res = await fetch(BASE_URL + ruta);
  if (!res.ok) throw new Error(`Error ${res.status} en ${ruta}`);
  return res.json();
}

async function obtenerTexto(ruta) {
  const res = await fetch(BASE_URL + ruta);
  if (!res.ok) throw new Error(`Error ${res.status} en ${ruta}`);
  return res.text();
}

export const API = {
  async getConfig() {
    return obtenerJSON("config/app.json");
  },
  async getSeries() {
    const index = await obtenerJSON("series/index.json");
    return Promise.all(
      index.series.map(s => obtenerJSON(`series/${s.id}/info.json`))
    );
  },
  async getSerie(id) {
    return obtenerJSON(`series/${id}/info.json`);
  },
  async getCapitulo(serieId, archivo) {
    return obtenerTexto(`series/${serieId}/${archivo}`);
  },
  urlPortada(serieId, portada) {
    return BASE_URL + `series/${serieId}/${portada}`;
  },
  BASE_URL
};
urlAudio(serieId, audio) {
  return BASE_URL + `series/${serieId}/${audio}`;
},