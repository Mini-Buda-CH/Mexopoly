// Posición de cada casilla en la cuadrícula
function getGridPos(i) {
  if (i <= 10) {
    return [11, i + 1];
  }
  if (i <= 19) {
    return [11 - (i - 10), 11];
  }
  if (i <= 30) {
    return [1, 11 - (i - 20)];
  }
  return [i - 29, 1];
}

// Arma el tablero
function buildBoard() {
  const board = document.getElementById('board');
  board.innerHTML = '';
  const center = document.createElement('div');
  center.className = 'cell center';
  center.innerHTML = `<img id="logo-tablero" src="assets/img/logo-ch.png" alt="CH" width="596" height="596" onerror="this.style.display='none'">
      <div class="center-title">Turista Mexicano</div>`;
  board.appendChild(center);
  for (let i = 0; i < 40; i++) {
    const [row, col] = getGridPos(i);
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.id = `cell-${i}`;
    cell.style.cssText = `grid-column:${col};grid-row:${row};`;
    cell.setAttribute('role', 'button');
    cell.tabIndex = i === 0 ? 0 : -1;
    cell.onclick = () => tocarCasilla(i);
    board.appendChild(cell);
  }
  if (!board.dataset.teclado) {
    board.dataset.teclado = 'si';
    board.addEventListener('keydown', teclaEnTablero);
  }
}

// Dibuja una casilla
function renderCell(cell, i) {
  const d = G.board[i];
  let html;
  if (d.pd) {
    html = `<div class="cbar bc-${d.pd.bloque}"></div>`;
  } else if (d.t === 'carta') {
    html = `<div class="cbar cbar-carta"></div>`;
  } else if (d.t === 'llamada') {
    html = `<div class="cbar cbar-llamada"></div>`;
  } else {
    html = `<div class="cbar bc-especial"></div>`;
  }
  html += `<div class="cn">${d.n}</div>`;
  if (d.pd) {
    html += `<div class="cp">$${fmt(d.pd.precio)}</div>`;
  }
  if (d.owner !== null) {
    const dueno = byId(d.owner);
    html += `<div class="cowner" style="background:${dueno.color}"><span class="cowner-ficha">${dueno.ficha}</span></div>`;
    if (d.mortgaged) {
      html += `<div class="cmort">🏦 Hipotecada</div>`;
    } else if (d.hotel) {
      html += `<span class="cbuild">🏨</span>`;
    } else if (d.houses > 0) {
      html += `<span class="cbuild">${'🏠'.repeat(d.houses)}</span>`;
    }
  }
  const here = G.players.filter(p => posVisible(p) === i && !p.bankrupt && !fichaEnVuelo(p));
  if (here.length) {
    html += `<div class="cpieces${here.length >= 3 ? ' many' : ''}">${here
      .map(
        p =>
          `<span class="piece${p.id === G.turn ? ' activa' : ''}" style="--pc:${p.color}" title="${esc(p.name)}">${p.ficha}</span>`
      )
      .join('')}</div>`;
  }
  cell.innerHTML = html;
  cell.setAttribute('aria-label', describirCasilla(d, here));
}

