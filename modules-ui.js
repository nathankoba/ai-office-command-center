/* Koba Ops — Módulos Estratégicos: Obstinate, Método Koba & Nexo, Prospecção B2B e Sentinela de Tráfego */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = n => 'R$ ' + (Math.round((+n || 0) * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function getState() { return window.KOBA_STATE; }
  function persist(msg) {
    if (msg && window.kobaLog) window.kobaLog(msg);
    if (window.kobaSave) window.kobaSave();
    if (window.kobaRefreshOffice) window.kobaRefreshOffice();
  }
  function notify(msg) { if (window.kobaToast) window.kobaToast(msg); }

  const CARTEIRA_BASE = [
    {
      id: 'cli-apex-demo',
      nome: 'Apex Commerce Demo',
      modelo: 'Parceria & Tráfego Pago (Google Ads + Meta Ads)',
      status: 'atencao',
      investimento: 600,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      contas: { instagram: '@apexcommercedemo', youtube: '', metaAds: 'act_0000000000000000', googleAds: '000-000-0000', site: 'Nuvemshop · Apex Commerce Demo', drive: '' },
      problema: 'Contas reais conectadas (Meta act_0000000000000001 · Google 2324583339). Supermetrics sem assinatura de API ativa.',
      proximoPasso: 'Importar CSV/planilha real ou ativar conector gratuito direto.'
    },
    {
      id: 'cli-prestigio',
      nome: 'Prestígio CMA (@prestigiocma)',
      modelo: 'Social Media, Reels & SEO Local',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      contas: { instagram: '@prestigiocma', youtube: '', metaAds: '', googleAds: '', site: 'Google Meu Negócio · Itaquera', drive: '' },
      problema: 'Manter constância de Reels criativos/memes + legendas com SEO local (Itaquera, tranças e fibras).',
      proximoPasso: 'Aprovar próximas headlines e pautas de Reels da semana.'
    },
    {
      id: 'cli-marcelo',
      nome: 'Marcelo Mendes',
      modelo: 'Consultoria Estratégica & Conteúdo',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      contas: { instagram: '@marcelomendes', youtube: '', metaAds: 'act_0000000000000000', googleAds: '', site: '', drive: '' },
      problema: 'Manter consistência de Reels e legendas encerrando com "LET\'S GO! 👊" (sem CHAMPS).',
      proximoPasso: 'Aprovar pauta da próxima semana e revisar funil de qualificação.'
    },
    {
      id: 'cli-gamma-demo',
      nome: 'Gamma Clinic Demo — Nexo Mentoria',
      modelo: 'Mentoria Estratégica High Ticket',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 5.0,
      roasAtual: 0,
      contas: { instagram: '@gammaclinicdemo', youtube: '', metaAds: '', googleAds: '', site: '', drive: '' },
      problema: 'Acompanhar execução comercial da equipe interna nos leads quentes.',
      proximoPasso: 'Reunião quinzenal de direcionamento comercial com a equipe.'
    },
    {
      id: 'cli-carolina',
      nome: 'Carolina Viagens',
      modelo: 'Consultoria, Conteúdo Corporativo & Eventos',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      contas: { instagram: '@carolinaviagens', youtube: '', metaAds: 'act_0000000000000000', googleAds: '', site: 'LinkedIn · Carolina Viagens', drive: '' },
      problema: 'Padronizar identidade visual (modelos 1 a 7) e fortalecer posicionamento B2B no LinkedIn e Google.',
      proximoPasso: 'Alinhar próximos criativos e materiais corporativos com o Tadeu.'
    },
    {
      id: 'cli-estilorouparia',
      nome: 'Estilo Rouparia (@estilorouparia)',
      modelo: 'Moda Premium, Reels & Posicionamento',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Manter posicionamento sofisticado em campanhas sazonais e carrosséis de coleção.',
      proximoPasso: 'Planejar roteiros de Reels e carrosséis da coleção atual.'
    },
    {
      id: 'cli-marronshair',
      nome: 'Marrons Hair',
      modelo: 'Social Media & Especialista em Cachos',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Explorar antes e depois com bordão "Bom dia, singulares" para aumentar alcance orgânico.',
      proximoPasso: 'Selecionar melhores transformações da semana para Reels.'
    },
    {
      id: 'cli-studiodelas',
      nome: 'Studio D\'Elas',
      modelo: 'Social Media & Conteúdo',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Manter calendário editorial ativo e consistência visual no feed.',
      proximoPasso: 'Revisar calendário de publicações do mês.'
    },
    {
      id: 'cli-casaeart',
      nome: 'Casa & Art',
      modelo: 'Posicionamento & Captação High Ticket',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Qualificar oferta para atrair público de alto padrão e reduzir curiosos.',
      proximoPasso: 'Revisar criativos e oferta principal.'
    },
    {
      id: 'cli-zoestudio',
      nome: 'Zoe Studio',
      modelo: 'Conteúdo & Posicionamento Digital',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Estruturar pauta recorrente de conteúdos de autoridade e prova social.',
      proximoPasso: 'Alinhar entregas do mês.'
    },
    {
      id: 'cli-leee',
      nome: 'Organizando com Leee',
      modelo: 'Social Media & Produção de Conteúdo',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Transformar bastidores de organização em Reels curtos de alta retenção.',
      proximoPasso: 'Definir ganchos dos próximos vídeos curtos.'
    },
    {
      id: 'cli-inasuzano',
      nome: 'INA Suzano',
      modelo: 'Comunicação & Conteúdo',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Manter comunicação alinhada aos eventos e avisos semanais.',
      proximoPasso: 'Validar agenda de comunicação da semana.'
    },
    {
      id: 'cli-gilfuentes',
      nome: 'Gil Fuentes',
      modelo: 'Consultoria & Posicionamento Digital',
      status: 'ok',
      investimento: 0,
      faturamento: 0,
      roasMeta: 4.0,
      roasAtual: 0,
      problema: 'Consolidar narrativa de autoridade e linha editorial.',
      proximoPasso: 'Definir próximos conteúdos estratégicos.'
    }
  ];

  function ensureData() {
    const S = getState();
    if (!S.obstinate) {
      S.obstinate = CARTEIRA_BASE.map(c => ({ ...c }));
    } else {
      // Garante que clientes importados da carteira real (como Prestígio, Carolina Viagens, etc.) entrem sem apagar edições
      const existentes = new Set(S.obstinate.map(c => (c.id || '').toLowerCase()));
      const nomes = new Set(S.obstinate.map(c => (c.nome || '').toLowerCase()));
      CARTEIRA_BASE.forEach(c => {
        if (!existentes.has(c.id.toLowerCase()) && !nomes.has(c.nome.toLowerCase())) {
          S.obstinate.push({ ...c });
        }
      });
    }
    if (!S.diagnosticos) {
      S.diagnosticos = [
        {
          id: 'diag-1',
          empresa: 'Empresa Exemplo Consolidada Ltda',
          segmento: 'Clínica / Serviços High Ticket',
          faturamento: 'R$ 180.000/mês',
          temEquipe: true,
          pilares: { pos: 7, aqui: 5, com: 4, gest: 6, caixa: 8 },
          data: new Date().toISOString()
        }
      ];
    }
    if (!S.prospeccao) {
      S.prospeccao = [
        {
          id: 'lead-1',
          empresa: 'Clínica Prime Estética Avançada',
          nicho: 'Saúde & Estética Consolidada',
          decisor: 'Dra. Camila',
          canal: '@clinicaprime.oficial',
          notaDigital: 5,
          etapa: 'Qualificado',
          dor: 'Tem estrutura e equipe, mas depende só de indicação e perde leads no WhatsApp.',
          proximo: 'Enviar convite para Diagnóstico Estratégico Método Koba.'
        },
        {
          id: 'lead-2',
          empresa: 'Grupo Atlas Engenharia',
          nicho: 'B2B / Construção',
          decisor: 'Ricardo (Diretor)',
          canal: 'grupoatlas.com.br',
          notaDigital: 4,
          etapa: 'Contato Feito',
          dor: 'Site desatualizado e anúncios sem rastreamento de conversão.',
          proximo: 'Fazer follow-up quinta-feira às 10h.'
        },
        {
          id: 'lead-3',
          empresa: 'Casa & Art Planejados',
          nicho: 'Móveis Alto Padrão',
          decisor: 'Fernanda',
          canal: '@casaeartplanejados',
          notaDigital: 6,
          etapa: 'Diagnóstico Agendado',
          dor: 'Tráfego traz curiosos, precisa reposicionar oferta para ticket alto.',
          proximo: 'Apresentar diagnóstico Método Koba na reunião.'
        }
      ];
    }
    if (!S.trafego) {
      S.trafego = [
        {
          id: 'camp-1',
          cliente: 'Apex Commerce Demo',
          plataforma: 'Google Ads',
          campanha: 'Search + Shopping — Peças Principais',
          gasto: 380,
          roas: 4.8,
          roasMeta: 4.0,
          cpa: 38,
          cpaTeto: 45,
          ctr: 3.4,
          cpm: 24
        },
        {
          id: 'camp-2',
          cliente: 'Apex Commerce Demo',
          plataforma: 'Meta Ads',
          campanha: 'Catálogo Dinâmico — Remarcação',
          gasto: 290,
          roas: 2.9,
          roasMeta: 4.0,
          cpa: 64,
          cpaTeto: 45,
          ctr: 0.72,
          cpm: 48
        },
        {
          id: 'camp-3',
          cliente: 'Gamma Clinic Demo',
          plataforma: 'Meta Ads',
          campanha: 'Captação Mentoria High Ticket',
          gasto: 950,
          roas: 6.4,
          roasMeta: 5.0,
          cpa: 42,
          cpaTeto: 60,
          ctr: 1.85,
          cpm: 31
        }
      ];
    }
  }

  /* ================= 1. PLATAFORMA OBSTINATE (CLIENTES) ================= */
  function renderObstinate() {
    ensureData();
    const S = getState();
    const box = $('#mod-obstinate');
    if (!box) return;
    const list = S.obstinate;
    const totInv = list.reduce((a, c) => a + (+c.investimento || 0), 0);
    const totFat = list.reduce((a, c) => a + (+c.faturamento || 0), 0);
    const alertaN = list.filter(c => c.status !== 'ok').length;

    const statusBadge = st => st === 'critico'
      ? '<span class="chip c-conf">Crítico</span>'
      : st === 'atencao'
        ? '<span class="chip c-Google">Atenção</span>'
        : '<span class="chip c-ok">Saudável</span>';

    box.innerHTML = `
      <div class="grid g4" style="margin-bottom:12px">
        <div class="card"><h3>Clientes ativos</h3><div class="kpi">${list.length}</div><div class="mut sm">Operação Obstinate</div></div>
        <div class="card"><h3>Investimento monitorado</h3><div class="kpi">${fmt(totInv)}</div><div class="mut sm">Verba mensal somada</div></div>
        <div class="card"><h3>Faturamento atribuído</h3><div class="kpi">${fmt(totFat)}</div><div class="mut sm">ROAS médio ${totInv ? (totFat / totInv).toFixed(1) + 'x' : '—'}</div></div>
        <div class="card"><h3>Clientes em atenção</h3><div class="kpi" style="color:${alertaN ? 'var(--warn)' : 'var(--ok)'}">${alertaN}</div><div class="mut sm">${alertaN ? 'Precisam de revisão' : 'Tudo sob controle'}</div></div>
      </div>

      <div class="card" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <h3 style="margin:0">Novo cliente na Plataforma Obstinate</h3>
          <button class="g sm" id="obPromptAll">Copiar pedido de relatório geral (Antigravity)</button>
        </div>
        <div class="row">
          <input id="obNome" placeholder="Nome do cliente" style="min-width:170px;flex:1">
          <input id="obMod" placeholder="Modelo (ex.: Consultoria + Mentoria)" style="min-width:190px;flex:1">
          <input id="obInv" type="number" placeholder="Verba R$" style="width:105px">
          <input id="obFat" type="number" placeholder="Faturamento R$" style="width:125px">
          <input id="obMeta" type="number" step="0.1" placeholder="Meta ROAS" value="4" style="width:95px">
          <select id="obStatus"><option value="ok">Saudável</option><option value="atencao">Atenção</option><option value="critico">Crítico</option></select>
          <button class="b" id="obAdd">+ Adicionar cliente</button>
        </div>
      </div>

      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
        ${list.map((c, idx) => {
          const roas = c.investimento > 0 ? (c.faturamento / c.investimento) : (c.roasAtual || 0);
          const roasOk = roas >= (c.roasMeta || 4);
          return `
            <div class="card" style="display:flex;flex-direction:column;gap:8px;border-color:${c.status === 'critico' ? '#b91c1c' : c.status === 'atencao' ? '#b45309' : 'var(--bd)'}">
              <div class="row" style="justify-content:space-between">
                <div><b style="font-size:15px">${esc(c.nome)}</b><div class="mut sm">${esc(c.modelo)}</div></div>
                ${statusBadge(c.status)}
              </div>
              <div class="row" style="justify-content:space-between;background:#0d1426;padding:8px 10px;border-radius:8px;border:1px solid var(--bd)">
                <div><div class="mut sm">Verba</div><b>${fmt(c.investimento)}</b></div>
                <div><div class="mut sm">Faturamento</div><b>${fmt(c.faturamento)}</b></div>
                <div><div class="mut sm">ROAS (meta ${c.roasMeta}x)</div><b style="color:${roasOk ? 'var(--ok)' : 'var(--err)'}">${roas.toFixed(1)}x</b></div>
              </div>
              <div class="row" style="gap:5px;flex-wrap:wrap">
                ${(c.contas && c.contas.instagram) ? `<span class="chip c-Meta">IG: ${esc(c.contas.instagram)}</span>` : ''}
                ${(c.contas && c.contas.youtube) ? `<span class="chip c-conf">YT: ${esc(c.contas.youtube)}</span>` : ''}
                ${(c.contas && c.contas.metaAds) ? `<span class="chip c-Meta">Meta: ${esc(c.contas.metaAds)}</span>` : ''}
                ${(c.contas && c.contas.googleAds) ? `<span class="chip c-Google">Google: ${esc(c.contas.googleAds)}</span>` : ''}
                ${(c.contas && c.contas.site) ? `<span class="chip c-ok">${esc(c.contas.site)}</span>` : ''}
              </div>
              <div class="sm"><b>Ponto de atenção:</b> <span class="mut">${esc(c.problema || 'Sem problemas registrados.')}</span></div>
              <div class="sm"><b>Próximo passo:</b> ${esc(c.proximoPasso || 'Definir próxima ação.')}</div>
              <div id="obAccBox-${idx}" style="display:none;background:#0f1117;border:1px solid var(--pri);border-radius:10px;padding:10px;margin-top:4px">
                <div class="sm" style="font-weight:700;margin-bottom:6px;color:#c4b5fd">🔌 Contas & Redes Integradas — ${esc(c.nome)}</div>
                <div class="grid" style="grid-template-columns:1fr 1fr;gap:6px">
                  <input data-acc="instagram" placeholder="@Instagram" value="${esc((c.contas && c.contas.instagram) || '')}">
                  <input data-acc="youtube" placeholder="Canal YouTube" value="${esc((c.contas && c.contas.youtube) || '')}">
                  <input data-acc="metaAds" placeholder="ID Conta Meta Ads (act_...)" value="${esc((c.contas && c.contas.metaAds) || '')}">
                  <input data-acc="googleAds" placeholder="ID Conta Google Ads" value="${esc((c.contas && c.contas.googleAds) || '')}">
                  <input data-acc="site" placeholder="Site / Loja / GMB" value="${esc((c.contas && c.contas.site) || '')}">
                  <input data-acc="drive" placeholder="Link Pasta Drive / Materiais" value="${esc((c.contas && c.contas.drive) || '')}">
                </div>
                <div class="row" style="margin-top:8px;justify-content:flex-end">
                  <button class="b sm" data-ob-acc-save="${idx}">Salvar contas</button>
                </div>
              </div>
              <div class="row" style="margin-top:auto;padding-top:6px;border-top:1px solid var(--bd)">
                <select data-ob-st="${idx}" class="sm">
                  <option value="ok" ${c.status === 'ok' ? 'selected' : ''}>Saudável</option>
                  <option value="atencao" ${c.status === 'atencao' ? 'selected' : ''}>Atenção</option>
                  <option value="critico" ${c.status === 'critico' ? 'selected' : ''}>Crítico</option>
                </select>
                <button class="g sm" data-ob-acc-btn="${idx}">🔌 Contas & Redes</button>
                <button class="g sm" data-ob-edit="${idx}">Editar</button>
                <button class="g sm" data-ob-del="${idx}" style="margin-left:auto;color:#fca5a5">Remover</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    $('#obAdd').onclick = () => {
      const nome = $('#obNome').value.trim();
      if (!nome) return notify('Informe o nome do cliente.');
      const inv = +$('#obInv').value || 0;
      const fat = +$('#obFat').value || 0;
      S.obstinate.unshift({
        id: 'cli-' + Date.now(),
        nome,
        modelo: $('#obMod').value.trim() || 'Consultoria Estratégica',
        status: $('#obStatus').value,
        investimento: inv,
        faturamento: fat,
        roasMeta: +$('#obMeta').value || 4,
        roasAtual: inv ? fat / inv : 0,
        problema: 'Recém-adicionado ao painel. Fazer diagnóstico inicial.',
        proximoPasso: 'Conectar indicadores e definir metas do mês.'
      });
      persist('Cliente adicionado na Plataforma Obstinate: ' + nome);
      renderObstinate();
    };

    $('#obPromptAll').onclick = () => {
      const nomes = S.obstinate.map(c => c.nome).join(', ');
      navigator.clipboard.writeText(`Use o Supermetrics para gerar o resumo executivo semanal dos clientes da Obstinate (${nomes}), destacando ROAS, CPA, faturamento e principais gargalos.`);
      notify('Pedido copiado! Cole na conversa do Antigravity.');
    };

    box.querySelectorAll('[data-ob-acc-btn]').forEach(btn => btn.onclick = () => {
      const boxAcc = $('#obAccBox-' + btn.dataset.obAccBtn);
      if (boxAcc) boxAcc.style.display = boxAcc.style.display === 'none' ? 'block' : 'none';
    });

    box.querySelectorAll('[data-ob-acc-save]').forEach(btn => btn.onclick = () => {
      const idx = +btn.dataset.obAccSave;
      const c = S.obstinate[idx];
      const boxAcc = $('#obAccBox-' + idx);
      if (!c || !boxAcc) return;
      c.contas = c.contas || {};
      boxAcc.querySelectorAll('[data-acc]').forEach(inp => { c.contas[inp.dataset.acc] = inp.value.trim(); });
      persist(`Contas e redes de ${c.nome} atualizadas direto no painel.`);
      notify(`Contas de ${c.nome} salvas!`);
      renderObstinate();
    });

    box.querySelectorAll('[data-ob-st]').forEach(sel => sel.onchange = () => {
      const c = S.obstinate[+sel.dataset.obSt];
      c.status = sel.value;
      persist(`Status de ${c.nome} alterado para ${sel.value}`);
      renderObstinate();
    });

    box.querySelectorAll('[data-ob-edit]').forEach(btn => btn.onclick = () => {
      const c = S.obstinate[+btn.dataset.obEdit];
      const prob = prompt('Ponto de atenção / gargalo atual de ' + c.nome + ':', c.problema || '');
      if (prob === null) return;
      const prox = prompt('Próximo passo para ' + c.nome + ':', c.proximoPasso || '');
      if (prox === null) return;
      c.problema = prob;
      c.proximoPasso = prox;
      persist('Notas atualizadas do cliente ' + c.nome);
      renderObstinate();
    });

    box.querySelectorAll('[data-ob-copy]').forEach(btn => btn.onclick = () => {
      const c = S.obstinate[+btn.dataset.obCopy];
      navigator.clipboard.writeText(`Analise o cliente ${c.nome} (${c.modelo}). Verba atual: ${fmt(c.investimento)}, Faturamento: ${fmt(c.faturamento)}, Meta ROAS: ${c.roasMeta}x. Gargalo atual: ${c.problema}. Monte um relatório claro para apresentar ao cliente e 3 ações práticas para esta semana.`);
      notify('Pedido de relatório de ' + c.nome + ' copiado!');
    });

    box.querySelectorAll('[data-ob-del]').forEach(btn => btn.onclick = () => {
      const c = S.obstinate[+btn.dataset.obDel];
      if (!confirm('Remover ' + c.nome + ' da Plataforma Obstinate?')) return;
      S.obstinate.splice(+btn.dataset.obDel, 1);
      persist('Cliente removido da Obstinate: ' + c.nome);
      renderObstinate();
    });
  }

  /* ================= 2. MÉTODO KOBA & NEXO (DIAGNÓSTICO) ================= */
  const PILARES = [
    { k: 'pos', nome: 'Posicionamento & Oferta High Ticket', acao: 'Refinar proposta de valor, elevar ancoragem de preço e eliminar posicionamento genérico.' },
    { k: 'aqui', nome: 'Aquisição & Tráfego Qualificado', acao: 'Reestruturar campanhas e criativos focados no perfil comprador qualificado com rastreamento limpo.' },
    { k: 'com', nome: 'Processo Comercial & Conversão', acao: 'Padronizar script de atendimento, qualificação de leads, follow-up e metas da equipe comercial.' },
    { k: 'gest', nome: 'Gestão, Equipe & Rotina', acao: 'Implementar rituais semanais de indicadores e acompanhamento direto da equipe pelo Método Koba.' },
    { k: 'caixa', nome: 'Margem, Retenção & Caixa', acao: 'Mapear margem real por produto/serviço, reduzir vazamentos e criar esteira de recorrência.' }
  ];

  function calcDiag(d) {
    const vals = PILARES.map(p => +d.pilares[p.k] || 0);
    const media = vals.reduce((a, b) => a + b, 0) / PILARES.length;
    const gargalos = PILARES.filter(p => (+d.pilares[p.k] || 0) <= 6).sort((a, b) => d.pilares[a.k] - d.pilares[b.k]);
    const oferta = d.temEquipe
      ? 'Consultoria & Mentoria Estratégica Método Koba (direcionamento e acompanhamento contínuo da equipe interna).'
      : 'Consultoria & Mentoria Estratégica Método Koba (oferta principal) + avaliar execução personalizada sob contrato separado high ticket.';
    return { media, gargalos, oferta };
  }

  function renderMetodoKoba() {
    ensureData();
    const S = getState();
    const box = $('#mod-koba');
    if (!box) return;

    box.innerHTML = `
      <div class="grid g2" style="grid-template-columns:380px 1fr;align-items:start">
        <div class="card">
          <h3>Novo Diagnóstico — Método Koba & Nexo</h3>
          <div class="mut sm" style="margin-bottom:10px">Avalie cada pilar de 0 a 10 para identificar gargalos e gerar o plano de ação estratégico.</div>
          <div class="grid" style="gap:8px">
            <input id="mkEmp" placeholder="Nome da empresa consolidada">
            <div class="row">
              <input id="mkSeg" placeholder="Segmento / Nicho" style="flex:1">
              <input id="mkFat" placeholder="Faturamento mensal" style="width:140px">
            </div>
            <label class="row sm" style="cursor:pointer">
              <input type="checkbox" id="mkEq" checked style="width:16px;height:16px">
              <span>Empresa já possui equipe interna (foco 100% em direcionamento/mentoria)</span>
            </label>
            <div style="border-top:1px solid var(--bd);padding-top:8px;margin-top:2px">
              ${PILARES.map(p => `
                <div style="margin-bottom:8px">
                  <div class="row" style="justify-content:space-between">
                    <span class="sm">${p.nome}</span>
                    <b class="sm" id="mkVal-${p.k}">6/10</b>
                  </div>
                  <input type="range" min="1" max="10" value="6" data-mk-p="${p.k}" style="width:100%;padding:0">
                </div>
              `).join('')}
            </div>
            <button class="b" id="mkSave">Gerar diagnóstico e plano de ação</button>
          </div>
        </div>

        <div class="grid" style="gap:12px">
          ${S.diagnosticos.map((d, idx) => {
            const r = calcDiag(d);
            const cor = r.media >= 7.5 ? 'var(--ok)' : r.media >= 5.5 ? 'var(--warn)' : 'var(--err)';
            return `
              <div class="card">
                <div class="row" style="justify-content:space-between;margin-bottom:8px">
                  <div>
                    <b style="font-size:16px">${esc(d.empresa)}</b>
                    <div class="mut sm">${esc(d.segmento)} · ${esc(d.faturamento || 'Faturamento não informado')} · ${d.temEquipe ? 'Com equipe interna' : 'Sem equipe estruturada'}</div>
                  </div>
                  <div style="text-align:right">
                    <div class="kpi" style="color:${cor}">${r.media.toFixed(1)}/10</div>
                    <div class="mut sm">Score Método Koba</div>
                  </div>
                </div>

                <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px">
                  ${PILARES.map(p => {
                    const v = +d.pilares[p.k] || 0;
                    const c = v <= 5 ? 'var(--err)' : v <= 7 ? 'var(--warn)' : 'var(--ok)';
                    return `<div style="background:#0d1426;border:1px solid var(--bd);border-radius:8px;padding:8px">
                      <div class="mut sm" style="font-size:11px">${p.nome.split('&')[0].trim()}</div>
                      <div style="font-weight:700;color:${c};margin:2px 0">${v}/10</div>
                      <div class="bar"><i style="width:${v * 10}%;background:${c}"></i></div>
                    </div>`;
                  }).join('')}
                </div>

                <div style="background:#0d1426;border:1px solid var(--bd);border-radius:10px;padding:10px;margin-bottom:8px">
                  <div class="sm" style="font-weight:700;margin-bottom:4px">🎯 Enquadramento de Oferta (Método Koba)</div>
                  <div class="sm mut">${esc(r.oferta)}</div>
                </div>

                <div style="background:#0d1426;border:1px solid var(--bd);border-radius:10px;padding:10px;margin-bottom:10px">
                  <div class="sm" style="font-weight:700;margin-bottom:4px">🔥 Principais Gargalos & Plano de Ação (30/60/90 dias)</div>
                  ${r.gargalos.length ? r.gargalos.map((g, i) => `
                    <div class="sm" style="margin-top:4px"><b>${i + 1}. ${g.nome} (nota ${d.pilares[g.k]}/10):</b> <span class="mut">${g.acao}</span></div>
                  `).join('') : '<div class="sm" style="color:var(--ok)">Empresa com operação madura! Foco em escala de margem e expansão de mercado.</div>'}
                </div>

                <div class="row">
                  <button class="b sm" data-mk-copy="${idx}">Copiar diagnóstico completo</button>
                  <button class="g sm" data-mk-ia="${idx}">Aprofundar plano no Antigravity</button>
                  <button class="g sm" data-mk-del="${idx}" style="margin-left:auto;color:#fca5a5">Excluir</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    box.querySelectorAll('[data-mk-p]').forEach(rng => rng.oninput = () => {
      $('#mkVal-' + rng.dataset.mkP).textContent = rng.value + '/10';
    });

    $('#mkSave').onclick = () => {
      const empresa = $('#mkEmp').value.trim();
      if (!empresa) return notify('Informe o nome da empresa.');
      const pilares = {};
      PILARES.forEach(p => { pilares[p.k] = +box.querySelector(`[data-mk-p="${p.k}"]`).value || 5; });
      S.diagnosticos.unshift({
        id: 'diag-' + Date.now(),
        empresa,
        segmento: $('#mkSeg').value.trim() || 'Empresa Consolidada',
        faturamento: $('#mkFat').value.trim() || 'A definir',
        temEquipe: $('#mkEq').checked,
        pilares,
        data: new Date().toISOString()
      });
      persist('Diagnóstico Método Koba gerado para ' + empresa);
      renderMetodoKoba();
    };

    box.querySelectorAll('[data-mk-copy]').forEach(btn => btn.onclick = () => {
      const d = S.diagnosticos[+btn.dataset.mkCopy];
      const r = calcDiag(d);
      const txt = [
        `DIAGNÓSTICO ESTRATÉGICO — MÉTODO KOBA & NEXO`,
        `Empresa: ${d.empresa} (${d.segmento}) | Faturamento: ${d.faturamento}`,
        `Nota Geral: ${r.media.toFixed(1)}/10`,
        ``,
        `PILARES:`,
        ...PILARES.map(p => `- ${p.nome}: ${d.pilares[p.k]}/10`),
        ``,
        `RECOMENDAÇÃO DE ATUAÇÃO:`,
        r.oferta,
        ``,
        `PLANO DE AÇÃO PRIORITÁRIO:`,
        ...(r.gargalos.length ? r.gargalos.map((g, i) => `${i + 1}. ${g.nome}: ${g.acao}`) : ['Foco em escala controlada e aumento de ticket médio.'])
      ].join('\n');
      navigator.clipboard.writeText(txt);
      notify('Diagnóstico completo copiado!');
    });

    box.querySelectorAll('[data-mk-ia]').forEach(btn => btn.onclick = () => {
      const d = S.diagnosticos[+btn.dataset.mkIa];
      const r = calcDiag(d);
      navigator.clipboard.writeText(`Com base no Método Koba (consultoria e mentoria estratégica high ticket), transforme este diagnóstico da empresa ${d.empresa} (${d.segmento}, faturamento ${d.faturamento}, nota geral ${r.media.toFixed(1)}/10, gargalos: ${r.gargalos.map(g => g.nome).join(', ')}) em uma apresentação executiva com plano de 90 dias.`);
      notify('Pedido copiado! Cole na conversa do Antigravity.');
    });

    box.querySelectorAll('[data-mk-del]').forEach(btn => btn.onclick = () => {
      const d = S.diagnosticos[+btn.dataset.mkDel];
      if (!confirm('Excluir diagnóstico de ' + d.empresa + '?')) return;
      S.diagnosticos.splice(+btn.dataset.mkDel, 1);
      persist('Diagnóstico removido: ' + d.empresa);
      renderMetodoKoba();
    });
  }

  /* ================= 3. MÁQUINA DE PROSPECÇÃO B2B & CRM ================= */
  const ETAPAS = ['Mapeado', 'Qualificado', 'Contato Feito', 'Diagnóstico Agendado', 'Proposta', 'Fechado'];
  let b2bFiltro = '';

  function renderProspeccao() {
    ensureData();
    const S = getState();
    const box = $('#mod-b2b');
    if (!box) return;
    const list = S.prospeccao;
    const filtrados = b2bFiltro ? list.filter(l => l.etapa === b2bFiltro) : list;

    box.innerHTML = `
      <div class="row" style="margin-bottom:12px">
        <button class="g sm ${b2bFiltro === '' ? 'on' : ''}" data-et="" style="${b2bFiltro === '' ? 'border-color:var(--pri)' : ''}">Todos (${list.length})</button>
        ${ETAPAS.map(e => {
          const n = list.filter(l => l.etapa === e).length;
          return `<button class="g sm" data-et="${e}" style="${b2bFiltro === e ? 'border-color:var(--pri);background:var(--card)' : ''}">${e} (${n})</button>`;
        }).join('')}
      </div>

      <div class="card" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <h3 style="margin:0">Cadastrar empresa alvo (Prospecção B2B High Ticket)</h3>
          <button class="g sm" id="b2bMapIA">Pedir mapeamento B2B ao Antigravity</button>
        </div>
        <div class="row">
          <input id="b2bEmp" placeholder="Nome da empresa" style="min-width:160px;flex:1">
          <input id="b2bNicho" placeholder="Nicho / Segmento" style="min-width:140px;flex:1">
          <input id="b2bDec" placeholder="Decisor" style="width:130px">
          <input id="b2bCan" placeholder="@instagram ou site" style="width:155px">
          <input id="b2bNota" type="number" min="1" max="10" value="5" title="Nota presença digital (1 a 10)" style="width:75px">
          <input id="b2bDor" placeholder="Dor / oportunidade encontrada" style="min-width:200px;flex:2">
          <button class="b" id="b2bAdd">+ Adicionar lead</button>
        </div>
      </div>

      <div class="scroll">
        <table>
          <thead><tr><th>Empresa</th><th>Decisor & Canal</th><th>Presença Digital</th><th>Etapa</th><th>Dor & Próximo passo</th><th>Ações</th></tr></thead>
          <tbody>
            ${filtrados.length ? filtrados.map(l => {
              const realIdx = list.indexOf(l);
              const eIdx = ETAPAS.indexOf(l.etapa);
              const nextEt = ETAPAS[Math.min(ETAPAS.length - 1, eIdx + 1)];
              const chipCls = l.etapa === 'Fechado' ? 'c-ok' : (l.etapa === 'Diagnóstico Agendado' || l.etapa === 'Proposta') ? 'c-Google' : 'c-Meta';
              return `<tr>
                <td><b>${esc(l.empresa)}</b><div class="mut sm">${esc(l.nicho)}</div></td>
                <td>${esc(l.decisor)}<div class="mut sm">${esc(l.canal)}</div></td>
                <td><b style="color:${l.notaDigital <= 5 ? 'var(--warn)' : 'var(--ok)'}">${l.notaDigital}/10</b></td>
                <td><span class="chip ${chipCls}">${esc(l.etapa)}</span></td>
                <td style="white-space:normal;min-width:240px"><div class="sm">${esc(l.dor)}</div><div class="mut sm">→ ${esc(l.proximo)}</div></td>
                <td>
                  <div class="row">
                    ${l.etapa !== 'Fechado' ? `<button class="b sm" data-b2b-adv="${realIdx}" title="Avançar para ${nextEt}">Avançar →</button>` : ''}
                    <button class="g sm" data-b2b-script="${realIdx}">Script IA</button>
                    <button class="g sm" data-b2b-del="${realIdx}" style="color:#fca5a5">×</button>
                  </div>
                </td>
              </tr>`;
            }).join('') : '<tr><td colspan="6" class="mut">Nenhuma empresa nesta etapa.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    box.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { b2bFiltro = b.dataset.et; renderProspeccao(); });

    $('#b2bAdd').onclick = () => {
      const empresa = $('#b2bEmp').value.trim();
      if (!empresa) return notify('Informe o nome da empresa.');
      S.prospeccao.unshift({
        id: 'lead-' + Date.now(),
        empresa,
        nicho: $('#b2bNicho').value.trim() || 'Empresa Consolidada',
        decisor: $('#b2bDec').value.trim() || 'Sócio / Diretor',
        canal: $('#b2bCan').value.trim() || '—',
        notaDigital: +$('#b2bNota').value || 5,
        etapa: 'Mapeado',
        dor: $('#b2bDor').value.trim() || 'Analisar presença digital e funil comercial.',
        proximo: 'Qualificar decisor e preparar abordagem consultiva.'
      });
      persist('Nova empresa adicionada à Prospecção B2B: ' + empresa);
      renderProspeccao();
    };

    $('#b2bMapIA').onclick = () => {
      navigator.clipboard.writeText('Quero mapear 10 empresas consolidadas (perfil high ticket) para prospecção B2B do Método Koba. Analise presença digital, possíveis gargalos comerciais e me devolva a lista qualificada com abordagem personalizada.');
      notify('Pedido de mapeamento B2B copiado! Cole no Antigravity.');
    };

    box.querySelectorAll('[data-b2b-adv]').forEach(btn => btn.onclick = () => {
      const l = S.prospeccao[+btn.dataset.b2bAdv];
      const idx = ETAPAS.indexOf(l.etapa);
      if (idx < ETAPAS.length - 1) {
        l.etapa = ETAPAS[idx + 1];
        persist(`${l.empresa} avançou para: ${l.etapa}`);
        renderProspeccao();
      }
    });

    box.querySelectorAll('[data-b2b-script]').forEach(btn => btn.onclick = () => {
      const l = S.prospeccao[+btn.dataset.b2bScript];
      navigator.clipboard.writeText(`Escreva uma mensagem curta, consultiva e humana (posicionamento de estrategista empresarial Método Koba, sem cara de agência) para abordar ${l.decisor} da empresa ${l.empresa} (${l.nicho}, ${l.canal}). Dor identificada: ${l.dor}. Objetivo: convidar para um diagnóstico estratégico.`);
      notify('Pedido de script para ' + l.empresa + ' copiado!');
    });

    box.querySelectorAll('[data-b2b-del]').forEach(btn => btn.onclick = () => {
      const l = S.prospeccao[+btn.dataset.b2bDel];
      if (!confirm('Remover ' + l.empresa + ' do funil?')) return;
      S.prospeccao.splice(+btn.dataset.b2bDel, 1);
      persist('Lead B2B removido: ' + l.empresa);
      renderProspeccao();
    });
  }

  /* ================= 4. AGENTE SENTINELA DE TRÁFEGO PAGO ================= */
  function analyzeCampaign(c) {
    const alerts = [];
    if (c.roas < c.roasMeta * 0.8) {
      alerts.push({ sev: 'critico', msg: `ROAS em ${c.roas.toFixed(1)}x (bem abaixo da meta de ${c.roasMeta}x).`, acao: 'Pausar conjuntos sem venda e concentrar verba nos anúncios vencedores.' });
    } else if (c.roas < c.roasMeta) {
      alerts.push({ sev: 'atencao', msg: `ROAS em ${c.roas.toFixed(1)}x (abaixo da meta de ${c.roasMeta}x).`, acao: 'Revisar termos de pesquisa / segmentação e testar novo gancho criativo.' });
    }
    if (c.cpa > c.cpaTeto) {
      alerts.push({ sev: 'critico', msg: `CPA em ${fmt(c.cpa)} (acima do teto de ${fmt(c.cpaTeto)}).`, acao: 'Reduzir orçamento em 20% ou revisar página de destino e oferta.' });
    }
    if (c.ctr < 1.0) {
      alerts.push({ sev: 'atencao', msg: `CTR baixo (${c.ctr.toFixed(2)}%) — sinal de fadiga criativa.`, acao: 'Subir 2 a 3 criativos novos com gancho mais forte nos primeiros 3 segundos.' });
    }
    if (c.cpm > 42) {
      alerts.push({ sev: 'atencao', msg: `CPM elevado (${fmt(c.cpm)}).`, acao: 'Abrir público ou testar posicionamentos com menor leilão.' });
    }
    const status = alerts.some(a => a.sev === 'critico') ? 'critico' : alerts.length ? 'atencao' : 'ok';
    return { status, alerts };
  }

  function countTrafficAlerts() {
    ensureData();
    const S = getState();
    return S.trafego.reduce((acc, c) => acc + analyzeCampaign(c).alerts.length, 0);
  }

  function renderTrafego() {
    ensureData();
    const S = getState();
    const box = $('#mod-trafego');
    if (!box) return;
    const analyzed = S.trafego.map((c, idx) => ({ c, idx, ...analyzeCampaign(c) }));
    const crit = analyzed.filter(x => x.status === 'critico').length;
    const aten = analyzed.filter(x => x.status === 'atencao').length;
    const totGasto = S.trafego.reduce((a, c) => a + (+c.gasto || 0), 0);

    box.innerHTML = `
      <div class="grid g4" style="margin-bottom:12px">
        <div class="card"><h3>Campanhas vigiadas</h3><div class="kpi">${S.trafego.length}</div><div class="mut sm">Sentinela de Ads ativo</div></div>
        <div class="card"><h3>Alertas críticos</h3><div class="kpi" style="color:${crit ? 'var(--err)' : 'var(--ok)'}">${crit}</div><div class="mut sm">${crit ? 'Ação imediata recomendada' : 'Nenhum alerta crítico'}</div></div>
        <div class="card"><h3>Em atenção</h3><div class="kpi" style="color:${aten ? 'var(--warn)' : 'var(--ok)'}">${aten}</div><div class="mut sm">Fadiga ou desvio leve</div></div>
        <div class="card"><h3>Gasto monitorado</h3><div class="kpi">${fmt(totGasto)}</div><div class="mut sm">Período atual registrado</div></div>
      </div>

      <div class="card" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <h3 style="margin:0">Adicionar / atualizar campanha monitorada</h3>
          <button class="b sm" id="trSuper">Copiar auditoria ao vivo (Supermetrics)</button>
        </div>
        <div class="row">
          <input id="trCli" placeholder="Cliente (ex.: Apex Commerce Demo)" style="width:130px">
          <select id="trPlat"><option>Meta Ads</option><option>Google Ads</option></select>
          <input id="trNome" placeholder="Nome da campanha" style="min-width:170px;flex:1">
          <input id="trGasto" type="number" placeholder="Gasto R$" style="width:95px">
          <input id="trRoas" type="number" step="0.1" placeholder="ROAS" style="width:75px">
          <input id="trMeta" type="number" step="0.1" placeholder="Meta ROAS" value="4" style="width:85px">
          <input id="trCpa" type="number" placeholder="CPA R$" style="width:80px">
          <input id="trTeto" type="number" placeholder="Teto CPA" value="45" style="width:85px">
          <input id="trCtr" type="number" step="0.1" placeholder="CTR %" value="1.5" style="width:75px">
          <input id="trCpm" type="number" placeholder="CPM R$" value="28" style="width:80px">
          <button class="b" id="trAdd">+ Monitorar</button>
        </div>
      </div>

      <div class="grid" style="gap:10px">
        ${analyzed.map(({ c, idx, status, alerts }) => `
          <div class="card" style="border-color:${status === 'critico' ? '#b91c1c' : status === 'atencao' ? '#b45309' : 'var(--bd)'}">
            <div class="row" style="justify-content:space-between;margin-bottom:6px">
              <div class="row">
                <span class="chip ${c.plataforma === 'Meta Ads' ? 'c-Meta' : 'c-Google'}">${esc(c.plataforma)}</span>
                <b>${esc(c.cliente)}</b>
                <span class="mut">· ${esc(c.campanha)}</span>
              </div>
              <div class="row">
                <span class="chip ${status === 'critico' ? 'c-conf' : status === 'atencao' ? 'c-Google' : 'c-ok'}">${status === 'critico' ? 'Anomalia Crítica' : status === 'atencao' ? 'Atenção' : 'Saudável'}</span>
                <button class="g sm" data-tr-del="${idx}" style="color:#fca5a5">×</button>
              </div>
            </div>
            <div class="row" style="gap:16px;margin-bottom:8px;font-size:13px">
              <span>Gasto: <b>${fmt(c.gasto)}</b></span>
              <span>ROAS: <b style="color:${c.roas >= c.roasMeta ? 'var(--ok)' : 'var(--err)'}">${c.roas.toFixed(1)}x</b> <span class="mut sm">(meta ${c.roasMeta}x)</span></span>
              <span>CPA: <b style="color:${c.cpa <= c.cpaTeto ? 'var(--ok)' : 'var(--err)'}">${fmt(c.cpa)}</b> <span class="mut sm">(teto ${fmt(c.cpaTeto)})</span></span>
              <span>CTR: <b style="color:${c.ctr >= 1 ? 'var(--ok)' : 'var(--warn)'}">${c.ctr.toFixed(2)}%</b></span>
              <span>CPM: <b>${fmt(c.cpm)}</b></span>
            </div>
            ${alerts.length ? `
              <div style="background:#0d1426;border:1px solid var(--bd);border-radius:8px;padding:8px 10px">
                ${alerts.map(a => `<div class="sm" style="margin:3px 0"><b style="color:${a.sev === 'critico' ? '#fca5a5' : '#fcd34d'}">⚠ ${esc(a.msg)}</b> <span class="mut">Sugestão: ${esc(a.acao)}</span></div>`).join('')}
              </div>
            ` : '<div class="sm" style="color:var(--ok)">✓ Todos os indicadores dentro da faixa ideal.</div>'}
          </div>
        `).join('')}
      </div>
    `;

    $('#trAdd').onclick = () => {
      const cliente = $('#trCli').value.trim();
      const campanha = $('#trNome').value.trim();
      if (!cliente || !campanha) return notify('Informe cliente e nome da campanha.');
      S.trafego.unshift({
        id: 'camp-' + Date.now(),
        cliente,
        plataforma: $('#trPlat').value,
        campanha,
        gasto: +$('#trGasto').value || 0,
        roas: +$('#trRoas').value || 0,
        roasMeta: +$('#trMeta').value || 4,
        cpa: +$('#trCpa').value || 0,
        cpaTeto: +$('#trTeto').value || 45,
        ctr: +$('#trCtr').value || 1.2,
        cpm: +$('#trCpm').value || 25
      });
      persist(`Campanha adicionada ao Sentinela de Ads: ${cliente} — ${campanha}`);
      renderTrafego();
    };

    $('#trSuper').onclick = () => {
      navigator.clipboard.writeText('Use o Supermetrics para verificar anomalias nas campanhas ativas de Meta Ads e Google Ads (ontem vs média dos últimos 7 dias): ROAS, CPA, CTR, CPM e verba desperdiçada. Traga os números e o que pausar ou escalar hoje.');
      notify('Pedido de auditoria Supermetrics copiado! Cole no Antigravity.');
    };

    box.querySelectorAll('[data-tr-del]').forEach(btn => btn.onclick = () => {
      const c = S.trafego[+btn.dataset.trDel];
      S.trafego.splice(+btn.dataset.trDel, 1);
      persist('Campanha removida do Sentinela: ' + c.campanha);
      renderTrafego();
    });
  }

  window.KOBA_MODULES = {
    renderAll() {
      ensureData();
      renderObstinate();
      renderMetodoKoba();
      renderProspeccao();
      renderTrafego();
    },
    renderTab(id) {
      if (id === 'obstinate') renderObstinate();
      if (id === 'koba') renderMetodoKoba();
      if (id === 'b2b') renderProspeccao();
      if (id === 'trafego') renderTrafego();
    },
    extraPendCount(roomId) {
      const S = getState();
      if (!S) return 0;
      ensureData();
      if (roomId === 'trafego') return countTrafficAlerts();
      if (roomId === 'obstinate') return S.obstinate.filter(c => c.status !== 'ok').length;
      if (roomId === 'b2b') return S.prospeccao.filter(l => l.etapa !== 'Fechado').length;
      return 0;
    }
  };
})();


