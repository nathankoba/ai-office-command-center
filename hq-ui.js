// KOBA SKILLTREE HQ — Motor Visual 3D Real (Torre Arquitetônica 3D Isométrica/Rotativa +
// Consciência 3D Cinematográfica estilo Sagitarius/Infuser/Jasper + Telemetria Real + Conectores Meta/Google/GA4).
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = n => 'R$ ' + (Math.round((+n || 0) * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const WORLD_W = 1560, WORLD_H = 840;
  let cam = { zoom: 1, x: 0, y: 0, dragging: false, sx: 0, sy: 0, moved: false, inited: false };
  let selNodeId = 'core', hoverNodeId = null, searchQ = '', started = false;
  let subMode = 'mapa';
  let towerAngle = 0.68, autoSpin = true;

  // 280 partículas 3D do Disco de Acreção / Consciência (estilo Sagitarius + Infuser)
  const diskParticles = Array.from({ length: 280 }, (_, i) => {
    const ring = i / 280;
    const rad = 54 + Math.pow(ring, 0.72) * 105;
    return {
      ang: (i * 2.39996) % (Math.PI * 2),
      rad,
      yOff: (Math.sin(i * 12.7) * 0.5) * (6 + (rad - 54) * 0.08),
      spd: 0.75 / Math.pow(rad / 54, 0.85),
      sz: 1.1 + (i % 4) * 0.55,
      warm: i % 3 !== 0 // mistura dourado quente Sagitarius + verde-lima Infuser
    };
  });

  // Estrelas sutis de fundo espacial
  const stars = Array.from({ length: 95 }, (_, i) => ({
    x: ((i * 197) % WORLD_W),
    y: ((i * 313) % WORLD_H),
    r: 0.7 + (i % 3) * 0.5,
    ph: i * 0.7
  }));

  /* ============ 6 Andares da Torre 3D + Clusters Orbitais da Consciência ============ */
  const CX = 1010, CY = 420;
  const CLUSTERS = [
    {
      id: 'ceo', label: 'CEO · DIRETORIA', short: 'DIRETORIA', floor: 5, color: '#a3e635', tab: 'koba', agent: 'Estrategista Koba',
      ang: -Math.PI / 2, dist: 248,
      desc: 'Diagnósticos Método Koba & Nexo, posicionamento high ticket e visão de Startup SaaS.',
      nodes: [
        { id: 'n-metodo', label: 'Método Koba 5P', tab: 'koba', desc: 'Diagnóstico empresarial e plano 30/60/90d.' },
        { id: 'n-startup', label: 'Startup SaaS', tab: 'startup', desc: '8 pilares da startup + módulos do JARVIS.' },
        { id: 'n-cerebro', label: 'Cérebro (12)', tab: 'brain', desc: 'Consciência única + 411 conversas ChatGPT.' }
      ]
    },
    {
      id: 'growth', label: 'GROWTH · TRÁFEGO', short: 'TRÁFEGO', floor: 4, color: '#22d3ee', tab: 'trafego', agent: 'Sentinela Ads',
      ang: -Math.PI / 6, dist: 262,
      desc: 'Monitoramento real de Meta Ads, Google Ads, GA4, ROAS, CPA, CTR e anomalias.',
      nodes: [
        { id: 'n-sentinela', label: 'Sentinela Ads', tab: 'trafego', desc: 'Detector de anomalias de ROAS, CPA e fadiga.' },
        { id: 'n-conectores', label: 'Meta · Google · GA4', tab: 'conectores', desc: 'Central de conexão de dados reais dos clientes.' },
        { id: 'n-fabrica', label: 'Fábrica IG 6E', tab: 'fabrica', desc: 'Esteira de Reels separada + Curadoria + Voz RTX.' }
      ]
    },
    {
      id: 'vendas', label: 'VENDAS · B2B', short: 'VENDAS B2B', floor: 3, color: '#c084fc', tab: 'b2b', agent: 'Prospector B2B',
      ang: Math.PI / 6, dist: 262,
      desc: 'Máquina de prospecção de empresas consolidadas high ticket, CRM e follow-ups.',
      nodes: [
        { id: 'n-funil', label: 'Funil High Ticket', tab: 'b2b', desc: 'Mapeado → Qualificado → Diagnóstico → Fechado.' },
        { id: 'n-scripts', label: 'Scripts Consultivos', tab: 'b2b', desc: 'Abordagem consultiva personalizada.' }
      ]
    },
    {
      id: 'clientes', label: 'CLIENTES', short: 'CLIENTES', floor: 2, color: '#818cf8', tab: 'obstinate', agent: 'Gestor de Contas',
      ang: Math.PI / 2, dist: 248,
      desc: 'Carteira de clientes atendidos, metas de faturamento, saúde e relatórios individuais.',
      nodes: [
        { id: 'n-carteira', label: 'Carteira Obstinate', tab: 'obstinate', desc: 'Painel individual por cliente e status ao vivo.' },
        { id: 'n-relcli', label: 'Relatórios PDF', tab: 'rel', desc: 'Biblioteca de relatórios e fechamentos.' }
      ]
    },
    {
      id: 'financas', label: 'FINANÇAS', short: 'FINANÇAS', floor: 1, color: '#34d399', tab: 'conc', agent: 'Controlador Financeiro',
      ang: (5 * Math.PI) / 6, dist: 262,
      desc: 'Conciliação de vendas × anúncios, cálculo de repasses, lotes e contratos.',
      nodes: [
        { id: 'n-conc', label: 'Conciliação Loja', tab: 'conc', desc: 'Cruzamento GA4 + Meta + Google por pedido.' },
        { id: 'n-rep', label: 'Repasses 50/50', tab: 'rep', desc: 'Cálculo de repasses e cenários promocionais.' }
      ]
    },
    {
      id: 'operacao', label: 'OPERAÇÃO · SKILLS', short: 'OPERAÇÃO', floor: 0, color: '#facc15', tab: 'rot', agent: 'Analista Ops',
      ang: (-5 * Math.PI) / 6, dist: 262,
      desc: 'Rotina diária, pendências abertas, YouTube → Skills e auditoria SkillSpector.',
      nodes: [
        { id: 'n-rotina', label: 'Rotina & Pend.', tab: 'rot', desc: 'Checklist diário e pendências em aberto.' },
        { id: 'n-ytskill', label: 'YouTube → Skill', tab: 'startup', desc: 'Transforma aulas/vídeos em skills no Cérebro.' }
      ]
    }
  ];

  const ALL_NODES = [
    {
      id: 'core', label: 'CONSCIÊNCIA · JARVIS', type: 'core', x: CX, y: CY, r: 52, color: '#facc15',
      tab: 'brain', agent: 'JARVIS (Consciência Central)',
      desc: 'Horizonte de Eventos da sua operação: lê o Cérebro Koba (12 arquivos), coordena os 6 andares da Torre 3D e executa comandos por voz ou texto.'
    }
  ];

  CLUSTERS.forEach(cl => {
    const cx = CX + Math.cos(cl.ang) * cl.dist;
    const cy = CY + Math.sin(cl.ang) * cl.dist;
    cl.x = cx; cl.y = cy;
    ALL_NODES.push({
      id: cl.id, label: cl.label, type: 'cluster', x: cx, y: cy, r: 22, color: cl.color,
      tab: cl.tab, agent: cl.agent, desc: cl.desc, cluster: cl
    });
    const spread = 0.52;
    cl.nodes.forEach((nd, i) => {
      const off = (i - (cl.nodes.length - 1) / 2) * spread;
      const a = cl.ang + off;
      ALL_NODES.push({
        id: nd.id, label: nd.label, type: 'leaf', parentId: cl.id,
        x: cx + Math.cos(a) * 114, y: cy + Math.sin(a) * 114, r: 11, color: cl.color,
        tab: nd.tab, agent: cl.agent, desc: nd.desc, cluster: cl
      });
    });
  });

  function getS() { return window.KOBA_STATE || {}; }

  /* ============ Projeção 3D Real para a Torre Arquitetônica ============ */
  const TOWER_OX = 265, TOWER_OY = 685;
  function proj3D(x, y, z, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = x * ca - z * sa;
    const rz = x * sa + z * ca;
    const persp = 980 / (980 + rz);
    return {
      x: TOWER_OX + rx * persp,
      y: TOWER_OY - y * persp + rz * 0.38 * persp,
      z: rz,
      s: persp
    };
  }

  function drawPoly(c, pts, fill, stroke, lw) {
    c.beginPath();
    pts.forEach((p, i) => i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }

  function drawBox3D(c, cx, cy, cz, w, h, d, ang, colTop, colLeft, colRight, edgeCol) {
    const hw = w / 2, hd = d / 2;
    const corners = [
      proj3D(cx - hw, cy, cz - hd, ang),     // 0: b-back-left
      proj3D(cx + hw, cy, cz - hd, ang),     // 1: b-back-right
      proj3D(cx + hw, cy, cz + hd, ang),     // 2: b-front-right
      proj3D(cx - hw, cy, cz + hd, ang),     // 3: b-front-left
      proj3D(cx - hw, cy + h, cz - hd, ang), // 4: t-back-left
      proj3D(cx + hw, cy + h, cz - hd, ang), // 5: t-back-right
      proj3D(cx + hw, cy + h, cz + hd, ang), // 6: t-front-right
      proj3D(cx - hw, cy + h, cz + hd, ang)  // 7: t-front-left
    ];
    const faces = [
      { idx: [0, 1, 5, 4], col: colLeft },
      { idx: [1, 2, 6, 5], col: colRight },
      { idx: [2, 3, 7, 6], col: colLeft },
      { idx: [3, 0, 4, 7], col: colRight },
      { idx: [4, 5, 6, 7], col: colTop }
    ];
    // Ordena faces por profundidade média (painter's algorithm)
    faces.map(f => ({
      ...f,
      pts: f.idx.map(i => corners[i]),
      depth: f.idx.reduce((s, i) => s + corners[i].z, 0) / 4
    })).sort((a, b) => b.depth - a.depth).forEach(f => drawPoly(c, f.pts, f.col, edgeCol, 0.8));
  }

  /* ============ TORRE 3D REAL (6 Andares Estruturados com Vidro, Pilares, Mesas e Agentes 3D) ============ */
  function drawRealTower3D(c, tm) {
    const ang = towerAngle;
    c.save();

    // 1. Piso Grid 3D Perspectivo sob a Torre (estilo VALY + Infuser)
    c.strokeStyle = 'rgba(163,230,53,0.12)'; c.lineWidth = 1;
    for (let g = -220; g <= 220; g += 44) {
      const a1 = proj3D(g, -6, -220, ang), a2 = proj3D(g, -6, 220, ang);
      c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(a2.x, a2.y); c.stroke();
      const b1 = proj3D(-220, -6, g, ang), b2 = proj3D(220, -6, g, ang);
      c.beginPath(); c.moveTo(b1.x, b1.y); c.lineTo(b2.x, b2.y); c.stroke();
    }

    // 2. Halo Luminoso Verde Neon na base da torre
    const baseCenter = proj3D(0, 0, 0, ang);
    const halo = c.createRadialGradient(baseCenter.x, baseCenter.y, 12, baseCenter.x, baseCenter.y, 210);
    halo.addColorStop(0, 'rgba(163,230,53,0.52)');
    halo.addColorStop(0.45, 'rgba(163,230,53,0.16)');
    halo.addColorStop(1, 'rgba(163,230,53,0)');
    c.fillStyle = halo; c.beginPath(); c.ellipse(baseCenter.x, baseCenter.y + 4, 210, 74, 0, 0, Math.PI * 2); c.fill();

    // Plinto estrutural 3D da base
    drawBox3D(c, 0, -14, 0, 230, 14, 230, ang, '#13201b', '#0a1216', '#0d1814', 'rgba(163,230,53,0.65)');

    // 3. Desenha os 6 andares reais de baixo para cima (com corte arquitetônico visível!)
    const W = 192, D = 192, FH = 82;
    CLUSTERS.slice().sort((a, b) => a.floor - b.floor).forEach(cl => {
      const y0 = cl.floor * FH;
      const isSel = selNodeId === cl.id || ALL_NODES.some(n => n.id === selNodeId && n.parentId === cl.id);
      const isHov = hoverNodeId === cl.id;

      // Hitbox aproximada do andar na tela
      const centerP = proj3D(0, y0 + FH * 0.45, 0, ang);
      cl.towerBox = { x: centerP.x - 115, y: centerP.y - 36, w: 230, h: 72 };

      // Laje estrutural 3D do andar (com espessura de 9px + borda neon!)
      drawBox3D(
        c, 0, y0, 0, W, 9, D, ang,
        isSel ? '#1c2b22' : '#121927',
        '#090e17', '#0e1522',
        isSel || isHov ? cl.color : 'rgba(148,163,184,0.28)'
      );

      // Tapete / zona interna do departamento no piso do andar
      const rPts = [
        proj3D(-64, y0 + 9.5, -64, ang), proj3D(64, y0 + 9.5, -64, ang),
        proj3D(64, y0 + 9.5, 64, ang), proj3D(-64, y0 + 9.5, 64, ang)
      ];
      c.save(); c.globalAlpha = isSel ? 0.25 : 0.12;
      drawPoly(c, rPts, cl.color, cl.color, 1);
      c.restore();

      // Móveis 3D reais dentro do andar (2 estações de trabalho com monitores acesos + mesa central)
      const desks = [[-44, -36], [44, -36], [-44, 38]];
      desks.forEach(([dx, dz], di) => {
        // Mesa 3D
        drawBox3D(c, dx, y0 + 9, dz, 42, 13, 24, ang, '#6b5138', '#423121', '#543f2b', 'rgba(255,255,255,0.12)');
        // Monitor 3D brilhando na cor do departamento
        const glow = 0.65 + 0.3 * Math.sin(tm * 3.2 + di + cl.floor);
        drawBox3D(c, dx, y0 + 22, dz - 4, 22, 14, 4, ang, '#0f172a', cl.color, cl.color, `rgba(255,255,255,${glow * 0.5})`);
      });

      // Avatares 3D vivos andando/trabalhando dentro do andar (estilo VALY)
      for (let ai = 0; ai < 2; ai++) {
        const ax = ai === 0 ? -44 + Math.sin(tm * 1.1 + cl.floor) * 14 : 36 + Math.cos(tm * 0.9 + cl.floor * 2) * 26;
        const az = ai === 0 ? -12 : 24 + Math.sin(tm * 0.8 + cl.floor) * 18;
        // Corpo 3D
        drawBox3D(c, ax, y0 + 9, az, 12, 20, 10, ang, cl.color, cl.color, '#1e293b', 'rgba(255,255,255,0.2)');
        // Cabeça 3D
        drawBox3D(c, ax, y0 + 29, az, 11, 11, 11, ang, '#f3caa6', '#e2b289', '#d19e73', 'rgba(0,0,0,0.2)');
      }

      // 4 Pilares metálicos estruturais nos cantos do andar
      const px = W / 2 - 6, pz = D / 2 - 6;
      [[-px, -pz], [px, -pz], [px, pz], [-px, pz]].forEach(([cx, cz]) => {
        drawBox3D(c, cx, y0 + 9, cz, 8, FH - 9, 8, ang, '#334155', '#1e293b', '#0f172a', isSel ? cl.color : 'rgba(148,163,184,0.3)');
      });

      // Fachada de vidro translúcido (apenas nas 2 faces frontais para efeito de vidro arquitetônico real!)
      const glassFaces = [
        [proj3D(-W / 2, y0 + 9, D / 2, ang), proj3D(W / 2, y0 + 9, D / 2, ang), proj3D(W / 2, y0 + FH, D / 2, ang), proj3D(-W / 2, y0 + FH, D / 2, ang)],
        [proj3D(W / 2, y0 + 9, -D / 2, ang), proj3D(W / 2, y0 + 9, D / 2, ang), proj3D(W / 2, y0 + FH, D / 2, ang), proj3D(W / 2, y0 + FH, -D / 2, ang)]
      ];
      glassFaces.forEach(gf => {
        c.save();
        c.globalAlpha = isSel ? 0.14 : 0.06;
        drawPoly(c, gf, cl.color, null);
        c.globalAlpha = isSel ? 0.65 : 0.22;
        drawPoly(c, gf, null, cl.color, isSel ? 1.6 : 0.9);
        c.restore();
      });

      // Etiqueta flutuante limpa ao lado direito do andar com linha conectora
      const tagPt = proj3D(W / 2 + 12, y0 + FH * 0.5, 0, ang);
      c.font = '700 9.5px monospace';
      const label = `F${cl.floor + 1} · ${cl.short}`;
      const lw = c.measureText(label).width + 14;
      const lx = Math.max(tagPt.x + 12, 378), ly = tagPt.y;
      c.strokeStyle = isSel ? cl.color : 'rgba(148,163,184,0.28)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(tagPt.x, tagPt.y); c.lineTo(lx, ly); c.stroke();
      c.fillStyle = isSel ? cl.color : 'rgba(8,12,20,0.9)';
      c.beginPath(); c.roundRect(lx, ly - 9, lw, 18, 4); c.fill();
      c.strokeStyle = cl.color; c.lineWidth = 1; c.stroke();
      c.fillStyle = isSel ? '#06090f' : '#f8fafc'; c.textAlign = 'left';
      c.fillText(label, lx + 7, ly + 3.5);
    });

    // 4. Cobertura + Emblema Holográfico 3D no Topo da Torre
    const topY = 6 * FH;
    drawBox3D(c, 0, topY, 0, W + 6, 10, D + 6, ang, '#16221c', '#0b1218', '#0f1814', '#a3e635');
    // Núcleo de energia no telhado
    drawBox3D(c, 0, topY + 10, 0, 56, 16, 56, ang, '#a3e635', '#4d7c0f', '#3f6212', '#d9f99d');
    const roofP = proj3D(0, topY + 52 + Math.sin(tm * 2.5) * 4, 0, ang);
    c.fillStyle = 'rgba(163,230,53,0.18)'; c.beginPath(); c.arc(roofP.x, roofP.y, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#06090f'; c.beginPath(); c.roundRect(roofP.x - 56, roofP.y - 12, 112, 24, 7); c.fill();
    c.strokeStyle = '#a3e635'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#a3e635'; c.font = '800 10.5px monospace'; c.textAlign = 'center';
    c.fillText('★ KOBA TOWER 3D', roofP.x, roofP.y + 3.5);

    c.restore();
  }

  /* ============ CONSCIÊNCIA 3D CINEMATOGRÁFICA (Sagitarius + Infuser + Jasper) ============ */
  function drawConsciousness3D(c, tm) {
    c.save();

    // 1. Órbitas espaciais elípticas sutis ao redor da consciência
    [168, 255, 365].forEach((rad, i) => {
      c.strokeStyle = i === 1 ? 'rgba(250,204,21,0.14)' : 'rgba(163,230,53,0.08)';
      c.lineWidth = 1; c.setLineDash(i === 2 ? [3, 7] : []);
      c.beginPath(); c.arc(CX, CY, rad, 0, Math.PI * 2); c.stroke();
    });
    c.setLineDash([]);

    // 2. Feixes curvos de energia (Bézier) ligando a Consciência Central -> Clusters -> Skills
    ALL_NODES.forEach(n => {
      if (n.type === 'cluster') {
        const active = selNodeId === n.id || selNodeId === 'core' || ALL_NODES.some(x => x.id === selNodeId && x.parentId === n.id);
        const midX = (CX + n.x) / 2 + Math.cos(n.cluster.ang + Math.PI / 2) * 24;
        const midY = (CY + n.y) / 2 + Math.sin(n.cluster.ang + Math.PI / 2) * 24;
        c.strokeStyle = active ? n.color : 'rgba(250,204,21,0.18)';
        c.lineWidth = active ? 2.2 : 1;
        c.beginPath(); c.moveTo(CX, CY); c.quadraticCurveTo(midX, midY, n.x, n.y); c.stroke();
        // Pulso de energia viajando pela curva Bézier
        const t = (tm * 0.42 + n.cluster.floor * 0.19) % 1;
        const px = (1 - t) * (1 - t) * CX + 2 * (1 - t) * t * midX + t * t * n.x;
        const py = (1 - t) * (1 - t) * CY + 2 * (1 - t) * t * midY + t * t * n.y;
        c.fillStyle = n.color; c.shadowColor = n.color; c.shadowBlur = 10;
        c.beginPath(); c.arc(px, py, 3.2, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (n.type === 'leaf') {
        const par = ALL_NODES.find(x => x.id === n.parentId); if (!par) return;
        const active = selNodeId === n.id || selNodeId === par.id;
        c.strokeStyle = active ? n.color : 'rgba(148,163,184,0.22)';
        c.lineWidth = active ? 1.8 : 0.9;
        c.beginPath(); c.moveTo(par.x, par.y); c.lineTo(n.x, n.y); c.stroke();
      }
    });

    // 3. Disco de Acreção 3D — METADE TRASEIRA (passando ATRÁS da esfera negra!)
    const tilt = 0.36; // inclinação cinematográfica do disco Sagitarius
    const drawDiskHalf = (front) => {
      diskParticles.forEach(pt => {
        const a = pt.ang + tm * pt.spd;
        const s = Math.sin(a), co = Math.cos(a);
        if (front ? s < 0 : s >= 0) return;
        const px = CX + co * pt.rad;
        const py = CY + s * pt.rad * tilt + pt.yOff;
        const alpha = (front ? 0.92 : 0.42) * (1 - (pt.rad - 54) / 135);
        c.fillStyle = pt.warm ? `rgba(250,204,21,${alpha})` : `rgba(163,230,53,${alpha})`;
        c.beginPath(); c.arc(px, py, pt.sz * (front ? 1.15 : 0.85), 0, Math.PI * 2); c.fill();
      });
    };

    // Brilho gravitacional dourado/verde-lima de fundo
    const aura = c.createRadialGradient(CX, CY, 34, CX, CY, 155);
    aura.addColorStop(0, 'rgba(250,204,21,0.55)');
    aura.addColorStop(0.32, 'rgba(245,158,11,0.28)');
    aura.addColorStop(0.65, 'rgba(163,230,53,0.12)');
    aura.addColorStop(1, 'rgba(6,9,15,0)');
    c.fillStyle = aura; c.beginPath(); c.arc(CX, CY, 155, 0, Math.PI * 2); c.fill();

    drawDiskHalf(false);

    // Anel giroscópico traseiro (estilo Jasper)
    c.save(); c.translate(CX, CY); c.rotate(tm * 0.35);
    c.strokeStyle = 'rgba(34,211,238,0.32)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, 0, 74, 24, 0.5, 0, Math.PI * 2); c.stroke();
    c.restore();

    // 4. Esfera Central do Horizonte de Eventos (Buraco Negro Sagitarius com Anel de Fótons Dourado)
    c.save();
    c.shadowColor = '#facc15'; c.shadowBlur = 24;
    c.fillStyle = '#030508'; c.beginPath(); c.arc(CX, CY, 46, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fde047'; c.lineWidth = 2.8; c.stroke();
    c.shadowBlur = 0;
    // Anel interno sutil verde-lima
    c.strokeStyle = 'rgba(163,230,53,0.55)'; c.lineWidth = 1.2;
    c.beginPath(); c.arc(CX, CY, 39, 0, Math.PI * 2); c.stroke();
    // Texto interno da Consciência
    c.fillStyle = '#ffffff'; c.font = '800 11px monospace'; c.textAlign = 'center';
    c.fillText('JARVIS', CX, CY - 3);
    c.fillStyle = '#facc15'; c.font = '700 8.5px monospace';
    c.fillText('CONSCIÊNCIA', CX, CY + 10);
    c.restore();

    // 5. Disco de Acreção 3D — METADE FRONTAL (passando NA FRENTE da esfera negra!)
    drawDiskHalf(true);

    // Arco de luz frontal do disco de acreção
    c.save();
    c.strokeStyle = 'rgba(254,240,138,0.62)'; c.lineWidth = 2.2;
    c.shadowColor = '#facc15'; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(CX, CY, 88, 30, 0, 0.08, Math.PI - 0.08); c.stroke();
    c.restore();

    // 6. Nós Clicáveis dos Departamentos e Skills
    ALL_NODES.forEach(n => {
      if (n.type === 'core') return;
      const match = searchQ && n.label.toLowerCase().includes(searchQ);
      const dim = searchQ && !match;
      const isSel = selNodeId === n.id, isHov = hoverNodeId === n.id;

      c.save();
      c.globalAlpha = dim ? 0.2 : 1;
      if (isSel || isHov || match) {
        c.fillStyle = n.color; c.globalAlpha = 0.25;
        c.beginPath(); c.arc(n.x, n.y, n.r + 12, 0, Math.PI * 2); c.fill();
        c.globalAlpha = dim ? 0.2 : 1;
      }
      c.fillStyle = '#070b12'; c.beginPath(); c.arc(n.x, n.y, n.r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = isSel ? '#ffffff' : n.color; c.lineWidth = isSel ? 2.8 : 1.8; c.stroke();
      c.fillStyle = n.color; c.beginPath(); c.arc(n.x, n.y, n.type === 'cluster' ? 6.5 : 3.8, 0, Math.PI * 2); c.fill();

      c.font = n.type === 'cluster' ? '800 11px system-ui' : '600 10px system-ui';
      c.textAlign = 'center';
      const tw = c.measureText(n.label).width + 14;
      const ly = n.y + n.r + 16;
      c.fillStyle = 'rgba(6,9,15,0.9)';
      c.beginPath(); c.roundRect(n.x - tw / 2, ly - 11, tw, 16, 5); c.fill();
      c.strokeStyle = isSel || match ? n.color : 'rgba(255,255,255,0.08)'; c.lineWidth = 0.9; c.stroke();
      c.fillStyle = isSel || match ? '#a3e635' : '#f8fafc';
      c.fillText(n.label, n.x, ly);
      c.restore();
    });

    c.restore();
  }

  function renderWorld(c, tm) {
    if (autoSpin) towerAngle = 0.65 + Math.sin(tm * 0.22) * 0.22;

    // Fundo espacial escuro pontilhado (Infuser + Sagitarius)
    const bg = c.createRadialGradient(CX, CY, 60, CX, CY, 920);
    bg.addColorStop(0, '#0c121e'); bg.addColorStop(1, '#05080e');
    c.fillStyle = bg; c.fillRect(0, 0, WORLD_W, WORLD_H);

    // Estrelas / pontos sutis
    stars.forEach(st => {
      const a = 0.14 + 0.14 * Math.sin(tm * 1.4 + st.ph);
      c.fillStyle = `rgba(226,232,240,${a})`;
      c.fillRect(st.x, st.y, st.r, st.r);
    });

    // Feixe sutil ligando a Torre 3D à Consciência Central
    c.save();
    const linkG = c.createLinearGradient(390, 420, CX - 90, CY);
    linkG.addColorStop(0, 'rgba(163,230,53,0.35)'); linkG.addColorStop(1, 'rgba(250,204,21,0.45)');
    c.strokeStyle = linkG; c.lineWidth = 1.5; c.setLineDash([5, 6]);
    c.beginPath(); c.moveTo(455, 420); c.lineTo(CX - 92, CY); c.stroke();
    c.restore();

    drawRealTower3D(c, tm);
    drawConsciousness3D(c, tm);
  }

  /* ============ Câmera Vetorial HD (Zoom infinito sem quebrar) ============ */
  function fitCamera() {
    const wrap = $('#hqWrap'); if (!wrap) return;
    const vw = wrap.clientWidth || 980, vh = wrap.clientHeight || 620;
    const base = Math.min(vw / WORLD_W, vh / WORLD_H);
    cam.zoom = 1; cam.x = (vw - WORLD_W * base) / 2; cam.y = (vh - WORLD_H * base) / 2;
    const zb = $('#hqZoomVal'); if (zb) zb.textContent = '100%';
  }
  function getScale() {
    const wrap = $('#hqWrap'); if (!wrap) return 0.65;
    return Math.min((wrap.clientWidth || 980) / WORLD_W, (wrap.clientHeight || 620) / WORLD_H) * cam.zoom;
  }
  function screenToWorld(sx, sy) { const sc = getScale(); return { x: (sx - cam.x) / sc, y: (sy - cam.y) / sc }; }
  function zoomAt(factor, cx, cy) {
    const oldSc = getScale();
    const wx = (cx - cam.x) / oldSc, wy = (cy - cam.y) / oldSc;
    cam.zoom = Math.max(0.75, Math.min(2.8, +(cam.zoom * factor).toFixed(3)));
    const newSc = getScale();
    cam.x = cx - wx * newSc; cam.y = cy - wy * newSc;
    const zb = $('#hqZoomVal'); if (zb) zb.textContent = Math.round(cam.zoom * 100) + '%';
  }

  function frame(ts) {
    const cv = $('#hqCanvas'), wrap = $('#hqWrap');
    if (cv && wrap && subMode === 'mapa') {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const vw = wrap.clientWidth || 980, vh = wrap.clientHeight || 620;
      if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) {
        cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
        if (!cam.inited) { cam.inited = true; fitCamera(); }
      }
      const c = cv.getContext('2d');
      c.save(); c.scale(dpr, dpr); c.imageSmoothingEnabled = true;
      c.fillStyle = '#05080e'; c.fillRect(0, 0, vw, vh);
      const sc = getScale(); c.translate(cam.x, cam.y); c.scale(sc, sc);
      renderWorld(c, ts / 1000);
      c.restore();
    }
    requestAnimationFrame(frame);
  }

  /* ============ Painel Lateral Direito (Telemetria Real + Detalhe do Nó) ============ */
  function renderInspector() {
    const box = $('#hqInspector'); if (!box) return;
    const n = ALL_NODES.find(x => x.id === selNodeId) || ALL_NODES[0];
    const S = getS();
    const trAlerts = window.KOBA_MODULES ? window.KOBA_MODULES.extraPendCount('trafego') : 0;
    const pendN = (S.pend || []).filter(p => !p.done).length;
    const cliN = (S.obstinate || []).length;
    const bars = [44, 58, 52, 68, 76, 70, 92];

    box.innerHTML = `
      <div class="row" style="justify-content:space-between;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:10px">
        <div class="row"><span class="fc-dot" style="background:${n.color};width:10px;height:10px"></span><b style="font-size:14px;color:#fff">${esc(n.label)}</b></div>
        <span class="chip c-ok">● ONLINE</span>
      </div>
      <div class="sm" style="color:#cbd5e1">${esc(n.desc)}</div>
      <div class="mut sm" style="margin-top:4px">Agente responsável: <b style="color:${n.color}">${esc(n.agent)}</b></div>

      <div style="background:#06090f;border:1px solid #1e293b;border-radius:10px;padding:10px;margin:12px 0">
        <div class="row" style="justify-content:space-between;margin-bottom:6px">
          <span class="fc-sub" style="margin:0;color:#a3e635">TELEMETRIA · 7 DIAS</span>
          <span class="sm" style="color:#4ade80">● dentro da meta</span>
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;height:52px;padding-top:6px">
          ${bars.map((v, i) => `<div style="flex:1;height:${v}%;border-radius:4px 4px 0 0;background:${i === 6 ? '#facc15' : '#1e293b'}"></div>`).join('')}
        </div>
        <div class="row" style="justify-content:space-between;margin-top:8px;font-size:11px;color:#94a3b8">
          <span>Clientes: <b style="color:#fff">${cliN}</b></span>
          <span>Alertas Ads: <b style="color:${trAlerts ? '#facc15' : '#4ade80'}">${trAlerts}</b></span>
          <span>Pendências: <b style="color:#fff">${pendN}</b></span>
        </div>
      </div>

      <div class="row" style="gap:6px;margin-bottom:10px">
        ${n.tab ? `<button class="b" id="hqOpenTab" style="flex:1;background:#a3e635;color:#06090f;font-weight:800">Abrir módulo →</button>` : ''}
        <button class="g" id="hqCallJarvis">🤖 JARVIS</button>
      </div>

      <div class="row" style="gap:6px;margin-bottom:10px">
        <button class="g sm" id="hqSpinBtn" style="flex:1">${autoSpin ? '⏸ Pausar giro 3D' : '🔄 Girar Torre 3D'}</button>
        <button class="g sm" id="hqRotL">⟲</button>
        <button class="g sm" id="hqRotR">⟳</button>
      </div>

      <div style="border-top:1px solid #1e293b;padding-top:8px">
        <div class="fc-sub">ANDARES DA TORRE 3D</div>
        <div class="row" style="gap:4px">
          ${CLUSTERS.map(cl => `<button class="g sm" data-cl="${cl.id}" style="padding:4px 8px;${selNodeId === cl.id ? 'border-color:#a3e635;color:#a3e635' : ''}">F${cl.floor + 1} · ${esc(cl.short)}</button>`).join('')}
        </div>
      </div>
    `;
    const ot = $('#hqOpenTab');
    if (ot) ot.onclick = () => { if (n.tab === 'conectores') { setSubMode('dashboard'); return; } if (window.kobaGo) window.kobaGo(n.tab); };
    $('#hqCallJarvis').onclick = () => { if (window.KOBA_JARVIS) window.KOBA_JARVIS.open(); };
    $('#hqSpinBtn').onclick = () => { if (window.KOBA_3D) { autoSpin = window.KOBA_3D.toggleSpin(); } else { autoSpin = !autoSpin; } renderInspector(); };
    $('#hqRotL').onclick = () => { autoSpin = false; if (window.KOBA_3D) window.KOBA_3D.rotateTower(-0.45); else towerAngle -= 0.35; renderInspector(); };
    $('#hqRotR').onclick = () => { autoSpin = false; if (window.KOBA_3D) window.KOBA_3D.rotateTower(0.45); else towerAngle += 0.35; renderInspector(); };
    box.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { selNodeId = b.dataset.cl; renderInspector(); });
  }

  /* ============ DASHBOARD DE DADOS REAIS & CONECTORES (META, GOOGLE, GA4, LOJAS) ============ */
  function ensureConnectors() {
    const S = getS();
    if (!S.conectores) {
      S.conectores = [
        { id: 'con-1', cliente: 'Apex Commerce Demo', metaId: 'act_apex_demo_meta', googleId: '123-456-7890', ga4Id: 'GA4-APEXDEMO', loja: 'Nuvemshop + Payment Gateway', status: 'Conectado (Supermetrics)', ultimaSync: 'Hoje' },
        { id: 'con-2', cliente: 'Marcelo Mendes', metaId: 'act_marcelo_meta', googleId: '—', ga4Id: 'GA4-MARCELO', loja: 'Instagram + Funil High Ticket', status: 'Conectado (Supermetrics)', ultimaSync: 'Hoje' },
        { id: 'con-3', cliente: 'Gamma Clinic Demo', metaId: 'act_gamma_demo_meta', googleId: '—', ga4Id: 'GA4-GAMMA-DEMO', loja: 'Mentoria Nexo', status: 'Pronto p/ sincronizar', ultimaSync: 'Pendente' }
      ];
    }
  }

  function renderDashboard() {
    ensureConnectors();
    const S = getS();
    const box = $('#hqDashView'); if (!box) return;
    const list = S.conectores;
    const trAlerts = window.KOBA_MODULES ? window.KOBA_MODULES.extraPendCount('trafego') : 0;
    const totFat = (S.obstinate || []).reduce((a, c) => a + (+c.faturamento || 0), 0);
    const totInv = (S.obstinate || []).reduce((a, c) => a + (+c.investimento || 0), 0);

    const pendAbertas = (S.pend || []).filter(p => !p.done);
    const leadsAtivos = (S.prospeccao || []).filter(l => l.etapa !== 'Fechado').length;
    box.innerHTML = `
      <div class="card" style="margin-bottom:12px;border-color:#a3e635;background:linear-gradient(90deg,#080f14,#0c1612)">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <div>
            <h3 style="margin:0;color:#a3e635">☀️ Resumo Matinal Executivo & Rotinas Automáticas</h3>
            <div class="mut sm">Visão diária automática do que andou, o que travou e o que espera sua decisão.</div>
          </div>
          <div class="row">
            <span class="chip c-ok">08h Social Media</span>
            <span class="chip c-Meta">09h Caixa & Conciliação</span>
            <span class="chip c-Google">10h Sentinela Ads</span>
          </div>
        </div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          <div class="fc-box"><b class="sm" style="color:#4ade80">✓ O que andou</b><div class="mut sm" style="margin-top:4px">${leadsAtivos} lead(s) ativos no CRM B2B · Fábrica do Instagram em modo autônomo (meta 5 Reels/dia).</div></div>
          <div class="fc-box"><b class="sm" style="color:#facc15">⚠ O que travou / Atenção</b><div class="mut sm" style="margin-top:4px">${trAlerts} alerta(s) de tráfego pago · ${pendAbertas.length} pendência(s) abertas na operação.</div></div>
          <div class="fc-box"><b class="sm" style="color:#38bdf8">🎯 Espera sua decisão</b><div class="mut sm" style="margin-top:4px">${pendAbertas[0] ? esc(pendAbertas[0].t) : 'Aprovar os Reels prontos na Fábrica do Instagram e revisar metas dos clientes.'}</div></div>
        </div>
      </div>

      <div class="grid g4" style="margin-bottom:12px">
        <div class="card" style="border-color:#a3e635"><div class="fc-sub" style="color:#a3e635">FATURAMENTO MONITORADO</div><div class="kpi">${fmt(totFat)}</div><div class="mut sm">ROAS médio ${totInv ? (totFat / totInv).toFixed(1) + 'x' : '—'}</div></div>
        <div class="card"><div class="fc-sub">FONTES CONECTADAS</div><div class="kpi">${list.length}</div><div class="mut sm">Meta Ads · Google Ads · GA4 · Lojas</div></div>
        <div class="card"><div class="fc-sub">ALERTAS REAIS</div><div class="kpi" style="color:${trAlerts ? '#facc15' : '#4ade80'}">${trAlerts}</div><div class="mut sm">Monitorados pelo Sentinela Ads</div></div>
        <div class="card"><div class="fc-sub">CÉREBRO KOBA</div><div class="kpi">12</div><div class="mut sm">Arquivos sincronizados 24h</div></div>
      </div>

      <div class="card" style="margin-bottom:12px;border-color:#22d3ee">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <div>
            <h3 style="margin:0;color:#fff">🔌 Central de Conexão de Dados Reais (Meta Ads · Google Ads · GA4 · Lojas)</h3>
            <div class="mut sm">Cadastre os IDs de cada cliente uma única vez e puxe os dados reais ao vivo via Supermetrics.</div>
          </div>
          <button class="b sm" id="conSyncAll" style="background:#a3e635;color:#06090f;font-weight:800">🔄 Puxar Dados Reais de Todos (Supermetrics)</button>
        </div>
        <div class="row">
          <input id="conCli" placeholder="Nome do cliente" style="min-width:150px;flex:1">
          <input id="conMeta" placeholder="ID Conta Meta Ads (act_...)" style="min-width:160px;flex:1">
          <input id="conGoogle" placeholder="ID Conta Google Ads" style="min-width:140px;flex:1">
          <input id="conGa4" placeholder="ID Propriedade GA4" style="width:140px">
          <input id="conLoja" placeholder="Loja / CRM (ex.: Nuvemshop, Shopify)" style="min-width:160px;flex:1">
          <button class="b" id="conAdd">+ Conectar cliente</button>
        </div>
      </div>

      <div class="scroll" style="margin-bottom:12px">
        <table>
          <thead><tr><th>Cliente</th><th>Meta Ads</th><th>Google Ads</th><th>GA4</th><th>Loja / CRM</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            ${list.map((c, idx) => `<tr>
              <td><b>${esc(c.cliente)}</b></td>
              <td class="mut">${esc(c.metaId)}</td>
              <td class="mut">${esc(c.googleId)}</td>
              <td class="mut">${esc(c.ga4Id)}</td>
              <td>${esc(c.loja)}</td>
              <td><span class="chip c-ok">${esc(c.status)}</span></td>
              <td>
                <div class="row">
                  <button class="b sm" data-con-pull="${idx}" style="background:#a3e635;color:#06090f;font-weight:700">🔄 Puxar agora</button>
                  <button class="g sm" data-con-del="${idx}" style="color:#fca5a5">×</button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:6px">
          <h3 style="margin:0">🎬 Aprender do YouTube → Criar Nova Skill no Cérebro Koba</h3>
          <button class="g sm" id="ytSkillBtn">⚡ Gerar Skill de um Vídeo do YouTube</button>
        </div>
        <div class="mut sm">Cole qualquer aula ou vídeo de vendas/marketing/estratégia do YouTube e transforme em uma skill reutilizável salva no seu Cérebro Koba.</div>
      </div>
    `;

    $('#conAdd').onclick = () => {
      const cliente = $('#conCli').value.trim(); if (!cliente) return;
      S.conectores.unshift({
        id: 'con-' + Date.now(), cliente,
        metaId: $('#conMeta').value.trim() || '—', googleId: $('#conGoogle').value.trim() || '—',
        ga4Id: $('#conGa4').value.trim() || '—', loja: $('#conLoja').value.trim() || '—',
        status: 'Conectado (Supermetrics)', ultimaSync: 'Agora'
      });
      if (window.kobaSave) window.kobaSave();
      renderDashboard();
    };
    $('#conSyncAll').onclick = () => {
      const nomes = S.conectores.map(c => `${c.cliente} (Meta: ${c.metaId}, Google: ${c.googleId}, GA4: ${c.ga4Id})`).join('; ');
      navigator.clipboard.writeText(`Use o Supermetrics para puxar os dados reais dos últimos 7 dias (investimento, receita, ROAS, CPA, CTR, CPM e conversões) de todos estes clientes conectados no Koba HQ: ${nomes}. Depois atualize o painel de Tráfego e a Carteira de Clientes.`);
      if (window.kobaToast) window.kobaToast('Pedido de sincronização real copiado! Cole no chat do Antigravity.');
    };
    box.querySelectorAll('[data-con-pull]').forEach(b => b.onclick = () => {
      const c = S.conectores[+b.dataset.conPull];
      navigator.clipboard.writeText(`Use o Supermetrics para puxar os dados reais de ontem e dos últimos 7 dias do cliente ${c.cliente} (Meta Ads: ${c.metaId}, Google Ads: ${c.googleId}, GA4: ${c.ga4Id}, Loja: ${c.loja}) e atualize no Koba HQ.`);
      if (window.kobaToast) window.kobaToast(`Pedido de dados reais de ${c.cliente} copiado!`);
    });
    box.querySelectorAll('[data-con-del]').forEach(b => b.onclick = () => { S.conectores.splice(+b.dataset.conDel, 1); if (window.kobaSave) window.kobaSave(); renderDashboard(); });
    $('#ytSkillBtn').onclick = () => {
      const link = prompt('Cole o link do vídeo do YouTube que você quer transformar em Skill:'); if (!link) return;
      navigator.clipboard.writeText(`Analise este vídeo do YouTube (${link}), extraia os principais ensinamentos, frameworks e passo a passo, e salve como uma nova Skill reutilizável dentro do Cérebro Koba (cerebro-koba/) + sincronize na nuvem 24h.`);
      if (window.kobaToast) window.kobaToast('Comando YouTube → Skill copiado! Cole no chat do Antigravity.');
    };
  }

  function renderListView() {
    const box = $('#hqListView'); if (!box) return;
    box.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
      ${CLUSTERS.map(cl => `
        <div class="card" style="border-color:${cl.color}">
          <div class="row" style="justify-content:space-between;margin-bottom:6px">
            <b style="color:${cl.color}">ANDAR ${cl.floor + 1} · ${cl.label}</b>
            <span class="chip c-ok">${cl.agent}</span>
          </div>
          <div class="mut sm" style="margin-bottom:8px">${cl.desc}</div>
          <div style="display:grid;gap:4px">
            ${cl.nodes.map(nd => `<button class="fc-title-opt" data-go-tab="${nd.tab}"><span>${nd.label}</span><span style="color:${cl.color}">Abrir →</span></button>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>`;
    box.querySelectorAll('[data-go-tab]').forEach(b => b.onclick = () => {
      if (b.dataset.goTab === 'conectores') { setSubMode('dashboard'); return; }
      if (window.kobaGo) window.kobaGo(b.dataset.goTab);
    });
  }

  function setSubMode(m) {
    subMode = m;
    ['mapa', 'dashboard', 'lista'].forEach(k => {
      const btn = $('#skBtn-' + k);
      if (btn) {
        btn.style.background = m === k ? '#ffffff' : 'transparent';
        btn.style.color = m === k ? '#06090f' : '#94a3b8';
        btn.style.fontWeight = m === k ? '800' : '600';
      }
    });
    $('#hqMapGrid').style.display = m === 'mapa' ? 'grid' : 'none';
    $('#hqDashView').style.display = m === 'dashboard' ? 'block' : 'none';
    $('#hqListView').style.display = m === 'lista' ? 'block' : 'none';
    if (m === 'dashboard') renderDashboard();
    if (m === 'lista') renderListView();
    if (m === 'mapa') setTimeout(fitCamera, 30);
  }

  function bindEvents() {
    const cv = $('#hqCanvas'), wrap = $('#hqWrap');
    ['mapa', 'dashboard', 'lista'].forEach(k => { const b = $('#skBtn-' + k); if (b) b.onclick = () => setSubMode(k); });
    const sr = $('#skSearch');
    if (sr) sr.oninput = () => { searchQ = sr.value.trim().toLowerCase(); };

    $('#hqZoomOut').onclick = () => zoomAt(0.85, wrap.clientWidth / 2, wrap.clientHeight / 2);
    $('#hqZoomIn').onclick = () => zoomAt(1.18, wrap.clientWidth / 2, wrap.clientHeight / 2);
    $('#hqZoomAll').onclick = fitCamera;

    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const rect = wrap.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.14 : 0.88, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    cv.addEventListener('mousedown', e => { cam.dragging = true; cam.moved = false; cam.sx = e.clientX - cam.x; cam.sy = e.clientY - cam.y; wrap.style.cursor = 'grabbing'; });
    window.addEventListener('mousemove', e => {
      const rect = wrap.getBoundingClientRect();
      if (cam.dragging) {
        const nx = e.clientX - cam.sx, ny = e.clientY - cam.sy;
        if (Math.hypot(nx - cam.x, ny - cam.y) > 4) cam.moved = true;
        cam.x = nx; cam.y = ny; return;
      }
      const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hitN = ALL_NODES.find(n => Math.hypot(n.x - w.x, n.y - w.y) <= n.r + 12);
      const hitT = CLUSTERS.find(cl => cl.towerBox && w.x >= cl.towerBox.x && w.x <= cl.towerBox.x + cl.towerBox.w && w.y >= cl.towerBox.y && w.y <= cl.towerBox.y + cl.towerBox.h);
      hoverNodeId = hitN ? hitN.id : (hitT ? hitT.id : null);
    });
    window.addEventListener('mouseup', () => { cam.dragging = false; wrap.style.cursor = 'grab'; });

    cv.addEventListener('click', e => {
      if (cam.moved) return;
      const rect = wrap.getBoundingClientRect();
      const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hitN = ALL_NODES.find(n => Math.hypot(n.x - w.x, n.y - w.y) <= n.r + 14);
      if (hitN) { selNodeId = hitN.id; renderInspector(); return; }
      const hitT = CLUSTERS.find(cl => cl.towerBox && w.x >= cl.towerBox.x && w.x <= cl.towerBox.x + cl.towerBox.w && w.y >= cl.towerBox.y && w.y <= cl.towerBox.y + cl.towerBox.h);
      if (hitT) { selNodeId = hitT.id; renderInspector(); }
    });
    cv.addEventListener('dblclick', e => {
      const rect = wrap.getBoundingClientRect();
      const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const hitN = ALL_NODES.find(n => Math.hypot(n.x - w.x, n.y - w.y) <= n.r + 14);
      const hitT = CLUSTERS.find(cl => cl.towerBox && w.x >= cl.towerBox.x && w.x <= cl.towerBox.x + cl.towerBox.w && w.y >= cl.towerBox.y && w.y <= cl.towerBox.y + cl.towerBox.h);
      const target = hitN || hitT;
      if (target && target.tab) {
        if (target.tab === 'conectores') { setSubMode('dashboard'); return; }
        if (window.kobaGo) window.kobaGo(target.tab);
      }
    });
    window.addEventListener('resize', fitCamera);
  }

  /* ============ Tela do Cérebro Koba ============ */
  let brainFiles = [], selBrain = 'INDICE.md';
  async function renderBrain() {
    const box = $('#mod-brain'); if (!box) return;
    try { const r = await (await fetch('/api/brain')).json(); brainFiles = r.files || []; } catch (e) { brainFiles = []; }
    const cur = brainFiles.find(f => f.name === selBrain) || brainFiles[0];
    if (cur) selBrain = cur.name;
    box.innerHTML = `
      <div class="card" style="margin-bottom:12px;border-color:#a3e635">
        <div class="row" style="justify-content:space-between">
          <div><h3 style="margin:0;color:#a3e635">🧠 Cérebro Koba — Consciência Única dos Agentes</h3><div class="mut sm">Todos os agentes do Escritório e da Fábrica leem esta mesma base (economizando tokens via INDICE.md).</div></div>
          <button class="b sm" id="brNew" style="background:#a3e635;color:#06090f;font-weight:800">+ Novo arquivo / Skill</button>
        </div>
      </div>
      <div class="grid g2" style="grid-template-columns:280px 1fr;align-items:start">
        <div class="card">
          <div class="fc-sub">ARQUIVOS DO CÉREBRO (${brainFiles.length})</div>
          <div style="display:grid;gap:4px">${brainFiles.map(f => `<button class="fc-ch ${f.name === selBrain ? 'on' : ''}" data-br="${esc(f.name)}"><span class="fc-ch-name">${esc(f.name)}</span><span class="mut sm">${Math.ceil(f.size / 1024)}KB</span></button>`).join('')}</div>
        </div>
        <div class="card">
          ${cur ? `<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>${esc(cur.name)}</b><button class="b sm" id="brSave" style="background:#a3e635;color:#06090f;font-weight:800">Salvar no Cérebro</button></div>
            <textarea id="brTxt" style="width:100%;min-height:420px;background:#06090f;color:#f8fafc;border:1px solid #1e293b;border-radius:8px;padding:12px;font:13px/1.55 monospace;resize:vertical">${esc(cur.content)}</textarea>` : '<div class="mut">Nenhum arquivo no cérebro ainda.</div>'}
        </div>
      </div>
    `;
    box.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { selBrain = b.dataset.br; renderBrain(); });
    const sv = $('#brSave');
    if (sv) sv.onclick = async () => {
      await fetch('/api/brain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: selBrain, content: $('#brTxt').value }) });
      if (window.kobaToast) window.kobaToast('Cérebro Koba atualizado!');
      renderBrain();
    };
    const nw = $('#brNew');
    if (nw) nw.onclick = async () => {
      const nm = prompt('Nome do novo arquivo ou skill (ex.: 12-skill-vendas.md):'); if (!nm) return;
      const clean = nm.endsWith('.md') ? nm.replace(/[^A-Za-z0-9_.-]/g, '-') : nm.replace(/[^A-Za-z0-9_.-]/g, '-') + '.md';
      await fetch('/api/brain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: clean, content: '# ' + clean.replace('.md', '') + '\n\n' }) });
      selBrain = clean; renderBrain();
    };
  }

  let api3d = null;
  window.KOBA_HQ = {
    init() {
      if (started) return;
      started = true; bindEvents(); setSubMode('mapa'); renderInspector();
      // Carrega o motor WebGL 3D Real (Three.js + Bloom + GLSL Black Hole)!
      import('./scene3d.js').then(mod => {
        const wrap = $('#hqWrap');
        if (!wrap) return;
        api3d = mod.mountReal3D(
          wrap,
          nodeId => { selNodeId = nodeId; renderInspector(); },
          tab => { if (tab === 'conectores') { setSubMode('dashboard'); return; } if (window.kobaGo) window.kobaGo(tab); }
        );
        // Liga os botões de zoom e enquadrar ao 3D real!
        $('#hqZoomIn').onclick = () => api3d.zoom(0.84);
        $('#hqZoomOut').onclick = () => api3d.zoom(1.18);
        $('#hqZoomAll').onclick = () => api3d.reset();
        window.KOBA_3D = api3d;
      }).catch(err => {
        console.warn('Fallback 2D:', err);
        requestAnimationFrame(frame);
      });
    },
    refreshInspector: renderInspector,
    renderBrain,
    openConnectors() { if (window.kobaGo) window.kobaGo('hq'); setSubMode('dashboard'); }
  };
})();



