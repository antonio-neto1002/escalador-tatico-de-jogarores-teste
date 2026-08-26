/* ============================================
   ESCALADOR TÁTICO — App
   ============================================ */

// ==================== CONSTANTS & DATA ====================

const FORMATIONS = {
  '4-4-2':   [[170,460],[75,385],[140,385],[200,385],[265,385],[60,275],[130,275],[210,275],[280,275],[120,165],[220,165]],
  '4-3-3':   [[170,460],[75,385],[140,385],[200,385],[265,385],[100,285],[170,260],[240,285],[100,155],[170,140],[240,155]],
  '4-2-3-1': [[170,460],[75,385],[140,385],[200,385],[265,385],[120,310],[220,310],[80,215],[170,205],[260,215],[170,120]],
  '3-5-2':   [[170,460],[100,390],[170,375],[240,390],[65,280],[130,268],[200,268],[265,280],[170,195],[110,155],[230,155]],
  '5-3-2':   [[170,460],[45,375],[110,390],[170,378],[230,390],[295,375],[100,275],[170,258],[240,275],[120,155],[220,155]],
  '4-1-4-1': [[170,460],[75,385],[140,385],[200,385],[265,385],[170,315],[65,225],[130,215],[210,215],[275,225],[170,120]],
};

const POSITIONS = {
  '4-4-2':   ['GK','LD','ZAG','ZAG','LD','MEI','MEI','MEI','MEI','ATA','ATA'],
  '4-3-3':   ['GK','LD','ZAG','ZAG','LD','MEI','VOL','MEI','PNT','CA','PNT'],
  '4-2-3-1': ['GK','LD','ZAG','ZAG','LD','VOL','VOL','MEI','MEI','MEI','CA'],
  '3-5-2':   ['GK','ZAG','ZAG','ZAG','ALA','VOL','MEI','ALA','MEI','ATA','ATA'],
  '5-3-2':   ['GK','ALA','ZAG','ZAG','ZAG','ALA','VOL','MEI','MEI','ATA','ATA'],
  '4-1-4-1': ['GK','LD','ZAG','ZAG','LD','VOL','ALA','MEI','MEI','ALA','CA'],
};

const FORMATION_ANALYSIS = {
  '4-4-2': {
    pros: ['Equilíbrio defensivo e ofensivo', 'Fácil de organizar no campo', 'Duas linhas de 4 bem definidas'],
    cons: ['Pouca criatividade no meio', 'Atacantes podem ficar isolados', 'Fraqueza contra alas adversários']
  },
  '4-3-3': {
    pros: ['Pressão alta eficiente', 'Ataque com 3 opções', 'Controle do meio com 3 meias'],
    cons: ['Exige laterais muito trabalhadores', 'Fragilidade se o meio cair', 'Dependência do CA']
  },
  '4-2-3-1': {
    pros: ['Versatilidade tática', 'Barr dupla protege a zaga', 'Meia armador cria jogadas'],
    cons: ['CA pode ficar isolado', 'Exige 11 muito disciplineado', 'Transição lenta se perder a bola']
  },
  '3-5-2': {
    pros: ['Superioridade no meio', 'Alas atacam e defendem', 'Ataque com dupla de FW'],
    cons: ['Fragilidade nas costas dos alas', 'Exige zagueiro vértice bom', 'Pouco espaço para alas criativos']
  },
  '5-3-2': {
    pros: ['Fortaleza defensiva', 'Contra-ataques com 2 atacantes', 'Difícil de ser penetrado'],
    cons: ['Ataque limitado sem alas', 'Pouca criatividade', 'Jogo reativo, pouco posse']
  },
  '4-1-4-1': {
    pros: ['Volante protege muito bem', 'Linha de 4 ofensiva', 'Flexibilidade entre defesa e ataque'],
    cons: ['CA muito isolado', 'Volante sobrecarregado', 'Depende da mobilidade do CA']
  }
};

const DEFAULT_NAMES = ['Goleiro','João','Pedro','Lucas','Rafael','Mateus','Carlos','Bruno','Felipe','André','Marcos'];


