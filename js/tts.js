let vozActual = null;
let textoActual = "";

function cargarVoces() {
  const voces = speechSynthesis.getVoices();
  vozActual = voces.find(v => v.lang.startsWith("es")) || voces[0];
}

speechSynthesis.onvoiceschanged = cargarVoces;
cargarVoces();

function leerTexto() {
  if (!textoActual) return;
  speechSynthesis.cancel();
  const velocidad = parseFloat(document.getElementById("velocidad").value);
  const utt = new SpeechSynthesisUtterance(textoActual);
  utt.lang = vozActual ? vozActual.lang : "es-ES";
  utt.voice = vozActual;
  utt.rate = velocidad;
  speechSynthesis.speak(utt);
}

function pausarLectura() {
  if (speechSynthesis.speaking) {
    if (speechSynthesis.paused) speechSynthesis.resume();
    else speechSynthesis.pause();
  }
}

function detenerLectura() {
  speechSynthesis.cancel();
}