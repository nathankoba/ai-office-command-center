// Koba HQ — Workspace ClickUp Edition (Lista agrupada por status, Quadro Kanban arrastável,
// Calendário, Gaveta lateral de detalhes da tarefa e Pastas clicáveis de Clientes na sidebar).
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const STATUSES = [
    { key: 'todo', label: 'A FAZER', color: '#64748b' },
    { key: 'doing', label: 'EM ANDAMENTO', color: '#7b68ee' },
    { key: 'review', label: 'REVISÃO', color: '#f59e0b' },
    { key: 'done', label: 'CONCLUÍDO', color: '#22c55e' }
  ];
  const PRIOS = {
    urgente: { label: 'Urgente', color: '#ef4444', flag: '🚩' },
    alta: { label: 'Alta', color: '#f59e0b', flag: '🟧' },
    normal: { label: 'Normal', color: '#38bdf8', flag: '🟦' },
    baixa: { label: 'Baixa', color: '#64748b', flag: '⬜' }
  };

  let viewMode = 'list'; // list | board | cal
  let filterClient = '';
  let openTaskId = null;
  let dragTaskId = null;

  function getS() { return window.KOBA_STATE || {}; }
  function persist(msg) {
    if (msg && window.kobaLog) window.kobaLog('📌 ClickUp: ' + msg);
    if (window.kobaSave) window.kobaSave();
    renderWorkspace();
    renderClientFolders();
  }

  function ensureTasks() {
    const S = getS();
    if (!S.cuTasks || !S.cuTasks.length) {
      S.cuTasks = [
        { id: 't1', title: 'Validar vídeo teste HyperFrames #99 (Voz Clonada + Trilha + SFX + B-Roll)', status: 'review', prio: 'urgente', assignee: 'Nathan Koba', client: 'Koba HQ', due: new Date().toISOString().slice(0, 10), desc: 'Assistir ao novo vídeo #99 na Fábrica e aprovar o padrão HyperFrames para substituir o motor antigo.', checks: [{ t: 'Conferir voz clonada RTX 4060', d: false }, { t: 'Conferir trilha e SFX nas transições', d: false }, { t: 'Aprovar padrão visual B-Roll + Motion', d: false }], comments: [] },
        { id: 't2', title: 'Aprovar pauta de Reels e legendas SEO Local (Itaquera)', status: 'doing', prio: 'alta', assignee: 'Social Media IA', client: 'Prestígio CMA (@prestigiocma)', due: new Date().toISOString().slice(0, 10), desc: 'Manter constância de Reels criativos e legendas otimizadas para Google.', checks: [{ t: 'Definir 3 headlines fortes', d: true }, { t: 'Agendar postagens da semana', d: false }], comments: [] },
        { id: 't3', title: 'Conciliar vendas Nuvemshop × Meta Ads × Google Ads', status: 'todo', prio: 'alta', assignee: 'Analista Ops IA', client: 'Apex Commerce Demo', due: new Date().toISOString().slice(0, 10), desc: 'Subir CSVs atualizados na aba Conciliação e fechar repasse 50/50.', checks: [], comments: [] },
        { id: 't4', title: 'Revisar roteiros semanais (encerrar com LET\'S GO! 👊)', status: 'doing', prio: 'normal', assignee: 'Roteirista IA', client: 'Marcelo Mendes', due: new Date(Date.now() + 86400000).toISOString().slice(0, 10), desc: 'Sem usar CHAMPS no bordão final.', checks: [], comments: [] },
        { id: 't5', title: 'Padronizar identidade visual modelos 1 a 7 (LinkedIn + Eventos)', status: 'todo', prio: 'normal', assignee: 'Designer IA', client: 'Carolina Viagens', due: new Date(Date.now() + 172800000).toISOString().slice(0, 10), desc: 'Alinhar criativos corporativos com Tadeu.', checks: [], comments: [] },
        { id: 't6', title: 'Conectar chave gratuita Gemini no JARVIS IA', status: 'done', prio: 'normal', assignee: 'Nathan Koba', client: 'Koba HQ', due: new Date().toISOString().slice(0, 10), desc: 'JARVIS rodando com auto-descoberta de modelo Gemini.', checks: [{ t: 'Chave salva e respondendo', d: true }], comments: [] }
      ];
    }
    return S.cuTasks;
  }

  function renderClientFolders() {
    const wrap = $('#cuClientFolders');
    if (!wrap) return;
    const S = getS();
    const list = S.obstinate || [];
    wrap.innerHTML = list.map(c => {
      const active = filterClient === c.nome;
      const dotCol = c.status === 'critico' ? '#ef4444' : c.status === 'atencao' ? '#f59e0b' : '#22c55e';
      return `<button class="cu-item ${active ? 'on' : ''}" data-cu-cli="${esc(c.nome)}" style="padding-left:22px;font-size:12px">
        <span style="width:7px;height:7px;border-radius:50%;background:${dotCol};flex-shrink:0"></span>
        <span class="cu-lb">${esc(c.nome)}</span>
      </button>`;
    }).join('');
    wrap.querySelectorAll('[data-cu-cli]').forEach(b => b.onclick = () => {
      filterClient = (filterClient === b.dataset.cuCli) ? '' : b.dataset.cuCli;
      if (window.kobaGo) window.kobaGo('clickup');
      renderWorkspace();
      renderClientFolders();
    });
  }

  function renderWorkspace() {
    const box = $('#mod-clickup');
    if (!box) return;
    const S = getS();
    const all = ensureTasks();
    const clients = ['Koba HQ', ...(S.obstinate || []).map(c => c.nome)];
    const tasks = filterClient ? all.filter(t => t.client === filterClient) : all;

    let body = '';

    // 1. VISÃO LISTA (ClickUp agrupada por status colorido)
    if (viewMode === 'list') {
      body = STATUSES.map(st => {
        const grp = tasks.filter(t => t.status === st.key);
        return `
          <div class="card" style="margin-bottom:12px;padding:0;overflow:hidden">
            <div class="row" style="justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--bd);background:var(--card2)">
              <div class="row">
                <span style="background:${st.color};color:#fff;font-size:11px;font-weight:800;padding:3px 10px;border-radius:6px;letter-spacing:.04em">${st.label}</span>
                <span class="mut sm">${grp.length} tarefa(s)</span>
              </div>
              <button class="g sm" data-cu-quick-add="${st.key}">+ Nova tarefa</button>
            </div>
            <div>
              ${grp.length ? grp.map(t => {
                const pr = PRIOS[t.prio] || PRIOS.normal;
                return `<div class="row" data-cu-open="${t.id}" style="padding:10px 14px;border-bottom:1px solid var(--bd);cursor:pointer;justify-content:space-between">
                  <div class="row" style="flex:1;min-width:200px">
                    <span style="width:10px;height:10px;border-radius:3px;background:${st.color};flex-shrink:0"></span>
                    <b style="font-size:13px">${esc(t.title)}</b>
                    <span class="chip" style="font-size:11px">${esc(t.client)}</span>
                  </div>
                  <div class="row" style="gap:10px">
                    <span class="mut sm">👤 ${esc(t.assignee)}</span>
                    <span class="sm" style="color:${pr.color}">${pr.flag} ${pr.label}</span>
                    <span class="mut sm">📅 ${esc(t.due || '—')}</span>
                  </div>
                </div>`;
              }).join('') : `<div class="mut sm" style="padding:12px 14px">Nenhuma tarefa nesta etapa.</div>`}
            </div>
          </div>`;
      }).join('');
    }

    // 2. VISÃO QUADRO (KANBAN COM ARRASTAR E SOLTAR)
    if (viewMode === 'board') {
      body = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;align-items:start">
        ${STATUSES.map(st => {
          const grp = tasks.filter(t => t.status === st.key);
          return `<div class="card" data-cu-col="${st.key}" style="padding:10px;border-top:3px solid ${st.color};min-height:360px">
            <div class="row" style="justify-content:space-between;margin-bottom:10px">
              <span style="font-size:11px;font-weight:800;color:${st.color};letter-spacing:.05em">${st.label} (${grp.length})</span>
              <button class="g sm" data-cu-quick-add="${st.key}" style="padding:2px 8px">+</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${grp.map(t => {
                const pr = PRIOS[t.prio] || PRIOS.normal;
                return `<div draggable="true" data-cu-drag="${t.id}" data-cu-open="${t.id}" style="background:var(--card2);border:1px solid var(--bd);border-radius:10px;padding:11px;cursor:grab">
                  <div class="sm" style="color:var(--pri);font-weight:600;margin-bottom:4px">${esc(t.client)}</div>
                  <div style="font-weight:600;font-size:13px;margin-bottom:8px">${esc(t.title)}</div>
                  <div class="row" style="justify-content:space-between">
                    <span class="mut sm">👤 ${esc(t.assignee)}</span>
                    <span class="sm" style="color:${pr.color}">${pr.flag}</span>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>`;
    }

    // 3. VISÃO CALENDÁRIO
    if (viewMode === 'cal') {
      const byDate = {};
      tasks.forEach(t => { const d = t.due || 'Sem data'; (byDate[d] = byDate[d] || []).push(t); });
      const dates = Object.keys(byDate).sort();
      body = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
        ${dates.map(d => `<div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:8px"><b>📅 ${esc(d)}</b><span class="mut sm">${byDate[d].length} item(ns)</span></div>
          ${byDate[d].map(t => {
            const st = STATUSES.find(s => s.key === t.status) || STATUSES[0];
            return `<div data-cu-open="${t.id}" style="padding:8px;border-left:3px solid ${st.color};background:var(--card2);border-radius:6px;margin-bottom:6px;cursor:pointer">
              <div style="font-size:13px;font-weight:600">${esc(t.title)}</div>
              <div class="mut sm">${esc(t.client)} · ${esc(t.assignee)}</div>
            </div>`;
          }).join('')}
        </div>`).join('') || '<div class="card mut">Nenhuma entrega agendada.</div>'}
      </div>`;
    }

    // GAVETA LATERAL DE DETALHES DA TAREFA (ClickUp)
    const curTask = openTaskId ? all.find(t => t.id === openTaskId) : null;
    const drawer = curTask ? `
      <div id="cuDrawer" style="position:fixed;right:0;top:0;bottom:0;width:420px;max-width:95vw;background:var(--side);border-left:1px solid var(--bd);z-index:45;padding:18px;overflow:auto;box-shadow:-16px 0 50px rgba(0,0,0,.55)">
        <div class="row" style="justify-content:space-between;margin-bottom:12px">
          <span class="chip">${esc(curTask.client)}</span>
          <button class="g sm" id="cuDrClose">✕ Fechar</button>
        </div>
        <input id="cuDrTitle" value="${esc(curTask.title)}" style="width:100%;font-size:16px;font-weight:700;margin-bottom:12px">
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
          <div><div class="mut sm">Status</div><select id="cuDrStatus" style="width:100%">${STATUSES.map(s => `<option value="${s.key}" ${curTask.status === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
          <div><div class="mut sm">Prioridade</div><select id="cuDrPrio" style="width:100%">${Object.entries(PRIOS).map(([k, v]) => `<option value="${k}" ${curTask.prio === k ? 'selected' : ''}>${v.flag} ${v.label}</option>`).join('')}</select></div>
          <div><div class="mut sm">Responsável</div><input id="cuDrAss" value="${esc(curTask.assignee)}" style="width:100%"></div>
          <div><div class="mut sm">Prazo</div><input id="cuDrDue" type="date" value="${esc(curTask.due || '')}" style="width:100%"></div>
        </div>
        <div class="mut sm" style="margin-bottom:4px">Cliente / Espaço</div>
        <select id="cuDrCli" style="width:100%;margin-bottom:12px">${clients.map(c => `<option ${curTask.client === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        <div class="mut sm" style="margin-bottom:4px">Descrição</div>
        <textarea id="cuDrDesc" rows="3" style="width:100%;background:var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:8px;margin-bottom:12px">${esc(curTask.desc || '')}</textarea>
        <div class="mut sm" style="margin-bottom:6px">Checklist (${(curTask.checks || []).filter(c => c.d).length}/${(curTask.checks || []).length})</div>
        <div style="margin-bottom:10px">
          ${(curTask.checks || []).map((ck, i) => `<div class="check"><input type="checkbox" data-ck="${i}" ${ck.d ? 'checked' : ''}><span class="${ck.d ? 'done' : ''}">${esc(ck.t)}</span></div>`).join('')}
          <div class="row" style="margin-top:6px"><input id="cuCkIn" placeholder="+ Novo item do checklist..." style="flex:1"><button class="g sm" id="cuCkAdd">+</button></div>
        </div>
        <div class="row" style="justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--bd)">
          <button class="g sm" id="cuDrDel" style="color:#fca5a5">Excluir tarefa</button>
          <button class="b sm" id="cuDrSave">Salvar alterações</button>
        </div>
      </div>` : '';

    box.innerHTML = `
      <div class="card" style="margin-bottom:14px;padding:10px 14px">
        <div class="row" style="justify-content:space-between">
          <div class="row">
            <button class="${viewMode === 'list' ? 'b' : 'g'} sm" data-cu-view="list">📋 Lista</button>
            <button class="${viewMode === 'board' ? 'b' : 'g'} sm" data-cu-view="board">🗂️ Quadro (Kanban)</button>
            <button class="${viewMode === 'cal' ? 'b' : 'g'} sm" data-cu-view="cal">📅 Calendário</button>
            <button class="g sm" onclick="if(window.kobaGo)window.kobaGo('fabrica')">🏢 Empresa 3D</button>
          </div>
          <div class="row">
            <select id="cuFilterCli" class="sm">
              <option value="">Todos os Espaços / Clientes (${all.length})</option>
              ${clients.map(c => `<option value="${esc(c)}" ${filterClient === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <button class="b sm" data-cu-quick-add="todo">+ Nova Tarefa</button>
          </div>
        </div>
      </div>
      ${body}
      ${drawer}
    `;

    box.querySelectorAll('[data-cu-view]').forEach(b => b.onclick = () => { viewMode = b.dataset.cuView; renderWorkspace(); });
    if ($('#cuFilterCli')) $('#cuFilterCli').onchange = e => { filterClient = e.target.value; renderWorkspace(); renderClientFolders(); };
    box.querySelectorAll('[data-cu-quick-add]').forEach(b => b.onclick = () => {
      const title = prompt('Título da nova tarefa:');
      if (!title || !title.trim()) return;
      all.unshift({
        id: 't' + Date.now(), title: title.trim(), status: b.dataset.cuQuickAdd || 'todo',
        prio: 'normal', assignee: 'Nathan Koba', client: filterClient || 'Koba HQ',
        due: new Date().toISOString().slice(0, 10), desc: '', checks: [], comments: []
      });
      persist('Nova tarefa criada: ' + title.trim());
    });
    box.querySelectorAll('[data-cu-open]').forEach(el => el.onclick = () => { openTaskId = el.dataset.cuOpen; renderWorkspace(); });
    box.querySelectorAll('[data-cu-drag]').forEach(el => {
      el.ondragstart = () => { dragTaskId = el.dataset.cuDrag; };
    });
    box.querySelectorAll('[data-cu-col]').forEach(col => {
      col.ondragover = e => e.preventDefault();
      col.ondrop = e => {
        e.preventDefault();
        const t = all.find(x => x.id === dragTaskId);
        if (t && t.status !== col.dataset.cuCol) {
          t.status = col.dataset.cuCol;
          persist(`Tarefa "${t.title}" movida para ${col.dataset.cuCol}`);
        }
      };
    });

    if (curTask) {
      $('#cuDrClose').onclick = () => { openTaskId = null; renderWorkspace(); };
      $('#cuDrSave').onclick = () => {
        curTask.title = $('#cuDrTitle').value.trim() || curTask.title;
        curTask.status = $('#cuDrStatus').value;
        curTask.prio = $('#cuDrPrio').value;
        curTask.assignee = $('#cuDrAss').value.trim() || 'Nathan Koba';
        curTask.due = $('#cuDrDue').value;
        curTask.client = $('#cuDrCli').value;
        curTask.desc = $('#cuDrDesc').value;
        openTaskId = null;
        persist('Tarefa atualizada: ' + curTask.title);
      };
      $('#cuDrDel').onclick = () => {
        const idx = all.findIndex(x => x.id === curTask.id);
        if (idx >= 0) all.splice(idx, 1);
        openTaskId = null;
        persist('Tarefa excluída.');
      };
      box.querySelectorAll('[data-ck]').forEach(ck => ck.onchange = () => {
        curTask.checks[+ck.dataset.ck].d = ck.checked;
        persist('Checklist atualizado.');
      });
      $('#cuCkAdd').onclick = () => {
        const v = $('#cuCkIn').value.trim(); if (!v) return;
        curTask.checks = curTask.checks || [];
        curTask.checks.push({ t: v, d: false });
        persist('Item adicionado ao checklist.');
      };
    }
  }

  window.KOBA_CLICKUP = {
    init() { renderClientFolders(); renderWorkspace(); },
    render: renderWorkspace,
    renderFolders: renderClientFolders
  };
})();

