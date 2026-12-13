// Escritório 2D da Fábrica Koba — salas separadas, texturas, corredor com caminhos e agentes com livre arbítrio.
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const T = 16, GW = 81, GH = 41;

  let F = null, panelTab = 'prod', modalId = null, modalSig = '', sel = { thumb: 'th_1', title: 'ti_1' };
  let zoom = 1, selAgent = null, lastT = 0, started = false;

  async function api(url, body) {
    const opt = body !== undefined ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isLocal && url.startsWith('/api/factory')) {
      try {
        const rLocal = await fetch('http://localhost:4317' + url, opt);
        if (rLocal.ok) return await rLocal.json();
      } catch (e) {}
    }
    return (await fetch(url, opt)).json();
  }
  function toast(m) { if (window.kobaToast) window.kobaToast(m); }

  /* ============ utilidades de cor e ruído ============ */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function h2r(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function shade(h, a) { const [r, g, b] = h2r(h); const f = v => Math.max(0, Math.min(255, Math.round(v + a))); return `rgb(${f(r)},${f(g)},${f(b)})`; }

  /* ============ planta da Fábrica do Instagram (8 salas exclusivas de conteúdo) ============ */
  const ROOMS = [
    { id: 'pesq', name: 'PESQUISA · Caçador Viral', col: 0, row: 0, floor: 'carpet', base: '#2a4472', wall: '#35568f', acc: '#38bdf8', agent: 'cacador', seat: [2, 4] },
    { id: 'rot', name: 'ROTEIRO', col: 1, row: 0, floor: 'wood', base: '#9a7650', wall: '#6b5886', acc: '#a78bfa', agent: 'roteirista', seat: [3, 4] },
    { id: 'edit', name: 'EDIÇÃO · Hypit', col: 2, row: 0, floor: 'dark', base: '#2b2942', wall: '#43324f', acc: '#f43f5e', agent: 'hypit', seat: [6, 4] },
    { id: 'aprov', name: 'APROVAÇÃO E FILA', col: 3, row: 0, floor: 'wood', base: '#80603f', wall: '#7a3f63', acc: '#ec4899', agent: 'social', seat: [3, 4] },
    { id: 'design', name: 'DESIGN · Capas', col: 0, row: 1, floor: 'tile', base: '#cdd4e2', wall: '#a8742f', acc: '#f59e0b', agent: 'designer', seat: [3, 7] },
    { id: 'voz', name: 'VOZ E LEGENDAS', col: 1, row: 1, floor: 'carpet', base: '#42335f', wall: '#2f6f5e', acc: '#34d399', agent: 'narrador', seat: [3, 7] },
    { id: 'games', name: 'SALA DE JOGOS', col: 2, row: 1, floor: 'carpet', base: '#3b2459', wall: '#4b2a78', acc: '#a855f7' },
    { id: 'rest', name: 'SALA DE DESCANSO', col: 3, row: 1, floor: 'wood', base: '#7d9b6e', wall: '#4d7a58', acc: '#22c55e' }
  ];
  ROOMS.forEach(r => {
    r.x0 = 3 + r.col * 19; r.w = 18;
    r.top = r.row === 0;
    r.wallTop = r.top ? 1 : 25; r.fy0 = r.top ? 4 : 28; r.fy1 = r.top ? 14 : 39;
    r.px = { x: r.x0 * T, y: r.wallTop * T, w: r.w * T, h: (r.fy1 + 1 - r.wallTop) * T };
  });
  const R = Object.fromEntries(ROOMS.map(r => [r.id, r]));
  const A = (r, rx, ry) => ({ x: r.x0 + rx, y: r.fy0 + ry });

  const walk = Array.from({ length: GH }, () => Array(GW).fill(false));
  const items = [], wallItems = [], monitors = [];

  function addItem(room, t, rx, ry, w, h, extra) { const p = A(room, rx, ry); items.push(Object.assign({ t, x: p.x, y: p.y, w: w || 1, h: h || 1, room }, extra || {})); }
  function addWall(room, t, rx, w, extra) { wallItems.push(Object.assign({ t, x: room.x0 + rx, w, room }, extra || {})); }

  function layout() {
    let r = R.pesq;
    addWall(r, 'window', 1, 3); addWall(r, 'board', 5, 5, { text: 'VIRAIS DA SEMANA' }); addWall(r, 'shelf', 11, 3); addWall(r, 'window', 15, 2);
    addItem(r, 'rug', 3, 6, 5, 3); addItem(r, 'desk', 1, 2, 3, 2); addItem(r, 'desk', 5, 2, 3, 2); addItem(r, 'desk', 11, 2, 3, 2);
    addItem(r, 'plant', 0, 0); addItem(r, 'plant', 17, 0); addItem(r, 'table', 12, 6, 3, 2); addItem(r, 'plant', 16, 9);
    r = R.rot;
    addWall(r, 'window', 2, 3); addWall(r, 'board', 7, 4, { text: 'GANCHO > CORPO > CTA' }); addWall(r, 'shelf', 13, 3);
    addItem(r, 'rug', 1, 6, 5, 3); addItem(r, 'desk', 2, 2, 3, 2); addItem(r, 'desk', 11, 2, 3, 2); addItem(r, 'sofa', 12, 7, 4, 2);
    addItem(r, 'plant', 0, 0); addItem(r, 'plant', 17, 0); addItem(r, 'plant', 17, 5);
    r = R.edit;
    addWall(r, 'screen', 2, 4); addWall(r, 'screen', 12, 4); addWall(r, 'strip', 7, 4);
    addItem(r, 'rug', 1, 6, 5, 3); addItem(r, 'desk', 4, 2, 5, 2, { big: true }); addItem(r, 'desk', 10, 2, 5, 2, { big: true });
    addItem(r, 'rack', 16, 6, 1, 2); addItem(r, 'plant', 0, 0); addItem(r, 'plant', 17, 9);
    r = R.aprov;
    addWall(r, 'window', 1, 2); addWall(r, 'tv', 4, 8); addWall(r, 'shelf', 13, 3);
    addItem(r, 'rug', 2, 6, 6, 3); addItem(r, 'desk', 2, 2, 4, 2, { big: true }); addItem(r, 'desk', 12, 2, 3, 2);
    addItem(r, 'sofa', 13, 7, 4, 2); addItem(r, 'plant', 0, 0); addItem(r, 'plant', 17, 0);
    r = R.design;
    addWall(r, 'window', 1, 3); addWall(r, 'poster', 4, 2); addWall(r, 'poster', 11, 2); addWall(r, 'shelf', 13, 3);
    addItem(r, 'rug', 5, 8, 6, 3); addItem(r, 'desk', 2, 5, 3, 2); addItem(r, 'desk', 11, 5, 3, 2);
    addItem(r, 'easel', 13, 1, 1, 2); addItem(r, 'easel', 15, 1, 1, 2); addItem(r, 'plant', 17, 10); addItem(r, 'plant', 0, 10); addItem(r, 'plant', 0, 0);
    r = R.voz;
    addWall(r, 'foam', 1, 5); addWall(r, 'foam', 11, 6);
    addItem(r, 'rug', 8, 8, 6, 3); addItem(r, 'desk', 2, 5, 4, 2, { big: true }); addItem(r, 'speaker', 0, 5, 1, 2); addItem(r, 'speaker', 7, 5, 1, 2);
    addItem(r, 'booth', 13, 5, 4, 4); addItem(r, 'sofa', 1, 9, 4, 2); addItem(r, 'plant', 16, 10); addItem(r, 'plant', 17, 0);
    r = R.games;
    addWall(r, 'poster', 1, 3, { text: 'GAME ON' }); addWall(r, 'neon', 11, 6, { text: 'GAME ZONE' });
    addItem(r, 'arcade', 1, 0, 2, 1); addItem(r, 'arcade', 4, 0, 2, 1); addItem(r, 'arcade', 12, 0, 2, 1); addItem(r, 'arcade', 15, 0, 2, 1);
    addItem(r, 'rug', 2, 5, 8, 5); addItem(r, 'pingpong', 4, 6, 4, 3); addItem(r, 'beanbag', 13, 6, 2, 2); addItem(r, 'beanbag', 15, 9, 2, 2); addItem(r, 'plant', 17, 5); addItem(r, 'plant', 0, 11);
    r = R.rest;
    addWall(r, 'window', 1, 3); addWall(r, 'tv2', 4, 3); addWall(r, 'window', 12, 3);
    addItem(r, 'rug', 1, 5, 7, 4); addItem(r, 'sofa', 2, 3, 5, 2); addItem(r, 'coffee', 14, 0); addItem(r, 'fridge', 15, 0); addItem(r, 'cooler', 16, 0);
    addItem(r, 'table', 13, 6, 3, 2); addItem(r, 'plant', 0, 0); addItem(r, 'plant', 17, 10); addItem(r, 'plant', 0, 11);
    // corredor
    const C = R.pesq;
    [[14, 16], [33, 16], [52, 16], [71, 16], [14, 24], [33, 24], [52, 24], [71, 24]].forEach(([x, y]) => items.push({ t: 'bench', x, y, w: 4, h: 1, room: null }));
    [[3, 16], [77, 16], [3, 24], [77, 24], [40, 16], [40, 24], [21, 20], [59, 20]].forEach(([x, y]) => items.push({ t: 'plant', x, y, w: 1, h: 1, room: null }));
    items.push({ t: 'cooler', x: 24, y: 16, w: 1, h: 1, room: null }, { t: 'cooler', x: 56, y: 24, w: 1, h: 1, room: null });
    // desks sem tapete precisam estar no mapa de bloqueio: calculado abaixo
  }

  function buildWalk() {
    ROOMS.forEach(r => {
      for (let y = r.fy0; y <= r.fy1; y++) for (let x = r.x0; x < r.x0 + r.w; x++) walk[y][x] = true;
      for (let x = r.x0 + 7; x <= r.x0 + 9; x++) {
        if (r.top) walk[15][x] = true; else { walk[25][x] = true; walk[26][x] = true; walk[27][x] = true; }
      }
    });
    for (let y = 16; y <= 24; y++) for (let x = 2; x <= 78; x++) walk[y][x] = true;
    items.forEach(it => {
      if (it.t === 'rug') return;
      for (let y = it.y; y < it.y + it.h; y++) for (let x = it.x; x < it.x + it.w; x++) if (walk[y] && walk[y][x] !== undefined) walk[y][x] = false;
    });
  }

  /* ============ camada estática com texturas ============ */
  let bg = null;
  const box = (c, tx, ty, tw, th, hh, top, front, side) => {
    const x = tx * T, y = ty * T, w = tw * T, h = th * T;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 3, y + h - 2, w, 5);
    c.fillStyle = front; c.fillRect(x, y + h - hh, w, hh);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y + h - 2, w, 2);
    c.fillStyle = top; c.fillRect(x, y - hh, w, h);
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, y - hh, w, 1);
    c.fillStyle = side || 'rgba(0,0,0,.14)'; c.fillRect(x + w - 1, y - hh, 1, h + hh);
  };

  function paintFloor(c, x, y, w, h, type, base, r) {
    if (type === 'wood') {
      for (let by = y, row = 0; by < y + h; by += 8, row++) {
        let bx = x - ((row * 23) % 48);
        while (bx < x + w) {
          const bl = 40 + Math.floor(r() * 44), x1 = Math.max(bx, x), x2 = Math.min(bx + bl, x + w);
          if (x2 > x1) {
            c.fillStyle = shade(base, (r() - .5) * 26); c.fillRect(x1, by, x2 - x1, 7);
            c.fillStyle = 'rgba(0,0,0,.30)'; c.fillRect(x1, by + 7, x2 - x1, 1);
            c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x1, by, x2 - x1, 1);
            for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x1 + r() * (x2 - x1), by + 1 + r() * 5, 5 + r() * 12, 1); }
          }
          c.fillStyle = 'rgba(0,0,0,.35)'; if (bx >= x && bx < x + w) c.fillRect(bx, by, 1, 8);
          bx += bl;
        }
      }
    } else if (type === 'carpet') {
      c.fillStyle = base; c.fillRect(x, y, w, h);
      for (let yy = y; yy < y + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) { c.fillStyle = shade(base, (r() - .5) * 16); c.fillRect(xx, yy, 2, 2); }
      c.fillStyle = 'rgba(255,255,255,.05)';
      for (let yy = y; yy < y + h; yy += 16) for (let xx = x + ((yy / 16) % 2) * 8; xx < x + w; xx += 16) { c.fillRect(xx + 6, yy + 4, 4, 1); c.fillRect(xx + 7, yy + 3, 2, 3); }
    } else if (type === 'tile') {
      for (let yy = y; yy < y + h; yy += 16) for (let xx = x; xx < x + w; xx += 16) {
        const dark = ((xx - x) / 16 + (yy - y) / 16) % 2 === 0;
        c.fillStyle = shade(base, dark ? -10 : 6); c.fillRect(xx, yy, 16, 16);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(xx + 1, yy + 1, 5, 1); c.fillRect(xx + 1, yy + 1, 1, 4);
        c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(xx, yy + 15, 16, 1); c.fillRect(xx + 15, yy, 1, 16);
      }
    } else {
      c.fillStyle = base; c.fillRect(x, y, w, h);
      for (let yy = y; yy < y + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) { c.fillStyle = shade(base, (r() - .5) * 12); c.fillRect(xx, yy, 2, 2); }
      c.fillStyle = 'rgba(255,255,255,.05)';
      for (let xx = x; xx < x + w; xx += 32) c.fillRect(xx, y, 1, h);
      for (let yy = y; yy < y + h; yy += 32) c.fillRect(x, yy, w, 1);
    }
  }

  function paintCorridor(c, r) {
    const x = 2 * T, y = 16 * T, w = (GW - 4) * T, h = 9 * T;
    for (let yy = y; yy < y + h; yy += 16) for (let xx = x; xx < x + w; xx += 16) {
      const alt = ((xx - x) / 16 + (yy - y) / 16) % 2 === 0;
      c.fillStyle = alt ? '#c3c8d4' : '#b8bdcb'; c.fillRect(xx, yy, 16, 16);
      for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(xx + r() * 14, yy + r() * 14, 2, 1); }
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(xx, yy + 15, 16, 1); c.fillRect(xx + 15, yy, 1, 16);
    }
    // tapete corredor
    const rx = 4 * T, ry = 19 * T, rw = (GW - 8) * T, rh = 3 * T;
    c.fillStyle = '#6b1d2e'; c.fillRect(rx, ry, rw, rh);
    for (let yy = ry; yy < ry + rh; yy += 2) for (let xx = rx; xx < rx + rw; xx += 2) { c.fillStyle = shade('#6b1d2e', (r() - .5) * 18); c.fillRect(xx, yy, 2, 2); }
    c.fillStyle = '#d4a94c'; c.fillRect(rx, ry, rw, 2); c.fillRect(rx, ry + rh - 2, rw, 2);
    c.fillStyle = 'rgba(212,169,76,.55)';
    for (let xx = rx + 8; xx < rx + rw - 8; xx += 24) { c.fillRect(xx, ry + 20, 8, 2); c.fillRect(xx + 3, ry + 17, 2, 8); }
    // sombra sob as paredes
    const g = c.createLinearGradient(0, y, 0, y + 20); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, w, 20);
    const g2 = c.createLinearGradient(0, y + h, 0, y + h - 14); g2.addColorStop(0, 'rgba(0,0,0,.25)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x, y + h - 14, w, 14);
    // placa do corredor
    c.fillStyle = 'rgba(24,32,52,.72)'; c.font = 'bold 10px monospace'; c.textAlign = 'center';
    c.fillText('FÁBRICA DE CONTEÚDO · INSTAGRAM', 40 * T + 8, 18.2 * T);
  }

  function paintWall(c, r, rnd) {
    const { x, y, w } = r.px, h = 48;
    const wy = r.top ? y : y;
    const g = c.createLinearGradient(0, wy, 0, wy + h); g.addColorStop(0, shade(r.wall, 14)); g.addColorStop(1, shade(r.wall, -18));
    c.fillStyle = g; c.fillRect(x, wy, w, h);
    for (let xx = x; xx < x + w; xx += 16) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(xx, wy, 1, h); }
    for (let k = 0; k < 160; k++) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(x + rnd() * w, wy + rnd() * (h - 16), 2, 1); }
    // lambri
    c.fillStyle = shade(r.wall, -34); c.fillRect(x, wy + h - 17, w, 17);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, wy + h - 17, w, 1);
    for (let xx = x + 4; xx < x + w - 8; xx += 24) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(xx, wy + h - 14, 18, 10); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(xx + 1, wy + h - 13, 16, 1); }
    c.fillStyle = shade(r.wall, 50); c.fillRect(x, wy, w, 3);
    c.fillStyle = '#1b1f30'; c.fillRect(x, wy + h - 3, w, 3);
    // sombra do chão encostado na parede
    const g2 = c.createLinearGradient(0, wy + h, 0, wy + h + 18); g2.addColorStop(0, 'rgba(0,0,0,.4)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x, wy + h, w, 18);
  }

  function drawWallItem(c, it) {
    const r = it.room, y = r.wallTop * T + 4, x = it.x * T, w = it.w * T;
    if (it.t === 'window') {
      const wh = 28, g = c.createLinearGradient(0, y, 0, y + wh); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#d9f0ff');
      c.fillStyle = '#e9e4d6'; c.fillRect(x + 2, y - 1, w - 4, wh + 4); c.fillStyle = g; c.fillRect(x + 5, y + 2, w - 10, wh - 4);
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 2; k++) c.fillRect(x + 8 + k * (w - 28), y + 5, 12, 4);
      c.fillStyle = '#e9e4d6'; c.fillRect(x + w / 2 - 1, y + 2, 2, wh - 4); c.fillRect(x + 5, y + wh / 2, w - 10, 2);
      c.fillStyle = '#8b6b4a'; c.fillRect(x, y + wh + 3, w, 3);
    } else if (it.t === 'board') {
      c.fillStyle = '#7d8590'; c.fillRect(x + 1, y + 1, w - 2, 30); c.fillStyle = '#f4f6f8'; c.fillRect(x + 3, y + 3, w - 6, 26);
      c.fillStyle = '#1e3a8a'; c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.fillText(it.text || '', x + w / 2, y + 12);
      c.fillStyle = '#ef4444'; c.fillRect(x + 8, y + 17, w * .5, 2); c.fillStyle = '#16a34a'; c.fillRect(x + 8, y + 22, w * .35, 2); c.fillStyle = '#2563eb'; c.fillRect(x + w * .6, y + 20, 10, 6);
    } else if (it.t === 'shelf') {
      c.fillStyle = '#5a3d22'; c.fillRect(x + 2, y, w - 4, 34); c.fillStyle = '#2b1b0e'; c.fillRect(x + 4, y + 2, w - 8, 14); c.fillRect(x + 4, y + 18, w - 8, 14);
      const cols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7', '#f97316', '#e2e8f0'];
      for (let row = 0; row < 2; row++) for (let k = 0, bx = x + 5; bx < x + w - 9; k++) { const bw = 3 + (k * 7) % 3, bh = 9 + (k * 5) % 5; c.fillStyle = cols[(k + row * 3) % cols.length]; c.fillRect(bx, y + 2 + row * 16 + (14 - bh), bw, bh); bx += bw + 1; }
    } else if (it.t === 'poster') {
      c.fillStyle = '#1b1f30'; c.fillRect(x + 3, y + 1, w - 6, 30); const g = c.createLinearGradient(x, y, x + w, y + 30); g.addColorStop(0, r.acc); g.addColorStop(1, '#1e1b4b');
      c.fillStyle = g; c.fillRect(x + 5, y + 3, w - 10, 26); c.fillStyle = '#fff'; c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.fillText(it.text || '★', x + w / 2, y + 19);
    } else if (it.t === 'screen') {
      c.fillStyle = '#0b0f1e'; c.fillRect(x, y, w, 30); c.fillStyle = '#12182c'; c.fillRect(x + 2, y + 2, w - 4, 26);
      const cols = ['#f43f5e', '#38bdf8', '#facc15'];
      for (let k = 0; k < 3; k++) { c.fillStyle = cols[k]; c.fillRect(x + 6, y + 6 + k * 7, w * (.3 + .2 * k), 4); }
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 2, y + 2, w - 4, 3);
    } else if (it.t === 'strip') {
      c.fillStyle = r.acc; c.globalAlpha = .9; c.fillRect(x, y + 12, w, 3); c.globalAlpha = .25; c.fillRect(x - 2, y + 9, w + 4, 9); c.globalAlpha = 1;
    } else if (it.t === 'foam') {
      c.fillStyle = '#1c1830'; c.fillRect(x, y, w, 32);
      for (let yy = 0; yy < 32; yy += 8) for (let xx = 0; xx < w; xx += 8) { const o = ((xx + yy) / 8) % 2; c.fillStyle = o ? '#33295a' : '#251f45'; c.fillRect(x + xx + 1, y + yy + 1, 6, 6); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + xx + 1, y + yy + 1, 6, 1); }
    } else if (it.t === 'tv2') {
      c.fillStyle = '#0a0a12'; c.fillRect(x, y + 2, w, 27); c.fillStyle = '#1f2f4f'; c.fillRect(x + 2, y + 4, w - 4, 23);
      c.fillStyle = '#22c55e'; c.fillRect(x + 6, y + 8, 14, 3); c.fillStyle = '#facc15'; c.fillRect(x + 6, y + 14, 22, 3);
    } else if (it.t === 'neon' || it.t === 'tv') { /* desenhados na camada dinâmica */ }
  }

  function drawItem(c, it, rnd) {
    const x = it.x * T, y = it.y * T, w = it.w * T, h = it.h * T, acc = it.room ? it.room.acc : '#64748b';
    switch (it.t) {
      case 'rug': {
        c.fillStyle = shade(acc, -90); c.fillRect(x, y, w, h);
        c.fillStyle = shade(acc, -55); c.fillRect(x + 3, y + 3, w - 6, h - 6);
        c.fillStyle = shade(acc, -30); c.fillRect(x + 7, y + 7, w - 14, h - 14);
        for (let k = 0; k < w; k += 8) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + k, y + 2, 4, 1); c.fillRect(x + k, y + h - 3, 4, 1); }
        break; }
      case 'desk': {
        const top = it.big ? '#cfd3dc' : '#b98a5a', front = it.big ? '#8b909c' : '#7a5632';
        box(c, it.x, it.y, it.w, it.h, 9, top, front);
        c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 6; k < w - 4; k += 12) c.fillRect(x + k, y - 9 + 3, 6, 1);
        c.fillStyle = '#1e222c'; c.fillRect(x + 3, y + h - 8, 3, 8); c.fillRect(x + w - 6, y + h - 8, 3, 8);
        // teclado e papéis
        c.fillStyle = '#2a2f3a'; c.fillRect(x + w / 2 - 10, y + h - 14, 20, 4); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + w / 2 - 9, y + h - 13, 18, 1);
        c.fillStyle = '#f8fafc'; c.fillRect(x + 4, y - 4, 7, 9); c.fillStyle = '#7dd3fc'; c.fillRect(x + w - 11, y - 3, 6, 5);
        monitors.push({ x: x + w / 2 - (it.big ? 20 : 11), y: y - 9 - (it.big ? 22 : 18), w: it.big ? 40 : 22, h: it.big ? 24 : 18, room: it.room, big: it.big });
        break; }
      case 'plant': {
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 2, y + 13, 14, 4);
        c.fillStyle = '#a0522d'; c.fillRect(x + 4, y + 8, 9, 8); c.fillStyle = '#7b3f1d'; c.fillRect(x + 4, y + 14, 9, 2); c.fillStyle = '#c4713f'; c.fillRect(x + 3, y + 7, 11, 2);
        const gs = ['#15803d', '#22c55e', '#16a34a', '#4ade80'];
        [[8, 1, 5], [3, 4, 4], [13, 4, 4], [8, 5, 4], [5, -1, 3], [11, 0, 3]].forEach(([dx, dy, rr], i) => { c.fillStyle = gs[i % 4]; c.beginPath(); c.arc(x + dx + 1, y + dy + 3, rr, 0, 7); c.fill(); });
        break; }
      case 'sofa': {
        const col = it.room && it.room.id === 'rest' ? '#b4532a' : '#3b6ea5';
        box(c, it.x, it.y, it.w, 1, 14, shade(col, 10), shade(col, -25));
        box(c, it.x, it.y + 1, it.w, 1, 7, shade(col, 25), shade(col, -15));
        c.fillStyle = 'rgba(0,0,0,.2)'; for (let k = T; k < w; k += T * 1.5) c.fillRect(x + k, y + T - 4, 1, 12);
        c.fillStyle = shade(col, -40); c.fillRect(x - 3, y - 4, 4, h + 6); c.fillRect(x + w - 1, y - 4, 4, h + 6);
        break; }
      case 'table': {
        box(c, it.x, it.y, it.w, it.h, 8, '#d9c9a8', '#8c7650');
        c.fillStyle = '#f8fafc'; c.fillRect(x + 6, y - 4, 8, 6); c.fillStyle = '#ef4444'; c.fillRect(x + w - 14, y - 3, 6, 6); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 2, y + h - 10, 3, 10); c.fillRect(x + w - 5, y + h - 10, 3, 10);
        break; }
      case 'bench': {
        box(c, it.x, it.y, it.w, 1, 6, '#9a6b3e', '#5a3d22');
        c.fillStyle = '#2b2f3a'; c.fillRect(x + 4, y + 10, 3, 6); c.fillRect(x + w - 7, y + 10, 3, 6);
        break; }
      case 'easel': {
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 1, y + h - 3, w + 6, 4);
        c.fillStyle = '#6b4a2b'; c.fillRect(x + 1, y + 6, 2, h - 4); c.fillRect(x + w - 3, y + 6, 2, h - 4);
        c.fillStyle = '#f8fafc'; c.fillRect(x - 2, y - 8, w + 4, 24); c.fillStyle = '#facc15'; c.fillRect(x, y - 5, 8, 7); c.fillStyle = '#ec4899'; c.fillRect(x + 5, y + 2, 9, 7); c.fillStyle = '#38bdf8'; c.fillRect(x + 1, y + 8, 6, 5);
        break; }
      case 'speaker': {
        box(c, it.x, it.y, 1, it.h, 26, '#2a2f3a', '#161922');
        c.fillStyle = '#0b0d14'; c.beginPath(); c.arc(x + 8, y + h - 18, 5, 0, 7); c.fill(); c.beginPath(); c.arc(x + 8, y + h - 7, 3, 0, 7); c.fill();
        break; }
      case 'booth': {
        c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 3, y + h - 2, w, 6);
        c.fillStyle = '#25203f'; c.fillRect(x, y - 22, w, h + 22);
        c.fillStyle = 'rgba(125,211,252,.28)'; c.fillRect(x + 3, y - 19, w - 6, h + 14);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 6, y - 17, 3, h + 8);
        c.fillStyle = '#111827'; c.fillRect(x + w / 2 - 1, y + 12, 2, 22); c.fillStyle = '#374151'; c.beginPath(); c.arc(x + w / 2, y + 10, 6, 0, 7); c.fill(); c.strokeStyle = '#9ca3af'; c.stroke();
        c.fillStyle = '#ef4444'; c.fillRect(x + w - 10, y - 14, 5, 3);
        break; }
      case 'arcade': {
        for (let k = 0; k < it.w; k++) {
          const ax = (it.x + k) * T; box(c, it.x + k, it.y, 1, 1, 30, shade(acc, -40), '#1b1530');
          c.fillStyle = '#05060b'; c.fillRect(ax + 2, y - 28 + 2, 12, 12); c.fillStyle = k % 2 ? '#f43f5e' : '#38bdf8'; c.fillRect(ax + 3, y - 26 + 1, 10, 10);
          c.fillStyle = '#facc15'; c.fillRect(ax + 6, y - 11, 4, 2); c.fillStyle = '#ef4444'; c.fillRect(ax + 3, y - 8, 3, 3); c.fillStyle = '#22c55e'; c.fillRect(ax + 10, y - 8, 3, 3);
        }
        break; }
      case 'pingpong': {
        box(c, it.x, it.y, it.w, it.h, 12, '#1d7a4b', '#14573a');
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x + 2, y - 10, w - 4, 1); c.fillRect(x + 2, y + h - 14, w - 4, 1); c.fillRect(x + w / 2, y - 10, 1, h); c.fillRect(x + 2, y - 10, 1, h); c.fillRect(x + w - 3, y - 10, 1, h);
        c.fillStyle = 'rgba(230,230,230,.9)'; c.fillRect(x + w / 2 - 1, y - 16, 2, h / 2 + 4); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 4, y + h - 12, 3, 12); c.fillRect(x + w - 7, y + h - 12, 3, 12);
        break; }
      case 'beanbag': {
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 3, y + h - 3, w, 5);
        const col = it.x % 2 ? '#2563eb' : '#e11d48'; c.fillStyle = shade(col, -25); c.beginPath(); c.ellipse(x + w / 2, y + h - 8, w / 2 - 1, 12, 0, 0, 7); c.fill();
        c.fillStyle = col; c.beginPath(); c.ellipse(x + w / 2, y + h - 12, w / 2 - 4, 10, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(x + w / 2 - 4, y + h - 16, 7, 3, 0, 0, 7); c.fill();
        break; }
      case 'coffee': { box(c, it.x, it.y, 1, 1, 16, '#6b7280', '#374151'); c.fillStyle = '#111827'; c.fillRect(x + 3, y - 20, 10, 8); c.fillStyle = '#ef4444'; c.fillRect(x + 11, y - 18, 2, 2); c.fillStyle = '#f8fafc'; c.fillRect(x + 5, y - 6, 5, 5); break; }
      case 'fridge': { box(c, it.x, it.y, 1, 1, 30, '#e5e7eb', '#cbd5e1'); c.fillStyle = '#9ca3af'; c.fillRect(x + 12, y - 24, 2, 8); c.fillRect(x + 12, y - 10, 2, 6); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 1, y - 13, 14, 1); break; }
      case 'cooler': { box(c, it.x, it.y, 1, 1, 16, '#e5e7eb', '#94a3b8'); c.fillStyle = '#7dd3fc'; c.fillRect(x + 4, y - 26, 8, 11); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 5, y - 25, 2, 8); c.fillStyle = '#ef4444'; c.fillRect(x + 4, y - 8, 3, 2); c.fillStyle = '#3b82f6'; c.fillRect(x + 9, y - 8, 3, 2); break; }
      case 'rack': { box(c, it.x, it.y, 1, it.h, 30, '#1f2937', '#0f172a'); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#22c55e' : '#ef4444'; c.fillRect(x + 3 + (k % 3) * 4, y - 26 + k * 6, 2, 2); } break; }
    }
  }

  function buildBackground() {
    const cv = document.createElement('canvas'); cv.width = GW * T; cv.height = GH * T; const c = cv.getContext('2d');
    const r = rng(42);
    c.fillStyle = '#1d243b'; c.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < cv.height; y += 8) for (let x = -((y / 8) % 2) * 8; x < cv.width; x += 16) { c.fillStyle = shade('#252d49', (r() - .5) * 14); c.fillRect(x, y, 15, 7); }
    paintCorridor(c, r);
    ROOMS.forEach(rm => {
      paintFloor(c, rm.x0 * T, rm.fy0 * T, rm.w * T, (rm.fy1 - rm.fy0 + 1) * T, rm.floor, rm.base, r);
      paintWall(c, rm, r);
      // acabamento do chão na porta
      for (let x = rm.x0 + 7; x <= rm.x0 + 9; x++) {
        if (rm.top) { c.fillStyle = shade('#b8bdcb', 0); c.fillRect(x * T, 15 * T, T, T); c.fillStyle = shade(rm.base, -10); c.fillRect(x * T, 15 * T, T, 6); }
        else { paintFloor(c, x * T, 25 * T, T, 3 * T, rm.floor, rm.base, r); }
      }
      // sombra de AO nas laterais
      const gl = c.createLinearGradient(rm.x0 * T, 0, rm.x0 * T + 14, 0); gl.addColorStop(0, 'rgba(0,0,0,.28)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(rm.x0 * T, rm.fy0 * T, 14, (rm.fy1 - rm.fy0 + 1) * T);
      const gr = c.createLinearGradient((rm.x0 + rm.w) * T, 0, (rm.x0 + rm.w) * T - 14, 0); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect((rm.x0 + rm.w) * T - 14, rm.fy0 * T, 14, (rm.fy1 - rm.fy0 + 1) * T);
      // moldura da porta
      const dx = (rm.x0 + 7) * T, dw = 3 * T;
      c.fillStyle = '#d1a96a';
      if (rm.top) { c.fillRect(dx - 4, 14 * T, 4, 2 * T); c.fillRect(dx + dw, 14 * T, 4, 2 * T); c.fillStyle = '#8a6a3a'; c.fillRect(dx - 4, 14 * T, dw + 8, 4); }
      else { c.fillRect(dx - 4, 25 * T, 4, 3 * T); c.fillRect(dx + dw, 25 * T, 4, 3 * T); c.fillStyle = '#8a6a3a'; c.fillRect(dx - 4, 25 * T, dw + 8, 6); }
      // placa com nome
      const nm = rm.name, tw = Math.max(70, nm.length * 6.4 + 16), px = rm.px.x + (rm.px.w - tw) / 2, py = rm.wallTop * T + 3;
      if (!(rm.top === false && false)) { }
      rm.sign = { x: px, y: py, w: tw };
    });
    wallItems.forEach(it => drawWallItem(c, it));
    ROOMS.forEach(rm => {
      const { x, y, w } = rm.sign; c.fillStyle = '#10131f'; c.fillRect(x, y, w, 13); c.fillStyle = rm.acc; c.fillRect(x, y + 12, w, 1);
      c.fillStyle = '#f1f5f9'; c.font = 'bold 9px monospace'; c.textAlign = 'center'; c.fillText(rm.name, x + w / 2, y + 9);
    });
    items.slice().sort((a, b) => (a.t === 'rug' ? -1 : 0) - (b.t === 'rug' ? -1 : 0) || (a.y + a.h) - (b.y + b.h)).forEach(it => drawItem(c, it, r));
    // cadeiras
    ROOMS.forEach(rm => { if (rm.seat) { const p = A(rm, rm.seat[0], rm.seat[1]); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(p.x * T + 2, p.y * T + 12, 13, 4); c.fillStyle = '#1f2937'; c.fillRect(p.x * T + 3, p.y * T + 7, 10, 8); c.fillStyle = rm.acc; c.fillRect(p.x * T + 3, p.y * T + 7, 10, 2); } });
    // luz das janelas
    wallItems.filter(w => w.t === 'window').forEach(w => {
      const rm = w.room, x = w.x * T, ww = w.w * T, y0 = rm.fy0 * T - 4; c.fillStyle = 'rgba(255,248,220,.10)';
      c.beginPath(); c.moveTo(x + 4, y0); c.lineTo(x + ww - 4, y0); c.lineTo(x + ww + 26, y0 + 70); c.lineTo(x + 30, y0 + 70); c.closePath(); c.fill();
    });
    // vinheta geral
    const vg = c.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .35, cv.width / 2, cv.height / 2, cv.width * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); c.fillStyle = vg; c.fillRect(0, 0, cv.width, cv.height);
    bg = cv;
  }

  /* ============ pontos de interesse e caminhos ============ */
  const POIS = [];
  function buildPois() {
    const add = (type, room, rx, ry, face, say, dw) => { const p = A(room, rx, ry); if (walk[p.y] && walk[p.y][p.x]) POIS.push({ type, x: p.x, y: p.y, face, say, dw: dw || [5, 10], room: room.id }); };
    add('sit', R.rest, 3, 4, 'down', ['🛋️ Pausa rápida', '😌 Que sofá bom'], [8, 16]); add('sit', R.rest, 5, 4, 'down', ['📺 Vendo o noticiário'], [8, 16]);
    add('stand', R.rest, 14, 1, 'up', ['☕ Café fresquinho!', '☕ Preciso de cafeína'], [4, 8]); add('stand', R.rest, 16, 1, 'up', ['💧 Bebendo água'], [3, 6]);
    add('stand', R.rest, 13, 5, 'right', ['🍪 Quem quer bolacha?'], [4, 8]);
    add('play', R.games, 2, 1, 'up', ['🎮 Bora jogar!', '🕹️ Mais uma fase'], [8, 14]); add('play', R.games, 5, 1, 'up', ['🎮 Quase no recorde!'], [8, 14]);
    add('play', R.games, 13, 1, 'up', ['👾 Rodada final'], [8, 14]); add('play', R.games, 16, 1, 'up', ['🕹️ Valendo o café!'], [8, 14]);
    add('play', R.games, 3, 7, 'right', ['🏓 Ping-pong!'], [8, 14]); add('play', R.games, 8, 7, 'left', ['🏓 Saque!'], [8, 14]);
    add('sit', R.games, 14, 8, 'down', ['😎 Descansando no puff'], [8, 14]);
    ROOMS.forEach(rm => { if (rm.agent) { const ry = rm.top ? 5 : 3; add('stand', rm, 8, ry, rm.top ? 'up' : 'down', ['👀 Passei pra ver como está', '💡 Tive uma ideia!'], [3, 6]); } });
    for (let x = 6; x <= GW - 6; x += 5) { [18, 20, 22].forEach(y => { if (walk[y][x]) POIS.push({ type: 'stand', x, y, face: 'down', say: ['💬 Bom dia, equipe!', '📈 Os números subiram!', '🧠 Pensando…', '🎯 Novo lead high ticket!'], dw: [2, 5], room: 'hall' }); }); }
  }

  function bfs(sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    const prev = new Int32Array(GW * GH).fill(-1), q = [sy * GW + sx]; prev[sy * GW + sx] = sy * GW + sx;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < q.length; i++) {
      const cur = q[i], cx = cur % GW, cy = (cur / GW) | 0;
      if (cx === tx && cy === ty) break;
      for (const [dx, dy] of D) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || !walk[ny][nx] || prev[ny * GW + nx] !== -1) continue; prev[ny * GW + nx] = cur; q.push(ny * GW + nx); }
    }
    if (prev[ty * GW + tx] === -1) return null;
    const path = []; let cur = ty * GW + tx; while (cur !== sy * GW + sx) { path.push([cur % GW, (cur / GW) | 0]); cur = prev[cur]; }
    return path.reverse();
  }

  /* ============ agentes com livre arbítrio ============ */
  const LOOK = {
    cacador: { hair: '#3b2a1a' }, roteirista: { hair: '#e9d28a' }, hypit: { hair: '#1a1a24' },
    designer: { hair: '#8b2f2f' }, narrador: { hair: '#2a1a12' }, social: { hair: '#5a3d22' },
    sentinela: { hair: '#0f172a' }, gestor: { hair: '#312e81' }, estrategista: { hair: '#1e1b18' }, prospector: { hair: '#4c1d95' }
  };
  const EXTRA_AGENTS = [
    { id: 'sentinela', name: 'Sentinela Ads', role: 'Monitoramento de Tráfego Pago & Apex Commerce Demo', skill: 'Alertas ROAS/CPA/CTR/CPM + Supermetrics', color: '#06b6d4', modRoom: 'trafego' },
    { id: 'gestor', name: 'Gestor Obstinate', role: 'Plataforma Própria de Clientes', skill: 'Painel de clientes, metas e relatórios', color: '#6366f1', modRoom: 'obstinate' },
    { id: 'estrategista', name: 'Estrategista Koba', role: 'Diagnóstico Método Koba & Nexo', skill: 'Diagnóstico 5 pilares e plano 30/60/90d', color: '#f59e0b', modRoom: 'koba' },
    { id: 'prospector', name: 'Prospector B2B', role: 'Máquina de Prospecção B2B & CRM', skill: 'Mapeamento e qualificação high ticket', color: '#8b5cf6', modRoom: 'b2b' }
  ];
  const agents = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const STAGE_AGENT = { pesquisando: ['cacador'], roteiro: ['roteirista'], clonando: ['hypit'], voz: ['narrador'], capas: ['designer'], render: ['hypit', 'designer'] };
  const WORK_SAY = {
    cacador: ['🔎 Caçando virais…', '📌 Achei um bom molde!'],
    roteirista: ['✍️ Escrevendo o gancho…', '📝 Ajustando o roteiro'],
    hypit: ['🎬 Montando o molde Hypit', '✂️ Cortando no ritmo'],
    designer: ['🎨 Criando as 5 capas', '🖼️ Testando cores'],
    narrador: ['🎙️ Ajustando legendas', '🔊 Revisando o ritmo'],
    social: ['📅 Organizando a fila', '✅ Esperando aprovação'],
    sentinela: ['📡 Vigiando ROAS e CPA…', '⚠️ Checando anomalias Ads', '📊 Conferindo Apex Commerce Demo'],
    gestor: ['📋 Atualizando painel Obstinate', '💼 Revisando metas dos clientes'],
    estrategista: ['🧠 Mapeando gargalos Método Koba', '🎯 Montando plano 90 dias'],
    prospector: ['🧲 Qualificando empresas B2B', '💬 Preparando abordagem consultiva']
  };

  function activeSet() {
    const s = new Set(); if (!F || !F.running) return s;
    (F.productions || []).forEach(p => { if (p.status === 'producing') (STAGE_AGENT[p.stageKey] || []).forEach(a => s.add(a)); });
    if ((F.productions || []).some(p => p.status === 'review')) s.add('social');
    if (window.KOBA_MODULES) {
      EXTRA_AGENTS.forEach(ex => {
        if (ex.id === 'estrategista' || window.KOBA_MODULES.extraPendCount(ex.modRoom) > 0) s.add(ex.id);
      });
    }
    return s;
  }
  function tileOf(a) { return [Math.floor(a.x / T), Math.floor(a.y / T)]; }
  function placeAt(a, tx, ty) { a.x = tx * T + 8; a.y = ty * T + 12; }

  function initAgents() {
    (F.agents || []).forEach(def => {
      const room = ROOMS.find(r => r.agent === def.id); if (!room) return;
      const seat = A(room, room.seat[0], room.seat[1]);
      const a = { id: def.id, name: def.name.split(' ')[0], role: def.role, color: def.color, hair: (LOOK[def.id] || {}).hair || '#222', room, seat, x: 0, y: 0, path: [], pi: 0, state: 'idle', face: 'down', t: rand(1, 4), bubble: '', bt: 0, onBreak: false, phase: Math.random() * 6 };
      placeAt(a, seat.x, seat.y); a.state = 'sit'; a.face = 'up'; a.t = rand(6, 20);
      agents.push(a);
    });
  }

  function goTo(a, tx, ty, arrive, info) {
    const [sx, sy] = tileOf(a); const p = bfs(sx, sy, tx, ty);
    if (!p) { a.t = rand(1, 3); return false; }
    a.path = p; a.pi = 0; a.arrive = arrive; a.poi = info || null; a.state = p.length ? 'walk' : arrive; if (!p.length) onArrive(a); return true;
  }
  function say(a, txt, dur) { a.bubble = txt; a.bt = dur || 3.5; }

  function onArrive(a) {
    const info = a.poi; a.state = a.arrive || 'stand';
    if (a.arriveAt) { placeAt(a, a.arriveAt[0], a.arriveAt[1]); a.arriveAt = null; }
    if (info) { a.face = info.face || 'down'; a.t = rand(info.dw[0], info.dw[1]); if (info.say && Math.random() < .8) say(a, pick(info.say), 3.5); if (info.type === 'sit') { a.state = 'sit'; } }
    else if (a.state === 'sit') { a.face = 'up'; a.t = rand(25, 45); a.onBreak = false; if (activeSet().has(a.id)) say(a, pick(WORK_SAY[a.id]), 4); }
  }

  function decide(a) {
    const act = activeSet().has(a.id), [tx, ty] = tileOf(a), atSeat = tx === a.seat.x && ty === a.seat.y;
    if (act && !a.onBreak) {
      if (!atSeat) { goTo(a, a.seat.x, a.seat.y, 'sit', null); return; }
      if (Math.random() < .3) { a.onBreak = true; breakTime(a); return; }
      a.t = rand(18, 36); if (Math.random() < .5) say(a, pick(WORK_SAY[a.id]), 4); return;
    }
    breakTime(a);
  }
  function breakTime(a) {
    const r = Math.random();
    if (r < .2) { // conversa com outro agente
      const others = agents.filter(o => o !== a && o.state !== 'walk'); if (others.length) {
        const o = pick(others), [ox, oy] = tileOf(o); const nb = [[ox + 1, oy], [ox - 1, oy], [ox, oy + 1], [ox, oy - 1]].filter(([x, y]) => walk[y] && walk[y][x]);
        if (nb.length) { const [x, y] = pick(nb); if (goTo(a, x, y, 'stand', { type: 'chat', face: x > ox ? 'left' : x < ox ? 'right' : y > oy ? 'up' : 'down', dw: [4, 8], say: ['💬 Tá rolando um vídeo bom!', '🤝 Vamos alinhar o gancho?', '😄 Viu o último Reel?'] })) { a.chatWith = o; return; } }
      }
    }
    let pool;
    if (r < .45) pool = POIS.filter(p => p.room === 'rest'); else if (r < .7) pool = POIS.filter(p => p.room === 'games'); else if (r < .85) pool = POIS.filter(p => p.room !== 'rest' && p.room !== 'games' && p.room !== 'hall'); else pool = POIS.filter(p => p.room === 'hall');
    if (!pool.length) pool = POIS; const p = pick(pool); a.onBreak = true;
    goTo(a, p.x, p.y, p.type === 'sit' ? 'sit' : p.type === 'play' ? 'play' : 'stand', p);
  }

  function updateAgent(a, dt) {
    if (a.bt > 0) { a.bt -= dt; if (a.bt <= 0) a.bubble = ''; }
    const act = activeSet().has(a.id);
    if (a.state === 'walk') {
      const nx = a.path[a.pi]; if (!nx) { onArrive(a); return; }
      const px = nx[0] * T + 8, py = nx[1] * T + 12, dx = px - a.x, dy = py - a.y, d = Math.hypot(dx, dy), sp = 58 * dt;
      if (Math.abs(dx) > Math.abs(dy)) a.face = dx > 0 ? 'right' : 'left'; else if (d > 0.1) a.face = dy > 0 ? 'down' : 'up';
      if (d <= sp) { a.x = px; a.y = py; a.pi++; if (a.pi >= a.path.length) onArrive(a); } else { a.x += dx / d * sp; a.y += dy / d * sp; }
      // quem está em pausa mas voltou a ter trabalho corre para o posto
      if (act && a.onBreak === false && a.arrive !== 'sit') { /* mantém */ }
      return;
    }
    a.t -= dt;
    if (a.chatWith && a.state === 'stand' && a.t > 0 && a.bubble && !a.replied) { const o = a.chatWith; setTimeout(() => say(o, pick(['👍 Concordo!', '😂 Boa!', '🧠 Boa ideia']), 2.5), 900); a.replied = true; }
    if (a.t <= 0) { a.replied = false; a.chatWith = null; decide(a); }
    // trabalho novo? cancela pausa longa
    if (act && a.onBreak && a.t > 6 && a.state !== 'walk' && (a.state === 'stand' || a.state === 'sit' || a.state === 'play') && !(tileOf(a)[0] === a.seat.x && tileOf(a)[1] === a.seat.y)) { a.t = Math.min(a.t, rand(1, 4)); a.onBreak = false; }
  }

  /* ============ desenho dinâmico ============ */
  function drawPerson(c, a, tm) {
    const x = Math.round(a.x), y = Math.round(a.y);
    const sit = a.state === 'sit', wk = a.state === 'walk', play = a.state === 'play';
    const ph = tm * 9 + a.phase, bob = wk ? -Math.abs(Math.sin(ph)) * 1.5 : 0, step = wk ? Math.sin(ph) * 3 : 0;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 1, 8, 3, 0, 0, 7); c.fill();
    const top = y - (sit ? 15 : 21) + bob;
    // pernas
    if (sit) { c.fillStyle = '#243046'; c.fillRect(x - 5, y - 8, 10, 4); c.fillStyle = '#10151f'; c.fillRect(x - 5, y - 4, 4, 3); c.fillRect(x + 1, y - 4, 4, 3); }
    else { c.fillStyle = '#243046'; c.fillRect(x - 4, y - 9, 3, 8 + (step > 0 ? 1 : 0) * 1); c.fillRect(x + 1, y - 9, 3, 8 + (step < 0 ? 1 : 0)); c.fillStyle = '#10151f'; c.fillRect(x - 4 + (step > 1 ? 1 : 0), y - 2, 4, 2); c.fillRect(x + (step < -1 ? -1 : 0), y - 2, 4, 2); }
    // tronco e braços
    c.fillStyle = a.color; c.fillRect(x - 5, top, 10, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 3, top, 2, 10); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 5, top, 10, 1);
    const typing = (sit && act(a)) || play; const ao = typing ? (Math.floor(tm * 8) % 2 ? -1 : 1) : (wk ? step * .5 : 0);
    c.fillStyle = shade(a.color.length === 7 ? a.color : '#888888', -25);
    if (a.face === 'left' || a.face === 'right') c.fillRect(x - 2, top + 2 + ao, 4, 6);
    else { c.fillRect(x - 8, top + 2 + (sit ? -ao : ao), 3, 7); c.fillRect(x + 5, top + 2 + (sit ? ao : -ao), 3, 7); }
    c.fillStyle = '#f2c9a0'; if (!(a.face === 'left' || a.face === 'right')) { c.fillRect(x - 8, top + 8 + (sit ? -ao : ao), 3, 2); c.fillRect(x + 5, top + 8 + (sit ? ao : -ao), 3, 2); }
    // cabeça
    const hy = top - 9; c.fillStyle = '#f2c9a0'; c.fillRect(x - 4, hy, 8, 9);
    c.fillStyle = a.hair; c.fillRect(x - 5, hy - 2, 10, 4);
    if (a.face === 'up') c.fillRect(x - 5, hy - 2, 10, 9);
    else if (a.face === 'left') { c.fillRect(x + 1, hy, 4, 7); c.fillStyle = '#0f172a'; c.fillRect(x - 3, hy + 4, 2, 2); }
    else if (a.face === 'right') { c.fillRect(x - 5, hy, 4, 7); c.fillStyle = '#0f172a'; c.fillRect(x + 1, hy + 4, 2, 2); }
    else { c.fillRect(x - 5, hy, 2, 4); c.fillRect(x + 3, hy, 2, 4); c.fillStyle = '#0f172a'; c.fillRect(x - 3, hy + 4, 2, 2); c.fillRect(x + 1, hy + 4, 2, 2); c.fillStyle = '#b4513b'; c.fillRect(x - 1, hy + 7, 2, 1); }
    // nome
    c.font = 'bold 8px monospace'; c.textAlign = 'center'; const nw = c.measureText(a.name).width + 12, ny = hy - 15;
    c.fillStyle = 'rgba(8,12,24,.88)'; c.fillRect(x - nw / 2, ny, nw, 11); c.fillStyle = act(a) ? '#fbbf24' : '#34d399'; c.fillRect(x - nw / 2 + 3, ny + 4, 3, 3);
    c.fillStyle = '#f8fafc'; c.fillText(a.name, x + 3, ny + 8.5);
    if (selAgent === a.id) { c.strokeStyle = '#facc15'; c.lineWidth = 1.5; c.strokeRect(x - nw / 2 - 1, ny - 1, nw + 2, 24 + (y - ny) - 20); }
    if (a.bubble) {
      c.font = '9px system-ui'; const bw = c.measureText(a.bubble).width + 12, bx = Math.max(bw / 2 + 2, Math.min(GW * T - bw / 2 - 2, x)), by = ny - 18;
      c.fillStyle = '#ffffff'; c.fillRect(bx - bw / 2, by, bw, 15); c.fillRect(x - 2, by + 15, 4, 3); c.fillStyle = '#0f172a'; c.fillText(a.bubble, bx, by + 11);
    }
  }
  const act = a => activeSet().has(a.id) && !a.onBreak;

  function drawDynamic(c, tm) {
    // monitores
    const actRooms = new Set(); agents.forEach(a => { if (act(a) && a.state === 'sit') actRooms.add(a.room.id); });
    monitors.forEach(m => {
      c.fillStyle = '#10131f'; c.fillRect(m.x, m.y, m.w, m.h); c.fillStyle = '#05060b'; c.fillRect(m.x + 2, m.y + 2, m.w - 4, m.h - 5);
      const on = m.room && actRooms.has(m.room.id);
      if (on) { c.fillStyle = m.room.acc; c.globalAlpha = .85; c.fillRect(m.x + 2, m.y + 2, m.w - 4, m.h - 5); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 3; k++) c.fillRect(m.x + 4, m.y + 4 + ((k * 4 + Math.floor(tm * 6)) % (m.h - 9)), (m.w - 8) * (.4 + .15 * k), 1.5); }
      else { c.fillStyle = '#1e293b'; c.fillRect(m.x + 3, m.y + 3, m.w - 6, 2); }
      c.fillStyle = '#374151'; c.fillRect(m.x + m.w / 2 - 3, m.y + m.h, 6, 3); c.fillRect(m.x + m.w / 2 - 6, m.y + m.h + 2, 12, 2);
      if (on) { c.fillStyle = m.room.acc; c.globalAlpha = .12; c.fillRect(m.x - 6, m.y + m.h, m.w + 12, 10); c.globalAlpha = 1; }
    });
    // TV da aprovação
    const ap = R.aprov, tvw = wallItems.find(w => w.t === 'tv'), nrev = (F.productions || []).filter(p => p.status === 'review').length, nq = (F.queue || []).filter(q => q.status !== 'publicado').length;
    c.fillStyle = '#0a0a12'; c.fillRect(tvw.x * T, ap.wallTop * T + 3, tvw.w * T, 33); c.fillStyle = nrev ? '#3b1d0b' : '#0f2a1d'; c.fillRect(tvw.x * T + 2, ap.wallTop * T + 5, tvw.w * T - 4, 29);
    c.textAlign = 'center'; c.fillStyle = nrev ? '#fbbf24' : '#4ade80'; c.font = 'bold 11px monospace'; c.fillText(nrev ? `★ ${nrev} PARA REVISAR` : '✓ TUDO REVISADO', (tvw.x + tvw.w / 2) * T, ap.wallTop * T + 19);
    c.fillStyle = '#e2e8f0'; c.font = '9px monospace'; c.fillText(`${nq} na fila · clique p/ revisar`, (tvw.x + tvw.w / 2) * T, ap.wallTop * T + 30);
    // placa neon
    const nw = wallItems.find(w => w.t === 'neon'), gm = R.games; const pulse = .7 + .3 * Math.sin(tm * 4);
    c.fillStyle = '#12091f'; c.fillRect(nw.x * T, gm.wallTop * T + 8, nw.w * T, 22); c.shadowColor = '#e879f9'; c.shadowBlur = 8 * pulse; c.fillStyle = '#f0abfc'; c.font = 'bold 12px monospace'; c.textAlign = 'center'; c.fillText(nw.text, (nw.x + nw.w / 2) * T, gm.wallTop * T + 24); c.shadowBlur = 0;
    // progresso nas salas ativas
    (F.productions || []).filter(p => p.status === 'producing').forEach(p => {
      (STAGE_AGENT[p.stageKey] || []).forEach(id => { const rm = ROOMS.find(r => r.agent === id); if (!rm) return; const sg = rm.sign, bw = sg.w; c.fillStyle = '#10131f'; c.fillRect(sg.x, sg.y + 14, bw, 6); c.fillStyle = rm.acc; c.fillRect(sg.x + 1, sg.y + 15, (bw - 2) * (p.progress / 100), 4); });
    });
    // vapor do café
    const cf = items.find(i => i.t === 'coffee'); if (cf) for (let k = 0; k < 3; k++) { const ph = (tm * .8 + k * .33) % 1; c.fillStyle = `rgba(255,255,255,${.5 * (1 - ph)})`; c.fillRect(cf.x * T + 6 + Math.sin(tm * 3 + k) * 2, cf.y * T - 22 - ph * 12, 2, 2); }
    // bolinha de ping-pong
    const pp = items.find(i => i.t === 'pingpong'); if (pp && agents.some(a => a.state === 'play' && a.room !== undefined && POIS.some(p => p.room === 'games' && p.x === tileOf(a)[0] && p.y === tileOf(a)[1] && p.face !== 'up'))) { const bx = pp.x * T + 6 + (Math.abs(((tm * 1.4) % 2) - 1)) * (pp.w * T - 12); c.fillStyle = '#fff'; c.fillRect(bx, pp.y * T - 12 - Math.abs(Math.sin(tm * 7)) * 8, 3, 3); }
    // agentes
    agents.slice().sort((a, b) => a.y - b.y).forEach(a => drawPerson(c, a, tm));
  }

  /* ============ laço de animação ============ */
  function frame(ts) {
    const cv = $('#fcCanvas'); if (!cv || !F || !bg) { requestAnimationFrame(frame); return; }
    const dt = Math.min(.1, (ts - lastT) / 1000 || 0); lastT = ts; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    agents.forEach(a => updateAgent(a, dt));
    c.drawImage(bg, 0, 0); drawDynamic(c, ts / 1000);
    requestAnimationFrame(frame);
  }

  function updateHint() {
    const h = $('#fcHint'); if (!h) return; const a = agents.find(x => x.id === selAgent);
    if (!a) { h.textContent = 'Clique num agente ou numa sala. Os agentes andam sozinhos: trabalham, tomam café, jogam e conversam.'; return; }
    const w = act(a); const st = (F.productions || []).find(p => p.status === 'producing' && (STAGE_AGENT[p.stageKey] || []).includes(a.id));
    h.innerHTML = `<b style="color:${a.color}">${esc(a.name)}</b> · ${esc(a.role)} · ${w ? 'trabalhando' + (st ? ' em: ' + esc(st.stageLabel) : '') : (a.onBreak ? 'em pausa' : 'livre')}`;
  }

  function bindCanvas() {
    const cv = $('#fcCanvas');
    cv.onclick = e => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.width / r.width, y = (e.clientY - r.top) * cv.height / r.height;
      const hit = agents.find(a => Math.abs(a.x - x) < 11 && y > a.y - 34 && y < a.y + 4);
      if (hit) { selAgent = hit.id; updateHint(); return; }
      const rm = ROOMS.find(r => x >= r.px.x && x <= r.px.x + r.px.w && y >= r.px.y && y <= r.px.y + r.px.h);
      if (rm) {
        selAgent = rm.agent || null; updateHint();
        if (rm.openTab && window.kobaGo) { window.kobaGo(rm.openTab); return; }
        if (rm.id === 'aprov') { panelTab = 'prod'; renderPanel(); const pn = $('#fcPanel'); if (pn) pn.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }
    };
    const setZoom = z => { zoom = z; cv.style.width = (z * 100) + '%'; };
    $('#fcZoomOut').onclick = () => setZoom(Math.max(.7, +(zoom - .15).toFixed(2)));
    $('#fcZoomIn').onclick = () => setZoom(Math.min(1.8, +(zoom + .15).toFixed(2)));
    $('#fcZoomAll').onclick = () => setZoom(1);
    $('#fcBtnBuild').onclick = () => toast('Para criar uma sala nova ou outro perfil, é só me pedir no chat.');
    $('#fcBtnAgents').onclick = openAgentsModal;
    $('#fcBtnToggle').onclick = async () => { F = await api('/api/factory/toggle', { running: !F.running }); renderTop(); toast(F.running ? 'Fábrica ligada em segundo plano!' : 'Fábrica pausada.'); };
  }

  /* ============ painel, revisão e fila ============ */
  function renderTop() {
    const rev = F.productions.filter(p => p.status === 'review').length, prod = F.productions.filter(p => p.status === 'producing').length, q = F.queue.filter(x => x.status !== 'publicado').length;
    const b = $('#fcStatusBadge'); b.textContent = F.running ? `2º plano ATIVO · ${prod} produzindo · ${rev} p/ revisar · ${q} na fila` : '2º plano PAUSADO';
    b.className = 'fc-pill ' + (F.running ? 'ok' : 'warn'); $('#fcBtnToggle').textContent = F.running ? '⏸ Pausar fábrica' : '▶ Ligar fábrica';
  }

  function renderPanel() {
    const box = $('#fcPanel'); if (!box || !F) return; const ch = F.channels[0];
    const tabs = [['prod', 'Produção (6 Etapas)'], ['reversa', '🕵️ Agência Reversa (7 Agentes)'], ['motorv4', '🎬 Motor V4 (Áudio → Reel)'], ['obsidian', '🧠 Cérebro Obsidian'], ['carrossel', '🎨 Carrosséis Figma'], ['curadoria', '🔍 Curadoria & Espionagem'], ['fila', 'Fila de postagem'], ['cfg', 'Voz Local & Horários'], ['conta', 'Conta']];
    const S = window.KOBA_STATE || {};
    S.pipeline6 = S.pipeline6 || { corte: true, abertura: true, legenda: true, broll: true, motion: true, som: true };
    S.curadoria = S.curadoria || [
      { id: 'ref-1', perfil: '@walksbr', gancho: 'Aposentei o CapCut com um estúdio automático em 6 etapas', formato: 'Demonstração visual', link: 'https://www.instagram.com/p/DfsJGmgB1mz/', nota: 'Ótimo ritmo de 3s iniciais e blocos visuais limpos.' },
      { id: 'ref-2', perfil: '@akyllesbarros', gancho: 'Cada área da minha empresa tem um agente lendo o mesmo cérebro', formato: 'POV + Tela', link: 'https://www.instagram.com/p/Dd24aiKssKZ/', nota: 'Gera curiosidade forte para empresários high ticket.' }
    ];
    let body = '';
    if (panelTab === 'prod') {
      const pr = F.productions.filter(p => p.status === 'producing'), rv = F.productions.filter(p => p.status === 'review'), ap = F.productions.filter(p => p.status === 'approved').slice(0, 4);
      const PIPES = [
        ['corte', '✂️ 1. Corte', 'Remove silêncios e pausas'],
        ['abertura', '⚡ 2. Abertura (3s)', 'Gancho forte inicial'],
        ['legenda', '💬 3. Legenda', 'Sincronizada estilo karaokê'],
        ['broll', '🎞️ 4. B-roll', 'Cenas de apoio visuais'],
        ['motion', '✨ 5. Motion', 'Gráficos e animações'],
        ['som', '🔊 6. Som', 'Voz RTX 4060 + trilha + SFX']
      ];
      body += `<div class="fc-box" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:6px">
          <div class="fc-sub" style="margin:0">ESTEIRA DE EDIÇÃO AUTOMÁTICA (6 ETAPAS)</div>
          <span class="mut sm">Clique para ativar ou desativar módulos nos próximos vídeos</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
          ${PIPES.map(([k, tit, sub]) => {
            const on = !!S.pipeline6[k];
            return `<button class="fc-title-opt ${on ? 'on' : ''}" data-pipe="${k}" style="flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px">
              <div class="row" style="justify-content:space-between;width:100%"><b class="sm">${tit}</b><span class="fc-pill ${on ? 'ok' : ''}">${on ? 'ATIVO' : 'OFF'}</span></div>
              <span class="mut" style="font-size:11px">${sub}</span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
      body += `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="mut sm">Os agentes trabalham em 2º plano. O vídeo pronto aparece aqui para você assistir e aprovar.</div><button class="b" id="fcNew">+ Novo Reel / Clonar referência</button></div>`;
      body += `<div class="fc-sub">EM PRODUÇÃO (${pr.length})</div>` + (pr.length ? pr.map(p => `<div class="fc-item"><div class="row" style="justify-content:space-between"><strong>#${p.seq} ${esc(p.topic)}</strong><span class="fc-pill ok">${p.progress}%</span></div><div class="mut sm" style="margin:4px 0">${esc(p.stageLabel)}</div><div class="bar"><i style="width:${p.progress}%;background:#38bdf8"></i></div></div>`).join('') : '<div class="fc-empty">Nada em produção agora.</div>');
      body += `<div class="fc-sub" style="margin-top:14px">ESPERANDO SUA REVISÃO (${rv.length} · PRODUÇÃO CONTÍNUA SEM LIMITE)</div>` + (rv.length ? rv.map(p => `<div class="fc-item review-card"><div class="row" style="justify-content:space-between"><strong>#${p.seq} ${esc(p.topic)}</strong><div class="row"><span class="fc-pill ok">✓ QA Viral ${p.viralScore || 92}/100</span><span class="fc-pill warn">${p.videoStatus === 'ready' ? 'vídeo pronto ▶' : p.videoStatus === 'error' ? 'erro no vídeo' : 'gerando vídeo…'}</span></div></div><div class="mut sm" style="margin-top:4px">${esc(p.qaNotes || 'feito em ' + (p.finishedLabel || 'agora') + ' · 5 capas e 5 títulos')}</div><div class="row" style="margin-top:8px"><button class="b" data-rev="${p.id}">▶ Assistir e aprovar</button></div></div>`).join('') : '<div class="fc-empty">Nada para revisar.</div>');
      if (ap.length) body += `<div class="fc-sub" style="margin-top:14px">APROVADOS RECENTES</div>` + ap.map(p => `<div class="fc-item" style="opacity:.85"><div class="row" style="justify-content:space-between"><span>#${p.seq} ${esc(p.topic)}</span><span class="fc-pill ok">na fila ✓</span></div></div>`).join('');
    }
    if (panelTab === 'reversa') {
      if (!window._revState && !window._revLoading) {
        window._revLoading = true;
        api('/api/agencia-reversa/status').then(d => { window._revState = d; window._revLoading = false; renderPanel(); }).catch(() => { window._revLoading = false; });
      }
      const rv = window._revState;
      if (!rv) {
        body += `<div class="fc-empty">⏳ Carregando Agência Reversa (7 Agentes)...</div>`;
      } else {
        const lastRun = (rv.runs && rv.runs[0]) || null;
        const nm = rv.nightMode || { enabled: false, hour: '03:00' };
        body += `<div class="fc-box" style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <div class="fc-sub" style="margin:0">🕵️ AGÊNCIA REVERSA · 7 AGENTES ORQUESTRADOS (ENGENHARIA REVERSA → ROTEIRO → VÍDEO → OFERTA → PÁGINA → QA)</div>
              <div class="mut sm">O Espião baixa o vídeo viral (yt-dlp + Whisper RTX 4060), salva o Molde no Cérebro Obsidian e os agentes geram o Roteiro Novo, o Vídeo no Motor V4, a Oferta e a Landing Page pronta!</div>
            </div>
            <div class="row" style="gap:6px">
              <span class="fc-pill ${nm.enabled ? 'ok' : ''}">🌙 Madrugada: ${nm.enabled ? nm.hour + ' ATIVO' : 'OFF'}</span>
              <button class="g sm" id="revToggleNight">${nm.enabled ? 'Desativar Madrugada' : '🌙 Ativar Modo Madrugada (' + (nm.hour || '03:00') + ')'}</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px">
            ${(rv.agents || []).map(a => {
              const st = lastRun && lastRun.steps ? lastRun.steps[a.id] : 'idle';
              const badge = st === 'done' ? 'ok' : st === 'working' ? 'warn' : '';
              const label = st === 'done' ? '✓ PRONTO' : st === 'working' ? 'TRABALHANDO' : 'PRONTO';
              return `<div class="fc-item" style="margin:0;padding:8px 10px;border-left:3px solid ${a.color}">
                <div class="row" style="justify-content:space-between"><b class="sm">${esc(a.code)} · ${esc(a.name)}</b><span class="fc-pill ${badge}" style="font-size:9.5px">${label}</span></div>
                <div class="mut" style="font-size:10.5px;margin-top:3px">${esc(a.role)}</div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="fc-box" style="margin-bottom:12px">
          <div class="fc-sub">🚀 DISPARAR ESTEIRA DOS 7 AGENTES</div>
          <div style="display:grid;gap:8px;margin-top:8px">
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <input id="revUrl" placeholder="Link do Reel / YouTube Shorts / TikTok viral para espionar (opcional)" style="flex:2;min-width:240px">
              <input id="revBrand" placeholder="Marca de destino" value="Método Koba" style="flex:1;min-width:160px">
              <input id="revNiche" placeholder="Nicho / Público" value="Empresas Consolidadas High Ticket" style="flex:1;min-width:190px">
            </div>
            <textarea id="revRefText" rows="2" placeholder="Ou cole aqui a transcrição / resumo do vídeo de referência (útil se o link for privado)..."></textarea>
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
              <label class="sm" style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="revGenVideo" checked> Já gerar áudio + prévia ao vivo no Motor V4</label>
              <button class="b" id="revRunBtn">⚡ Rodar os 7 Agentes Agora</button>
            </div>
          </div>
        </div>

        ${(rv.runs || []).length ? rv.runs.slice(0, 5).map(r => `
          <div class="fc-box" style="margin-bottom:10px;border-color:var(--pri)">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px">
              <div>
                <strong>${esc(r.script ? r.script.title : r.brand)}</strong>
                <div class="mut sm">${esc(r.brand)} · ${esc(r.spyMode || '')} · Padrão: <b>${esc(r.blueprint ? r.blueprint.formula : '')}</b></div>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                ${r.review ? `<span class="fc-pill ok">✓ QA ${r.review.score}/100</span>` : ''}
                ${r.videoProject ? `<a class="b sm" style="text-decoration:none" target="_blank" href="${esc(mediaUrl(r.videoProject.previewUrl))}">▶ Abrir Prévia Vídeo V4</a>` : ''}
                ${r.page ? `<a class="g sm" style="text-decoration:none;color:var(--tx)" target="_blank" href="${esc(mediaUrl(r.page.pageUrl))}">🌐 Abrir Landing Page ↗</a>` : ''}
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">
              ${r.blueprint ? `<div class="fc-item" style="margin:0"><b class="sm">🧩 Molde (Salvo no Obsidian)</b><div class="mut sm" style="margin-top:4px">${esc(r.blueprint.pace)} · ${r.blueprint.wpm} ppm${r.obsidianNote ? '<br>📄 ' + esc(r.obsidianNote) : ''}</div></div>` : ''}
              ${r.script ? `<div class="fc-item" style="margin:0"><b class="sm">📝 Roteiro Novo (Mesmo Padrão)</b><div class="mut sm" style="margin-top:4px">${esc(r.script.fullSpoken.slice(0, 170))}...</div></div>` : ''}
              ${r.offer ? `<div class="fc-item" style="margin:0"><b class="sm">💎 Copy de Oferta & DM</b><div class="mut sm" style="margin-top:4px"><b>Palavra-chave:</b> ${esc(r.offer.keywordDm)}<br>${esc(r.offer.headline)}</div></div>` : ''}
            </div>
          </div>
        `).join('') : '<div class="fc-empty">Nenhuma execução ainda. Cole um link viral ou resumo acima e clique em "Rodar os 7 Agentes Agora"!</div>'}`;
      }
    }
    if (panelTab === 'motorv4') {
      if (!window._mv4State && !window._mv4Loading) {
        window._mv4Loading = true;
        api('/api/motor-v4/status').then(d => { window._mv4State = d; window._mv4Loading = false; renderPanel(); }).catch(() => { window._mv4Loading = false; });
      }
      const mv = window._mv4State;
      const pv = window._mv4Preview || { id: mv && mv.projects && mv.projects[0] ? mv.projects[0].id : '', styleId: (mv && mv.activeStyleId) || '3d-escuro-igao', fontFamily: '', accent: '', captionStyle: '', zoomMotion: '' };
      if (mv && !pv.id && mv.projects && mv.projects.length) pv.id = mv.projects[0].id;
      window._mv4Preview = pv;

      if (!mv) {
        body += `<div class="fc-empty">⏳ Carregando Motor de Vídeo V4 (HyperFrames + FFmpeg + Whisper + Edge TTS)...</div>`;
      } else {
        const curProj = (mv.projects || []).find(p => p.id === pv.id) || (mv.projects || [])[0];
        const pvParams = new URLSearchParams();
        if (pv.styleId) pvParams.set('styleId', pv.styleId);
        if (pv.fontFamily) pvParams.set('fontFamily', pv.fontFamily);
        if (pv.accent) pvParams.set('accent', pv.accent);
        if (pv.captionStyle) pvParams.set('captionStyle', pv.captionStyle);
        if (pv.zoomMotion) pvParams.set('zoomMotion', pv.zoomMotion);
        const pvUrl = curProj ? mediaUrl(`/api/motor-v4/preview/${curProj.id}?${pvParams.toString()}`) : '';

        body += `<div class="fc-box" style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <div class="fc-sub" style="margin:0">🎬 MOTOR DE VÍDEO · V4 (ESTÚDIO SEM TIMELINE · 100% GRATUITO)</div>
              <div class="mut sm">Envie um áudio ou roteiro → Whisper sincroniza as legendas → HyperFrames anima seguindo sua Folha de Estilo → Prévia ao vivo → FFmpeg exporta em MP4.</div>
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap">
              <span class="fc-pill ${mv.tools.hyperframes ? 'ok' : 'warn'}">HyperFrames ✓</span>
              <span class="fc-pill ${mv.tools.ffmpeg ? 'ok' : 'warn'}">FFmpeg ${mv.tools.ffmpeg ? '✓' : '×'}</span>
              <span class="fc-pill ${mv.tools.whisper ? 'ok' : 'warn'}">Whisper ${mv.tools.whisper ? '✓' : '×'}</span>
              <span class="fc-pill ${mv.tools.edgeTts ? 'ok' : 'warn'}">Edge TTS ${mv.tools.edgeTts ? '✓' : '×'}</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px">
            <div class="fc-item" style="margin:0"><b class="sm">📁 videos-brutos</b><div class="mut sm">${mv.folders.brutos.length} arquivos prontos p/ fundo</div></div>
            <div class="fc-item" style="margin:0"><b class="sm">🎨 referencia-de-estilo</b><div class="mut sm">${mv.folders.refs.length} Reels de referência</div></div>
            <div class="fc-item" style="margin:0"><b class="sm">🚀 exportacao</b><div class="mut sm">${mv.folders.exportacao.length} MP4 prontos p/ postar</div></div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:minmax(290px,1fr) minmax(300px,380px);gap:12px;align-items:start">
          <div>
            <div class="fc-box" style="margin-bottom:12px">
              <div class="fc-sub">1. FOLHA DE ESTILO (REGRA FIXA DO ESTÚDIO)</div>
              <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">
                <select id="mv4ActiveStyle" style="flex:1;min-width:220px">
                  ${(mv.styles || []).map(s => `<option value="${esc(s.id)}" ${s.id === mv.activeStyleId ? 'selected' : ''}>${esc(s.name)} (${esc(s.badge || '')})</option>`).join('')}
                </select>
                <button class="g sm" id="mv4SetStyle">Definir como padrão</button>
              </div>
              <div class="mut sm" style="margin-top:6px">${esc(((mv.styles || []).find(s => s.id === mv.activeStyleId) || {}).notes || '')}</div>
              ${mv.folders.refs.length ? `<div class="row" style="gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid var(--bd);flex-wrap:wrap">
                <select id="mv4RefFile" style="flex:1;min-width:170px">${mv.folders.refs.map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('')}</select>
                <button class="b sm" id="mv4ScanRef">🔍 Extrair Folha de Estilo do Vídeo</button>
              </div>` : `<div class="mut sm" style="margin-top:8px">Dica: coloque qualquer Reel .mp4 em <code>estudio-reels/referencia-de-estilo/</code> para extrair a Folha de Estilo automaticamente.</div>`}
            </div>

            <div class="fc-box" style="margin-bottom:12px">
              <div class="fc-sub">2. CRIAR REEL SEM TIMELINE (ÁUDIO OU EDGE TTS)</div>
              <div style="display:grid;gap:8px;margin-top:8px">
                <input id="mv4Title" placeholder="Título do Reel (ex.: 4 passos para automatizar seus Reels)">
                <div class="row" style="gap:8px;flex-wrap:wrap">
                  <label class="b sm" style="cursor:pointer">🎙️ Enviar áudio (narracao.mp3 / .wav)<input type="file" id="mv4AudioFile" accept="audio/*" style="display:none"></label>
                  <span class="mut sm" id="mv4AudioSt">O Whisper transcreve palavra por palavra na RTX 4060</span>
                </div>
                <textarea id="mv4Script" rows="3" placeholder="Ou escreva o roteiro aqui para gerar a narração grátis com Edge TTS e já sincronizar no Whisper..."></textarea>
                <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px">
                  <select id="mv4EdgeVoice" style="min-width:210px">
                    <option value="pt-BR-AntonioNeural">Edge TTS · Antônio (Masculina PT-BR)</option>
                    <option value="pt-BR-FranciscaNeural">Edge TTS · Francisca (Feminina PT-BR)</option>
                    <option value="pt-BR-ThalitaMultilingualNeural">Edge TTS · Thalita (Natural PT-BR)</option>
                  </select>
                  <button class="b" id="mv4GenText">⚡ Gerar Áudio + Sincronizar + Prévia</button>
                </div>
              </div>
            </div>

            <div class="fc-box">
              <div class="fc-sub">3. PROJETOS & EXPORTAÇÕES (${(mv.projects || []).length})</div>
              <div style="display:grid;gap:6px;margin-top:8px;max-height:240px;overflow:auto">
                ${(mv.projects || []).length ? mv.projects.map(p => `<div class="fc-item" style="margin:0;${curProj && curProj.id === p.id ? 'border-color:var(--pri)' : ''}">
                  <div class="row" style="justify-content:space-between;gap:6px">
                    <div><strong class="sm">${esc(p.title)}</strong><div class="mut sm">${p.duration}s · ${(p.words || []).length} palavras · ${p.status}</div></div>
                    <div class="row" style="gap:4px">
                      <button class="g sm" data-mv4-open="${esc(p.id)}">👀 Prévia</button>
                      ${p.exportUrl ? `<a class="b sm" style="text-decoration:none" target="_blank" href="${esc(mediaUrl(p.exportUrl))}">⬇ MP4</a>` : ''}
                    </div>
                  </div>
                </div>`).join('') : '<div class="fc-empty">Nenhum Reel criado ainda no Motor V4. Envie um áudio ou escreva um roteiro acima!</div>'}
              </div>
            </div>
          </div>

          <div class="fc-box">
            <div class="fc-sub">👀 PRÉVIA AO VIVO (TROQUE FONTE E EFEITOS ANTES DE RENDERIZAR)</div>
            ${curProj ? `
              <div style="display:grid;gap:6px;margin:8px 0">
                <div class="row" style="gap:6px">
                  <select id="pvStyle" style="flex:1">${(mv.styles || []).map(s => `<option value="${esc(s.id)}" ${s.id === pv.styleId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
                  <input id="pvColor" type="color" value="${esc(pv.accent || ((mv.styles || []).find(s => s.id === pv.styleId) || {}).accent || '#2563eb')}" title="Cor de destaque" style="width:42px;height:32px;padding:2px">
                </div>
                <div class="row" style="gap:6px">
                  <select id="pvFont" style="flex:1">
                    <option value="">Fonte da Folha de Estilo</option>
                    <option value="'Inter', system-ui, sans-serif" ${pv.fontFamily === "'Inter', system-ui, sans-serif" ? 'selected' : ''}>Inter / Clean Moderna</option>
                    <option value="Georgia, 'Times New Roman', serif" ${pv.fontFamily === "Georgia, 'Times New Roman', serif" ? 'selected' : ''}>Georgia Editorial Serif</option>
                    <option value="'Segoe UI', Impact, sans-serif" ${pv.fontFamily === "'Segoe UI', Impact, sans-serif" ? 'selected' : ''}>Impacto Bold</option>
                  </select>
                  <select id="pvCap" style="flex:1">
                    <option value="">Legenda padrão</option>
                    <option value="editor-box" ${pv.captionStyle === 'editor-box' ? 'selected' : ''}>Caixa Azul Editor (@igao.ia)</option>
                    <option value="serif-stroke" ${pv.captionStyle === 'serif-stroke' ? 'selected' : ''}>Contorno Editorial</option>
                    <option value="pill-gold" ${pv.captionStyle === 'pill-gold' ? 'selected' : ''}>Sublinhado High Ticket</option>
                  </select>
                </div>
              </div>
              <div style="width:100%;aspect-ratio:9/16;max-height:520px;background:#000;border-radius:14px;overflow:hidden;border:1px solid var(--bd2);position:relative">
                <iframe id="mv4Frame" src="${esc(pvUrl)}" style="width:1080px;height:1920px;border:none;transform-origin:top left;transform:scale(0.28);pointer-events:auto"></iframe>
              </div>
              <div class="row" style="justify-content:space-between;margin-top:10px;gap:6px">
                <a class="g sm" style="text-decoration:none;color:var(--tx)" target="_blank" href="${esc(pvUrl)}">↗ Abrir tela cheia</a>
                <button class="b" id="mv4RenderBtn" style="background:#16a34a">🚀 Renderizar MP4 Final</button>
              </div>
            ` : `<div class="fc-empty" style="min-height:260px;display:flex;align-items:center;justify-content:center">Crie um projeto à esquerda para abrir a prévia ao vivo aqui!</div>`}
          </div>
        </div>`;
      }
    }
    if (panelTab === 'obsidian') {
      if (!window._obsState && !window._obsLoading) {
        window._obsLoading = true;
        api('/api/obsidian/status').then(d => { window._obsState = d; window._obsLoading = false; renderPanel(); }).catch(() => { window._obsLoading = false; });
      }
      const ob = window._obsState;
      if (!ob) {
        body += `<div class="fc-empty">⏳ Carregando Segundo Cérebro Obsidian...</div>`;
      } else {
        body += `<div class="fc-box" style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <div class="fc-sub" style="margin:0">🧠 SEGUNDO CÉREBRO OBSIDIAN · 5 REPOSITÓRIOS INTEGRADOS AO CÉREBRO KOBA</div>
              <div class="mut sm">Cofre pronto para abrir direto no Obsidian (<code>cerebro-koba</code>) + 11 skills de IA instaladas no Antigravity + Wiki viva + Templates Zettelkasten + Catálogo oficial.</div>
            </div>
            <button class="g sm" id="obsReindex">🔄 Reindexar Wiki IA</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
            ${(ob.repos || []).map(r => `<div class="fc-item" style="margin:0"><div class="row" style="justify-content:space-between"><b class="sm">${esc(r.name)}</b><span class="fc-pill ${r.ok ? 'ok' : 'warn'}">${r.ok ? 'ATIVO ✓' : 'OFF'}</span></div><div class="mut sm" style="margin-top:3px">${esc(r.role)}</div></div>`).join('')}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div class="fc-box">
            <div class="fc-sub">✍️ CAPTURA RÁPIDA (ZETTELKASTEN + AUTO-WIKILINKS)</div>
            <div style="display:grid;gap:8px;margin-top:8px">
              <input id="obsTitle" placeholder="Título da nota (ex.: Método de Escala High Ticket)">
              <div class="row" style="gap:6px">
                <select id="obsFolder" style="flex:1">
                  <option value="Wiki">Wiki/ (Mantida pela IA)</option>
                  <option value="Notes">Notes/ (Nota Permanente)</option>
                  <option value="Clippings">Clippings/ (Estudo / Link)</option>
                  <option value="References">References/ (Referência)</option>
                  <option value="Daily">Daily/ (Nota Diária)</option>
                </select>
                <input id="obsCat" placeholder="Categoria (ex.: Método Koba)" style="flex:1">
              </div>
              <textarea id="obsBody" rows="4" placeholder="Escreva seu resumo, ideia ou insight... A IA conecta automaticamente com notas existentes no cofre!"></textarea>
              <button class="b" id="obsSaveNote">💾 Salvar no Cofre Obsidian & Atualizar Wiki</button>
            </div>
            <div class="fc-sub" style="margin-top:14px">NOTAS RECENTES NO COFRE (${ob.counts.notes})</div>
            <div style="max-height:170px;overflow:auto;display:grid;gap:4px;margin-top:6px">
              ${(ob.recentNotes || []).map(n => `<div class="sm" style="padding:4px 6px;background:var(--card2);border-radius:6px">📄 <b>${esc(n.name)}</b> <span class="mut">· ${esc(n.path)}</span></div>`).join('')}
            </div>
          </div>

          <div class="fc-box">
            <div class="fc-sub">📦 CATÁLOGO OFICIAL OBSIDIAN (${ob.counts.catalogPlugins} PLUGINS · ${ob.counts.catalogThemes} TEMAS)</div>
            <div class="row" style="gap:6px;margin:8px 0">
              <input id="obsCatQ" placeholder="Buscar plugin ou tema (ex.: dataview, canvas, kanban...)" style="flex:1" value="${esc(window._obsCatQ || '')}">
              <select id="obsCatType" style="width:110px">
                <option value="plugins" ${(window._obsCatType || 'plugins') === 'plugins' ? 'selected' : ''}>Plugins</option>
                <option value="themes" ${window._obsCatType === 'themes' ? 'selected' : ''}>Temas</option>
              </select>
              <button class="b sm" id="obsCatSearch">Buscar</button>
            </div>
            <div id="obsCatRes" style="max-height:330px;overflow:auto;display:grid;gap:6px">
              ${(window._obsCatItems || []).length ? window._obsCatItems.map(it => `<div class="fc-item" style="margin:0"><div class="row" style="justify-content:space-between"><b class="sm">${esc(it.name)}</b><span class="mut sm">por ${esc(it.author || '')}</span></div><div class="mut sm" style="margin-top:2px">${esc(it.description || it.repo || '')}</div></div>`).join('') : '<div class="mut sm">Digite qualquer termo acima para pesquisar no catálogo oficial do Obsidian (<code>obsidianmd/obsidian-releases</code>).</div>'}
            </div>
          </div>
        </div>`;
      }
    }
    if (panelTab === 'carrossel') {
      // Sincroniza chave Gemini do JARVIS automaticamente com o Cérebro Autônomo do servidor!
      const savedKey = localStorage.getItem('koba_jarvis_gemini_key') || (S.jarvisConfig && S.jarvisConfig.geminiKey) || '';
      if (savedKey && !window._kobaBrainKeySynced) {
        window._kobaBrainKeySynced = true;
        api('/api/factory/ai-key', { key: savedKey }).catch(() => {});
      }
      const nowMs = Date.now();
      if (!window._kobaLastCarFetch || (nowMs - window._kobaLastCarFetch) > 8000) {
        window._kobaLastCarFetch = nowMs;
        fetch((typeof API_BASE !== 'undefined' ? API_BASE : '') + '/api/factory/carousels')
          .then(r => r.json())
          .then(d => {
            if (d && d.carousels && d.carousels.length) {
              const prevLen = (S.carrosseis || []).length;
              const prevTop = (S.carrosseis && S.carrosseis[0] && S.carrosseis[0].id) || '';
              S.carrosseis = d.carousels;
              if (d.carousels.length !== prevLen || (d.carousels[0] && d.carousels[0].id !== prevTop)) renderPanel();
            }
          })
          .catch(() => {});
      }
      const bs = F && F.brainStatus;
      S.carrosseis = S.carrosseis || [{
        id: 'car-nvidia-1',
        titulo: 'Por que o CEO da NVIDIA (US$ 3 Tri) proibiu reuniões 1:1',
        nicho: 'Estratégia Empresarial · Case Famoso (Jensen Huang)',
        criadoEm: 'Hoje · Pesquisado pela IA',
        legenda: 'A empresa mais valiosa do mundo não cresceu com burocracia — mas quase travou por depender demais do dono.\n\nO case do Jensen Huang (NVIDIA) mostra os dois lados da moeda para quem já tem empresa consolidada:\n1. Excesso de camadas mata velocidade.\n2. Depender só da sua cabeça trava a escala.\n\nNo Método Koba, estruturamos os 5 pilares para sua equipe executar com direção clara — sem burocracia e sem caos.\n\nComente MÉTODO que eu te envio o raio-X da sua operação.',
        slides: [
          ['Por que o CEO da NVIDIA não faz reuniões 1:1?', 'Jensen Huang comanda a empresa mais valiosa da era da IA com cerca de 60 diretores respondendo direto a ele.'],
          ['A regra que todo livro de gestão ensina está quebrando', 'A teoria clássica diz que um líder só deve gerir 5 a 7 pessoas. Huang rasgou essa regra para matar a burocracia.'],
          ['Zero telefone sem fio na estratégia', 'Quando a informação passa por 4 gerentes, chega distorcida. Na NVIDIA, a estratégia vai direto para quem executa.'],
          ['Decisões em grupo, não a portas fechadas', 'Sem reuniões 1:1 secretas: problemas de produto, preço e rota são resolvidos em grupo para todo mundo ter o mesmo contexto.'],
          ['Transparência radical acelera a execução', 'Foi essa estrutura enxuta que permitiu à NVIDIA pivotar de placas de jogos para a maior potência de IA do planeta em tempo recorde.'],
          ['Mas existe um risco oculto nesse modelo...', 'Analistas e agências de risco apontaram em 2025–2026 o maior ponto fraco dessa estrutura: dependência extrema do fundador.'],
          ['Quando tudo passa pelo dono, o dono vira o gargalo', 'Na sua empresa acontece a mesma coisa: você decide tudo, apaga incêndio e a equipe só executa se você estiver em cima.'],
          ['Nem burocracia travada, nem caos no improviso', 'Empresas consolidadas escalam quando trocam "achismo" por direção estratégica clara + rotina comercial acompanhada.'],
          ['Os 5 pilares para crescer sem depender só de você', '1. Posicionamento High Ticket\n2. Aquisição Previsível\n3. Comercial com Processo\n4. Gestão de Equipe\n5. Caixa & Margem Real'],
          ['Quer o raio-X estratégico da sua operação?', 'Comente MÉTODO aqui embaixo que eu te mostro como alinhar sua equipe e escalar com previsibilidade.']
        ]
      }];
      body += `<div class="fc-box" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <div>
            <div class="fc-sub" style="margin:0">🎨 FÁBRICA AUTÔNOMA DE CARROSSÉIS · CAPAS COM FAMOSOS & HYPE DO MOMENTO</div>
            <div class="mut sm">Pesquisa notícias quentes de hoje, busca a <b>foto REAL do famoso</b> para a Capa (Slide 01) + gera 9 fotos exclusivas para os outros slides (zero repetição!). ${bs ? `· 🧠 ${bs.aiConnected ? 'Gemini Real ATIVO' : 'Modo Local'}` : ''}</div>
          </div>
          <div class="row" style="gap:6px">
            <button class="g sm" id="carScanHype">🔥 Pesquisar Hype Agora</button>
            <button class="b sm" id="carGenAI">⚡ Gerar Carrossel (Auto Hype)</button>
          </div>
        </div>
        <div class="row" style="gap:6px">
          <input id="carCeleb" placeholder="Famoso da Capa (ex.: Elon Musk, Neymar, Cristiano Ronaldo...)" style="width:290px">
          <input id="carTema" placeholder="Tema/Notícia opcional (deixe vazio para puxar do Hype)" style="flex:1">
        </div>
        ${(window._kobaHypeTrends && window._kobaHypeTrends.length) ? `
          <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--bd)">
            <div style="font:700 10.5px monospace;color:#fbbf24;margin-bottom:6px">🔥 RADAR DE HYPE & FAMOSOS EM ALTA AGORA (Clique para gerar a Capa Real!)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px">
              ${window._kobaHypeTrends.slice(0, 6).map((h, hi) => `
                <div style="background:var(--card2);border:1px solid var(--bd);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;justify-content:space-between;gap:5px">
                  <div style="font-size:11.5px;font-weight:600;line-height:1.3">${esc(h.headline)}</div>
                  <div class="row" style="justify-content:space-between">
                    <span class="chip" style="font-size:10px;color:#fcd34d">⭐ ${esc(h.celebrity)}</span>
                    <button class="b sm" style="padding:3px 7px;font-size:10.5px" data-hype-gen="${hi}">⚡ Criar Capa</button>
                  </div>
                </div>`).join('')}
            </div>
          </div>` : ''}
      </div>`;
      const imgsDefault = [
        '/media/carrossel_1/01-capa-ceo.jpg',
        '/media/carrossel_1/07-labirinto-burocracia.jpg',
        '/media/carrossel_1/02-war-room.jpg',
        '/media/carrossel_1/08-reuniao-decisao.jpg',
        '/media/carrossel_1/04-crescimento.jpg',
        '/media/carrossel_1/05-caos.jpg',
        '/media/carrossel_1/09-dono-gargalo.jpg',
        '/media/carrossel_1/03-diretoria.jpg',
        '/media/carrossel_1/10-cinco-pilares.jpg',
        '/media/carrossel_1/06-metodo.jpg'
      ];
      const TPL_LABELS = { clean: '✨ Clean Editorial', dark_luxo: '👑 Dark Luxo Ouro', threads_viral: '💬 Threads Viral', magazine_bold: '📰 Revista Bold' };
      const TPL_KEYS = Object.keys(TPL_LABELS);
      body += S.carrosseis.map((c, idx) => {
        const tpl = c.templateStyle || TPL_KEYS[idx % TPL_KEYS.length];
        return `
        <div class="fc-item" style="border-color:var(--pri)">
          <div class="row" style="justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <div><strong>${esc(c.titulo)}</strong><div class="mut sm">${esc(c.nicho || 'Hype & Negócios')} · Modelo: <b style="color:#fde68a">${TPL_LABELS[tpl] || tpl}</b> · 10 slides com 10 fotos únicas</div></div>
            <div class="row" style="gap:5px;flex-wrap:wrap">
              <select data-car-tpl="${idx}" style="font-size:11px;padding:4px 7px;background:var(--card2);color:var(--tx);border:1px solid var(--bd2);border-radius:7px">
                ${TPL_KEYS.map(k => `<option value="${k}"${k === tpl ? ' selected' : ''}>${TPL_LABELS[k]}</option>`).join('')}
              </select>
              <button class="b sm" data-car-copy="${idx}">📋 Copiar p/ Figma</button>
              <button class="g sm" data-car-cap="${idx}">📝 Legenda</button>
            </div>
          </div>
          <div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:10px;scroll-snap-type:x mandatory">
            ${c.slides.map((sl, si) => {
              const imgSrc = mediaUrl((c.images && c.images[si]) || imgsDefault[si % imgsDefault.length]);
              if (si === 0) {
                const capBorder = tpl === 'threads_viral' ? '#38bdf8' : tpl === 'magazine_bold' ? '#ef4444' : '#f59e0b';
                return `<div style="flex:0 0 270px;height:338px;scroll-snap-align:start;background:#090b10 url(${esc(imgSrc)}) center/cover;border:2px solid ${capBorder};border-radius:14px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden">
                  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.22) 38%,rgba(0,0,0,.88) 84%,#000 100%)"></div>
                  <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;font:800 9.5px monospace;color:#fde68a">
                    <span style="background:rgba(0,0,0,.7);padding:3px 7px;border-radius:6px">${tpl === 'magazine_bold' ? 'ESPECIAL · 01/10' : 'CAPA · 01/10'}</span>
                    <a href="${esc(imgSrc)}" download="slide-01-capa.jpg" target="_blank" style="background:rgba(0,0,0,.72);color:#fff;padding:3px 7px;border-radius:6px;text-decoration:none">⬇ Capa</a>
                  </div>
                  <div style="position:relative;z-index:2">
                    <div style="font:900 17px/1.12 ${tpl === 'dark_luxo' ? "Georgia,serif" : "'Inter',sans-serif"};color:#ffffff;letter-spacing:-.02em;text-shadow:0 3px 14px rgba(0,0,0,.85);margin-bottom:6px">${esc(sl[0])}</div>
                    <div style="font:500 10.5px/1.3 'Inter',sans-serif;color:#e2e8f0;margin-bottom:8px">${esc(sl[1])}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:9.5px;color:#cbd5e1;border-top:1px solid rgba(255,255,255,.2);padding-top:6px">
                      <span style="font-weight:700;color:#fde68a">@onathankoba</span>
                      <span>Arrasta →</span>
                    </div>
                  </div>
                </div>`;
              }
              if (tpl === 'threads_viral') {
                return `<div style="flex:0 0 270px;height:338px;scroll-snap-align:start;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden">
                  <div style="display:flex;align-items:center;gap:8px">
                    <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#0f172a,#38bdf8);color:#fff;display:flex;align-items:center;justify-content:center;font:800 11px sans-serif">NK</div>
                    <div><div style="font:800 11px sans-serif;color:#0f172a">Nathan Koba <span style="color:#2563eb">✓</span></div><div style="font:500 9.5px sans-serif;color:#64748b">@onathankoba · ${String(si + 1).padStart(2, '0')}/10</div></div>
                  </div>
                  <div style="margin:6px 0">
                    <div style="font:800 12.5px/1.22 'Inter',sans-serif;color:#0f172a;margin-bottom:4px">${esc(sl[0])}</div>
                    <div style="font:400 10.8px/1.35 'Inter',sans-serif;color:#334155;max-height:72px;overflow:hidden">${esc(sl[1])}</div>
                  </div>
                  <div style="position:relative;width:100%;height:126px;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0">
                    <img src="${esc(imgSrc)}" alt="Slide ${si + 1}" style="width:100%;height:100%;object-fit:cover;display:block">
                    <a href="${esc(imgSrc)}" download="slide-${String(si + 1).padStart(2, '0')}.jpg" target="_blank" style="position:absolute;right:6px;bottom:6px;background:rgba(15,23,42,.82);color:#fff;font-size:10px;padding:3px 7px;border-radius:6px;text-decoration:none">⬇ Foto</a>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#64748b;padding-top:4px"><span>♡ Salvar p/ aplicar</span><span>Arrasta →</span></div>
                </div>`;
              }
              if (tpl === 'magazine_bold') {
                return `<div style="flex:0 0 270px;height:338px;scroll-snap-align:start;background:#090b10 url(${esc(imgSrc)}) center/cover;border:1px solid #ef4444;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden">
                  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.22) 35%,rgba(0,0,0,.92) 78%,#000 100%)"></div>
                  <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center">
                    <span style="background:#ef4444;color:#fff;font:900 10px monospace;padding:3px 7px;border-radius:5px">0${si + 1} · MÉTODO KOBA</span>
                    <a href="${esc(imgSrc)}" download="slide-${String(si + 1).padStart(2, '0')}.jpg" target="_blank" style="background:rgba(0,0,0,.72);color:#fff;font-size:10px;padding:3px 7px;border-radius:6px;text-decoration:none">⬇ Foto</a>
                  </div>
                  <div style="position:relative;z-index:2">
                    <div style="font:900 15px/1.15 'Inter',sans-serif;color:#fde047;margin-bottom:5px;text-shadow:0 2px 10px rgba(0,0,0,.9)">${esc(sl[0])}</div>
                    <div style="font:500 10.5px/1.32 'Inter',sans-serif;color:#f8fafc;max-height:78px;overflow:hidden;margin-bottom:6px">${esc(sl[1])}</div>
                    <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#cbd5e1;border-top:1px solid rgba(255,255,255,.22);padding-top:5px"><b>@onathankoba</b><span>Arrasta →</span></div>
                  </div>
                </div>`;
              }
              if (tpl === 'dark_luxo') {
                return `<div style="flex:0 0 270px;height:338px;scroll-snap-align:start;background:linear-gradient(160deg,#09090b,#18120a);border:1px solid rgba(245,158,11,.55);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden">
                  <div style="display:flex;justify-content:space-between;align-items:center;font:700 9.5px monospace;color:#f59e0b">
                    <span>✦ ${String(si + 1).padStart(2, '0')}/${c.slides.length}</span>
                    <span>HIGH TICKET</span>
                  </div>
                  <div style="margin:5px 0">
                    <div style="font:700 14.5px/1.18 Georgia,serif;color:#fef3c7;margin-bottom:5px">${esc(sl[0])}</div>
                    <div style="font:400 10.8px/1.35 'Inter',sans-serif;color:#d6d3d1;max-height:74px;overflow:hidden">${esc(sl[1])}</div>
                  </div>
                  <div style="position:relative;width:100%;height:126px;border-radius:10px;overflow:hidden;border:1px solid rgba(245,158,11,.4)">
                    <img src="${esc(imgSrc)}" alt="Slide ${si + 1}" style="width:100%;height:100%;object-fit:cover;display:block">
                    <a href="${esc(imgSrc)}" download="slide-${String(si + 1).padStart(2, '0')}.jpg" target="_blank" style="position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.78);color:#fde68a;font-size:10px;padding:3px 7px;border-radius:6px;text-decoration:none">⬇ Foto</a>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid rgba(245,158,11,.2);font-size:9.5px;color:#fcd34d">
                    <b>@onathankoba</b><span>Arrasta →</span>
                  </div>
                </div>`;
              }
              return `<div style="flex:0 0 270px;height:338px;scroll-snap-align:start;background:#0b0d12;border:1px solid var(--bd2);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden">
                <div style="display:flex;justify-content:space-between;align-items:center;font:700 9.5px monospace;color:#94a3b8">
                  <span>SLIDE ${String(si + 1).padStart(2, '0')}/${c.slides.length}</span>
                  <span>MÉTODO KOBA</span>
                </div>
                <div style="margin:6px 0">
                  <div style="font:800 13.5px/1.2 'Inter',sans-serif;color:#f8fafc;margin-bottom:5px">${esc(sl[0])}</div>
                  <div style="font:400 11px/1.35 'Inter',sans-serif;color:#cbd5e1;white-space:pre-line;max-height:76px;overflow:hidden">${esc(sl[1])}</div>
                </div>
                <div style="position:relative;width:100%;height:126px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:#111">
                  <img src="${esc(imgSrc)}" alt="Slide ${si + 1}" style="width:100%;height:100%;object-fit:cover;display:block">
                  <a href="${esc(imgSrc)}" download="slide-${String(si + 1).padStart(2, '0')}.jpg" target="_blank" style="position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.72);color:#fff;font-size:10px;padding:3px 7px;border-radius:6px;text-decoration:none;border:1px solid rgba(255,255,255,.2)">⬇ Foto</a>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid rgba(255,255,255,.08);font-size:9.5px;color:#94a3b8">
                  <span style="background:rgba(94,106,210,.22);color:#c7d2fe;padding:2px 6px;border-radius:99px;font-weight:600">@onathankoba</span>
                  <span>Arrasta →</span>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>
      `;
      }).join('');
    }
    if (panelTab === 'curadoria') {
      body += `<div class="fc-box" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <div><div class="fc-sub" style="margin:0">BANCO DE REFERÊNCIAS VIRAIS & ESPIONAGEM</div><div class="mut sm">Salve Reels e anúncios vencedores e envie direto para o Caçador Viral + Editor Hypit clonarem a estrutura.</div></div>
          <div class="row">
            <a class="g sm" style="text-decoration:none;color:var(--tx)" target="_blank" href="https://www.facebook.com/ads/library/">📚 Biblioteca de Anúncios</a>
            <button class="g sm" id="curPromptIA">🔎 Pedir pesquisa viral ao Antigravity</button>
          </div>
        </div>
        <div class="row">
          <input id="curPerf" placeholder="Perfil (ex.: @concorrente)" style="width:150px">
          <input id="curGancho" placeholder="Gancho / Ideia central do vídeo" style="flex:2;min-width:200px">
          <input id="curLink" placeholder="Link do Reel / anúncio" style="flex:1;min-width:170px">
          <button class="b" id="curAdd">+ Salvar referência</button>
        </div>
      </div>
      <div style="display:grid;gap:8px">
        ${S.curadoria.map((c, idx) => `<div class="fc-item">
          <div class="row" style="justify-content:space-between">
            <div><strong>${esc(c.gancho)}</strong> <span class="mut sm">· ${esc(c.perfil)}</span></div>
            <div class="row">
              ${c.link ? `<a class="g sm" style="text-decoration:none;color:var(--tx)" target="_blank" href="${esc(c.link)}">Abrir ↗</a>` : ''}
              <button class="b sm" data-cur-clone="${idx}">🎬 Clonar na Fábrica →</button>
              <button class="g sm" data-cur-del="${idx}" style="color:#fca5a5">×</button>
            </div>
          </div>
          ${c.nota ? `<div class="mut sm" style="margin-top:4px">${esc(c.nota)}</div>` : ''}
        </div>`).join('')}
      </div>`;
    }
    if (panelTab === 'fila') {
      const q = F.queue; body += `<div class="fc-box"><div class="fc-sub">FILA DO INSTAGRAM · ${esc(ch.handle)} (${q.length})</div><div class="mut sm" style="margin:4px 0 10px">Reels aprovados entram aqui. Você pode postar na hora ou remanejar o horário.</div>${q.length ? q.map(i => `<div class="fc-item"><div class="row" style="justify-content:space-between"><strong>${esc(i.title)}</strong><span class="fc-pill ${i.status === 'publicado' ? 'ok' : 'warn'}">${esc(i.scheduledAt)} · ${esc(i.status)}</span></div><div class="mut sm" style="margin:3px 0">${esc(i.sourceLabel)}</div><div class="row" style="margin-top:6px">${i.videoUrl ? `<a class="g" style="text-decoration:none;display:inline-block;color:var(--tx)" target="_blank" href="${esc(mediaUrl(i.videoUrl))}">▶ Ver vídeo</a>` : ''}${i.status !== 'publicado' ? `<button class="b sm" data-qnow="${i.id}">🚀 Postar agora</button><button class="g sm" data-qresched="${i.id}" data-cur="${esc(i.scheduledAt)}">🕒 Remanejar horário</button><button class="g sm" data-qpub="${i.id}">Marcar publicado</button>` : ''}<button class="g sm" data-qrem="${i.id}">Remover</button></div></div>`).join('') : '<div class="fc-empty">Fila vazia. Aprove um Reel na aba Produção.</div>'}</div>`;
    }
    if (panelTab === 'cfg') {
      const voices = (F.voices && F.voices.length) ? F.voices : [
        { id: 'local:nathan-qwen', label: '🎙️ Minha Voz Clonada (RTX 4060 · Qwen3-TTS)' },
        { id: 'pt-BR-AntonioNeural', label: 'Antônio (Neural PT-BR · Masculina)' },
        { id: 'pt-BR-ThalitaMultilingualNeural', label: 'Thalita (Neural PT-BR · Feminina)' }
      ];
      body += `<div class="fc-box"><div class="fc-sub">VOZ DA NARRAÇÃO (VOZ LOCAL RTX 4060 · GRÁTIS E ILIMITADA)</div>
        <div class="row" style="margin:8px 0">
          <select id="cfgVoice" style="min-width:300px">${voices.map(v => `<option value="${esc(v.id)}" ${F.voiceId === v.id ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
          <button class="g" id="btnVoiceTest">🎙️ Ouvir amostra</button>
        </div>
        <audio id="voicePreview" controls style="display:none;width:100%;max-width:420px;margin:6px 0"></audio>
        <div class="row" style="margin-top:8px">
          <label class="g" style="cursor:pointer">📤 Trocar amostra da minha voz (áudio/vídeo 10s)<input type="file" id="inVoiceRef" accept="audio/*,video/*" style="display:none"></label>
          <span class="mut sm" id="stVoiceRef">Usando amostra limpa de lapela (10s)</span>
        </div>
        <div class="fc-item" style="margin-top:12px;border-color:var(--pri)">
          <div class="row" style="justify-content:space-between"><b>🎙️ Expansão opcional: VoiceStudio (14 motores locais)</b><span class="fc-pill ok">R$ 0 · Offline</span></div>
          <div class="mut sm" style="margin-top:4px">Sua clonagem local atual já roda de graça na RTX 4060. Quando quiser testar vozes extras ou dublagem em outros idiomas, peça no chat para instalar o VoiceStudio local.</div>
        </div>
        <div class="fc-sub" style="margin-top:14px">HORÁRIOS DE POSTAGEM · ${esc(ch.handle)}</div>
        <div class="mut sm" style="margin:6px 0">Separe por vírgula. Padrão: as trilhas do Real Oficial.</div>
        <input id="cfgTimes" value="${esc(ch.scheduleTimes.join(', '))}" style="width:100%;max-width:420px">
        <div style="margin-top:10px"><button class="b" id="cfgSave">Salvar voz e horários</button></div>
      </div>`;
    }
    if (panelTab === 'conta') body += `<div class="fc-box"><div class="fc-sub">CONTA</div><div style="margin-top:8px"><strong>${esc(ch.name)}</strong> · <span class="mut">${esc(ch.handle)} (Instagram)</span></div><div class="row" style="margin-top:10px"><span class="fc-pill ${ch.connected ? 'ok' : 'warn'}">${ch.connected ? 'conectada ✓' : 'não conectada'}</span><button class="b" id="connT">${ch.connected ? 'Desconectar' : 'Conectar'}</button></div><div class="mut sm" style="margin-top:10px">Por enquanto a fábrica produz somente para o perfil @onathankoba. Para outro perfil, peça no chat.</div></div>`;
    box.innerHTML = `<div class="fc-panel-head"><div class="mut sm">FÁBRICA · INSTAGRAM</div><h3 style="margin:2px 0 0;font-size:16px">${esc(ch.name)} <span class="mut sm">${esc(ch.handle)}</span></h3><div class="fc-tabs">${tabs.map(([k, l]) => `<button class="fc-tab ${panelTab === k ? 'on' : ''}" data-ptab="${k}">${l}</button>`).join('')}</div></div><div class="fc-panel-body" style="max-height:none">${body}</div>`;
    box.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => { panelTab = b.dataset.ptab; renderPanel(); });
    box.querySelectorAll('[data-pipe]').forEach(b => b.onclick = () => {
      const k = b.dataset.pipe; S.pipeline6[k] = !S.pipeline6[k];
      if (window.kobaSave) window.kobaSave();
      toast(`Etapa "${k}" ${S.pipeline6[k] ? 'ativada' : 'desativada'} na esteira de vídeo.`);
      renderPanel();
    });
    box.querySelectorAll('[data-car-tpl]').forEach(sel => sel.onchange = () => {
      const c = (S.carrosseis || [])[+sel.dataset.carTpl]; if (!c) return;
      c.templateStyle = sel.value;
      if (window.kobaSave) window.kobaSave();
      renderPanel();
    });
    box.querySelectorAll('[data-car-copy]').forEach(b => b.onclick = () => {
      const c = (S.carrosseis || [])[+b.dataset.carCopy]; if (!c) return;
      const txt = c.slides.map(sl => `${sl[0]}\n${sl[1]}`).join('\n\n');
      navigator.clipboard.writeText(txt);
      toast('✅ 10 slides copiados no formato exato do Marketing Insider OS! Cole direto no plugin do Figma.');
    });
    box.querySelectorAll('[data-car-cap]').forEach(b => b.onclick = () => {
      const c = (S.carrosseis || [])[+b.dataset.carCap]; if (!c) return;
      navigator.clipboard.writeText(c.legenda || '');
      toast('📝 Legenda do Instagram copiada!');
    });
    const chBtn = $('#carScanHype');
    if (chBtn) chBtn.onclick = async () => {
      chBtn.textContent = '⏳ Buscando hype...';
      try {
        const r = await (await fetch((typeof API_BASE !== 'undefined' ? API_BASE : '') + '/api/factory/hype')).json();
        if (r && r.trends) { window._kobaHypeTrends = r.trends; toast(`🔥 ${r.trends.length} tendências com famosos em alta encontradas!`); renderPanel(); }
      } catch (e) { chBtn.textContent = '🔥 Pesquisar Hype Agora'; toast('Erro ao buscar hype.'); }
    };
    box.querySelectorAll('[data-hype-gen]').forEach(b => b.onclick = async () => {
      const h = (window._kobaHypeTrends || [])[+b.dataset.hypeGen]; if (!h) return;
      const key = localStorage.getItem('koba_jarvis_gemini_key') || (S.jarvisConfig && S.jarvisConfig.geminiKey) || '';
      b.disabled = true; b.textContent = '⏳ Gerando...';
      const r = await api('/api/factory/carousels/generate', { topic: h.headline, celebrity: h.celebrity, wikiSlug: h.wiki, geminiKey: key });
      if (r && r.ok && r.carousels) { S.carrosseis = r.carousels; if (window.kobaSave) window.kobaSave(); toast(`🔥 Carrossel com capa REAL de ${h.celebrity} criado!`); renderPanel(); }
      else { b.disabled = false; b.textContent = '⚡ Criar Capa'; toast('Erro ao gerar carrossel.'); }
    });
    const cg = $('#carGenAI');
    if (cg) cg.onclick = async () => {
      const key = localStorage.getItem('koba_jarvis_gemini_key') || (S.jarvisConfig && S.jarvisConfig.geminiKey) || '';
      const tema = ($('#carTema') && $('#carTema').value.trim()) || '';
      const celeb = ($('#carCeleb') && $('#carCeleb').value.trim()) || '';
      cg.disabled = true;
      cg.textContent = '⏳ Buscando foto real + criando 10 slides...';
      try {
        const r = await api('/api/factory/carousels/generate', { topic: tema, celebrity: celeb, geminiKey: key });
        if (r && r.ok && r.carousels) {
          S.carrosseis = r.carousels;
          if (window.kobaSave) window.kobaSave();
          toast(`🎨 Carrossel Hype (${r.carousel?.celebrity || 'Novo'}) criado com 10 fotos exclusivas!`);
          renderPanel();
        } else {
          throw new Error((r && r.error) || 'Servidor local não respondeu');
        }
      } catch (e) {
        cg.disabled = false;
        cg.textContent = '⚡ Gerar Carrossel (Auto Hype)';
        toast('Erro ao gerar carrossel: ' + e.message);
      }
    };
    const ca = $('#curAdd');
    if (ca) ca.onclick = () => {
      const gancho = $('#curGancho').value.trim(); if (!gancho) return toast('Escreva o gancho ou ideia da referência.');
      S.curadoria.unshift({ id: 'ref-' + Date.now(), perfil: $('#curPerf').value.trim() || '@referencia', gancho, link: $('#curLink').value.trim(), nota: 'Salvo manualmente na Curadoria.' });
      if (window.kobaSave) window.kobaSave();
      toast('Referência salva no banco da Fábrica!');
      renderPanel();
    };
    const cia = $('#curPromptIA');
    if (cia) cia.onclick = () => {
      navigator.clipboard.writeText('Acione o Caçador Viral para encontrar 5 Reels que estão viralizando agora para empresários high ticket / estratégia empresarial, listando gancho, estrutura e o que adaptar para o @onathankoba.');
      toast('Pedido copiado! Cole no chat do Antigravity.');
    };
    box.querySelectorAll('[data-cur-clone]').forEach(b => b.onclick = async () => {
      const item = S.curadoria[+b.dataset.curClone]; if (!item) return;
      const r = await api('/api/factory/produce', { topic: item.gancho, referenceUrl: item.link || '' });
      if (r.factory) { F = r.factory; panelTab = 'prod'; renderTop(); renderPanel(); toast('Referência enviada para os agentes clonarem na Fábrica!'); }
    });
    box.querySelectorAll('[data-cur-del]').forEach(b => b.onclick = () => {
      S.curadoria.splice(+b.dataset.curDel, 1); if (window.kobaSave) window.kobaSave(); renderPanel();
    });
    const nw = $('#fcNew'); if (nw) nw.onclick = openNew;
    box.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => openReview(b.dataset.rev));
    box.querySelectorAll('[data-qnow]').forEach(b => b.onclick = async () => { const r = await api('/api/factory/queue', { id: b.dataset.qnow, action: 'post_now' }); if (r.factory) { F = r.factory; renderTop(); renderPanel(); toast('🚀 Publicação imediata acionada!'); } });
    box.querySelectorAll('[data-qresched]').forEach(b => b.onclick = async () => { const novo = prompt('Novo dia e horário para postar (ex.: Hoje · 19:00 ou 28/11 · 14:30):', b.dataset.cur || 'Hoje · 19:00'); if (!novo) return; const r = await api('/api/factory/queue', { id: b.dataset.qresched, action: 'reschedule', scheduledAt: novo }); if (r.factory) { F = r.factory; renderTop(); renderPanel(); toast('🕒 Horário remanejado para ' + novo); } });
    box.querySelectorAll('[data-qpub]').forEach(b => b.onclick = async () => { const r = await api('/api/factory/queue', { id: b.dataset.qpub, action: 'publish' }); if (r.factory) { F = r.factory; renderTop(); renderPanel(); } });
    box.querySelectorAll('[data-qrem]').forEach(b => b.onclick = async () => { const r = await api('/api/factory/queue', { id: b.dataset.qrem, action: 'remove' }); if (r.factory) { F = r.factory; renderTop(); renderPanel(); } });
    const cs = $('#cfgSave'); if (cs) cs.onclick = async () => { const r = await api('/api/factory/config', { scheduleTimes: $('#cfgTimes').value.split(',').map(s => s.trim()).filter(Boolean), voiceId: $('#cfgVoice') ? $('#cfgVoice').value : undefined }); if (r.factory) { F = r.factory; toast('Voz e horários salvos! Novos vídeos e "Pedir para refazer" já usam essa voz.'); renderPanel(); } };
    const vt = $('#btnVoiceTest'); if (vt) vt.onclick = async () => { vt.textContent = '⏳ Gerando amostra...'; const r = await api('/api/factory/voice-sample', { voiceId: $('#cfgVoice').value }); vt.textContent = '🎙️ Ouvir amostra'; if (r.ok && r.url) { const au = $('#voicePreview'); au.src = r.url + '?t=' + Date.now(); au.style.display = 'block'; au.play().catch(() => {}); } else toast('Não foi possível gerar a amostra.'); };
    const vr = $('#inVoiceRef'); if (vr) vr.onchange = async () => { const f = vr.files[0]; if (!f) return; $('#stVoiceRef').textContent = '⏳ Limpando e salvando amostra...'; const r = await fetch('/api/factory/voice-upload', { method: 'POST', body: f }); const j = await r.json(); $('#stVoiceRef').textContent = j.ok ? '✓ Nova amostra salva! Clique em "Ouvir amostra".' : 'Erro ao processar arquivo.'; if (j.ok) toast('Nova amostra da sua voz salva para o motor local RTX 4060!'); };
    const ct = $('#connT'); if (ct) ct.onclick = async () => { const r = await api('/api/factory/connect', {}); if (r.factory) { F = r.factory; renderPanel(); } };

    // === Eventos da Agência Reversa (7 Agentes) ===
    const revNight = $('#revToggleNight');
    if (revNight) revNight.onclick = async () => {
      const cur = window._revState && window._revState.nightMode ? window._revState.nightMode.enabled : false;
      const r = await api('/api/agencia-reversa/night-mode', { enabled: !cur, hour: '03:00' });
      if (r.ok) { window._revState = r.status; toast(!cur ? '🌙 Modo Madrugada ATIVADO (roda todo dia às 03:00)!' : 'Modo Madrugada desativado.'); renderPanel(); }
    };
    const revBtn = $('#revRunBtn');
    if (revBtn) revBtn.onclick = async () => {
      revBtn.disabled = true; revBtn.textContent = '⏳ Os 7 agentes estão trabalhando...';
      const r = await api('/api/agencia-reversa/run', {
        sourceUrl: ($('#revUrl') && $('#revUrl').value.trim()) || '',
        referenceText: ($('#revRefText') && $('#revRefText').value.trim()) || '',
        brand: ($('#revBrand') && $('#revBrand').value.trim()) || 'Método Koba',
        niche: ($('#revNiche') && $('#revNiche').value.trim()) || 'Empresas Consolidadas High Ticket',
        generateVideo: !($('#revGenVideo') && !$('#revGenVideo').checked)
      });
      if (r.ok) {
        window._revState = r.status;
        window._mv4State = null;
        window._obsState = null;
        toast(`🕵️ Esteira concluída! Nota QA ${r.run.review ? r.run.review.score : 100}/100 · Molde, Roteiro, Vídeo V4 e Landing Page prontos!`);
        renderPanel();
      } else {
        revBtn.disabled = false; revBtn.textContent = '⚡ Rodar os 7 Agentes Agora';
        toast(r.error || 'Erro ao executar esteira.');
      }
    };

    // === Eventos do Motor de Vídeo V4 ===
    const mvSetSt = $('#mv4SetStyle');
    if (mvSetSt) mvSetSt.onclick = async () => {
      const styleId = $('#mv4ActiveStyle').value;
      const r = await api('/api/motor-v4/style/active', { styleId });
      if (r.ok) { window._mv4State = await api('/api/motor-v4/status'); toast('🎨 Folha de Estilo definida como regra fixa da Fábrica!'); renderPanel(); }
    };
    const mvScan = $('#mv4ScanRef');
    if (mvScan) mvScan.onclick = async () => {
      mvScan.disabled = true; mvScan.textContent = '⏳ Analisando vídeo...';
      const r = await api('/api/motor-v4/style/scan', { filename: $('#mv4RefFile').value });
      if (r.ok) { window._mv4State = await api('/api/motor-v4/status'); toast('✨ Nova Folha de Estilo extraída do vídeo de referência!'); renderPanel(); }
      else { mvScan.disabled = false; mvScan.textContent = '🔍 Extrair Folha de Estilo do Vídeo'; toast(r.error || 'Erro ao escanear.'); }
    };
    const mvAudio = $('#mv4AudioFile');
    if (mvAudio) mvAudio.onchange = async () => {
      const f = mvAudio.files[0]; if (!f) return;
      $('#mv4AudioSt').textContent = '⏳ Transcrevendo no Whisper (RTX 4060)...';
      const ext = '.' + (f.name.split('.').pop() || 'mp3');
      const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
      const base = isLocal ? '' : 'http://localhost:4317';
      const r = await fetch(base + '/api/motor-v4/create-audio', {
        method: 'POST',
        headers: {
          'x-reel-title': encodeURIComponent(($('#mv4Title') && $('#mv4Title').value) || f.name.replace(/\.[^.]+$/, '')),
          'x-audio-ext': encodeURIComponent(ext),
          'x-style-id': encodeURIComponent(($('#mv4ActiveStyle') && $('#mv4ActiveStyle').value) || '')
        },
        body: f
      }).then(x => x.json());
      if (r.ok && r.project) {
        window._mv4State = r.status;
        window._mv4Preview = Object.assign(window._mv4Preview || {}, { id: r.project.id, styleId: r.project.styleId });
        toast('✅ Áudio sincronizado no Whisper! Prévia ao vivo pronta.');
        renderPanel();
      } else { $('#mv4AudioSt').textContent = 'Erro: ' + (r.error || 'falha no envio'); }
    };
    const mvGen = $('#mv4GenText');
    if (mvGen) mvGen.onclick = async () => {
      const text = ($('#mv4Script') && $('#mv4Script').value.trim()) || '';
      if (!text) return toast('Escreva o roteiro ou envie um áudio primeiro.');
      mvGen.disabled = true; mvGen.textContent = '⏳ Edge TTS + Whisper...';
      const r = await api('/api/motor-v4/create-text', {
        title: ($('#mv4Title') && $('#mv4Title').value.trim()) || '',
        text,
        edgeVoice: ($('#mv4EdgeVoice') && $('#mv4EdgeVoice').value) || 'pt-BR-AntonioNeural',
        styleId: ($('#mv4ActiveStyle') && $('#mv4ActiveStyle').value) || ''
      });
      if (r.ok && r.project) {
        window._mv4State = r.status;
        window._mv4Preview = Object.assign(window._mv4Preview || {}, { id: r.project.id, styleId: r.project.styleId });
        toast('🎬 Narração Edge TTS + legendas Whisper prontas na prévia!');
        renderPanel();
      } else { mvGen.disabled = false; mvGen.textContent = '⚡ Gerar Áudio + Sincronizar + Prévia'; toast(r.error || 'Erro ao gerar.'); }
    };
    box.querySelectorAll('[data-mv4-open]').forEach(b => b.onclick = () => {
      window._mv4Preview = Object.assign(window._mv4Preview || {}, { id: b.dataset.mv4Open });
      renderPanel();
    });
    const syncPv = () => {
      window._mv4Preview = Object.assign(window._mv4Preview || {}, {
        styleId: $('#pvStyle') ? $('#pvStyle').value : '',
        accent: $('#pvColor') ? $('#pvColor').value : '',
        fontFamily: $('#pvFont') ? $('#pvFont').value : '',
        captionStyle: $('#pvCap') ? $('#pvCap').value : ''
      });
      renderPanel();
    };
    ['#pvStyle', '#pvColor', '#pvFont', '#pvCap'].forEach(sel => { const el = $(sel); if (el) el.onchange = syncPv; });
    const mvRend = $('#mv4RenderBtn');
    if (mvRend) mvRend.onclick = async () => {
      const pv = window._mv4Preview || {};
      if (!pv.id) return;
      mvRend.disabled = true; mvRend.textContent = '⏳ Renderizando MP4 (HyperFrames)...';
      const r = await api('/api/motor-v4/render', { id: pv.id, overrides: { styleId: pv.styleId, accent: pv.accent, fontFamily: pv.fontFamily, captionStyle: pv.captionStyle } });
      if (r.ok) { window._mv4State = r.status; toast('🚀 Vídeo MP4 exportado em estudio-reels/exportacao/!'); renderPanel(); }
      else { mvRend.disabled = false; mvRend.textContent = '🚀 Renderizar MP4 Final'; toast(r.error || 'Erro ao renderizar.'); }
    };

    // === Eventos do Segundo Cérebro Obsidian ===
    const obsRe = $('#obsReindex');
    if (obsRe) obsRe.onclick = async () => {
      const r = await api('/api/obsidian/reindex', {});
      if (r.ok) { window._obsState = r.status; toast(`🧠 Wiki IA reindexada (${r.total} notas conectadas)!`); renderPanel(); }
    };
    const obsSave = $('#obsSaveNote');
    if (obsSave) obsSave.onclick = async () => {
      const title = ($('#obsTitle') && $('#obsTitle').value.trim()) || '';
      if (!title) return toast('Digite um título para a nota.');
      const r = await api('/api/obsidian/capture', {
        title,
        folder: $('#obsFolder').value,
        category: $('#obsCat').value.trim(),
        content: $('#obsBody').value
      });
      if (r.ok) { window._obsState = r.status; toast(`💾 Nota salva em ${r.path} (${(r.related || []).length} conexões automáticas)!`); renderPanel(); }
      else toast(r.error || 'Erro ao salvar nota.');
    };
    const obsSearch = $('#obsCatSearch');
    if (obsSearch) obsSearch.onclick = async () => {
      const q = ($('#obsCatQ') && $('#obsCatQ').value.trim()) || '';
      const type = ($('#obsCatType') && $('#obsCatType').value) || 'plugins';
      window._obsCatQ = q; window._obsCatType = type;
      const r = await api(`/api/obsidian/catalog?q=${encodeURIComponent(q)}&type=${encodeURIComponent(type)}`);
      if (r.ok) { window._obsCatItems = r.items || []; renderPanel(); }
    };
  }

  function modal(html) { const m = $('#fcModal'); m.style.display = 'flex'; m.innerHTML = html; return m; }
  function closeModal() { const m = $('#fcModal'); m.style.display = 'none'; m.innerHTML = ''; modalId = null; }

  function mediaUrl(u) {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    return isLocal ? u : ('http://localhost:4317' + (u.startsWith('/') ? u : '/' + u));
  }

  function openReview(id) {
    const p = F.productions.find(x => x.id === id); if (!p) return; modalId = id; sel = { thumb: p.selectedThumb || 'th_1', title: p.selectedTitle || 'ti_1' }; modalSig = p.videoStatus + p.videoUrl;
    const thumbBg = t => t.img ? `background:#000 url(${mediaUrl(t.img)}) center/cover` : `background:linear-gradient(135deg,${t.colors[0]},${t.colors[1]})`;
    const vUrl = mediaUrl(p.videoUrl);
    const video = p.videoStatus === 'ready' && vUrl
      ? `<video id="fcVideo" controls playsinline preload="metadata" style="width:100%;max-height:560px;background:#000;border-radius:12px" src="${esc(vUrl)}"></video><div class="row" style="margin-top:6px"><a class="g" style="text-decoration:none;color:var(--tx);display:inline-block" download target="_blank" href="${esc(vUrl)}">⬇ Baixar vídeo</a><span class="mut sm">Reel HD 9:16 · Voz neural + Trilha + SFX + Karaokê</span></div>`
      : `<div class="fc-empty" style="min-height:300px;display:flex;align-items:center;justify-content:center">${p.videoStatus === 'error' ? 'Não consegui gerar o vídeo. Use “Pedir para refazer”.' : '⏳ Gerando o vídeo… (leva alguns segundos)'}</div>`;
    const m = modal(`<div class="fc-modal-card" style="max-width:980px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div><div class="mut sm">REVISÃO · @onathankoba</div><h3 style="margin:2px 0 0">#${p.seq} ${esc(p.topic)}</h3></div><button class="g" id="fcX">✕ Fechar</button></div>
      <div style="display:grid;grid-template-columns:minmax(260px,340px) 1fr;gap:14px" class="fc-rev2"><div>${video}</div><div>
        <div class="fc-box"><div class="fc-sub">ROTEIRO DO VÍDEO</div><div class="sm" style="margin-top:6px"><b>Gancho:</b> ${esc(p.script.hook)}</div>${p.script.beats.map((b, i) => `<div class="sm" style="margin-top:4px"><b>Ponto ${i + 1}:</b> ${esc(b)}</div>`).join('')}<div class="sm" style="margin-top:4px"><b>Chamada final:</b> ${esc(p.script.cta)}</div></div>
        ${p.captionIg ? `<div class="fc-box" style="margin-top:10px"><div class="row" style="justify-content:space-between"><div class="fc-sub" style="margin:0">LEGENDA PRONTA PARA INSTAGRAM</div><button class="g" id="fcCopyCap">📋 Copiar legenda</button></div><div class="sm" style="margin-top:6px;white-space:pre-line;color:#cbd5e1">${esc(p.captionIg)}</div></div>` : ''}
        <div class="fc-sub" style="margin-top:12px">ESCOLHA A CAPA (5 OPÇÕES)</div><div class="fc-thumbs">${p.thumbnails.map(t => `<button class="fc-thumb ${t.id === sel.thumb ? 'on' : ''}" data-th="${t.id}" style="${thumbBg(t)};aspect-ratio:4/5;min-height:124px;padding:6px">${t.img ? '' : `<span class="fc-th-b">${esc(t.badge)}</span><span class="fc-th-t" style="color:${t.colors[2]}">${esc(t.text)}</span>`}</button>`).join('')}</div>
        <div class="fc-sub" style="margin-top:12px">ESCOLHA O TÍTULO</div><div class="fc-titles">${p.titles.map(t => `<button class="fc-title-opt ${t.id === sel.title ? 'on' : ''}" data-ti="${t.id}"><span>${esc(t.text)}</span><span class="fc-pill ${t.chars <= 65 ? 'ok' : 'warn'}">${t.chars} caracteres</span></button>`).join('')}</div>
      </div></div>
      <div class="row" style="justify-content:space-between;margin-top:16px"><button class="g" id="fcRej">↻ Pedir para refazer</button><button class="b" id="fcOk" style="background:#16a34a;padding:10px 18px;font-weight:700">✓ Aprovar e enviar para a fila</button></div></div>`);
    $('#fcX').onclick = closeModal;
    const cc = $('#fcCopyCap'); if (cc) cc.onclick = () => { navigator.clipboard.writeText(p.captionIg || ''); toast('Legenda copiada! Só colar no Instagram.'); };
    m.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { sel.thumb = b.dataset.th; m.querySelectorAll('[data-th]').forEach(x => x.classList.toggle('on', x === b)); });
    m.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { sel.title = b.dataset.ti; m.querySelectorAll('[data-ti]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#fcRej').onclick = async () => { const r = await api('/api/factory/reject', { id: p.id }); if (r.factory) { F = r.factory; closeModal(); renderTop(); renderPanel(); toast('Devolvido para os agentes refazerem.'); } };
    $('#fcOk').onclick = async () => { const r = await api('/api/factory/approve', { id: p.id, selectedThumb: sel.thumb, selectedTitle: sel.title }); if (r.factory) { F = r.factory; closeModal(); panelTab = 'fila'; renderTop(); renderPanel(); toast('Aprovado! Entrou na fila com dia e hora.'); } };
  }

  function openNew() {
    const m = modal(`<div class="fc-modal-card" style="max-width:520px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">Novo Reel para @onathankoba</h3><button class="g" id="fcX">✕</button></div><div style="display:grid;gap:10px"><label class="sm">Tema (deixe vazio para o Caçador Viral escolher)<input id="npT" style="width:100%;margin-top:4px" placeholder="Ex.: Por que anúncios sem conciliação enganam o empresário"></label><label class="sm">Link de vídeo viral de referência (opcional)<input id="npR" style="width:100%;margin-top:4px" placeholder="https://www.instagram.com/reel/..."></label><div class="row" style="justify-content:flex-end"><button class="b" id="npGo">Colocar os agentes para trabalhar</button></div></div></div>`);
    $('#fcX').onclick = closeModal;
    const cc = $('#fcCopyCap'); if (cc) cc.onclick = () => { navigator.clipboard.writeText(p.captionIg || ''); toast('Legenda copiada! Só colar no Instagram.'); };
    $('#npGo').onclick = async () => { const r = await api('/api/factory/produce', { topic: $('#npT').value, referenceUrl: $('#npR').value }); if (r.factory) { F = r.factory; closeModal(); panelTab = 'prod'; renderTop(); renderPanel(); toast('Agentes acionados! Acompanhe no escritório.'); } };
  }

  function openAgentsModal() {
    const allAgents = F.agents || [];
    const m = modal(`<div class="fc-modal-card" style="max-width:660px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">Equipe da Fábrica do Instagram (${allAgents.length} agentes)</h3><button class="g" id="fcX">✕</button></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${allAgents.map(a => `<div class="fc-box"><div class="row"><span class="fc-dot" style="background:${a.color}"></span><strong>${esc(a.name)}</strong></div><div class="sm" style="margin-top:4px">${esc(a.role)}</div><div class="mut sm">Habilidade: ${esc(a.skill)}</div></div>`).join('')}</div><div class="fc-sub" style="margin-top:14px">ATIVIDADE RECENTE</div><div style="max-height:170px;overflow:auto">${(F.logs || []).slice(0, 10).map(l => `<div class="sm" style="padding:4px 0;border-bottom:1px solid var(--bd)"><span class="mut">${new Date(l.ts).toLocaleTimeString('pt-BR')}</span> · ${esc(l.text)}</div>`).join('')}</div></div>`);
    $('#fcX').onclick = closeModal;
    const cc = $('#fcCopyCap'); if (cc) cc.onclick = () => { navigator.clipboard.writeText(p.captionIg || ''); toast('Legenda copiada! Só colar no Instagram.'); };
  }

  async function refresh() {
    try {
      F = await api('/api/factory');
      if (!started) { started = true; layout(); buildWalk(); buildBackground(); buildPois(); initAgents(); bindCanvas(); requestAnimationFrame(frame); }
      renderTop(); updateHint();
      const sig = F.productions.map(p => p.id + p.status + p.videoStatus + p.progress).join('|') + F.queue.length + F.running;
      if (sig !== refresh.sig) { refresh.sig = sig; if (!modalId) renderPanel(); }
      if (modalId) { const p = F.productions.find(x => x.id === modalId); if (p && (p.videoStatus + p.videoUrl) !== modalSig) openReview(modalId); }
    } catch (e) { console.error(e); }
  }

  window.initFactoryUI = function () { refresh(); setInterval(refresh, 3000); };
})();