// ==================== STATE ====================

let state = {
  currentFormation: '4-4-2',
  playerNames: [...DEFAULT_NAMES],
  playerNumbers: [1,2,3,4,5,6,7,8,9,10,11],
  playerPositions: [...POSITIONS['4-4-2']],
  customPositions: {},
  kitColor: '#2563eb',
  teamName: 'Meu Time',
  reservePlayers: [
    { name: 'Thiago', number: 12, position: 'GK' },
    { name: 'Felipão', number: 13, position: 'ZAG' },
    { name: 'Wellington', number: 14, position: 'MEI' },
  ],
};

let editingIndex = null;
let editingReserveIndex = null;
let isEditingReserve = false;


// ==================== PERSISTENCE ====================

const STORAGE_KEY = 'escalador_tatico_state';

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e) {}
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      state = { ...state, ...JSON.parse(saved) };
    }
  } catch(e) {}
}


// ==================== URL SHARING ====================

function encodeShareURL() {
  const data = {
    f: state.currentFormation,
    n: state.playerNames,
    num: state.playerNumbers,
    pos: state.playerPositions,
    cp: state.customPositions,
    c: state.kitColor,
    t: state.teamName,
    r: state.reservePlayers,
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  return window.location.origin + window.location.pathname + '#' + b64;
}

function loadFromURL() {
  const hash = window.location.hash.slice(1);
  if (!hash) return false;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(hash))));
    if (data.f) state.currentFormation = data.f;
    if (data.n) state.playerNames = data.n;
    if (data.num) state.playerNumbers = data.num;
    if (data.pos) state.playerPositions = data.pos;
    if (data.cp) state.customPositions = data.cp;
    if (data.c) state.kitColor = data.c;
    if (data.t) state.teamName = data.t;
    if (data.r) state.reservePlayers = data.r;
    return true;
  } catch(e) { return false; }
}


// ==================== TOAST ====================

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}


// ==================== PLAYER RENDERING ====================

function getFormationCoords(formation) {
  const base = FORMATIONS[formation];
  const custom = state.customPositions[formation];
  if (!custom) return base;
  return base.map((pos, i) => custom[i] || pos);
}

function createPlayerElement(i, cx, cy) {
  const name = state.playerNames[i] || `Jogador ${i+1}`;
  const isGK = i === 0;
  const fill = isGK ? '#e0a020' : state.kitColor;
  const num = state.playerNumbers[i] || (i + 1);
  const posStr = state.playerPositions[i] || POSITIONS[state.currentFormation][i];
  const NS = 'http://www.w3.org/2000/svg';

  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'player-group');
  g.setAttribute('tabindex', '0');
  g.setAttribute('role', 'button');
  g.setAttribute('data-index', i);
  g.setAttribute('aria-label', `Jogador ${num}: ${name}`);

  // shadow
  const shadow = document.createElementNS(NS, 'ellipse');
  shadow.setAttribute('cx', cx); shadow.setAttribute('cy', cy + 20);
  shadow.setAttribute('rx', 16); shadow.setAttribute('ry', 4);
  shadow.setAttribute('fill', 'rgba(0,0,0,0.25)');
  g.appendChild(shadow);

  // circle
  const circle = document.createElementNS(NS, 'circle');
  circle.setAttribute('class', 'player-circle');
  circle.setAttribute('cx', cx); circle.setAttribute('cy', cy);
  circle.setAttribute('r', 18);
  circle.setAttribute('fill', fill);
  circle.setAttribute('stroke', 'rgba(255,255,255,0.35)');
  circle.setAttribute('stroke-width', '1.5');
  g.appendChild(circle);

  // number
  const numText = document.createElementNS(NS, 'text');
  numText.setAttribute('class', 'player-num');
  numText.setAttribute('x', cx); numText.setAttribute('y', cy - 3);
  numText.textContent = num;
  g.appendChild(numText);

  // name bg pill
  const pill = document.createElementNS(NS, 'rect');
  const nameW = Math.max(name.length * 5.5 + 10, 36);
  pill.setAttribute('x', cx - nameW / 2); pill.setAttribute('y', cy + 21);
  pill.setAttribute('width', nameW); pill.setAttribute('height', 14);
  pill.setAttribute('rx', 4);
  pill.setAttribute('fill', 'rgba(0,0,0,0.65)');
  g.appendChild(pill);

  // name text
  const nameText = document.createElementNS(NS, 'text');
  nameText.setAttribute('class', 'player-name-text');
  nameText.setAttribute('x', cx); nameText.setAttribute('y', cy + 28);
  nameText.textContent = name.length > 10 ? name.slice(0, 10) : name;
  g.appendChild(nameText);

  // position badge bg
  const posBg = document.createElementNS(NS, 'rect');
  posBg.setAttribute('x', cx - 11); posBg.setAttribute('y', cy - 28);
  posBg.setAttribute('width', 22); posBg.setAttribute('height', 12);
  posBg.setAttribute('rx', 3);
  posBg.setAttribute('fill', 'rgba(0,0,0,0.5)');
  g.appendChild(posBg);

  // position text
  const posText = document.createElementNS(NS, 'text');
  posText.setAttribute('x', cx); posText.setAttribute('y', cy - 22);
  posText.setAttribute('fill', 'rgba(255,255,255,0.7)');
  posText.setAttribute('font-size', '7');
  posText.setAttribute('font-family', 'Inter, sans-serif');
  posText.setAttribute('font-weight', '600');
  posText.setAttribute('text-anchor', 'middle');
  posText.setAttribute('dominant-baseline', 'central');
  posText.textContent = posStr;
  g.appendChild(posText);

  return g;
}

