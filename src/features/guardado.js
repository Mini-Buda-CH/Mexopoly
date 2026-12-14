// Clave de la partida guardada en el navegador
const CLAVE_PARTIDA = 'turista-partida';

// Guarda la partida entre turnos
function guardarPartida() {
  if (!G.players || G.over) {
    return;
  }
  const bitacora = [...document.querySelectorAll('#log-area .le')]
    .slice(-60)
    .map(el => [el.className.replace('le', '').trim(), el.textContent]);
  const datos = {
    version: 1,
    fecha: Date.now(),
    players: G.players,
    board: G.board.map(c => ({
      owner: c.owner,
      houses: c.houses,
      hotel: c.hotel,
      mortgaged: c.mortgaged,
      heredadaTurno: c.heredadaTurno
    })),
    turn: G.turn,
    turnNumber: G.turnNumber,
    lastDiceSum: G.lastDiceSum,
    casasBanco: G.casasBanco,
    hotelesBanco: G.hotelesBanco,
    mazos: G.mazos,
    restanteMs: G.endsAt ? Math.max(0, G.endsAt - Date.now()) : null,
    bitacora
  };
  try {
    localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(datos));
  } catch (e) {}
}

// Lee la partida guardada, o null si no hay una válida
function leerPartida() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_PARTIDA));
    const valida =
      datos &&
      datos.version === 1 &&
      Array.isArray(datos.players) &&
      datos.players.length >= 2 &&
      Array.isArray(datos.board) &&
      datos.board.length === 40;
    return valida ? datos : null;
  } catch (e) {
    return null;
  }
}

// Borra la partida guardada
function borrarPartida() {
  try {
    localStorage.removeItem(CLAVE_PARTIDA);
  } catch (e) {}
}

// Restaura el estado de una partida guardada
function cargarPartida(datos) {
  initGame(
    datos.players.map(p => p.name),
    null
  );
  G.players.forEach((p, i) => Object.assign(p, datos.players[i]));
  G.board.forEach((c, i) => Object.assign(c, datos.board[i]));
  G.turn = datos.turn;
  G.turnNumber = datos.turnNumber;
  G.lastDiceSum = datos.lastDiceSum;
  G.casasBanco = datos.casasBanco;
  G.hotelesBanco = datos.hotelesBanco;
  G.mazos = datos.mazos;
  G.endsAt = datos.restanteMs === null ? null : Date.now() + datos.restanteMs;
}
