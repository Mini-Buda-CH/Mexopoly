// Sonidos generados en el navegador, sin archivos de audio
let SONIDO = true;

let audio = null;

// Prepara el audio, o devuelve null si está apagado o no hay soporte
function prepararAudio() {
  if (!SONIDO || !window.AudioContext) {
    return null;
  }
  audio = audio || new AudioContext();
  if (audio.state !== 'running') {
    audio.resume().catch(() => {});
  }
  return audio;
}

// Golpe corto que baja de tono; el inicio va en segundos
function golpe(ctx, inicio, tipo, tono, volumen, duracion) {
  const t = ctx.currentTime + inicio;
  const onda = ctx.createOscillator();
  const ganancia = ctx.createGain();
  onda.type = tipo;
  onda.frequency.setValueAtTime(tono, t);
  onda.frequency.exponentialRampToValueAtTime(tono / 2, t + duracion);
  ganancia.gain.setValueAtTime(volumen, t);
  ganancia.gain.exponentialRampToValueAtTime(0.001, t + duracion);
  onda.connect(ganancia).connect(ctx.destination);
  onda.start(t);
  onda.stop(t + duracion);
}

// Dados que chocan contra la mesa, cada vez más suave
function sonarDados() {
  const ctx = prepararAudio();
  if (!ctx) {
    return;
  }
  [0, 0.07, 0.13, 0.22, 0.32, 0.44].forEach((inicio, i) => {
    golpe(ctx, inicio, 'triangle', 700 + Math.random() * 500, 0.35 - i * 0.04, 0.05);
  });
}

// Ficha que cae en una casilla
function sonarBrinco(inicio) {
  const ctx = prepararAudio();
  if (ctx) {
    golpe(ctx, inicio, 'sine', 420, 0.3, 0.09);
  }
}

// Enciende o apaga el sonido y lo recuerda
function toggleSonido(encender) {
  SONIDO = typeof encender === 'boolean' ? encender : !SONIDO;
  try {
    localStorage.setItem('turista-sonido', SONIDO ? 'si' : 'no');
  } catch (e) {}
  const b = document.getElementById('btn-sonido');
  b.setAttribute('aria-pressed', String(SONIDO));
  b.querySelector('use').setAttribute('href', SONIDO ? '#i-sonido' : '#i-sonido-off');
  b.dataset.tip = (SONIDO ? 'Sonido encendido' : 'Sonido apagado') + ' (M)';
  b.setAttribute('aria-label', SONIDO ? 'Apagar sonido' : 'Encender sonido');
}

// Preferencia guardada; sin ella empieza encendido
function cargarSonido() {
  let guardado = null;
  try {
    guardado = localStorage.getItem('turista-sonido');
  } catch (e) {}
  toggleSonido(guardado !== 'no');
}