function renderPlayers() {
  const layer = document.getElementById('players-layer');
  layer.innerHTML = '';
  const coords = getFormationCoords(state.currentFormation);

  coords.forEach((pos, i) => {
    const g = createPlayerElement(i, pos[0], pos[1]);

    // Event listeners
    g.addEventListener('mousedown', (e) => startDrag(e, i));
    g.addEventListener('touchstart', (e) => startDrag(e, i), { passive: false });
    g.addEventListener('click', (e) => { if (!e.defaultPrevented) openModal(i); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openModal(i); });

    layer.appendChild(g);
  });
}


// ==================== FORMATION ANIMATION ====================

let isAnimating = false;

function getCurrentPlayerPositions() {
  const layer = document.getElementById('players-layer');
  const positions = [];
  for (const g of layer.children) {
    const circle = g.querySelector('.player-circle');
    if (circle) {
      positions.push([+circle.getAttribute('cx'), +circle.getAttribute('cy')]);
    }
  }
  return positions;
}

function animateFormationTransition(oldFormation, newFormation) {
  if (isAnimating) return;
  isAnimating = true;

  const oldPositions = getCurrentPlayerPositions();

  // Update state
  state.currentFormation = newFormation;
  state.playerPositions = [...POSITIONS[newFormation]];
  saveState();

  const newCoords = getFormationCoords(newFormation);

  // Create floating tooltip
  const fieldWrap = document.querySelector('.field-wrap');
  const tooltip = document.createElement('div');
  tooltip.className = 'formation-tooltip';
  tooltip.innerHTML = `
    <span class="ft-label">
      <span class="ft-from">${oldFormation}</span>
      <span class="ft-arrow">▼</span>
      <span class="ft-name">${newFormation}</span>
    </span>
  `;
  fieldWrap.appendChild(tooltip);
  requestAnimationFrame(() => tooltip.classList.add('show'));

  // Build players at old positions
  const layer = document.getElementById('players-layer');
  layer.innerHTML = '';
  const groups = [];

  newCoords.forEach((targetPos, i) => {
    const [tx, ty] = targetPos;
    const [sx, sy] = oldPositions[i] || [tx, ty];
    const g = createPlayerElement(i, sx, sy);

    g.addEventListener('mousedown', (e) => startDrag(e, i));
    g.addEventListener('touchstart', (e) => startDrag(e, i), { passive: false });
    g.addEventListener('click', (e) => { if (!e.defaultPrevented) openModal(i); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openModal(i); });

    layer.appendChild(g);
    groups.push({ g, sx, sy, tx, ty, i });
  });

  // Animate
  const DURATION = 500;
  const STAGGER = 30;
  const startTime = performance.now();

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function tick(now) {
    let allDone = true;

    groups.forEach(({ g, sx, sy, tx, ty, i }) => {
      const elapsed = now - startTime - i * STAGGER;
      if (elapsed < 0) { allDone = false; return; }
      const t = Math.min(elapsed / DURATION, 1);
      const e = easeOutBack(t);

      const cx = sx + (tx - sx) * e;
      const cy = sy + (ty - sy) * e;
      const children = g.children;

      children[0].setAttribute('cx', cx);
      children[0].setAttribute('cy', cy + 20);
      children[1].setAttribute('cx', cx);
      children[1].setAttribute('cy', cy);
      children[2].setAttribute('x', cx);
      children[2].setAttribute('y', cy - 3);

      const name = state.playerNames[i] || `Jogador ${i+1}`;
      const nameW = Math.max(name.length * 5.5 + 10, 36);
      children[3].setAttribute('x', cx - nameW / 2);
      children[3].setAttribute('y', cy + 21);
      children[4].setAttribute('x', cx);
      children[4].setAttribute('y', cy + 28);
      children[5].setAttribute('x', cx - 11);
      children[5].setAttribute('y', cy - 28);
      children[6].setAttribute('x', cx);
      children[6].setAttribute('y', cy - 22);

      if (t < 1) allDone = false;
      else if (t === 1) {
        g.classList.add('player-landing');
        setTimeout(() => g.classList.remove('player-landing'), 400);
      }
    });

    if (!allDone) {
      requestAnimationFrame(tick);
    } else {
      tooltip.classList.remove('show');
      tooltip.classList.add('hide');
      setTimeout(() => tooltip.remove(), 300);
      isAnimating = false;
    }
  }

  requestAnimationFrame(tick);
}