// Nombre de la casilla sin emojis
function nombreLimpio(n) {
  return n
    .replace(/[^\p{L}\p{N}\s/¡!.,-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Texto que leen los lectores de pantalla
function describirCasilla(d, aqui) {
  const partes = [nombreLimpio(d.n)];
  if (d.pd) {
    partes.push(`$${fmt(d.pd.precio)}`);
  }
  if (d.owner !== null) {
    partes.push(`dueño ${byId(d.owner).name}`);
    if (d.mortgaged) {
      partes.push('hipotecada');
    } else if (d.hotel) {
      partes.push('hotel');
    } else if (d.houses > 0) {
      partes.push(d.houses === 1 ? '1 casa' : `${d.houses} casas`);
    }
  }
  if (aqui.length) {
    partes.push('aquí: ' + aqui.map(p => p.name).join(', '));
  }
  return partes.join(', ');
}

// Casilla que ocupa una fila y columna de la cuadrícula
function casillaEn(fila, columna) {
  for (let i = 0; i < 40; i++) {
    const [f, c] = getGridPos(i);
    if (f === fila && c === columna) {
      return i;
    }
  }
  return null;
}

// Mueve el foco a una casilla
function enfocarCasilla(i) {
  document.querySelectorAll('#board .cell[tabindex]').forEach(c => (c.tabIndex = -1));
  const destino = document.getElementById(`cell-${i}`);
  destino.tabIndex = 0;
  destino.focus();
}

// Flechas, Inicio, Fin y Enter sobre el tablero
function teclaEnTablero(e) {
  const actual = e.target.closest('.cell');
  if (!actual || !actual.id) {
    return;
  }
  const i = Number(actual.id.slice(5));
  const direcciones = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1]
  };
  let destino = null;
  if (direcciones[e.key]) {
    const [f, c] = getGridPos(i);
    destino = casillaEn(f + direcciones[e.key][0], c + direcciones[e.key][1]);
  } else if (e.key === 'Home') {
    destino = 0;
  } else if (e.key === 'End') {
    destino = cp().pos;
  } else if (e.key === 'Enter' || (e.key === ' ' && !G.animando)) {
    e.preventDefault();
    e.stopPropagation();
    showCellInfo(i);
    return;
  } else {
    return;
  }
  e.preventDefault();
  if (destino !== null) {
    enfocarCasilla(destino);
  }
}

// Lupa activa en pantallas angostas
let lupaActiva = false;

function pantallaAngosta() {
  return Boolean(window.matchMedia && matchMedia('(max-width: 900px)').matches);
}

// En celular el primer toque acerca y el segundo abre la casilla
function tocarCasilla(i) {
  if (pantallaAngosta() && !lupaActiva && !G.animando) {
    lupaActiva = true;
    camara(i, MS_CAMARA);
    document.getElementById('btn-lupa').classList.remove('hidden');
    return;
  }
  showCellInfo(i);
}

// Regresa a la vista completa
function verTodo() {
  quitarLupa();
  camara(null, MS_CAMARA);
}

// Apaga la lupa sin mover la cámara
function quitarLupa() {
  lupaActiva = false;
  document.getElementById('btn-lupa').classList.add('hidden');
}

// Casilla donde se ve la ficha
function posVisible(p) {
  return G.animando && G.animando.pid === p.id ? G.animando.pos : p.pos;
}

// La ficha se está animando aparte
function fichaEnVuelo(p) {
  return Boolean(G.animando && G.animando.vuela && G.animando.pid === p.id);
}

// Redibuja el tablero
function refreshBoard() {
  detectarSaltos();
  for (let i = 0; i < 40; i++) {
    const c = document.getElementById(`cell-${i}`);
    if (c) {
      renderCell(c, i);
    }
  }
  marcarCasillas();
}

// Resalta la casilla en turno y la señalada
function marcarCasillas() {
  const turno = cp().bankrupt ? -1 : posVisible(cp());
  const resalta = G.resalta != null && !byId(G.resalta).bankrupt ? posVisible(byId(G.resalta)) : -1;
  for (let i = 0; i < 40; i++) {
    const c = document.getElementById(`cell-${i}`);
    if (!c) {
      continue;
    }
    c.classList.toggle('turno', i === turno);
    c.classList.toggle('resalta', i === resalta);
  }
}

function resaltar(pid) {
  G.resalta = pid;
  marcarCasillas();
}

// Información de una casilla
function showCellInfo(idx) {
  const c = G.board[idx];
  let body = '';
  if (c.pd) {
    const pd = c.pd;
    body = `<b>Precio:</b> $${fmt(pd.precio)}<br>`;
    if (pd.esAutobus) {
      body += `Alquiler: $${pd.rentas.map(fmt).join(' / $')} (con 1, 2, 3 o 4 líneas)<br>`;
    } else if (pd.esSecretaria) {
      body += `Alquiler: dados × $500 (una secretaría) / dados × $1,000 (ambas)<br>`;
    } else {
      body += `Alquiler: base $${fmt(pd.rentas[0])} | 1🏠 $${fmt(pd.rentas[1])} | 2🏠 $${fmt(pd.rentas[2])} | 3🏠 $${fmt(pd.rentas[3])} | 4🏠 $${fmt(pd.rentas[4])} | 🏨 $${fmt(pd.rentas[5])}<br>Casa: $${fmt(pd.casa)} · Hotel: $${fmt(pd.hotel)}<br>`;
    }
    body += `Hipoteca: $${fmt(pd.hipoteca)}<br>`;
    if (c.owner !== null) {
      const op = byId(c.owner);
      body += `<span class="pdot" style="display:inline-block;background:${op.color}"></span> Dueño: <b>${esc(op.name)}</b>`;
      if (c.mortgaged) {
        body += ' 🏦 <b>Hipotecada</b>';
      } else if (c.hotel) {
        body += ' | 🏨 Hotel';
      } else if (c.houses) {
        body += ` | ${c.houses} 🏠`;
      }
    } else {
      body += '<b>Disponible</b>';
    }
  } else {
    const info = {
      especial: `Cobras $${fmt(SUELDO)} cada vez que pasas o caes aquí.`,
      detenido: `Si caes aquí quedas detenido: paga $${fmt(FIANZA)} o espera 3 turnos y regresa a SALIDA sin sueldo.`,
      df: 'Ciudad de la esperanza: sólo esperas tu siguiente turno.',
      islas: `Pagas $${fmt(MULTA_ISLAS)} y pierdes 3 turnos. No puedes comprar, vender, hipotecar ni cobrar alquileres.`,
      carta: 'Toma una carta y sigue sus instrucciones.',
      llamada: 'Toma una llamada y sigue sus instrucciones.'
    };
    body = info[c.t] || '';
  }
  showModal(
    c.n,
    body,
    '<button class="btn btn-pass btn-lg mdefault noprimary" onclick="closeModal()">Cerrar</button>'
  );
}
