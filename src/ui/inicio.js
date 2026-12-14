// Campos de nombres
function updatePInputs() {
  const n = parseInt(document.getElementById('num-players').value, 10);
  const g = document.getElementById('player-grid');
  const prev = [...g.querySelectorAll('input')].map(i => i.value);
  g.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const w = document.createElement('div');
    w.className = 'piw' + (i >= n ? ' hidden' : '');
    w.innerHTML = `<label for="p${i + 1}">Jugador ${i + 1} ${FICHAS[i]}</label><input type="text" id="p${i + 1}" maxlength="16" placeholder="${DNAMES[i]}">`;
    w.querySelector('input').value = prev[i] ?? DNAMES[i];
    g.appendChild(w);
  }
}

// Campo de minutos
function updateModeInputs() {
  document
    .getElementById('time-wrap')
    .classList.toggle('hidden', document.getElementById('game-mode').value !== 'tiempo');
}

// Inicia la partida
function startGame() {
  const n = parseInt(document.getElementById('num-players').value, 10);
  const names = [];
  for (let i = 1; i <= n; i++) {
    let v = (document.getElementById(`p${i}`).value || '').trim() || DNAMES[i - 1];
    while (names.includes(v)) {
      v += ` (${i})`;
    }
    names.push(v);
  }
  const modo = document.getElementById('game-mode').value;
  const minutos = parseInt(document.getElementById('time-limit').value, 10);
  if (modo === 'tiempo' && !(minutos > 0)) {
    alert('Escribe un límite de tiempo válido en minutos');
    return;
  }
  initGame(names, modo === 'tiempo' ? minutos : null);
  entrarAlJuego();
  log('═ ¡Que inicie el viaje por tierra Azteca! ═', 'turn');
  log(`Jugadores: ${names.join(', ')}`, 'info');
  log(`Cada uno recibe $${fmt(DINERO_INICIAL)} dolaramas.`, 'info');
  log(
    modo === 'tiempo'
      ? `Modo: límite de tiempo (${minutos} min). Al final gana el más rico.`
      : 'Modo: juego largo. Gana el último que no quiebre.',
    'info'
  );
  G.turn = sortearInicio();
  log(`${cp().name} sacó el número más alto y empieza`, 'good');
  iniciarTemporizador();
  guardarPartida();
  startTurn();
}

// Cambia de la pantalla de inicio al tablero
function entrarAlJuego() {
  reiniciarAnimacion();
  reiniciarEfectos();
  document.getElementById('screen-start').style.display = 'none';
  document.getElementById('screen-game').style.display = 'flex';
  buildBoard();
}

// Arranca el temporizador en el modo con límite de tiempo
function iniciarTemporizador() {
  if (G.endsAt) {
    tickTimer();
    timerId = setInterval(tickTimer, 1000);
  }
}

// Aviso de partida guardada en la pantalla de inicio
function mostrarPartidaGuardada() {
  const datos = leerPartida();
  const caja = document.getElementById('partida-guardada');
  const boton = document.getElementById('btn-empezar');
  if (!datos) {
    caja.classList.add('hidden');
    boton.textContent = '¡A jugar!';
    return;
  }
  const fecha = new Date(datos.fecha).toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
  document.getElementById('partida-resumen').textContent =
    `Partida guardada: ${datos.players.length} jugadores, turno ${datos.turnNumber + 1}, ${fecha}`;
  caja.classList.remove('hidden');
  boton.textContent = 'Nueva partida';
}

// Continúa la partida guardada
function continuarPartida() {
  const datos = leerPartida();
  if (!datos) {
    mostrarPartidaGuardada();
    return;
  }
  cargarPartida(datos);
  entrarAlJuego();
  (datos.bitacora || []).forEach(([cls, texto]) => log(texto, cls || 'info'));
  log('Partida guardada recuperada', 'good');
  iniciarTemporizador();
  startTurn();
}