// ==================== DRAG & DROP ====================

let dragData = null;

function svgPoint(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX; pt.y = clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

function startDrag(e, index) {
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;

  dragData = { index, startX: clientX, startY: clientY, moved: false };

  const onMove = (ev) => {
    ev.preventDefault();
    const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;

    if (Math.abs(cx - dragData.startX) > 3 || Math.abs(cy - dragData.startY) > 3) {
      dragData.moved = true;
    }

    if (dragData.moved) {
      const svg = document.getElementById('field');
      const pt = svgPoint(svg, cx, cy);
      movePlayerVisual(index, Math.max(20, Math.min(320, pt.x)), Math.max(20, Math.min(480, pt.y)));
    }
  };

  const onEnd = (ev) => {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onEnd);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('touchend', onEnd);

    if (dragData.moved) {
      const cx = ev.changedTouches ? ev.changedTouches[0].clientX : ev.clientX;
      const cy = ev.changedTouches ? ev.changedTouches[0].clientY : ev.clientY;
      const svg = document.getElementById('field');
      const pt = svgPoint(svg, cx, cy);
      const nx = Math.max(20, Math.min(320, pt.x));
      const ny = Math.max(20, Math.min(480, pt.y));

      if (!state.customPositions[state.currentFormation]) {
        state.customPositions[state.currentFormation] = {};
      }
      state.customPositions[state.currentFormation][index] = [Math.round(nx), Math.round(ny)];
      saveState();
      renderPlayers();
      ev.preventDefault && ev.preventDefault();
    }
    dragData = null;
  };

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onEnd);
  document.addEventListener('touchmove', onMove, { passive: false });
  document.addEventListener('touchend', onEnd);
}

