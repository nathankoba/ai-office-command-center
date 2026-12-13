// KOBA CITY 3D ULTIMATE — 115 Habitantes 100% Únicos, 20 Distritos (Torre HQ, Shopping, Praia, Marina,
// Ilha VIP, Cassino, Concessionária, Balada, Casa de Show, Trem Elevado, Helicóptero, Semáforos Reais,
// Outdoors Reais dos Clientes, Chuva 3D, Fogos de Artifício, 4 Estações, HDRI 360°, Bloom AgX,
// Modos 1ª Pessoa / Dirigir Ferrari / Drone / Gravar Reels / Som 3D, Koba News, Bolsa e Decretos do CEO!)
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const isCloud = typeof location !== 'undefined' && /workers\.dev|pages\.dev/i.test(location.hostname);
  const API_BASE = isCloud ? 'http://localhost:4317' : '';

  const HDRI_URLS = {
    day:    'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr',
    sunset: 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/venice_sunset_1k.hdr',
    night:  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/shanghai_bund_1k.hdr'
  };

  const PLACES = {
    cidade:         { name: 'Visão Geral', hex: '#a3e635', cam: [58, 46, 72], target: [0, 1.5, 0] },
    escritorio:     { name: 'Torre Koba HQ', hex: '#7170ff', cam: [0, 14, 16], target: [0, 1.2, 0] },
    shopping:       { name: 'Koba Mall', hex: '#e879f9', cam: [0, 13, -7], target: [0, 1.2, -20] },
    boutique:       { name: 'Boutique Skins', hex: '#f472b6', cam: [-18, 10, -5], target: [-18.5, 1.0, -18.5] },
    cafe:           { name: 'Café Express', hex: '#f59e0b', cam: [18, 10, -5], target: [18.5, 1.0, -18.5] },
    restaurante:    { name: 'Restaurante', hex: '#10b981', cam: [-18, 10, 28], target: [-18.5, 1.0, 18.5] },
    upgrades:       { name: 'Loja Tech', hex: '#38bdf8', cam: [18, 10, 28], target: [18.5, 1.0, 18.5] },
    bar:            { name: 'Bar & Rooftop', hex: '#fb923c', cam: [-36, 10, 12], target: [-36, 1.0, 0] },
    balada:         { name: 'Club Koba', hex: '#f43f5e', cam: [36, 10, 12], target: [36, 1.0, 0] },
    show:           { name: 'Arena Show', hex: '#eab308', cam: [0, 14, 44], target: [0, 1.5, 30] },
    cassino:        { name: 'Cassino VIP', hex: '#f59e0b', cam: [52, 12, 14], target: [52, 1.5, 0] },
    concessionaria: { name: 'Concessionária', hex: '#ef4444', cam: [-52, 12, 14], target: [-52, 1.5, 0] },
    praia:          { name: 'Orla & Praia', hex: '#06b6d4', cam: [0, 16, 74], target: [0, 1.0, 56] },
    marina:         { name: 'Marina de Iates', hex: '#38bdf8', cam: [34, 16, 76], target: [30, 1.0, 62] },
    ilha_vip:       { name: 'Ilha Privada VIP', hex: '#c084fc', cam: [-24, 18, 102], target: [-30, 2.0, 86] },
    parque:         { name: 'Parque & Lago', hex: '#22c55e', cam: [0, 16, -24], target: [0, 1.0, -41] },
    academia:       { name: 'Academia & Spa', hex: '#06b6d4', cam: [-36, 10, -10], target: [-36, 1.0, -21] },
    banco:          { name: 'Banco & Bolsa', hex: '#facc15', cam: [36, 12, -10], target: [36, 1.5, -21] },
    vila:           { name: 'Vila Popular', hex: '#94a3b8', cam: [-46, 16, -30], target: [-45, 2, -40] },
    residencial:    { name: 'Residencial Médio', hex: '#38bdf8', cam: [46, 18, -30], target: [48, 3, -38] },
    mansoes:        { name: 'Torres Elite VIP', hex: '#c084fc', cam: [44, 24, 48], target: [38, 8, 34] }
  };

  let cityState = null, viralState = null;
  let selAgentId = 'gerente', selStoreTab = 'boutique', listFilter = 'team', rightTab = 'news';
  let bloomEnabled = true, started = false, threeCtrl = null, modeCtrl = null;

  async function api(path, opts) {
    try { const r = await fetch(API_BASE + path, opts); return await r.json(); }
    catch (e) { return null; }
  }

  function makeFallbackState() {
    const locs = Object.keys(PLACES).filter(k => k !== 'cidade');
    const skins = ['#fce5d4','#f3c69f','#e0ac69','#c68642','#8d5524','#613918'];
    const hairs = ['#111827','#451a03','#b45309','#991b1b','#db2777','#64748b'];
    const suits = ['#1e293b','#1d4ed8','#7f1d1d','#064e3b','#581c87','#b45309','#09090b'];
    const shirts = ['#f8fafc','#38bdf8','#a3e635','#f472b6','#fb923c','#facc15'];
    const agents = [];
    for (let i = 0; i < 115; i++) {
      const isTeam = i < 14;
      const kc = i % 10 === 0 ? 2200 : i % 4 === 0 ? 700 : i % 2 === 0 ? 260 : 75;
      const sc = kc >= 1500 ? {id:'muito_rico',name:'Muito Rico',badge:'💎',color:'#c084fc'} : kc >= 500 ? {id:'rico',name:'Rico',badge:'🥇',color:'#f59e0b'} : kc >= 150 ? {id:'medio',name:'Classe Média',badge:'🥈',color:'#38bdf8'} : {id:'popular',name:'Popular',badge:'🥉',color:'#94a3b8'};
      agents.push({
        id: isTeam ? (i === 0 ? 'gerente' : 'ag_' + i) : 'cit_' + i,
        name: isTeam ? ['Marcos (Gerente)','Léo (Caçador)','Bia (Roteirista)','Rafa (Designer)','Gui (Produtor)','Davi (Prospector)','Ana (Gestora)','Bruno (Closer)','Camila (Social)','Lucas (Ads)','Thiago (Editor)','Julia (Copy)','Pedro (Aprendiz)','Nina (Host)'][i] : `Habitante #${i}`,
        isCitizen: !isTeam, gender: i % 2 ? 'female' : 'male', role: isTeam ? 'Equipe Koba HQ' : 'Cidadão',
        personality: 'Ativo', marital: i % 3 ? 'Solteiro' : 'Casado', hex: sc.color, kc, fame: (i % 5) + 1, karma: 80,
        location: locs[i % locs.length], statusText: 'Ativo na Metrópole', socialClass: sc,
        appearance: { height: +(0.9 + (i % 22) * 0.01).toFixed(2), width: +(0.92 + (i % 16) * 0.01).toFixed(2), skinTone: skins[i % skins.length], hairColor: hairs[i % hairs.length], hairStyle: i % 3 === 0 ? 'long' : 'short', suitColor: suits[i % suits.length], shirtColor: shirts[i % shirts.length], pantsColor: '#0f172a', hasBag: i % 4 === 0, hasGlasses: i % 5 === 0, hasCap: i % 6 === 0 },
        outfitStyle: { suitColor: suits[i % suits.length], shirtColor: shirts[i % shirts.length], name: sc.name },
        skin: { aura: kc >= 1500 ? 'acc_aura' : null }
      });
    }
    return { cityName: 'Koba City Ultimate', timeMode: 'auto', weather: 'clear', season: 'verao', fireworksUntil: 0, cityTreasury: 4800, agents, stocks: [{ticker:'KOBA',name:'Método Koba',price:148.5,change:4.2},{ticker:'LUAK',name:'Apex Commerce Demo',price:86.2,change:2.8}], news: [{icon:'🏙️',text:'Koba City Ultimate com 115 pessoas únicas no ar!'}], decrees: [], catalog: [], managerLogs: [] };
  }

  async function loadCityData() {
    const [c, v] = await Promise.all([api('/api/city'), api('/api/viral-browser')]);
    if (c && c.agents && c.agents.length) cityState = c;
    else if (!cityState) cityState = makeFallbackState();
    if (cityState && threeCtrl) threeCtrl.syncFromState(cityState);
    if (v && v.targets) viralState = v;
    renderAllPanels();
  }

  function renderAgentPopover(agent) {
    const wrap = $('#empWrap'); if (!wrap || !agent) return;
    let pop = $('#empLivePop');
    if (!pop) {
      pop = document.createElement('div'); pop.id = 'empLivePop';
      pop.style.cssText = 'position:absolute;right:14px;top:54px;z-index:8;width:315px;max-width:calc(100% - 28px);background:rgba(10,11,15,.92);backdrop-filter:blur(14px);border:1px solid rgba(94,106,210,.55);border-radius:12px;padding:12px;box-shadow:0 16px 42px rgba(0,0,0,.72);color:#f7f8f8';
      wrap.appendChild(pop);
    }
    const place = PLACES[agent.location] || PLACES.escritorio;
    const sc = agent.socialClass || { badge: '🥈', name: 'Média', color: '#38bdf8' };
    const stars = '★'.repeat(Math.min(5, agent.fame || 1));
    pop.innerHTML = `
      <div class="row" style="justify-content:space-between;margin-bottom:4px">
        <div class="row" style="gap:6px"><span style="width:9px;height:9px;border-radius:50%;background:${agent.hex};box-shadow:0 0 8px ${agent.hex}"></span><b style="font-size:13px">${esc(agent.name)}</b></div>
        <button class="g sm" id="empPopClose" style="padding:1px 6px;font-size:11px">✕</button>
      </div>
      <div class="row" style="gap:4px;margin-bottom:5px">
        <span class="chip" style="border-color:${sc.color};color:${sc.color}">${esc(sc.badge)} ${esc(sc.name)}</span>
        <span class="chip" style="color:#facc15">${stars}</span>
        <span class="chip">${esc(agent.marital || 'Solteiro')}${agent.partner ? ' ❤️ ' + esc(agent.partner.split(' ')[0]) : ''}</span>
      </div>
      <div style="font:700 10.5px 'JetBrains Mono',monospace;color:#fcd34d;margin-bottom:4px">🪙 ${agent.kc} KC · 📍 ${esc(place.name)}</div>
      <div class="sm" style="color:#cbd5e1;margin-bottom:7px">${esc(agent.role)} · ${esc(agent.personality || '')} · ${esc(agent.statusText || '')}</div>
      <div class="row" style="gap:6px">
        <button class="b sm" style="flex:1" id="popBonusBtn">🪙 Bônus +100 KC</button>
        <button class="g sm" id="popWarnBtn">⚠️ Cobrar</button>
      </div>`;
    $('#empPopClose').onclick = () => { pop.style.display = 'none'; };
    $('#popBonusBtn').onclick = async () => { const r = await api('/api/city/reward', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ agentId: agent.id, kc: 100, reason: 'Bônus CEO Nathan' }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } };
    $('#popWarnBtn').onclick = async () => { const r = await api('/api/city/reward', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ agentId: agent.id, rewardKey: 'late_penalty', reason: 'Cobrança CEO' }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } };
    pop.style.display = 'block';
  }

  function renderAllPanels() {
    const bar = $('#empSectorBar'); if (!bar) return;
    if (!cityState) { bar.innerHTML = '<div class="sm mut">Carregando Koba City Ultimate (115 habitantes únicos)...</div>'; return; }

    const selAgent = cityState.agents.find(a => a.id === selAgentId) || cityState.agents[0];
    if (selAgent) renderAgentPopover(selAgent);

    const totalKc = cityState.agents.reduce((s, a) => s + (a.kc || 0), 0);
    const catalogStore = (cityState.catalog || []).filter(i => i.store === selStoreTab);
    const targets = (viralState && viralState.targets) || [];
    const curMode = modeCtrl ? modeCtrl.getMode() : 'orbit';

    const filteredAgents = cityState.agents.filter(a => {
      if (listFilter === 'team') return !a.isCitizen;
      if (listFilter === 'all') return true;
      return a.socialClass?.id === listFilter;
    });

    bar.innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:10px">
        <!-- Barra 1: Modos de Jogo (Deus, 1ª Pessoa CEO, Dirigir Ferrari, Drone, Gravar Reels, Som 3D, Clima, Fogos) -->
        <div class="row" style="justify-content:space-between;background:var(--card2);border:1px solid var(--bd);border-radius:10px;padding:8px 12px">
          <div class="row" style="gap:5px">
            <span class="sm mut" style="font-weight:700">🎮 MODOS:</span>
            <button class="${curMode === 'orbit' ? 'b' : 'g'} sm" data-mode="orbit">🛰️ Deus</button>
            <button class="${curMode === 'walk' ? 'b' : 'g'} sm" data-mode="walk">🚶 1ª Pessoa (CEO)</button>
            <button class="${curMode === 'drive' ? 'b' : 'g'} sm" data-mode="drive">🏎️ Dirigir Ferrari</button>
            <button class="${curMode === 'drone' ? 'b' : 'g'} sm" data-mode="drone">🎥 Drone</button>
            <button class="g sm" id="cityRecBtn">${modeCtrl?.isRecording() ? '⏹ Parar & Baixar Vídeo' : '🔴 Gravar Reels'}</button>
            <button class="g sm" id="citySoundBtn">${modeCtrl?.isSoundOn() ? '🔊 Som 3D ON' : '🔇 Som 3D'}</button>
          </div>
          <div class="row" style="gap:5px">
            <button class="g sm" id="cityRainBtn">${cityState.weather === 'rain' ? '🌧️ Chuva ON' : '☀️ Sol'}</button>
            <button class="g sm" id="cityFireBtn">🎆 Fogos</button>
            <button class="g sm" data-time="day">☀</button>
            <button class="g sm" data-time="sunset">🌅</button>
            <button class="g sm" data-time="night">🌙</button>
            <button class="g sm" id="cityBloomBtn">${bloomEnabled ? '✨ Cinema' : 'Cinema OFF'}</button>
          </div>
        </div>

        <!-- Barra 2: Câmeras Rápidas dos 20 Distritos + Estações -->
        <div class="row" style="justify-content:space-between;background:var(--card2);border:1px solid var(--bd);border-radius:10px;padding:7px 12px">
          <div class="row" style="gap:4px">
            <button class="g sm" data-cam="cidade">🏙️ Metrópole</button>
            <button class="g sm" data-cam="escritorio">🏢 Torre HQ</button>
            <button class="g sm" data-cam="shopping">🏬 Mall</button>
            <button class="g sm" data-cam="balada">🪩 Balada</button>
            <button class="g sm" data-cam="show">🎤 Show</button>
            <button class="g sm" data-cam="cassino">🎰 Cassino</button>
            <button class="g sm" data-cam="concessionaria">🏎️ Ferraris</button>
            <button class="g sm" data-cam="praia">🏖️ Praia</button>
            <button class="g sm" data-cam="marina">⛵ Marina</button>
            <button class="g sm" data-cam="ilha_vip">🏝️ Ilha VIP</button>
            <button class="g sm" data-cam="mansoes">💎 Elite</button>
          </div>
          <div class="row" style="gap:4px">
            <span class="chip c-ok">👥 ${cityState.agents.length} únicos</span>
            <span class="chip" style="color:#fcd34d">🪙 ${totalKc} KC</span>
            <button class="g sm" data-season="verao" title="Verão">☀️</button>
            <button class="g sm" data-season="outono" title="Outono">🍂</button>
            <button class="g sm" data-season="inverno" title="Inverno/Natal">❄️</button>
            <button class="g sm" data-season="primavera" title="Primavera">🌸</button>
          </div>
        </div>

        <!-- Grade Principal 3 Colunas -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">
          <!-- Coluna 1: População Única (115) -->
          <div class="card" style="padding:12px">
            <div class="row" style="justify-content:space-between;margin-bottom:6px">
              <h3 style="margin:0">👥 115 Habitantes Únicos</h3>
              <button class="b sm" id="cityAuditBtn">👔 Cobrar</button>
            </div>
            <div class="row" style="gap:4px;margin-bottom:7px">
              <button class="fc-tab ${listFilter === 'team' ? 'on' : ''}" data-lf="team">🏢 Equipe (14)</button>
              <button class="fc-tab ${listFilter === 'all' ? 'on' : ''}" data-lf="all">Todos (115)</button>
              <button class="fc-tab ${listFilter === 'popular' ? 'on' : ''}" data-lf="popular">🥉</button>
              <button class="fc-tab ${listFilter === 'medio' ? 'on' : ''}" data-lf="medio">🥈</button>
              <button class="fc-tab ${listFilter === 'rico' ? 'on' : ''}" data-lf="rico">🥇</button>
              <button class="fc-tab ${listFilter === 'muito_rico' ? 'on' : ''}" data-lf="muito_rico">💎</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:5px;max-height:270px;overflow:auto">
              ${filteredAgents.slice(0, 60).map(a => {
                const on = a.id === selAgent.id;
                const sc = a.socialClass || { badge: '🥈', name: 'Média', color: '#38bdf8' };
                return `<div data-agent="${a.id}" style="cursor:pointer;padding:6px 9px;border-radius:8px;background:${on ? 'rgba(94,106,210,.18)' : 'var(--card2)'};border:1px solid ${on ? 'var(--pri)' : 'var(--bd)'}">
                  <div class="row" style="justify-content:space-between">
                    <div class="row" style="gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:${a.hex}"></span><b style="font-size:12px">${esc(a.name)}</b> <span style="font-size:10px;color:${sc.color}">${esc(sc.badge)}</span></div>
                    <b style="font-size:11.5px;color:#fcd34d">🪙 ${a.kc} KC</b>
                  </div>
                  <div class="row" style="justify-content:space-between;margin-top:2px;font-size:10px;color:var(--mut)">
                    <span>${esc(a.role)} · ${esc(a.marital || '')}</span>
                    <span>📍 ${esc((PLACES[a.location]?.name || a.location).split(' ')[0])}</span>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>

          <!-- Coluna 2: Lojas, Imóveis & Skins -->
          <div class="card" style="padding:12px">
            <div class="row" style="justify-content:space-between;margin-bottom:7px">
              <h3 style="margin:0">🛍️ Lojas & Imóveis · ${esc(selAgent.name.split(' ')[0])}</h3>
              <span class="chip" style="color:#fcd34d">${selAgent.kc} KC</span>
            </div>
            <div class="row" style="gap:4px;margin-bottom:8px;flex-wrap:wrap">
              <button class="fc-tab ${selStoreTab === 'boutique' ? 'on' : ''}" data-store="boutique">👔 Skins</button>
              <button class="fc-tab ${selStoreTab === 'shopping' ? 'on' : ''}" data-store="shopping">🏠 Imóveis</button>
              <button class="fc-tab ${selStoreTab === 'bar' ? 'on' : ''}" data-store="bar">🍺 Bar</button>
              <button class="fc-tab ${selStoreTab === 'balada' ? 'on' : ''}" data-store="balada">🪩 Balada</button>
              <button class="fc-tab ${selStoreTab === 'show' ? 'on' : ''}" data-store="show">🎤 Show</button>
              <button class="fc-tab ${selStoreTab === 'cafe' ? 'on' : ''}" data-store="cafe">☕ Café</button>
              <button class="fc-tab ${selStoreTab === 'restaurante' ? 'on' : ''}" data-store="restaurante">🍽️ Rest.</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:270px;overflow:auto">
              ${catalogStore.map(item => {
                const owned = (selAgent.owned || []).includes(item.id) || (selAgent.properties || []).includes(item.id);
                const canAfford = selAgent.kc >= item.price;
                return `<div style="padding:7px 9px;border-radius:8px;background:var(--card2);border:1px solid var(--bd);display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <div>
                    <div style="font-weight:600;font-size:12px">${esc(item.name)} <span class="chip" style="font-size:9.5px">${esc(item.tier || '')}</span></div>
                    <div class="sm mut" style="font-size:10.5px">${esc(item.desc)}</div>
                  </div>
                  <button class="${owned ? 'g' : 'b'} sm" data-buy="${item.id}" ${!owned && !canAfford ? 'disabled style="opacity:.45;cursor:not-allowed"' : ''}>
                    ${owned ? '✓ Possui' : `🪙 ${item.price} KC`}
                  </button>
                </div>`;
              }).join('')}
            </div>
          </div>

          <!-- Coluna 3: Koba News | Bolsa de Valores | Decretos do Prefeito | Navegador Interno -->
          <div class="card" style="padding:12px">
            <div class="row" style="gap:4px;margin-bottom:8px;flex-wrap:wrap">
              <button class="fc-tab ${rightTab === 'news' ? 'on' : ''}" data-rt="news">📰 Koba News</button>
              <button class="fc-tab ${rightTab === 'stocks' ? 'on' : ''}" data-rt="stocks">📈 Bolsa</button>
              <button class="fc-tab ${rightTab === 'decrees' ? 'on' : ''}" data-rt="decrees">🏛️ Decretos CEO</button>
              <button class="fc-tab ${rightTab === 'browser' ? 'on' : ''}" data-rt="browser">🌐 Caçador</button>
            </div>
            ${rightTab === 'news' ? `
              <div style="display:flex;flex-direction:column;gap:6px;max-height:270px;overflow:auto;font-size:11.5px">
                ${(cityState.news || []).slice(0, 10).map(n => `<div style="background:var(--card2);border:1px solid var(--bd);border-radius:8px;padding:7px 9px">${esc(n.icon || '📰')} ${esc(n.text)}</div>`).join('')}
              </div>`
            : rightTab === 'stocks' ? `
              <div style="display:flex;flex-direction:column;gap:6px;max-height:270px;overflow:auto">
                ${(cityState.stocks || []).map(s => `
                  <div style="background:var(--card2);border:1px solid var(--bd);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center">
                    <div><b>${esc(s.ticker)}</b> <span class="sm mut">· ${esc(s.name)} ${s.real ? '⭐' : ''}</span></div>
                    <div style="text-align:right"><b>${s.price} KC</b> <span style="font-size:11px;color:${s.change >= 0 ? '#4ade80' : '#f87171'}">${s.change >= 0 ? '+' : ''}${s.change}%</span></div>
                  </div>`).join('')}
              </div>`
            : rightTab === 'decrees' ? `
              <div style="display:flex;flex-direction:column;gap:6px;max-height:270px;overflow:auto">
                ${(cityState.decrees || []).map(d => `
                  <div style="background:var(--card2);border:1px solid var(--bd);border-radius:8px;padding:8px 9px;display:flex;justify-content:space-between;align-items:center;gap:8px">
                    <div><div style="font-weight:600;font-size:12px">${esc(d.icon)} ${esc(d.name)}</div><div class="sm mut" style="font-size:10.5px">${esc(d.desc)}</div></div>
                    <button class="b sm" data-decree="${d.id}">Assinar</button>
                  </div>`).join('')}
              </div>`
            : `
              <div>
                <div class="row" style="gap:6px;margin-bottom:8px">
                  <button class="b sm" id="vbScanNowBtn">${viralState?.scanning ? '⏳ Varrendo...' : '🔍 Varrer Agora (+30 KC)'}</button>
                  <button class="g sm" id="vbToggleBtn">${viralState?.enabled ? '⏸ Pausar' : '▶ Ligar'}</button>
                </div>
                <div class="row" style="gap:5px;margin-bottom:8px">
                  <input id="vbHandleIn" placeholder="@perfil" style="width:88px;font-size:11px;padding:5px 7px">
                  <input id="vbUrlIn" placeholder="https://instagram.com/..." style="flex:1;font-size:11px;padding:5px 7px">
                  <button class="g sm" id="vbAddBtn">+</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:4px">
                  ${targets.map(t => `<span class="chip" style="font-size:10.5px">${esc(t.handle)} <a href="#" data-vbscan="${t.id}" style="color:#38bdf8;text-decoration:none">▶</a></span>`).join('')}
                </div>
              </div>`}
          </div>
        </div>
      </div>`;

    bar.querySelectorAll('[data-mode]').forEach(el => { el.onclick = () => { if (modeCtrl) { modeCtrl.setMode(el.dataset.mode); renderAllPanels(); } }; });
    bar.querySelectorAll('[data-cam]').forEach(el => { el.onclick = () => { if (modeCtrl) modeCtrl.setMode('orbit'); if (threeCtrl) threeCtrl.flyTo(el.dataset.cam); }; });
    bar.querySelectorAll('[data-lf]').forEach(el => { el.onclick = () => { listFilter = el.dataset.lf; renderAllPanels(); }; });
    bar.querySelectorAll('[data-rt]').forEach(el => { el.onclick = () => { rightTab = el.dataset.rt; renderAllPanels(); }; });
    bar.querySelectorAll('[data-agent]').forEach(el => { el.onclick = () => { selAgentId = el.dataset.agent; if (threeCtrl) threeCtrl.focusAgent(selAgentId); renderAllPanels(); }; });
    bar.querySelectorAll('[data-store]').forEach(el => { el.onclick = () => { selStoreTab = el.dataset.store; if (threeCtrl) threeCtrl.flyTo(el.dataset.store); renderAllPanels(); }; });
    bar.querySelectorAll('[data-buy]').forEach(el => { el.onclick = async () => { const r = await api('/api/city/buy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ agentId: selAgent.id, itemId: el.dataset.buy }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } }; });
    bar.querySelectorAll('[data-decree]').forEach(el => { el.onclick = async () => { const r = await api('/api/city/decree', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decreeId: el.dataset.decree }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } }; });
    bar.querySelectorAll('[data-time]').forEach(el => { el.onclick = async () => { const r = await api('/api/city/time', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: el.dataset.time }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); } }; });
    bar.querySelectorAll('[data-season]').forEach(el => { el.onclick = async () => { const r = await api('/api/city/season', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ season: el.dataset.season }) }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } }; });

    const rainBtn = $('#cityRainBtn'); if (rainBtn) rainBtn.onclick = async () => { const nw = cityState.weather === 'rain' ? 'clear' : 'rain'; const r = await api('/api/city/weather', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weather: nw }) }); cityState = (r && r.city) ? r.city : { ...cityState, weather: nw }; threeCtrl?.syncFromState(cityState); renderAllPanels(); };
    const fireBtn = $('#cityFireBtn'); if (fireBtn) fireBtn.onclick = async () => { const r = await api('/api/city/fireworks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); cityState = (r && r.city) ? r.city : { ...cityState, fireworksUntil: Date.now() + 20000 }; threeCtrl?.syncFromState(cityState); };
    const bloomBtn = $('#cityBloomBtn'); if (bloomBtn) bloomBtn.onclick = () => { bloomEnabled = !bloomEnabled; renderAllPanels(); };
    const soundBtn = $('#citySoundBtn'); if (soundBtn) soundBtn.onclick = () => { modeCtrl?.toggleSound(); renderAllPanels(); };
    const recBtn = $('#cityRecBtn'); if (recBtn) recBtn.onclick = () => { modeCtrl?.toggleRecord(); renderAllPanels(); };
    const auditBtn = $('#cityAuditBtn'); if (auditBtn) auditBtn.onclick = async () => { const r = await api('/api/city/audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); if (r && r.city) { cityState = r.city; threeCtrl?.syncFromState(cityState); renderAllPanels(); } };
    const vbScanBtn = $('#vbScanNowBtn'); if (vbScanBtn) vbScanBtn.onclick = async () => { vbScanBtn.textContent = '⏳ Abrindo...'; const r = await api('/api/viral-browser/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); if (r && r.snapshot) viralState = r.snapshot; await loadCityData(); };
    const vbToggleBtn = $('#vbToggleBtn'); if (vbToggleBtn) vbToggleBtn.onclick = async () => { const r = await api('/api/viral-browser/toggle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); if (r && r.browser) viralState = r.browser; renderAllPanels(); };
    const vbAddBtn = $('#vbAddBtn'); if (vbAddBtn) vbAddBtn.onclick = async () => { const handle = $('#vbHandleIn')?.value.trim(), url = $('#vbUrlIn')?.value.trim(); if (!url) return; const r = await api('/api/viral-browser/target', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle, url }) }); if (r && r.browser) viralState = r.browser; renderAllPanels(); };
    bar.querySelectorAll('[data-vbscan]').forEach(el => { el.onclick = async (ev) => { ev.preventDefault(); const r = await api('/api/viral-browser/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ targetId: el.dataset.vbscan }) }); if (r && r.snapshot) viralState = r.snapshot; await loadCityData(); }; });
  }

  async function boot3D() {
    const wrap = $('#empWrap'); if (!wrap) return;
    wrap.innerHTML = ''; wrap.style.position = 'relative';

    const THREE = await import('https://esm.sh/three@0.170.0');
    const { OrbitControls } = await import('https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js');
    const { GLTFLoader } = await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
    const { DRACOLoader } = await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/DRACOLoader.js');
    const { RGBELoader } = await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/RGBELoader.js');
    const { EffectComposer } = await import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js');
    const { RenderPass } = await import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js');
    const { UnrealBloomPass } = await import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js');
    const { OutputPass } = await import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/OutputPass.js');

    const w = wrap.clientWidth || 1040, h = wrap.clientHeight || 620;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1222);
    scene.fog = new THREE.FogExp2(0x0b1222, 0.0032);

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 520);
    camera.position.set(52, 40, 66);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.AgXToneMapping || THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    wrap.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.38, 0.55, 0.85);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.07;
    controls.target.set(0, 1.5, 0);
    controls.minDistance = 4; controls.maxDistance = 175;
    controls.maxPolarAngle = Math.PI * 0.47;

    if (window.KobaCityModes) {
      modeCtrl = window.KobaCityModes.attach({ THREE, scene, camera, controls, renderer, wrap, getWeather: () => cityState?.weather, isFireworks: () => (cityState?.fireworksUntil || 0) > Date.now() });
    }

    const labelLayer = document.createElement('div');
    labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
    wrap.appendChild(labelLayer);

    // === HDRI 360° POLY HAVEN ===
    const pmrem = new THREE.PMREMGenerator(renderer); pmrem.compileEquirectangularShader();
    const rgbeLoader = new RGBELoader(); const hdriCache = {}; let currentSky = null;
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.55); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff7ed, 1.9); sun.position.set(45, 62, 38); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -85; sun.shadow.camera.right = 85; sun.shadow.camera.top = 85; sun.shadow.camera.bottom = -85;
    scene.add(sun);

    function applySky(mode) {
      let m = mode || 'auto';
      if (m === 'auto') { const hr = new Date().getHours(); m = (hr >= 6 && hr < 16) ? 'day' : (hr >= 16 && hr < 19) ? 'sunset' : 'night'; }
      if (currentSky === m) return;
      currentSky = m;
      if (m === 'day') { scene.fog.color.setHex(0xa8d5ee); hemi.intensity = 0.72; sun.intensity = 2.1; sun.color.setHex(0xfffbeb); bloomPass.strength = 0.24; }
      else if (m === 'sunset') { scene.fog.color.setHex(0x4b2b48); hemi.intensity = 0.55; sun.intensity = 1.75; sun.color.setHex(0xfb923c); bloomPass.strength = 0.4; }
      else { scene.fog.color.setHex(0x0b1020); hemi.intensity = 0.36; sun.intensity = 0.55; sun.color.setHex(0x93c5fd); bloomPass.strength = 0.5; }
      if (hdriCache[m]) { scene.environment = hdriCache[m]; scene.background = hdriCache[m]; scene.backgroundBlurriness = 0.12; }
      else rgbeLoader.load(HDRI_URLS[m], (tex) => { const env = pmrem.fromEquirectangular(tex).texture; tex.dispose(); hdriCache[m] = env; if (currentSky === m) { scene.environment = env; scene.background = env; scene.backgroundBlurriness = 0.12; } });
    }

    function makeTex(kind) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      if (kind === 'asphalt_rough') {
        g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 32; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 24 + Math.random() * 55; const gr = g.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, '#101010'); gr.addColorStop(0.7, '#383838'); gr.addColorStop(1, 'rgba(200,200,200,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      } else if (kind === 'wood') { for (let i = 0; i < 16; i++) { g.fillStyle = ['#8c6239','#996d42','#7e5630'][i % 3]; g.fillRect(0, i * 32, 512, 32); } }
      else if (kind === 'checker') { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f8fafc' : '#cbd5e1'; g.fillRect(x * 64, y * 64, 64, 64); } }
      else if (kind === 'cafe') { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#fef3c7' : '#d97706'; g.fillRect(x * 64, y * 64, 64, 64); } }
      else if (kind === 'darkwood') { for (let i = 0; i < 16; i++) { g.fillStyle = ['#3b2416','#452b1b','#331e12'][i % 3]; g.fillRect(0, i * 32, 512, 32); } }
      else if (kind === 'marble') { g.fillStyle = '#e2e8f0'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(100,116,139,.35)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * 128 + 2, j * 128 + 2, 124, 124); }
      else if (kind === 'club') { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3b0764' : '#be185d'; g.fillRect(x * 64, y * 64, 64, 64); } }
      else { g.fillStyle = '#1e293b'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(56,189,248,.22)'; g.lineWidth = 2; g.strokeRect(8, 8, 240, 240); g.strokeRect(264, 264, 240, 240); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
    }

    // === TERRENO + PRAIA + OCEANO + ILHA PRIVADA VIP ===
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), new THREE.MeshStandardMaterial({ color: 0x1d4230, roughness: 0.94 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, -8); grass.receiveShadow = true; scene.add(grass);
    // Faixa de Areia (Praia Pública ao Sul!)
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(240, 16), new THREE.MeshStandardMaterial({ color: 0xe7c888, roughness: 0.92 }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0.02, 56); sand.receiveShadow = true; scene.add(sand);
    // Oceano Azul Reflexivo!
    const oceanMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.1, metalness: 0.18, clearcoat: 1.0, envMapIntensity: 2.4 });
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(320, 140), oceanMat);
    ocean.rotation.x = -Math.PI / 2; ocean.position.set(0, -0.08, 126); scene.add(ocean);

    // === 6 AVENIDAS COM ASFALTO MOLHADO PBR + SEMÁFOROS INTELIGENTES ===
    const wetRoadMat = new THREE.MeshPhysicalMaterial({ color: 0x161b26, roughness: 0.72, roughnessMap: makeTex('asphalt_rough'), metalness: 0.12, clearcoat: 0.92, clearcoatRoughness: 0.14, envMapIntensity: 1.8 });
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 });
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const addRoad = (x, z, rw, rd, horiz) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(rw + 1.6, 0.08, rd + 1.6), sideMat); sw.position.set(x, 0.04, z); sw.receiveShadow = true; scene.add(sw);
      const r = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.1, rd), wetRoadMat); r.position.set(x, 0.06, z); r.receiveShadow = true; scene.add(r);
      const len = horiz ? rw : rd;
      for (let i = -len / 2 + 3; i < len / 2 - 3; i += 4.2) { const d = new THREE.Mesh(new THREE.BoxGeometry(horiz ? 1.8 : 0.14, 0.02, horiz ? 0.14 : 1.8), dashMat); d.position.set(horiz ? x + i : x, 0.12, horiz ? z : z + i); scene.add(d); }
    };
    addRoad(0, -9.5, 140, 4.2, true); addRoad(0, 9.5, 140, 4.2, true); addRoad(0, -30, 140, 4.0, true); addRoad(0, 46, 140, 4.0, true);
    addRoad(-10.5, 0, 4.2, 102, false); addRoad(10.5, 0, 4.2, 102, false); addRoad(-26.5, 0, 3.8, 96, false); addRoad(26.5, 0, 3.8, 96, false);

    // Semáforos nos 4 cruzamentos principais (param as Ferraris de verdade no sinal vermelho!)
    const trafficLights = [];
    [[-10.5, -9.5], [10.5, -9.5], [-10.5, 9.5], [10.5, 9.5]].forEach(([sx, sz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x334155 })); pole.position.set(sx + 2.6, 2.1, sz + 2.6); scene.add(pole);
      const bulbMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.2, toneMapped: false });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), bulbMat); bulb.position.set(sx + 2.6, 4.2, sz + 2.6); scene.add(bulb);
      trafficLights.push({ x: sx, z: sz, mat: bulbMat });
    });

    // === TREM ELEVADO / MONOTRILHO PANORÂMICO ===
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 });
    const railBeam = new THREE.Mesh(new THREE.BoxGeometry(150, 0.65, 1.4), railMat); railBeam.position.set(0, 7.2, -9.5); scene.add(railBeam);
    for (let px = -65; px <= 65; px += 18) { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 7.2, 8), railMat); pil.position.set(px, 3.6, -9.5); scene.add(pil); }
    const train = new THREE.Group();
    const trBody = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.8, 1.8), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.2, clearcoat: 0.8 }));
    const trStripe = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.35, 1.84), new THREE.MeshStandardMaterial({ color: 0x5e6ad2, emissive: 0x5e6ad2, emissiveIntensity: 1.5, toneMapped: false }));
    train.add(trBody, trStripe); train.position.set(-50, 8.5, -9.5); scene.add(train);

    // === HELICÓPTERO EXECUTIVO SOBREVOANDO A METRÓPOLE ===
    const heli = new THREE.Group();
    const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.8, 6, 10), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.15, clearcoat: 1.0 })); hBody.rotation.z = Math.PI / 2; heli.add(hBody);
    const hRotor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.2), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })); hRotor.position.y = 0.95; heli.add(hRotor);
    heli.position.set(0, 26, 0); scene.add(heli);

    // === MEGATELÕES / OUTDOORS DIGITAIS EXIBINDO ANÚNCIOS REAIS DOS SEUS CLIENTES! ===
    const CLIENT_ADS = [
      { title: 'MÉTODO KOBA', sub: 'Mentoria & Estratégia High Ticket', bg: '#1e1b4b', accent: '#a3e635' },
      { title: 'Apex Commerce Demo', sub: 'Moda Feminina · Ofertas Ao Vivo', bg: '#3b0764', accent: '#f472b6' },
      { title: 'OBSTINATE MKT', sub: 'Escala Comercial & Tráfego Pago', bg: '#0c4a6e', accent: '#38bdf8' },
      { title: 'MARCELO MENDES', sub: "Alta Performance · LET'S GO! 👊", bg: '#451a03', accent: '#facc15' },
      { title: 'PRESTÍGIO CMA', sub: 'Excelência & Autoridade de Marca', bg: '#064e3b', accent: '#34d399' }
    ];
    function makeBillboardTex(ad) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
      g.fillStyle = ad.bg; g.fillRect(0, 0, 512, 256);
      g.strokeStyle = ad.accent; g.lineWidth = 8; g.strokeRect(10, 10, 492, 236);
      g.fillStyle = ad.accent; g.font = '800 48px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(ad.title, 256, 118);
      g.fillStyle = '#f8fafc'; g.font = '600 24px Inter, sans-serif'; g.fillText(ad.sub, 256, 174);
      return new THREE.CanvasTexture(c);
    }
    const billboardMats = [];
    [[-12, 10.5, 0], [12, 10.5, 0], [0, -11.5, Math.PI]].forEach(([bx, bz, ry], i) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.2, 8), railMat); post.position.set(bx, 3.1, bz); scene.add(post);
      const bMat = new THREE.MeshBasicMaterial({ map: makeBillboardTex(CLIENT_ADS[i % CLIENT_ADS.length]), toneMapped: false });
      const board = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.25), bMat); board.position.set(bx, 7.2, bz); board.rotation.y = ry; scene.add(board);
      billboardMats.push(bMat);
    });
    let adIdx = 0;
    setInterval(() => { adIdx++; billboardMats.forEach((m, i) => { m.map = makeBillboardTex(CLIENT_ADS[(adIdx + i) % CLIENT_ADS.length]); m.needsUpdate = true; }); }, 9000);

    // === ETIQUETAS DOS DISTRITOS ===
    const placeLabels = [];
    function addSignLabel(text, hex, x, y, z, camKey) {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;transform:translate(-50%,-100%);background:rgba(10,12,18,.9);border:1.5px solid ${hex};color:#f8fafc;padding:3px 9px;border-radius:8px;font:700 10px 'Inter',sans-serif;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.5);pointer-events:auto;cursor:pointer`;
      el.textContent = text; el.onclick = () => { modeCtrl?.setMode('orbit'); threeCtrl?.flyTo(camKey); };
      labelLayer.appendChild(el); placeLabels.push({ el, pos: new THREE.Vector3(x, y, z) });
    }

    const glassWallMat = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.15, clearcoat: 1.0, envMapIntensity: 2.0 });
    const glassTowerMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.2 });

    const wallColliders = [];
    function addCollider(cx, cz, hw, hd) {
      wallColliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
    }
    function resolveCollisions(pos, r = 0.52) {
      for (let i = 0; i < wallColliders.length; i++) {
        const b = wallColliders[i];
        const minX = b.minX - r, maxX = b.maxX + r, minZ = b.minZ - r, maxZ = b.maxZ + r;
        if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
          const dxL = pos.x - minX, dxR = maxX - pos.x, dzT = pos.z - minZ, dzB = maxZ - pos.z;
          const m = Math.min(dxL, dxR, dzT, dzB);
          if (m === dxL) pos.x = minX;
          else if (m === dxR) pos.x = maxX;
          else if (m === dzT) pos.z = minZ;
          else pos.z = maxZ;
        }
      }
    }

    function createOpenBuilding(x, z, bw, bd, floorTex, wallCol, accentHex, label, camKey) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.4, 0.22, bd + 1.4), sideMat); deck.position.y = 0.11; deck.receiveShadow = true; g.add(deck);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.14, bd), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.26, clearcoat: 0.45 })); floor.position.y = 0.25; floor.receiveShadow = true; g.add(floor);
      const wallMat = new THREE.MeshStandardMaterial({ color: wallCol, roughness: 0.58 });
      const backW = new THREE.Mesh(new THREE.BoxGeometry(bw, 2.7, 0.22), wallMat); backW.position.set(0, 1.6, -bd / 2); g.add(backW);
      const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, bd), wallMat); leftW.position.set(-bw / 2, 1.6, 0); g.add(leftW);
      const rightG = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, bd), glassWallMat); rightG.position.set(bw / 2, 1.2, 0); g.add(rightG);
      // Colisões reais das 3 paredes (frente aberta como porta de entrada!)
      addCollider(x, z - bd / 2, bw / 2 + 0.15, 0.28);
      addCollider(x - bw / 2, z, 0.28, bd / 2 + 0.15);
      addCollider(x + bw / 2, z, 0.22, bd / 2 + 0.15);
      // Decoração automática nas paredes (quadros, arandelas LED e prateleiras!)
      if (window.KobaCityArchViz && window.KobaCityArchViz.decorateWalls) {
        window.KobaCityArchViz.decorateWalls(THREE, g, bw, bd, accentHex);
      }
      const neonMat = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 1.65, toneMapped: false });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 0.2, 0.26), neonMat); b1.position.set(0, 3.05, -bd / 2); g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 0.2, 0.26), neonMat); b2.position.set(0, 3.05, bd / 2); g.add(b2);
      scene.add(g); addSignLabel(label, accentHex, x, 3.85, z - bd / 2 + 0.4, camKey);
      return g;
    }

    // === 20 DISTRITOS E ESTABELECIMENTOS (COM INTERIORES ARCHVIZ!) ===
    const hq = createOpenBuilding(0, 0, 15, 12, makeTex('wood'), 0x1e293b, '#7170ff', '🏢 TORRE KOBA HQ + ESTÚDIO', 'escritorio');
    const scrMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 1.2, toneMapped: false });
    [[-4.8, 1.8], [0, 2.4], [4.8, 1.8]].forEach(([dx, dz]) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.05), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); top.position.set(dx, 1.05, dz); hq.add(top);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.54, 0.06), scrMat); mon.position.set(dx, 1.46, dz - 0.28); hq.add(mon);
    });
    if (window.KobaCityArchViz) window.KobaCityArchViz.furnishKobaHQ(THREE, hq);

    const mallB = createOpenBuilding(0, -20, 15.5, 10, makeTex('marble'), 0x1e1b4b, '#e879f9', '🏬 KOBA MALL', 'shopping');
    const boutB = createOpenBuilding(-18.5, -18.5, 9.2, 8.2, makeTex('checker'), 0x3b0764, '#f472b6', '👔 BOUTIQUE SKINS', 'boutique');
    const cafeB = createOpenBuilding(18.5, -18.5, 9.2, 8.2, makeTex('cafe'), 0x451a03, '#f59e0b', '☕ CAFÉ ARTESANAL', 'cafe');
    const restB = createOpenBuilding(-18.5, 18.5, 9.6, 8.6, makeTex('darkwood'), 0x064e3b, '#10b981', '🍽️ RESTAURANTE FINE DINING', 'restaurante');
    const techB = createOpenBuilding(18.5, 18.5, 9.2, 8.2, makeTex('tech'), 0x0f172a, '#38bdf8', '🛋️ LOJA TECH', 'upgrades');
    const barB  = createOpenBuilding(-36, 0, 10.6, 11.4, makeTex('darkwood'), 0x431407, '#fb923c', '🍺 BAR & ROOFTOP', 'bar');
    const club  = createOpenBuilding(36, 0, 11.2, 11.4, makeTex('club'), 0x1e052e, '#f43f5e', '🪩 CLUB KOBA', 'balada');
    const clubL1 = new THREE.PointLight(0xf43f5e, 4, 22); clubL1.position.set(-2.5, 3.4, 0); club.add(clubL1);
    const clubL2 = new THREE.PointLight(0x38bdf8, 4, 22); clubL2.position.set(2.5, 3.4, 1); club.add(clubL2);
    const storeFx = window.KobaCityArchViz ? window.KobaCityArchViz.furnishStores(THREE, { bout: boutB, cafe: cafeB, rest: restB, club }) : { rays: [] };
    const showB = createOpenBuilding(0, 30, 16.5, 11.5, makeTex('tech'), 0x18181b, '#eab308', '🎤 ARENA SHOW', 'show');
    const cassB = createOpenBuilding(52, 0, 11, 11, makeTex('marble'), 0x451a03, '#facc15', '🎰 CASSINO VIP', 'cassino');
    const concB = createOpenBuilding(-52, 0, 11, 11, makeTex('tech'), 0x18181b, '#ef4444', '🏎️ CONCESSIONÁRIA', 'concessionaria');
    const acadB = createOpenBuilding(-36, -21, 10, 9, makeTex('tech'), 0x0e7490, '#06b6d4', '🏋️ ACADEMIA & SPA', 'academia');
    const bancB = createOpenBuilding(36, -21, 10.6, 9.4, makeTex('marble'), 0x1e293b, '#facc15', '🏦 BANCO & BOLSA', 'banco');
    if (window.KobaCityArchViz && window.KobaCityArchViz.furnishAllBuildings) {
      window.KobaCityArchViz.furnishAllBuildings(THREE, { mall: mallB, tech: techB, bar: barB, show: showB, cassino: cassB, conc: concB, acad: acadB, banco: bancB });
    }

    // Parque & Lago
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.2, 24), oceanMat); lake.position.set(0, 0.12, -41); scene.add(lake);
    addSignLabel('🌳 PARQUE & LAGO', '#22c55e', 0, 3.5, -41, 'parque');

    // Praia, Marina de Iates & Ilha Privada VIP!
    addSignLabel('🏖️ ORLA & PRAIA PÚBLICA', '#06b6d4', 0, 3.5, 56, 'praia');
    const pier = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.35, 22), new THREE.MeshStandardMaterial({ color: 0x78350f })); pier.position.set(30, 0.35, 68); scene.add(pier);
    const yachts = [];
    [[24, 70], [36, 72], [24, 78], [36, 78]].forEach(([yx, yz]) => {
      const y = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 6.2), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.15, clearcoat: 1.0 })); hull.position.y = 0.4; y.add(hull);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 3.0), glassTowerMat); deck.position.set(0, 1.0, -0.4); y.add(deck);
      y.position.set(yx, 0.1, yz); scene.add(y); yachts.push(y);
    });
    addSignLabel('⛵ MARINA DE IATES', '#38bdf8', 30, 4.0, 68, 'marina');

    // Ilha Privada VIP no Oceano!
    const island = new THREE.Mesh(new THREE.CylinderGeometry(13, 15.5, 1.4, 24), new THREE.MeshStandardMaterial({ color: 0xe7c888, roughness: 0.9 })); island.position.set(-30, 0.5, 88); scene.add(island);
    const vipVilla = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 8.2), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.2, clearcoat: 0.8 })); vipVilla.position.set(-30, 3.5, 88); scene.add(vipVilla);
    const vipPool = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.6, toneMapped: false })); vipPool.position.set(-30, 1.28, 94); scene.add(vipPool);
    addSignLabel('🏝️ ILHA PRIVADA VIP', '#c084fc', -30, 7.6, 88, 'ilha_vip');

    // Arranha-céus das 4 Classes com Shader de Janelas 3D com Paralaxe (Estilo GTA V / Spider-Man!)
    const popM = window.KobaCityArchViz ? window.KobaCityArchViz.createParallaxBuildingMaterial(THREE, 'pop') : new THREE.MeshStandardMaterial({ color: 0x475569 });
    const midM = window.KobaCityArchViz ? window.KobaCityArchViz.createParallaxBuildingMaterial(THREE, 'mid') : new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const vipM = window.KobaCityArchViz ? window.KobaCityArchViz.createParallaxBuildingMaterial(THREE, 'vip') : glassTowerMat;
    [[-46,-42,6.2],[-36,-44,5.4],[-54,-36,5.8]].forEach(([x,z,bh]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(6, bh, 6), popM); b.position.set(x, bh / 2, z); scene.add(b); addCollider(x, z, 3.2, 3.2); });
    addSignLabel('🥉 VILA POPULAR', '#94a3b8', -45, 8, -40, 'vila');
    [[44,-42,11.5],[54,-40,9.8],[42,-32,8.8]].forEach(([x,z,bh]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(6.6, bh, 6.6), midM); b.position.set(x, bh / 2, z); scene.add(b); addCollider(x, z, 3.5, 3.5); });
    addSignLabel('🥈 RESIDENCIAL MÉDIO', '#38bdf8', 48, 13.5, -38, 'residencial');
    [[34,34,21],[46,32,16.5]].forEach(([x,z,bh], idx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(8.6, bh, 8.6), vipM); b.position.set(x, bh / 2, z); scene.add(b); addCollider(x, z, 4.5, 4.5);
      if (idx === 0) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 3.8), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.8, toneMapped: false })); p.position.set(x, bh + 0.16, z); scene.add(p);
        if (window.KobaCityArchViz) window.KobaCityArchViz.enhanceVipTower(THREE, scene, x, z, bh);
      }
    });
    addSignLabel('💎 TORRES ELITE VIP', '#c084fc', 38, 23, 34, 'mansoes');

    // Árvores (mudam de cor com as 4 Estações!)
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
    const treeCoords = [];
    for (let i = -54; i <= 54; i += 14) treeCoords.push([i, -34], [i, 50]);
    const trInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.28, 1.8, 7), new THREE.MeshStandardMaterial({ color: 0x6b4423 }), treeCoords.length);
    const lfInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1.25, 10, 10), leafMat);
    const dummy = new THREE.Object3D();
    treeCoords.forEach(([tx, tz], i) => { dummy.position.set(tx, 0.9, tz); dummy.updateMatrix(); trInst.setMatrixAt(i, dummy.matrix); dummy.position.set(tx, 2.5, tz); dummy.updateMatrix(); lfInst.setMatrixAt(i, dummy.matrix); });
    scene.add(trInst, lfInst);

    // === CHUVA 3D + FOGOS DE ARTIFÍCIO 3D ===
    const rainCount = 3500, rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) { rainPos[i * 3] = (Math.random() - 0.5) * 140; rainPos[i * 3 + 1] = Math.random() * 55; rainPos[i * 3 + 2] = (Math.random() - 0.5) * 140; }
    const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainPts = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.35, transparent: true, opacity: 0.65 }));
    rainPts.visible = false; scene.add(rainPts);

    const fwCount = 240, fwPos = new Float32Array(fwCount * 3), fwCol = new Float32Array(fwCount * 3), fwVel = [];
    const fwColors = [new THREE.Color(0xfacc15), new THREE.Color(0xf43f5e), new THREE.Color(0x38bdf8), new THREE.Color(0xa3e635), new THREE.Color(0xc084fc)];
    function resetFirework() {
      const cx = (Math.random() - 0.5) * 40, cy = 22 + Math.random() * 14, cz = (Math.random() - 0.5) * 30;
      const col = fwColors[Math.floor(Math.random() * fwColors.length)];
      for (let i = 0; i < fwCount; i++) {
        fwPos[i * 3] = cx; fwPos[i * 3 + 1] = cy; fwPos[i * 3 + 2] = cz;
        fwCol[i * 3] = col.r; fwCol[i * 3 + 1] = col.g; fwCol[i * 3 + 2] = col.b;
        const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 5 + Math.random() * 11;
        fwVel[i] = [Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp];
      }
      fwGeo.attributes.position.needsUpdate = true; fwGeo.attributes.color.needsUpdate = true;
    }
    const fwGeo = new THREE.BufferGeometry(); fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3)); fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
    const fwPts = new THREE.Points(fwGeo, new THREE.PointsMaterial({ size: 0.7, vertexColors: true, transparent: true, opacity: 0.95, toneMapped: false }));
    fwPts.visible = false; scene.add(fwPts); resetFirework();
    let fwLife = 0;

    // === 14 FERRARIS 3D REALISTAS (PARANDO NO SINAL VERMELHO!) ===
    const cars = [], carPalette = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xf8fafc, 0xc084fc, 0xf97316];
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.44, 1.0), new THREE.MeshPhysicalMaterial({ color: carPalette[i % carPalette.length], roughness: 0.14, metalness: 0.65, clearcoat: 1.0 })); body.position.y = 0.42; cg.add(body);
      scene.add(cg);
      const lanes = [-9.5, 9.5, 46];
      cars.push({ group: cg, zLane: lanes[i % 3], dir: i % 2 ? 1 : -1, t: (i * 19) % 120 - 60, speed: 6.5 + (i % 4) * 1.4 });
    }
    const gltfLoader = new GLTFLoader();
    const draco = new DRACOLoader(); draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/'); gltfLoader.setDRACOLoader(draco);
    gltfLoader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/ferrari.glb', (fGltf) => {
      cars.forEach((c, idx) => {
        const fm = fGltf.scene.clone(true); fm.scale.setScalar(0.58); fm.rotation.y = Math.PI / 2;
        fm.traverse(o => { if (o.isMesh && o.name === 'body' && o.material) { o.material = o.material.clone(); o.material.color.setHex(carPalette[idx % carPalette.length]); } });
        c.group.clear(); c.group.add(fm);
      });
    });

    // === 115 PESSOAS 100% ÚNICAS (ZERO CLONES!) + SOMBRA DE CONTATO ===
    const agentMeshes = new Map(), clickables = [];
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false });
    const shadowGeo = new THREE.CircleGeometry(0.42, 12);

    function placeBounds(loc) {
      const m = {
        escritorio:{cx:0,cz:0,rx:6.2,rz:4.8}, shopping:{cx:0,cz:-20,rx:6.5,rz:3.8}, boutique:{cx:-18.5,cz:-18.5,rx:3.6,rz:3},
        cafe:{cx:18.5,cz:-18.5,rx:3.6,rz:3}, restaurante:{cx:-18.5,cz:18.5,rx:3.8,rz:3.2}, upgrades:{cx:18.5,cz:18.5,rx:3.6,rz:3},
        bar:{cx:-36,cz:0,rx:4.2,rz:4.4}, balada:{cx:36,cz:0,rx:4.4,rz:4.4}, show:{cx:0,cz:30,rx:6.8,rz:4.2},
        cassino:{cx:52,cz:0,rx:4.4,rz:4.2}, concessionaria:{cx:-52,cz:0,rx:4.4,rz:4.2},
        praia:{cx:0,cz:56,rx:28,rz:5.5}, marina:{cx:30,cz:66,rx:4,rz:7}, ilha_vip:{cx:-30,cz:88,rx:8.5,rz:8.5},
        parque:{cx:0,cz:-41,rx:14,rz:6.5}, academia:{cx:-36,cz:-21,rx:3.8,rz:3.4}, banco:{cx:36,cz:-21,rx:4.2,rz:3.6},
        vila:{cx:-45,cz:-38,rx:9,rz:7}, residencial:{cx:48,cz:-36,rx:9,rz:7}, mansoes:{cx:38,cz:26,rx:9,rz:6}
      };
      return m[loc] || m.escritorio;
    }
    function pickRoamPoint(loc) { const b = placeBounds(loc); return new THREE.Vector3(b.cx + (Math.random() * 2 - 1) * b.rx, loc === 'ilha_vip' ? 1.25 : 0.32, b.cz + (Math.random() * 2 - 1) * b.rz); }

    function createUniqueHuman(agent, idx) {
      const built = window.KobaCityHumans
        ? window.KobaCityHumans.createHuman(THREE, agent, idx, clickables, shadowGeo, shadowMat)
        : null;
      if (built) {
        const startPos = pickRoamPoint(agent.location);
        built.group.position.copy(startPos);
        scene.add(built.group);
        let tag = null;
        if (!agent.isCitizen) {
          tag = document.createElement('div');
          tag.style.cssText = 'position:absolute;transform:translate(-50%,-100%);background:rgba(10,12,18,.9);border:1px solid rgba(255,255,255,.18);color:#f8fafc;padding:2px 7px;border-radius:99px;font:700 9.5px system-ui;white-space:nowrap;pointer-events:none';
          labelLayer.appendChild(tag);
        }
        return { id: agent.id, idx, location: agent.location, tag, ...built, target: pickRoamPoint(agent.location), waitTimer: Math.random() * 2, phase: Math.random() * 6 };
      }
      const g = new THREE.Group();
      const ap = agent.appearance || {};
      const isFem = agent.gender === 'female';
      const suitMat = new THREE.MeshStandardMaterial({ color: ap.suitColor || agent.outfitStyle?.suitColor || '#1e293b', roughness: 0.45 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: ap.shirtColor || '#f8fafc', roughness: 0.55 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: ap.pantsColor || '#0f172a', roughness: 0.65 });
      const skinMat = new THREE.MeshStandardMaterial({ color: ap.skinTone || '#f3c69f', roughness: 0.55 });
      const hairMat = new THREE.MeshStandardMaterial({ color: ap.hairColor || '#1c1917', roughness: 0.72 });

      // Sombra de contato real no chão sob os pés!
      const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);

      const legL = new THREE.Group(); legL.position.set(-0.13, 0.72, 0);
      const lLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 5, 8), pantsMat); lLM.position.y = -0.32; legL.add(lLM); g.add(legL);
      const legR = new THREE.Group(); legR.position.set(0.13, 0.72, 0);
      const lRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 5, 8), pantsMat); lRM.position.y = -0.32; legR.add(lRM); g.add(legR);

      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * (ap.width || 1), 0.42, 6, 10), suitMat); torso.scale.set(1.12, 1, 0.74); torso.position.y = 1.08; g.add(torso);
      const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.44, 8), shirtMat); shirt.position.set(0, 1.15, 0.13); g.add(shirt);

      const armL = new THREE.Group(); armL.position.set(-0.32 * (ap.width || 1), 1.32, 0);
      const aLM = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 4, 8), suitMat); aLM.position.y = -0.22; armL.add(aLM); g.add(armL);
      const armR = new THREE.Group(); armR.position.set(0.32 * (ap.width || 1), 1.32, 0);
      const aRM = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 4, 8), suitMat); aRM.position.y = -0.22; armR.add(aRM); g.add(armR);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat); head.position.y = 1.7; g.add(head);
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat); hairCap.position.y = 1.74; g.add(hairCap);
      if (isFem && ap.hairStyle === 'long') { const bh = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.28, 4, 8), hairMat); bh.position.set(0, 1.56, -0.14); g.add(bh); }
      else if (isFem && ap.hairStyle === 'bun') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), hairMat); bn.position.set(0, 1.98, -0.1); g.add(bn); }

      if (ap.hasBag) { const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.16), new THREE.MeshStandardMaterial({ color: 0x0f172a })); bag.position.set(0, 1.12, -0.22); g.add(bag); }
      if (ap.hasGlasses || agent.skin?.accessory === 'acc_glasses') { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.08), new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.9 })); gl.position.set(0, 1.72, 0.22); g.add(gl); }
      if (ap.hasCap || agent.skin?.accessory === 'acc_cap') { const cp = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: agent.hex || '#5e6ad2' })); cp.position.y = 1.8; g.add(cp); }

      const aura = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 8, 20), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 2.0, toneMapped: false }));
      aura.rotation.x = Math.PI / 2; aura.position.y = 0.08; aura.visible = !!agent.skin?.aura; g.add(aura);

      g.scale.set(1, ap.height || 1, 1);
      const startPos = pickRoamPoint(agent.location); g.position.copy(startPos);
      g.traverse(o => { if (o.isMesh) { o.userData.agentId = agent.id; clickables.push(o); } });
      scene.add(g);

      let tag = null;
      if (!agent.isCitizen) {
        tag = document.createElement('div');
        tag.style.cssText = 'position:absolute;transform:translate(-50%,-100%);background:rgba(10,12,18,.9);border:1px solid rgba(255,255,255,.18);color:#f8fafc;padding:2px 7px;border-radius:99px;font:700 9.5px system-ui;white-space:nowrap;pointer-events:none';
        labelLayer.appendChild(tag);
      }
      return { id: agent.id, idx, location: agent.location, group: g, tag, suitMat, legL, legR, armL, armR, aura, target: pickRoamPoint(agent.location), waitTimer: Math.random() * 2, phase: Math.random() * 6 };
    }

    function syncFromState(st) {
      if (!st) return;
      applySky(st.timeMode);
      rainPts.visible = st.weather === 'rain';
      // Cor das folhas muda conforme a Estação do Ano!
      const seasonCols = { verao: 0x22c55e, outono: 0xd97706, inverno: 0xe2e8f0, primavera: 0xf472b6 };
      leafMat.color.setHex(seasonCols[st.season] || 0x22c55e);

      (st.agents || []).forEach((ag, idx) => {
        let entry = agentMeshes.get(ag.id);
        if (!entry) { entry = createUniqueHuman(ag, idx); entry.agent = ag; agentMeshes.set(ag.id, entry); }
        else entry.agent = ag;
        if (ag.appearance?.suitColor) entry.suitMat.color.set(ag.appearance.suitColor);
        entry.aura.visible = !!ag.skin?.aura;
        if (entry.location !== ag.location) { entry.location = ag.location; entry.target.copy(pickRoamPoint(ag.location)); }
        if (entry.tag) {
          const sc = ag.socialClass || { badge: '🥈' };
          entry.tag.innerHTML = `<span style="color:${ag.hex}">●</span> ${esc(ag.name.split(' ')[0])} ${esc(sc.badge)} <span style="color:#fcd34d">${ag.kc} KC</span>`;
        }
      });
      if (window.KobaCityHumans && window.KobaCityHumans.upgradeWithRocketbox && agentMeshes.size > 0) {
        window.KobaCityHumans.upgradeWithRocketbox(THREE, gltfLoader, Object.fromEntries(agentMeshes), clickables);
      }
    }

    let camGoalPos = null, camGoalTarget = null;
    function flyTo(key) { const p = PLACES[key] || PLACES.cidade; camGoalPos = new THREE.Vector3(...p.cam); camGoalTarget = new THREE.Vector3(...p.target); }
    function focusAgent(id) { const e = agentMeshes.get(id); if (!e) return; modeCtrl?.setMode('orbit'); camGoalTarget = e.group.position.clone().add(new THREE.Vector3(0, 1.3, 0)); camGoalPos = e.group.position.clone().add(new THREE.Vector3(4.8, 5.0, 5.8)); }

    const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('click', (ev) => {
      if (modeCtrl && modeCtrl.getMode() !== 'orbit') return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length && hits[0].object.userData.agentId) { selAgentId = hits[0].object.userData.agentId; focusAgent(selAgentId); renderAllPanels(); }
    });
    renderer.domElement.addEventListener('pointerdown', () => { camGoalPos = null; camGoalTarget = null; });

    threeCtrl = { syncFromState, focusAgent, flyTo };
    if (cityState) syncFromState(cityState); else applySky('auto');

    const tmpV = new THREE.Vector3(); let lastT = performance.now();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;

      if (modeCtrl) modeCtrl.update(dt, now);
      if (camGoalPos && camGoalTarget && (!modeCtrl || modeCtrl.getMode() === 'orbit')) {
        camera.position.lerp(camGoalPos, 0.08); controls.target.lerp(camGoalTarget, 0.08);
        if (camera.position.distanceTo(camGoalPos) < 0.2) { camGoalPos = null; camGoalTarget = null; }
      }

      // Ciclo dos Semáforos (Verde 6s -> Amarelo 1.5s -> Vermelho 4.5s)
      const sigCycle = (now / 1000) % 12;
      const isRed = sigCycle > 7.5;
      const sigCol = sigCycle < 6 ? 0x22c55e : sigCycle < 7.5 ? 0xfacc15 : 0xef4444;
      trafficLights.forEach(tl => { tl.mat.color.setHex(sigCol); tl.mat.emissive.setHex(sigCol); });

      // Trem Elevado + Helicóptero + Iates balançando na água
      train.position.x += dt * 16; if (train.position.x > 74) train.position.x = -74;
      hRotor.rotation.y += dt * 28;
      heli.position.x = Math.cos(now * 0.00035) * 46; heli.position.z = Math.sin(now * 0.00035) * 46 + 22; heli.rotation.y = -now * 0.00035;
      yachts.forEach((y, i) => { y.position.y = 0.1 + Math.sin(now * 0.002 + i) * 0.12; });

      // Chuva 3D caindo
      if (rainPts.visible) {
        const arr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) { arr[i * 3 + 1] -= dt * 42; if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 55; }
        rainGeo.attributes.position.needsUpdate = true;
      }

      // Fogos de Artifício 3D
      const fwActive = (cityState?.fireworksUntil || 0) > Date.now();
      fwPts.visible = fwActive;
      if (fwActive) {
        fwLife += dt;
        const arr = fwGeo.attributes.position.array;
        for (let i = 0; i < fwCount; i++) { arr[i * 3] += fwVel[i][0] * dt; arr[i * 3 + 1] += fwVel[i][1] * dt; arr[i * 3 + 2] += fwVel[i][2] * dt; fwVel[i][1] -= 9.5 * dt; }
        fwGeo.attributes.position.needsUpdate = true;
        if (fwLife > 2.2) { fwLife = 0; resetFirework(); }
      }

      clubL1.intensity = 2.6 + Math.sin(now * 0.012) * 1.9;
      clubL2.intensity = 2.6 + Math.cos(now * 0.015) * 1.9;
      if (storeFx && storeFx.rays) storeFx.rays.forEach((r, i) => { r.rotation.z = Math.sin(now * 0.002 + i * 2) * 0.35; r.rotation.x = Math.cos(now * 0.0018 + i) * 0.25; });

      // Ferraris respeitando sinal vermelho nos cruzamentos!
      cars.forEach(c => {
        const nearCross = isRed && (c.zLane === -9.5 || c.zLane === 9.5) && (Math.abs(c.t - (-14.5)) < 2.2 || Math.abs(c.t - 14.5) < 2.2);
        if (!nearCross) { c.t += dt * c.speed * c.dir; if (c.t > 66) c.t = -66; if (c.t < -66) c.t = 66; }
        c.group.position.set(c.t, 0.08, c.zLane + (c.dir > 0 ? 0.75 : -0.75));
        c.group.rotation.y = c.dir > 0 ? 0 : Math.PI;
      });

      // 115 Habitantes Únicos andando e dançando!
      agentMeshes.forEach(entry => {
        const pos = entry.group.position;
        const dist = pos.distanceTo(entry.target);
        const baseY = entry.location === 'ilha_vip' ? 1.25 : 0.32;
        if (dist > 0.18) {
          const dir = entry.target.clone().sub(pos).normalize();
          pos.addScaledVector(dir, Math.min(dist, dt * 4.0));
          resolveCollisions(pos, 0.52);
          entry.group.rotation.y = Math.atan2(dir.x, dir.z);
          entry.phase += dt * 11;
          const sw = Math.sin(entry.phase) * 0.45;
          if (!entry.isRocketbox) {
            entry.legL.rotation.x = sw; entry.legR.rotation.x = -sw;
            entry.armL.rotation.x = -sw * 0.7; entry.armR.rotation.x = sw * 0.7;
            pos.y = baseY;
          } else {
            pos.y = baseY + Math.abs(Math.sin(entry.phase)) * 0.045;
          }
        } else {
          entry.waitTimer -= dt;
          if (entry.location === 'balada' || entry.location === 'show') {
            entry.phase += dt * 12; pos.y = baseY + Math.abs(Math.sin(entry.phase)) * 0.14;
            entry.armL.rotation.x = -2.1 + Math.sin(entry.phase) * 0.5; entry.armR.rotation.x = -2.1 + Math.cos(entry.phase) * 0.5;
            entry.group.rotation.y += dt * 1.2;
          } else { entry.legL.rotation.x *= 0.85; entry.legR.rotation.x *= 0.85; pos.y = baseY; }
          if (entry.waitTimer <= 0) { entry.target.copy(pickRoamPoint(entry.location)); entry.waitTimer = 1.4 + Math.random() * 2.8; }
        }
        if (entry.aura.visible) entry.aura.rotation.z += dt * 2.4;
        if (window.KobaCityHumans) window.KobaCityHumans.updateFaceLife(entry, dt, camera.position);
        if (entry.tag) {
          tmpV.set(pos.x, pos.y + 2.25, pos.z).project(camera);
          if (tmpV.z < 1) { entry.tag.style.display = 'block'; entry.tag.style.left = ((tmpV.x * 0.5 + 0.5) * renderer.domElement.clientWidth) + 'px'; entry.tag.style.top = ((-tmpV.y * 0.5 + 0.5) * renderer.domElement.clientHeight) + 'px'; }
          else entry.tag.style.display = 'none';
        }
      });

      placeLabels.forEach(p => {
        tmpV.copy(p.pos).project(camera);
        if (tmpV.z < 1) { p.el.style.display = 'block'; p.el.style.left = ((tmpV.x * 0.5 + 0.5) * renderer.domElement.clientWidth) + 'px'; p.el.style.top = ((-tmpV.y * 0.5 + 0.5) * renderer.domElement.clientHeight) + 'px'; }
        else p.el.style.display = 'none';
      });

      if (!modeCtrl || modeCtrl.getMode() === 'orbit') controls.update();
      if (bloomEnabled) composer.render(); else renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);

    window.addEventListener('resize', () => {
      const nw = wrap.clientWidth || 1000, nh = wrap.clientHeight || 620;
      camera.aspect = nw / nh; camera.updateProjectionMatrix();
      renderer.setSize(nw, nh); composer.setSize(nw, nh);
    });
  }

  function start() { if (started) return; started = true; loadCityData(); boot3D(); setInterval(loadCityData, 7000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

