let vozSeleccionada = null;
let utteranceActual = null;

function cargarVoces() {
  const voces = speechSynthesis.getVoices();
  vozSeleccionada =
    voces.find(v => v.lang.startsWith("es") && v.localService) ||
    voces.find(v => v.lang.startsWith("es")) ||
    voces[0];
}

speechSynthesis.onvoiceschanged = cargarVoces;
cargarVoces();

export const TTS = {
  leer(texto, { onEstado, onFin } = {}) {
    speechSynthesis.cancel();
    utteranceActual = new SpeechSynthesisUtterance(texto);
    if (vozSeleccionada) {
      utteranceActual.voice = vozSeleccionada;
      utteranceActual.lang = vozSeleccionada.lang;
    }
    utteranceActual.rate = 1;
    utteranceActual.pitch = 1;

    utteranceActual.onstart = () => onEstado?.("reproduciendo");
    utteranceActual.onpause = () => onEstado?.("pausado");
    utteranceActual.onresume = () => onEstado?.("reproduciendo");
    utteranceActual.onend = () => { onEstado?.("detenido"); onFin?.(); };
    utteranceActual.onerror = () => onEstado?.("detenido");

    speechSynthesis.speak(utteranceActual);
  },
  pausar() { if (speechSynthesis.speaking) speechSynthesis.pause(); },
  reanudar() { if (speechSynthesis.paused) speechSynthesis.resume(); },
  detener() { speechSynthesis.cancel(); },
  estaHablando() { return speechSynthesis.speaking; },
  estaPausado() { return speechSynthesis.paused; }
};