function movePlayerVisual(index, x, y) {
  const g = document.getElementById('players-layer').children[index];
  if (!g) return;
  const c = g.children;
  c[0].setAttribute('cx', x); c[0].setAttribute('cy', y + 20);
  c[1].setAttribute('cx', x); c[1].setAttribute('cy', y);
  c[2].setAttribute('x', x);  c[2].setAttribute('y', y - 3);
  const nameW = Math.max((state.playerNames[index] || '').length * 5.5 + 10, 36);
  c[3].setAttribute('x', x - nameW / 2); c[3].setAttribute('y', y + 21);
  c[4].setAttribute('x', x); c[4].setAttribute('y', y + 28);
  c[5].setAttribute('x', x - 11); c[5].setAttribute('y', y - 28);
  c[6].setAttribute('x', x); c[6].setAttribute('y', y - 22);
}


// ==================== MODAL ====================

function openModal(index) {
  isEditingReserve = false;
  editingIndex = index;
  document.getElementById('modal-title').textContent = `Editar Jogador ${index + 1}`;
  document.getElementById('modal-name').value = state.playerNames[index] || '';
  document.getElementById('modal-number').value = state.playerNumbers[index] || (index + 1);
  document.getElementById('modal-position').value = state.playerPositions[index] || POSITIONS[state.currentFormation][index];
  document.getElementById('modal').classList.add('open');
  setTimeout(() => { document.getElementById('modal-name').focus(); document.getElementById('modal-name').select(); }, 50);
}

function openReserveModal(index) {
  isEditingReserve = true;
  editingReserveIndex = index;
  const isNew = index >= state.reservePlayers.length;
  document.getElementById('modal-title').textContent = isNew ? 'Adicionar Reserva' : `Editar Reserva ${index + 1}`;
  const rp = state.reservePlayers[index];
  document.getElementById('modal-name').value = rp ? rp.name : '';
  document.getElementById('modal-number').value = rp ? rp.number : (state.reservePlayers.length + 12);
  document.getElementById('modal-position').value = rp ? rp.position : 'MEI';
  document.getElementById('modal').classList.add('open');
  setTimeout(() => { document.getElementById('modal-name').focus(); document.getElementById('modal-name').select(); }, 50);
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  editingIndex = null;
  editingReserveIndex = null;
  isEditingReserve = false;
}

function saveModal() {
  const name = document.getElementById('modal-name').value.trim();
  const number = parseInt(document.getElementById('modal-number').value) || 1;
  const position = document.getElementById('modal-position').value;

  if (!name) return;

  if (isEditingReserve) {
    if (editingReserveIndex < state.reservePlayers.length) {
      state.reservePlayers[editingReserveIndex] = { name, number, position };
    } else {
      state.reservePlayers.push({ name, number, position });
    }
  } else if (editingIndex !== null) {
    state.playerNames[editingIndex] = name;
    state.playerNumbers[editingIndex] = number;
    state.playerPositions[editingIndex] = position;
  }

  saveState();
  renderPlayers();
  renderBench();
  closeModal();
}


// ==================== RESERVE BENCH ====================

function renderBench() {
  const list = document.getElementById('bench-list');
  list.innerHTML = '';

  state.reservePlayers.forEach((rp, i) => {
    const el = document.createElement('div');
    el.className = 'bench-player';
    el.setAttribute('draggable', 'true');
    el.dataset.index = i;
    el.innerHTML = `<span class="bench-num">${rp.number}</span> ${rp.name} <span style="color:var(--text-muted);font-size:0.7rem">${rp.position}</span>`;

    el.addEventListener('click', () => openReserveModal(i));
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', 'bench:' + i);
      e.dataTransfer.effectAllowed = 'move';
    });

    el.addEventListener('dragover', (e) => { e.preventDefault(); el.style.borderColor = 'var(--accent)'; });
    el.addEventListener('dragleave', () => { el.style.borderColor = ''; });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.style.borderColor = '';
      const data = e.dataTransfer.getData('text/plain');
      if (!data.startsWith('field:')) return;

      const fieldIdx = parseInt(data.split(':')[1]);
      const tmp = { name: state.playerNames[fieldIdx], number: state.playerNumbers[fieldIdx], position: state.playerPositions[fieldIdx] };
      state.playerNames[fieldIdx] = rp.name;
      state.playerNumbers[fieldIdx] = rp.number;
      state.playerPositions[fieldIdx] = rp.position;
      state.reservePlayers[i] = tmp;
      saveState();
      renderPlayers();
      renderBench();
      showToast('Jogador substituído!');
    });

    list.appendChild(el);
  });
}

function setupFieldDrop() {
  const svg = document.getElementById('field');
  svg.addEventListener('dragover', (e) => { e.preventDefault(); });
  svg.addEventListener('drop', (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    if (!data.startsWith('bench:')) return;

    const benchIdx = parseInt(data.split(':')[1]);
    const pt = svgPoint(svg, e.clientX, e.clientY);
    const coords = getFormationCoords(state.currentFormation);

    let closest = 0, minDist = Infinity;
    coords.forEach((c, i) => {
      const d = Math.hypot(c[0] - pt.x, c[1] - pt.y);
      if (d < minDist) { minDist = d; closest = i; }
    });

    const rp = state.reservePlayers[benchIdx];
    const tmp = { name: state.playerNames[closest], number: state.playerNumbers[closest], position: state.playerPositions[closest] };
    state.playerNames[closest] = rp.name;
    state.playerNumbers[closest] = rp.number;
    state.playerPositions[closest] = rp.position;
    state.reservePlayers[benchIdx] = tmp;

    saveState();
    renderPlayers();
    renderBench();
    showToast('Jogador substituído!');
  });
}

function setupFieldDragBench() {
  const svg = document.getElementById('field');
  svg.addEventListener('mousedown', (e) => {
    const g = e.target.closest('.player-group');
    if (!g) return;
    const idx = parseInt(g.dataset.index);
    g.setAttribute('draggable', 'true');
    g.addEventListener('dragstart', (ev) => {
      ev.dataTransfer.setData('text/plain', 'field:' + idx);
      ev.dataTransfer.effectAllowed = 'move';
    }, { once: true });
  });
}


// ==================== EXPORT PNG ====================

function exportPNG() {
  const svg = document.getElementById('field');
  const clone = svg.cloneNode(true);

  clone.querySelectorAll('.player-group').forEach(g => {
    g.removeAttribute('tabindex');
    g.removeAttribute('role');
    g.removeAttribute('data-index');
    g.removeAttribute('draggable');
    g.style.cursor = '';
  });

  const NS = 'http://www.w3.org/2000/svg';

  const teamText = document.createElementNS(NS, 'text');
  teamText.setAttribute('x', '170'); teamText.setAttribute('y', '8');
  teamText.setAttribute('text-anchor', 'middle');
  teamText.setAttribute('font-family', 'Bebas Neue, sans-serif');
  teamText.setAttribute('font-size', '16');
  teamText.setAttribute('fill', '#f0c040');
  teamText.setAttribute('letter-spacing', '0.1em');
  teamText.textContent = state.teamName.toUpperCase();
  clone.appendChild(teamText);

  const formText = document.createElementNS(NS, 'text');
  formText.setAttribute('x', '170'); formText.setAttribute('y', '497');
  formText.setAttribute('text-anchor', 'middle');
  formText.setAttribute('font-family', 'Inter, sans-serif');
  formText.setAttribute('font-size', '8');
  formText.setAttribute('fill', 'rgba(255,255,255,0.5)');
  formText.textContent = state.currentFormation;
  clone.appendChild(formText);

  const svgData = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' }));

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 680; canvas.height = 1000;
    canvas.getContext('2d').drawImage(img, 0, 0, 680, 1000);
    URL.revokeObjectURL(url);

    canvas.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${state.teamName.replace(/\s+/g, '_')}_${state.currentFormation}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('PNG exportado!');
    }, 'image/png');
  };
  img.src = url;
}


// ==================== FORMATION COMPARISON ====================

function renderCompareField(svgId, formation) {
  const svg = document.getElementById(svgId);
  svg.innerHTML = '';
  const NS = 'http://www.w3.org/2000/svg';

  // Background + stripes
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('width', '340'); bg.setAttribute('height', '500');
  bg.setAttribute('fill', '#1a5535');
  svg.appendChild(bg);

  for (let i = 0; i < 10; i++) {
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('x', '0'); rect.setAttribute('y', String(i * 50));
    rect.setAttribute('width', '340'); rect.setAttribute('height', '50');
    rect.setAttribute('fill', i % 2 === 0 ? '#1e5c38' : '#1a5535');
    svg.appendChild(rect);
  }

  // Lines
  const border = document.createElementNS(NS, 'rect');
  border.setAttribute('x', '12'); border.setAttribute('y', '12');
  border.setAttribute('width', '316'); border.setAttribute('height', '476');
  border.setAttribute('fill', 'none'); border.setAttribute('stroke', 'rgba(255,255,255,0.4)');
  border.setAttribute('stroke-width', '1.5'); border.setAttribute('rx', '3');
  svg.appendChild(border);

  const halfway = document.createElementNS(NS, 'line');
  halfway.setAttribute('x1', '12'); halfway.setAttribute('y1', '250');
  halfway.setAttribute('x2', '328'); halfway.setAttribute('y2', '250');
  halfway.setAttribute('stroke', 'rgba(255,255,255,0.4)'); halfway.setAttribute('stroke-width', '1.5');
  svg.appendChild(halfway);

  const center = document.createElementNS(NS, 'circle');
  center.setAttribute('cx', '170'); center.setAttribute('cy', '250');
  center.setAttribute('r', '46');
  center.setAttribute('fill', 'none'); center.setAttribute('stroke', 'rgba(255,255,255,0.3)');
  center.setAttribute('stroke-width', '1');
  svg.appendChild(center);

  // Players
  const coords = FORMATIONS[formation];
  const positions = POSITIONS[formation];
  coords.forEach((pos, i) => {
    const [cx, cy] = pos;
    const g = document.createElementNS(NS, 'g');

    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', cx); circle.setAttribute('cy', cy);
    circle.setAttribute('r', '16');
    circle.setAttribute('fill', i === 0 ? '#e0a020' : state.kitColor);
    circle.setAttribute('stroke', 'rgba(255,255,255,0.3)');
    circle.setAttribute('stroke-width', '1');
    g.appendChild(circle);

    const num = document.createElementNS(NS, 'text');
    num.setAttribute('x', cx); num.setAttribute('y', cy);
    num.setAttribute('text-anchor', 'middle'); num.setAttribute('dominant-baseline', 'central');
    num.setAttribute('font-family', 'Bebas Neue, sans-serif');
    num.setAttribute('font-size', '11');
    num.setAttribute('fill', 'rgba(0,0,0,0.7)');
    num.textContent = i + 1;
    g.appendChild(num);

    const posText = document.createElementNS(NS, 'text');
    posText.setAttribute('x', cx); posText.setAttribute('y', cy - 24);
    posText.setAttribute('text-anchor', 'middle'); posText.setAttribute('dominant-baseline', 'central');
    posText.setAttribute('font-family', 'Inter, sans-serif');
    posText.setAttribute('font-size', '6');
    posText.setAttribute('fill', 'rgba(255,255,255,0.6)');
    posText.setAttribute('font-weight', '600');
    posText.textContent = positions[i];
    g.appendChild(posText);

    svg.appendChild(g);
  });
}

function renderAnalysis(elementId, formation) {
  const el = document.getElementById(elementId);
  const a = FORMATION_ANALYSIS[formation];
  el.innerHTML = `
    <h4>${formation}</h4>
    <ul>${a.pros.map(p => `<li class="pro">${p}</li>`).join('')}</ul>
    <ul>${a.cons.map(c => `<li class="con">${c}</li>`).join('')}</ul>
  `;
}

function openCompare() {
  const fa = document.getElementById('compare-a').value;
  const fb = document.getElementById('compare-b').value;
  document.getElementById('compare-label-a').textContent = fa;
  document.getElementById('compare-label-b').textContent = fb;
  renderCompareField('compare-field-a', fa);
  renderCompareField('compare-field-b', fb);
  renderAnalysis('analysis-a', fa);
  renderAnalysis('analysis-b', fb);
  document.getElementById('compare-modal').classList.add('open');
}


// ==================== RESET ====================

function resetAll() {
  const oldFormation = state.currentFormation;
  state.playerNames = [...DEFAULT_NAMES];
  state.playerNumbers = [1,2,3,4,5,6,7,8,9,10,11];
  state.playerPositions = [...POSITIONS['4-4-2']];
  state.customPositions = {};
  state.kitColor = '#2563eb';
  state.teamName = 'Meu Time';
  state.currentFormation = '4-4-2';
  state.reservePlayers = [
    { name: 'Thiago', number: 12, position: 'GK' },
    { name: 'Felipão', number: 13, position: 'ZAG' },
    { name: 'Wellington', number: 14, position: 'MEI' },
  ];

  document.getElementById('team-name').value = state.teamName;
  document.querySelectorAll('.formation-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.formation-btn[data-f="4-4-2"]').classList.add('active');
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  document.querySelector('.color-dot[data-color="#2563eb"]').classList.add('active');
  document.title = `${state.teamName} — Escalador Tático`;

  window.location.hash = '';
  saveState();
  if (oldFormation !== '4-4-2') {
    animateFormationTransition(oldFormation, '4-4-2');
  } else {
    renderPlayers();
  }
  renderBench();
  showToast('Tudo resetado!');
}


// ==================== INIT ====================

function init() {
  if (!loadFromURL()) loadState();

  // Apply state to UI
  document.getElementById('team-name').value = state.teamName;
  document.title = `${state.teamName} — Escalador Tático`;
  document.querySelectorAll('.formation-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.f === state.currentFormation);
  });
  document.querySelectorAll('.color-dot').forEach(d => {
    d.classList.toggle('active', d.dataset.color === state.kitColor);
  });

  renderPlayers();
  renderBench();
  setupFieldDrop();
  setupFieldDragBench();

  // Team name
  document.getElementById('team-name').addEventListener('input', e => {
    state.teamName = e.target.value;
    document.title = `${state.teamName} — Escalador Tático`;
    saveState();
  });

  // Formation buttons
  document.getElementById('formation-grid').addEventListener('click', e => {
    const btn = e.target.closest('.formation-btn');
    if (!btn) return;
    const newFormation = btn.dataset.f;
    if (newFormation === state.currentFormation) return;
    document.querySelectorAll('.formation-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    animateFormationTransition(state.currentFormation, newFormation);
  });

  // Kit colors
  document.getElementById('kit-colors').addEventListener('click', e => {
    const dot = e.target.closest('.color-dot');
    if (!dot) return;
    document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    dot.classList.add('active');
    state.kitColor = dot.dataset.color;
    saveState();
    renderPlayers();
  });

  // Modal
  document.getElementById('modal-save').addEventListener('click', saveModal);
  document.getElementById('modal-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') saveModal();
    if (e.key === 'Escape') closeModal();
  });
  document.getElementById('modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });

  // Sidebar toggle (mobile)
  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // Export PNG
  document.getElementById('export-png-btn').addEventListener('click', exportPNG);

  // Share
  document.getElementById('share-btn').addEventListener('click', () => {
    const url = encodeShareURL();
    window.location.hash = url.split('#')[1];
    navigator.clipboard.writeText(url).then(() => {
      showToast('Link copiado!');
    }).catch(() => {
      showToast('Hash atualizado na URL!');
    });
  });

  // Compare
  document.getElementById('compare-btn').addEventListener('click', openCompare);
  document.getElementById('compare-close').addEventListener('click', () => {
    document.getElementById('compare-modal').classList.remove('open');
  });
  document.getElementById('compare-a').addEventListener('change', openCompare);
  document.getElementById('compare-b').addEventListener('change', openCompare);
  document.getElementById('compare-modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) document.getElementById('compare-modal').classList.remove('open');
  });

  // Reset
  document.getElementById('reset-btn').addEventListener('click', resetAll);

  // Bench add
  document.getElementById('bench-add-btn').addEventListener('click', () => {
    openReserveModal(state.reservePlayers.length);
  });
}

init();
