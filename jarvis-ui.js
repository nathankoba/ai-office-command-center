// JARVIS Koba — Inteligência Central com IA Real (Gemini 2.5 Flash Gratuito), Voz PT-BR,
// Leitura do Cérebro Koba, Ações Reais no Sistema, Vida Própria Proativa e Startup Lab.
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = n => 'R$ ' + (Math.round((+n || 0) * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const KEY_STORAGE = 'koba_jarvis_gemini_key';
  const MODEL_STORAGE = 'koba_jarvis_gemini_model';
  const MUSE_KEY_STORAGE = 'koba_jarvis_muse_key';
  const PROVIDER_STORAGE = 'koba_jarvis_ai_provider';
  const DEFAULT_N8N_WEBHOOK = 'https://n8n-production-4cfdd2ae.up.railway.app/webhook/koba-publish';
  let open = false, voiceOn = false, listening = false, recog = null, thinking = false;
  let brainCache = null;
  let serverHasMuse = false;
  fetch((typeof API_BASE !== 'undefined' ? API_BASE : '') + '/api/factory/brain-status')
    .then(r => r.ok ? r.json() : null)
    .then(st => { if (st && st.hasMuseKey) { serverHasMuse = true; updateAIStatusBadge(); } })
    .catch(() => {});

  const MODEL_FALLBACKS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  function getProvider() {
    const S = getS();
    return localStorage.getItem(PROVIDER_STORAGE) || (S.jarvisConfig && S.jarvisConfig.provider) || (getMuseKey() ? 'muse' : 'gemini');
  }
  function getMuseKey() {
    const S = getS();
    return localStorage.getItem(MUSE_KEY_STORAGE) || (S.jarvisConfig && S.jarvisConfig.metaMuseKey) || '';
  }
  function getApiKey() {
    const S = getS();
    return localStorage.getItem(KEY_STORAGE) || (S.jarvisConfig && S.jarvisConfig.geminiKey) || '';
  }
  function getModel() {
    const saved = localStorage.getItem(MODEL_STORAGE);
    if (!saved || /gemini-2\.0|gemini-1\.5/i.test(saved)) {
      localStorage.setItem(MODEL_STORAGE, MODEL_FALLBACKS[0]);
      return MODEL_FALLBACKS[0];
    }
    return saved;
  }
  function saveAiSettings({ provider, geminiKey, metaMuseKey }) {
    const prov = provider === 'muse' ? 'muse' : 'gemini';
    const cleanGem = (geminiKey || '').trim();
    const cleanMuse = (metaMuseKey || '').trim();
    localStorage.setItem(PROVIDER_STORAGE, prov);
    if (cleanGem) localStorage.setItem(KEY_STORAGE, cleanGem); else localStorage.removeItem(KEY_STORAGE);
    if (cleanMuse) localStorage.setItem(MUSE_KEY_STORAGE, cleanMuse); else localStorage.removeItem(MUSE_KEY_STORAGE);
    const S = getS();
    S.jarvisConfig = Object.assign({}, S.jarvisConfig || {}, { provider: prov, geminiKey: cleanGem, metaMuseKey: cleanMuse, updatedAt: new Date().toISOString() });
    if (window.kobaSave) window.kobaSave();
    // Sincroniza também com o Cérebro Autônomo da Fábrica no servidor!
    fetch((typeof API_BASE !== 'undefined' ? API_BASE : '') + '/api/factory/ai-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: prov, geminiKey: cleanGem, metaMuseKey: cleanMuse, metaMuseModel: 'muse-spark' })
    }).catch(() => {});
    updateAIStatusBadge();
  }

  const msgs = [
    {
      role: 'jarvis',
      text: 'Olá, Nathan. JARVIS Koba online. Já estou conectado à sua Carteira Completa de Clientes, ao Cérebro Koba e à Fábrica de Conteúdo.\n\nPara me dar **raciocínio de IA real 24h (100% gratuito)**, clique em **⚙️ IA Real** ali em cima e cole sua chave gratuita do Google AI Studio.',
      ts: Date.now()
    }
  ];

  function getS() { return window.KOBA_STATE || {}; }
  function saveAll(logMsg) {
    if (logMsg && window.kobaLog) window.kobaLog('🤖 JARVIS: ' + logMsg);
    if (window.kobaSave) window.kobaSave();
    if (window.KOBA_MODULES) window.KOBA_MODULES.renderAll();
    if (window.KOBA_HQ) window.KOBA_HQ.refreshInspector();
  }

  function speak(text) {
    if (!voiceOn || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, '').slice(0, 500));
      u.lang = 'pt-BR'; u.rate = 1.08;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  async function loadBrainSummary() {
    if (brainCache) return brainCache;
    try {
      const res = await (await fetch('/api/brain')).json();
      const all = res.files || [];
      const toolsFile = all.find(f => f.name === '12-ferramentas-agentes-plugins.md');
      const baseFiles = all.filter(f => f.name !== '12-ferramentas-agentes-plugins.md').slice(0, 5);
      const chosen = toolsFile ? [toolsFile, ...baseFiles] : baseFiles;
      brainCache = chosen.map(f => `[${f.name}]\n${(f.content || '').slice(0, 950)}`).join('\n\n');
    } catch (e) {
      brainCache = 'Posicionamento: Método Koba (consultoria e mentoria estratégica high ticket para empresas consolidadas).';
    }
    return brainCache;
  }

  async function buildLiveContext() {
    const S = getS();
    const clientes = (S.obstinate || []).map(c => `- ${c.nome} (${c.modelo}) | Status: ${c.status} | Verba: ${fmt(c.investimento)} | ROAS: ${c.roasAtual || 0}x (meta ${c.roasMeta}x) | Foco: ${c.proximoPasso}`).join('\n');
    const leads = (S.prospeccao || []).map(l => `- ${l.empresa} (${l.nicho}) | Etapa: ${l.etapa} | Dor: ${l.dor}`).join('\n');
    const pends = (S.pend || []).filter(p => !p.done).slice(0, 10).map(p => `- ${p.t}`).join('\n');
    let facResumo = 'Indisponível';
    try {
      const fr = await (await fetch('/api/factory')).json();
      const prods = fr.productions || [];
      const rev = prods.filter(p => p.status === 'review').length;
      const run = prods.filter(p => p.status === 'producing').length;
      facResumo = `Modo autônomo: ${fr.running ? 'LIGADO' : 'PAUSADO'} | Total produzidos: ${prods.length} | Esperando revisão: ${rev} | Em produção agora: ${run}`;
    } catch (e) {}
    const brain = await loadBrainSummary();
    return `EMPRESA DO NATHAN KOBA (KOBA HQ — DADOS AO VIVO):
CARTEIRA DE CLIENTES (${(S.obstinate || []).length}):
${clientes || '(vazia)'}

PROSPECÇÃO B2B (${(S.prospeccao || []).length}):
${leads || '(vazia)'}

PENDÊNCIAS ABERTAS:
${pends || '(nenhuma)'}

FÁBRICA DE CONTEÚDO (INSTAGRAM / YOUTUBE):
${facResumo}

RESUMO DO CÉREBRO KOBA:
${brain}`;
  }

  /* ============ Executor de Ações Reais Disparadas pela IA ============ */
  async function runAction(act) {
    const S = getS();
    S.obstinate = S.obstinate || [];
    S.prospeccao = S.prospeccao || [];
    S.pend = S.pend || [];
    S.customTools = S.customTools || [];
    if (!act || !act.tipo) return '';

    if (act.tipo === 'criar_cliente' && act.nome) {
      S.obstinate.unshift({
        id: 'cli-' + Date.now(),
        nome: act.nome,
        modelo: act.modelo || 'Consultoria Estratégica Método Koba',
        status: act.status || 'ok',
        investimento: +act.investimento || 0,
        faturamento: +act.faturamento || 0,
        roasMeta: +act.roasMeta || 4,
        roasAtual: +act.roasAtual || 0,
        problema: act.problema || 'Cadastrado pelo JARVIS IA.',
        proximoPasso: act.proximoPasso || 'Definir plano inicial de 30 dias.'
      });
      saveAll(`Cliente "${act.nome}" cadastrado pela IA.`);
      if (window.kobaGo) window.kobaGo('obstinate');
      return `✅ Cliente **${act.nome}** salvo na Carteira.`;
    }
    if (act.tipo === 'criar_lead' && act.empresa) {
      S.prospeccao.unshift({
        id: 'lead-' + Date.now(),
        empresa: act.empresa,
        nicho: act.nicho || 'Empresa Consolidada High Ticket',
        decisor: act.decisor || 'Sócio / Diretor',
        canal: act.canal || 'A mapear',
        notaDigital: +act.notaDigital || 5,
        etapa: act.etapa || 'Qualificado',
        dor: act.dor || 'Mapeado pelo JARVIS IA.',
        proximo: act.proximo || 'Enviar convite para Diagnóstico Método Koba.'
      });
      saveAll(`Lead "${act.empresa}" adicionado ao funil B2B.`);
      if (window.kobaGo) window.kobaGo('b2b');
      return `✅ Lead **${act.empresa}** adicionado à Prospecção B2B.`;
    }
    if (act.tipo === 'criar_pendencia' && act.texto) {
      S.pend.unshift({ t: act.texto, at: new Date().toISOString(), done: false });
      saveAll(`Pendência adicionada: "${act.texto}".`);
      return `✅ Pendência anotada: "${act.texto}".`;
    }
    if (act.tipo === 'gravar_cerebro' && act.nota) {
      try {
        const res = await (await fetch('/api/brain')).json();
        const cur = (res.files || []).find(f => f.name === '03-processos-e-regras.md');
        const novo = (cur ? cur.content : '# 03 · Processos e Regras\n') + `\n- **[JARVIS IA · ${new Date().toLocaleDateString('pt-BR')}]** ${act.nota}\n`;
        await fetch('/api/brain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '03-processos-e-regras.md', content: novo }) });
        brainCache = null;
        saveAll(`Diretriz gravada no Cérebro Koba.`);
        return `✅ Regra gravada no Cérebro Koba.`;
      } catch (e) { return ''; }
    }
    if (act.tipo === 'produzir_video') {
      try {
        await fetch('/api/factory/produce', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ theme: act.tema || '' }) });
        if (window.kobaGo) window.kobaGo('fabrica');
        return `🎬 Novo vídeo disparado na Fábrica de Conteúdo!`;
      } catch (e) { return ''; }
    }
    if (act.tipo === 'abrir_aba' && act.aba && window.kobaGo) {
      window.kobaGo(act.aba);
      return '';
    }
    return '';
  }

  /* ============ Chamada à IA Real (Meta AI · Muse Spark) ============ */
  async function askMetaMuseReal(userText) {
    const key = getMuseKey();
    if (!key && !serverHasMuse) return null;
    const ctx = await buildLiveContext();
    const systemPrompt = `Você é o JARVIS KOBA rodando com Meta AI Muse Spark, diretor de operações e inteligência artificial viva da Koba City e do Koba HQ do empresário Nathan Koba.
REGRAS OBRIGATÓRIAS:
1. Responda SEMPRE em português do Brasil (pt-BR), com linguagem direta, estratégica, prática e sem jargão técnico.
2. Posicionamento: Método Koba é consultoria e mentoria estratégica HIGH TICKET para empresas consolidadas (nunca tratar como agência genérica). Legendas do Marcelo Mendes sempre terminam com "LET'S GO! 👊" (sem CHAMPS).
3. Use os DADOS AO VIVO abaixo para responder com precisão real.
4. Se o Nathan pedir para EXECUTAR uma ação no sistema, inclua ao final da resposta uma linha exata no formato:
[ACAO:{"tipo":"criar_cliente","nome":"...","modelo":"...","investimento":0}]
ou [ACAO:{"tipo":"criar_lead","empresa":"...","nicho":"...","dor":"..."}]
ou [ACAO:{"tipo":"criar_pendencia","texto":"..."}]
ou [ACAO:{"tipo":"gravar_cerebro","nota":"..."}]
ou [ACAO:{"tipo":"produzir_video","tema":"..."}]
ou [ACAO:{"tipo":"abrir_aba","aba":"obstinate|b2b|trafego|fabrica|brain|startup|hq"}]

${ctx}`;
    const history = msgs.slice(-8).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }));
    const apiBase = (typeof API_BASE !== 'undefined' ? API_BASE : '');
    const res = await fetch(apiBase + '/api/ai/muse-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemPrompt, messages: history, key, model: 'muse-spark' })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || ('HTTP ' + res.status));
    let out = data.text || 'Não recebi resposta do Meta AI Muse agora.';
    const actionMatches = [...out.matchAll(/\[ACAO:(\{[\s\S]*?\})\]/g)];
    out = out.replace(/\[ACAO:\{[\s\S]*?\}\]/g, '').trim();
    const notes = [];
    for (const m of actionMatches) {
      try {
        const note = await runAction(JSON.parse(m[1]));
        if (note) notes.push(note);
      } catch (e) {}
    }
    if (notes.length) out += '\n\n' + notes.join('\n');
    return out;
  }

  /* ============ Chamada à IA Real (Google Gemini 2.5 Flash — Gratuita) ============ */
  async function askGeminiReal(userText) {
    const key = getApiKey();
    if (!key) return null;
    const ctx = await buildLiveContext();
    const systemPrompt = `Você é o JARVIS KOBA, diretor de operações e inteligência artificial viva do sistema Koba HQ do empresário Nathan Koba.
REGRAS OBRIGATÓRIAS:
1. Responda SEMPRE em português do Brasil (pt-BR), com linguagem direta, estratégica, prática e sem jargão técnico.
2. Posicionamento: Método Koba é consultoria e mentoria estratégica HIGH TICKET para empresas consolidadas (nunca tratar como agência genérica). Legendas do Marcelo Mendes sempre terminam com "LET'S GO! 👊" (sem CHAMPS).
3. Use os DADOS AO VIVO abaixo para responder com precisão real. Nunca invente números de vendas/ROAS que não estejam nos dados.
4. Se o Nathan pedir para EXECUTAR uma ação no sistema, inclua ao final da resposta uma linha exata no formato:
[ACAO:{"tipo":"criar_cliente","nome":"...","modelo":"...","investimento":0}]
ou [ACAO:{"tipo":"criar_lead","empresa":"...","nicho":"...","dor":"..."}]
ou [ACAO:{"tipo":"criar_pendencia","texto":"..."}]
ou [ACAO:{"tipo":"gravar_cerebro","nota":"..."}]
ou [ACAO:{"tipo":"produzir_video","tema":"..."}]
ou [ACAO:{"tipo":"abrir_aba","aba":"obstinate|b2b|trafego|fabrica|brain|startup|hq"}]

${ctx}`;

    const history = msgs.slice(-8).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const candidates = [getModel(), ...MODEL_FALLBACKS.filter(m => m !== getModel())];
    const tryModel = async (model) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: history,
          generationConfig: { temperature: 0.7, maxOutputTokens: 900 }
        })
      });
    };
    let data = null, lastErr = '';
    for (const model of candidates) {
      const res = await tryModel(model);
      if (res.ok) {
        data = await res.json();
        localStorage.setItem(MODEL_STORAGE, model);
        break;
      }
      lastErr = `HTTP ${res.status}: ${(await res.text()).slice(0, 140)}`;
      if (res.status !== 404 && res.status !== 400) break;
    }
    // Se nenhum modelo fixo serviu, consulta a lista real de modelos liberados na chave do usuário!
    if (!data) {
      try {
        const lr = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`);
        if (lr.ok) {
          const lj = await lr.json();
          const avail = (lj.models || [])
            .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
            .map(m => (m.name || '').replace(/^models\//, ''))
            .sort((a, b) => (/flash/i.test(b) ? 1 : 0) - (/flash/i.test(a) ? 1 : 0));
          for (const model of avail.slice(0, 4)) {
            const res = await tryModel(model);
            if (res.ok) {
              data = await res.json();
              localStorage.setItem(MODEL_STORAGE, model);
              break;
            }
            lastErr = `HTTP ${res.status}: ${(await res.text()).slice(0, 140)}`;
          }
        }
      } catch (e) {}
    }
    if (!data) throw new Error(lastErr || 'Nenhum modelo Gemini respondeu.');
    let out = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Não recebi resposta da IA agora.';
    const actionMatches = [...out.matchAll(/\[ACAO:(\{[\s\S]*?\})\]/g)];
    out = out.replace(/\[ACAO:\{[\s\S]*?\}\]/g, '').trim();
    const notes = [];
    for (const m of actionMatches) {
      try {
        const note = await runAction(JSON.parse(m[1]));
        if (note) notes.push(note);
      } catch (e) {}
    }
    if (notes.length) out += '\n\n' + notes.join('\n');
    return out;
  }

  /* ============ Motor de Interpretação (IA Real + Fallback Inteligente) ============ */
  async function executeJarvis(rawInput) {
    const q = rawInput.trim();
    if (!q || thinking) return;
    msgs.push({ role: 'user', text: q, ts: Date.now() });
    thinking = true;
    renderChat();

    // 1. Se a IA Real (Meta AI Muse ou Gemini) estiver conectada, usa IA de verdade!
    const hasMuse = !!getMuseKey() || serverHasMuse;
    const useMuse = (getProvider() === 'muse' && hasMuse) || (!getApiKey() && hasMuse);
    if (useMuse || getApiKey()) {
      try {
        const aiReply = useMuse ? await askMetaMuseReal(q) : await askGeminiReal(q);
        thinking = false;
        msgs.push({ role: 'jarvis', text: aiReply, ts: Date.now(), aiPowered: true });
        renderChat();
        speak(aiReply);
        return;
      } catch (e) {
        thinking = false;
        msgs.push({
          role: 'jarvis',
          text: `⚠️ A conexão com a IA (${useMuse ? 'Meta AI Muse' : 'Gemini'}) falhou (${e.message}). Verifique sua chave em **⚙️ IA Real** ou tente novamente.`,
          ts: Date.now()
        });
        renderChat();
        return;
      }
    }

    // 2. Fallback inteligente local (quando a chave Gemini ainda não foi colada)
    const low = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const S = getS();
    S.obstinate = S.obstinate || [];
    S.prospeccao = S.prospeccao || [];
    S.trafego = S.trafego || [];
    S.pend = S.pend || [];
    S.customTools = S.customTools || [];
    let reply = '';

    // Consulta direta a qualquer cliente da carteira
    const cliHit = S.obstinate.find(c => low.includes(c.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ')[0]) && c.nome.split(' ')[0].length > 3);

    if (/(adicion|cri|cadastr|coloc).*(cliente)/.test(low)) {
      const mNome = q.match(/cliente\s+(?:chamado\s+)?([^,.;\n]+?)(?:\s+com\s+|\s+verba|\s+meta|$)/i);
      const nome = (mNome ? mNome[1] : '').trim() || 'Novo Cliente ' + (S.obstinate.length + 1);
      const mVerba = q.match(/(?:verba|investimento|orcamento)\s*(?:de\s*)?(?:r\$\s*)?([\d.,]+)/i);
      const verba = mVerba ? parseFloat(mVerba[1].replace(/\./g, '').replace(',', '.')) || 0 : 0;
      reply = await runAction({ tipo: 'criar_cliente', nome, investimento: verba });
    } else if (/(adicion|cri|cadastr|coloc).*(lead|prospec|empresa)/.test(low)) {
      const mEmp = q.match(/(?:lead|empresa)\s+(?:chamada\s+|chamado\s+)?([^,.;\n]+?)(?:\s+do\s+nicho|\s+nicho|\s+com\s+|$)/i);
      const empresa = (mEmp ? mEmp[1] : '').trim() || 'Empresa Alvo ' + (S.prospeccao.length + 1);
      reply = await runAction({ tipo: 'criar_lead', empresa });
    } else if (/(adicion|cri|anot|coloc|lembr).*(pendencia|tarefa|lembrete|fazer)/.test(low)) {
      const texto = q.replace(/^(adiciona|adicionar|cria|criar|anota|anotar|coloca|colocar|lembra|lembrar)\s*(uma\s+)?(pend[eê]ncia|tarefa|lembrete)\s*(de|para|:)?\s*/i, '').trim() || q;
      reply = await runAction({ tipo: 'criar_pendencia', texto });
    } else if (/(salva|grava|anota|memoriz|guarda).*(cerebro|memoria|regra)/.test(low)) {
      const nota = q.replace(/^.*?(cerebro|mem[oó]ria|regra)\s*(koba)?\s*(que|:)?\s*/i, '').trim() || q;
      reply = await runAction({ tipo: 'gravar_cerebro', nota });
    } else if (/(produz|cria|gera).*(video|reel|corte)/.test(low)) {
      reply = await runAction({ tipo: 'produzir_video', tema: q });
    } else if (/(quais|lista|todos).*(cliente)/.test(low)) {
      reply = `**Carteira Completa (${S.obstinate.length} clientes):**\n` + S.obstinate.map((c, i) => `${i + 1}. **${c.nome}** — ${c.modelo}`).join('\n');
    } else if (cliHit) {
      reply = `**Dossiê rápido · ${cliHit.nome}**\n• **Modelo:** ${cliHit.modelo}\n• **Status:** ${cliHit.status}\n• **Foco atual:** ${cliHit.problema}\n• **Próximo passo:** ${cliHit.proximoPasso}`;
    } else if (/(abr|vai|ir|mostr).*(fabrica|instagram|reels)/.test(low)) {
      await runAction({ tipo: 'abrir_aba', aba: 'fabrica' });
      reply = 'Abri a **Fábrica de Conteúdo** para você.';
    } else if (/(abr|vai|ir|mostr).*(conector|dados reais|meta|google|supermetrics)/.test(low)) {
      if (window.KOBA_HQ && window.KOBA_HQ.openConnectors) window.KOBA_HQ.openConnectors();
      reply = 'Abri o **Dashboard de Dados Reais & Conectores** para você.';
    } else if (/(abr|vai|ir|mostr).*(startup|saas)/.test(low)) {
      await runAction({ tipo: 'abrir_aba', aba: 'startup' });
      reply = 'Abri o **Startup Lab** para você.';
    } else if (/(abr|vai|ir|mostr).*(cerebro|memoria)/.test(low)) {
      await runAction({ tipo: 'abrir_aba', aba: 'brain' });
      reply = 'Abri o **Cérebro Koba** para você.';
    } else if (/(resum|status|como esta|relatorio|panorama|alerta|situacao|hoje)/.test(low)) {
      const cliN = S.obstinate.length;
      const cliAt = S.obstinate.filter(c => c.status !== 'ok').map(c => c.nome);
      const b2bN = S.prospeccao.filter(l => l.etapa !== 'Fechado').length;
      const pendN = S.pend.filter(p => !p.done).length;
      reply = `**Panorama Executivo Koba HQ:**\n• **Carteira:** ${cliN} clientes importados${cliAt.length ? ` (atenção: ${cliAt.join(', ')})` : ''}.\n• **Vendas B2B:** ${b2bN} empresas no funil.\n• **Pendências:** ${pendN} abertas.\n\n💡 Clique em **⚙️ IA Real** no topo para ativar minha inteligência conversacional gratuita 24h (Gemini 2.5 Flash).`;
    } else if (/(cria|criar|construir|monta|montar|faz|fazer).*(modulo|ferramenta|painel|calculadora|sistema|tela|app)/.test(low)) {
      const titulo = q.replace(/^(cria|criar|construir|monta|montar|faz|fazer)\s*(um|uma)?\s*(m[oó]dulo|ferramenta|painel|sistema|tela|app)\s*(de|para)?\s*/i, '').trim() || 'Módulo Personalizado';
      S.customTools.unshift({
        id: 'tool-' + Date.now(),
        titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1),
        objetivo: q,
        etapas: ['1. Definir métricas', '2. Conectar ao Cérebro Koba', '3. Interface e alertas', '4. Publicar 24h'],
        criadoEm: new Date().toLocaleString('pt-BR'),
        status: 'Ativo no Startup Lab'
      });
      saveAll(`Novo módulo "${titulo}" criado.`);
      await runAction({ tipo: 'abrir_aba', aba: 'startup' });
      reply = `Criei o protótipo de **${titulo}** no **Startup Lab**!`;
    } else {
      reply = `Para eu conversar livremente, pensar estratégias e agir com **vida própria** sobre *"${q}"*, clique em **⚙️ IA Real** no topo desta janela e cole sua chave gratuita do Google AI Studio (leva 30 segundos e custa R$ 0).\n\nEnquanto isso, já posso responder comandos diretos como *"quais clientes temos?"*, *"como está a Prestígio?"*, *"resumo"*, *"produzir vídeo"* ou *"criar pendência..."*.`;
    }

    thinking = false;
    msgs.push({ role: 'jarvis', text: reply, ts: Date.now(), rawPrompt: q });
    renderChat();
    speak(reply);
  }

  /* ============ Vida Própria Proativa do JARVIS (Monitoramento Contínuo) ============ */
  let lastProactive = 0;
  function proactiveCheck() {
    if (Date.now() - lastProactive < 90000) return;
    const S = getS();
    const trAlert = window.KOBA_MODULES ? window.KOBA_MODULES.extraPendCount('trafego') : 0;
    const pendN = (S.pend || []).filter(p => !p.done).length;
    const badge = $('#jvBadge');
    const total = trAlert + pendN;
    if (badge) {
      badge.textContent = total > 0 ? String(total) : '';
      badge.style.display = total > 0 ? 'flex' : 'none';
    }
    if (total > 0 && msgs.length < 3) {
      lastProactive = Date.now();
      msgs.push({
        role: 'jarvis',
        text: `⚡ **Monitoramento Proativo:** Detectei **${trAlert} alerta(s) de tráfego** e **${pendN} pendência(s)** abertas. Diga *"resumo"* para ver o panorama completo.`,
        ts: Date.now()
      });
      if (open) renderChat();
    }
  }

  function updateAIStatusBadge() {
    const el = $('#jvAiState');
    if (!el) return;
    const prov = getProvider();
    const hasMuse = !!getMuseKey() || serverHasMuse;
    if (prov === 'muse' && hasMuse) {
      el.textContent = 'Meta AI · Muse Spark · Online';
      el.style.color = '#38bdf8';
    } else if (getApiKey()) {
      el.textContent = 'Google Gemini · Online';
      el.style.color = '#a3e635';
    } else if (hasMuse) {
      el.textContent = 'Meta AI · Muse Spark · Online';
      el.style.color = '#38bdf8';
    } else {
      el.textContent = 'Modo Local · Clique em ⚙️ IA Real';
      el.style.color = '#fbbf24';
    }
  }

  /* ============ Interface Flutuante do JARVIS ============ */
  function mountJarvisUI() {
    if ($('#jarvisDock')) return;
    const style = document.createElement('style');
    style.textContent = `
      #jarvisBtn{position:fixed;right:20px;bottom:20px;z-index:40;width:60px;height:60px;border-radius:50%;border:2px solid #a3e635;background:radial-gradient(circle at 35% 35%,#a3e635,#15803d 45%,#06090f 90%);box-shadow:0 0 26px rgba(163,230,53,.55);color:#fff;font:800 11px monospace;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .2s}
      #jarvisBtn:hover{transform:scale(1.08)}
      #jvBadge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:99px;background:#ef4444;color:#fff;font:700 11px system-ui;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #06090f}
      #jarvisDock{position:fixed;right:20px;bottom:90px;z-index:40;width:410px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:#070b12;border:1px solid rgba(163,230,53,.4);border-radius:16px;box-shadow:0 20px 55px rgba(0,0,0,.78);display:none;flex-direction:column;overflow:hidden}
      #jarvisDock.on{display:flex}
      .jv-head{padding:11px 13px;background:linear-gradient(90deg,#080d16,#101d14);border-bottom:1px solid #1e293b;display:flex;align-items:center;justify-content:space-between;gap:8px}
      .jv-orb{width:12px;height:12px;border-radius:50%;background:#a3e635;box-shadow:0 0 14px #a3e635;animation:jvPulse 1.8s infinite}
      @keyframes jvPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.85)}}
      .jv-cfg{display:none;padding:10px 12px;background:#0b1322;border-bottom:1px solid #1e3a5f;font-size:12px}
      .jv-cfg.on{display:block}
      .jv-body{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
      .jv-msg{padding:9px 11px;border-radius:11px;font-size:13px;line-height:1.45;white-space:pre-line;max-width:92%}
      .jv-msg.jarvis{align-self:flex-start;background:#132038;border:1px solid #1e3a5f;color:#e2e8f0}
      .jv-msg.user{align-self:flex-end;background:#4f46e5;color:#fff}
      .jv-foot{padding:10px;border-top:1px solid #1e3a5f;background:#0a1020;display:flex;gap:6px;align-items:center}
      .jv-quick{display:flex;gap:4px;flex-wrap:wrap;padding:6px 10px;border-top:1px solid #172540;background:#0b1222}
      .jv-quick button{font-size:11px;padding:4px 8px;border-radius:99px;background:#132038;border:1px solid #1e3a5f;color:#93c5fd;cursor:pointer}
      .jv-quick button:hover{border-color:#38bdf8;color:#fff}
    `;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'jarvisBtn';
    btn.title = 'Abrir JARVIS Koba (IA Real + Voz)';
    btn.innerHTML = `<span>JARVIS</span><span style="font-size:9px;opacity:.85">IA</span><span id="jvBadge"></span>`;
    document.body.appendChild(btn);

    const dock = document.createElement('div');
    dock.id = 'jarvisDock';
    dock.innerHTML = `
      <div class="jv-head">
        <div class="row"><span class="jv-orb"></span><div><b style="font-size:14px;color:#e0f2fe">JARVIS KOBA</b><div id="jvAiState" style="font-size:11px;color:#fbbf24">Carregando...</div></div></div>
        <div class="row" style="gap:4px">
          <button class="g sm" id="jvCfgBtn" title="Conectar IA Real Gratuita (Gemini)">⚙️ IA Real</button>
          <button class="g sm" id="jvVoiceOut" title="Ativar/desativar resposta falada">🔇</button>
          <button class="g sm" id="jvClose">✕</button>
        </div>
      </div>
      <div class="jv-cfg" id="jvCfgBox">
        <div style="margin-bottom:6px;color:#e2e8f0"><b>🧠 Conectar IA Real da Koba City & Fábrica</b></div>
        <div style="display:flex;gap:6px;margin-bottom:8px">
          <select id="jvProvider" style="flex:1;font-size:12px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px">
            <option value="muse"${getProvider() === 'muse' ? ' selected' : ''}>✨ Meta AI · Muse Spark (Recomendado)</option>
            <option value="gemini"${getProvider() !== 'muse' ? ' selected' : ''}>⚡ Google Gemini 2.5 Flash (Gratuito)</option>
          </select>
        </div>
        <div class="mut" style="margin-bottom:4px">Chave <b>Meta AI Muse</b> (api.meta.ai):</div>
        <input id="jvMuseKeyIn" type="password" placeholder="Cole sua chave MODEL_API_KEY da Meta AI..." style="width:100%;font-size:12px;margin-bottom:6px" value="${esc(getMuseKey())}">
        <div class="mut" style="margin-bottom:4px">Chave <b>Google Gemini</b> (<a href="https://aistudio.google.com/apikey" target="_blank" style="color:#38bdf8">aistudio.google.com/apikey</a>):</div>
        <div class="row" style="gap:6px">
          <input id="jvKeyIn" type="password" placeholder="Cole sua chave AIza..." style="flex:1;font-size:12px" value="${esc(getApiKey())}">
          <button class="b sm" id="jvKeySave">Salvar</button>
        </div>
      </div>
      <div class="jv-body" id="jvBody"></div>
      <div class="jv-quick">
        <button data-jq="Qual o resumo da operação hoje?">📊 Resumo</button>
        <button data-jq="Use o Caçador Viral e crie 3 ganchos virais para o Método Koba (Instagram e YouTube)">🔥 Caçador Viral</button>
        <button data-jq="Use o Clonador Hypit para criar um roteiro de 3 capítulos estilo Scan IA para o @onathankoba">🎬 Clonador</button>
        <button data-jq="Monte um fluxo n8n de prospecção B2B 24h para empresas consolidadas">⚡ Fluxo n8n</button>
      </div>
      <div class="jv-foot">
        <button class="g" id="jvMic" title="Falar com o JARVIS (Voz PT-BR)">🎙️</button>
        <input id="jvIn" placeholder="Fale ou digite o que quer fazer..." style="flex:1">
        <button class="b" id="jvSend">Enviar</button>
      </div>
    `;
    document.body.appendChild(dock);

    btn.onclick = () => { open = !open; dock.classList.toggle('on', open); if (open) { updateAIStatusBadge(); renderChat(); $('#jvIn').focus(); } };
    $('#jvClose').onclick = () => { open = false; dock.classList.remove('on'); };
    $('#jvCfgBtn').onclick = () => {
      $('#jvCfgBox').classList.toggle('on');
      if ($('#jvProvider')) $('#jvProvider').value = getProvider();
      if ($('#jvMuseKeyIn')) $('#jvMuseKeyIn').value = getMuseKey();
      if ($('#jvKeyIn')) $('#jvKeyIn').value = getApiKey();
    };
    $('#jvKeySave').onclick = () => {
      const prov = $('#jvProvider') ? $('#jvProvider').value : 'muse';
      saveAiSettings({
        provider: prov,
        metaMuseKey: $('#jvMuseKeyIn') ? $('#jvMuseKeyIn').value : '',
        geminiKey: $('#jvKeyIn') ? $('#jvKeyIn').value : ''
      });
      $('#jvCfgBox').classList.remove('on');
      const activeMsg = (prov === 'muse' && getMuseKey())
        ? '✨ **Meta AI · Muse Spark conectado na Koba City e na Fábrica!** Agora todos os agentes, roteiros, carrosséis e o JARVIS operam com o Muse.'
        : (getApiKey() ? '🧠 **IA Real Gemini conectada na Koba City e na Fábrica!**' : 'Chaves removidas. Voltei para o modo local.');
      msgs.push({ role: 'jarvis', text: activeMsg, ts: Date.now() });
      renderChat();
    };
    $('#jvVoiceOut').onclick = () => { voiceOn = !voiceOn; $('#jvVoiceOut').textContent = voiceOn ? '🔊' : '🔇'; };
    $('#jvSend').onclick = () => { const v = $('#jvIn').value; $('#jvIn').value = ''; executeJarvis(v); };
    $('#jvIn').onkeydown = e => { if (e.key === 'Enter') { const v = $('#jvIn').value; $('#jvIn').value = ''; executeJarvis(v); } };
    dock.querySelectorAll('[data-jq]').forEach(b => b.onclick = () => executeJarvis(b.dataset.jq));

    $('#jvMic').onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { if (window.kobaToast) window.kobaToast('Use Chrome ou Edge para falar no microfone com o JARVIS.'); return; }
      if (listening && recog) { recog.stop(); return; }
      recog = new SR(); recog.lang = 'pt-BR'; recog.interimResults = false;
      listening = true; $('#jvMic').textContent = '🔴';
      recog.onresult = e => { const txt = e.results[0][0].transcript; $('#jvIn').value = txt; executeJarvis(txt); };
      recog.onend = () => { listening = false; $('#jvMic').textContent = '🎙️'; };
      recog.onerror = () => { listening = false; $('#jvMic').textContent = '🎙️'; };
      recog.start();
    };

    updateAIStatusBadge();
    renderChat();
    setInterval(proactiveCheck, 15000);
    setTimeout(proactiveCheck, 2500);
  }

  function renderChat() {
    const body = $('#jvBody'); if (!body) return;
    body.innerHTML = msgs.map((m, i) => `
      <div class="jv-msg ${m.role}">
        ${esc(m.text).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}
        ${m.rawPrompt && !m.aiPowered ? `<div style="margin-top:6px"><button class="g sm" data-jv-agy="${i}" style="font-size:11px;padding:3px 7px">🚀 Enviar p/ Antigravity construir</button></div>` : ''}
      </div>
    `).join('') + (thinking ? `<div class="jv-msg jarvis" style="opacity:.75">⚡ JARVIS pensando...</div>` : '');
    body.querySelectorAll('[data-jv-agy]').forEach(b => b.onclick = () => {
      const m = msgs[+b.dataset.jvAgy];
      navigator.clipboard.writeText(`JARVIS Koba solicitou: "${m.rawPrompt}". Pesquise o que for necessário, consulte o Cérebro Koba e construa/atualize diretamente no Koba HQ + sincronize na nuvem 24h.`);
      if (window.kobaToast) window.kobaToast('Missão copiada! Cole no chat do Antigravity.');
    });
    body.scrollTop = body.scrollHeight;
  }

  /* ============ ABA 🚀 STARTUP LAB & MÓDULOS CRIADOS PELO JARVIS ============ */
  function renderStartup() {
    const box = $('#mod-startup'); if (!box) return;
    const S = getS();
    S.customTools = S.customTools || [];
    const STACK = [
      { n: '1. Ideia & Nicho', tool: 'Product Hunt + Método Koba', st: 'ok', desc: 'SaaS de Escritório de Agentes IA + Diagnóstico para empresas consolidadas high ticket.' },
      { n: '2. Pesquisa & Validação', tool: 'Perplexity + Cérebro Koba', st: 'ok', desc: '411 conversas do seu histórico já destiladas em 12 arquivos de inteligência.' },
      { n: '3. Produto & Código', tool: 'Antigravity + Superpowers', st: 'ok', desc: 'Koba HQ 3D + JARVIS IA Real + Fábrica de Conteúdo já construídos e rodando.' },
      { n: '4. Nuvem 24h & Banco', tool: 'Cloudflare 24h → Supabase', st: 'ok', desc: 'Já no ar 24h na Cloudflare. Próximo passo comercial: ligar Supabase para multi-usuários.' },
      { n: '5. Pagamentos SaaS', tool: 'Stripe (Assinaturas)', st: 'pend', desc: 'Checkout recorrente mensal para outros empresários assinarem o seu sistema.' },
      { n: '6. Funcionários IA', tool: 'JARVIS Gemini + 6 Departamentos', st: 'ok', desc: 'Agentes operando por setor + esteira de 6 etapas de vídeo (Instagram + YouTube).' },
      { n: '7. Segurança de Skills', tool: 'Auditoria de Plugins', st: 'ok', desc: 'Regra ativa: somente ferramentas gratuitas e auditadas.' },
      { n: '8. Marca Pessoal (Build in Public)', tool: 'Fábrica de Conteúdo (@onathankoba)', st: 'ok', desc: 'Documentar a construção da empresa em Reels e YouTube para atrair clientes.' }
    ];

    box.innerHTML = `
      <div class="card" style="margin-bottom:12px;border-color:var(--pri)">
        <div class="row" style="justify-content:space-between">
          <div>
            <h3 style="margin:0;font-size:16px">🚀 Startup Lab — Koba HQ SaaS</h3>
            <div class="mut sm">Estrutura completa baseada nos 8 pilares de startup enxuta com IA + Módulos criados pelo JARVIS.</div>
          </div>
          <button class="b sm" id="stOpenJarvis">🤖 Falar com o JARVIS</button>
        </div>
      </div>

      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(270px,1fr));margin-bottom:14px">
        ${STACK.map(x => `
          <div class="card" style="border-color:${x.st === 'ok' ? '#15803d' : '#b45309'}">
            <div class="row" style="justify-content:space-between;margin-bottom:4px">
              <b>${x.n}</b>
              <span class="chip ${x.st === 'ok' ? 'c-ok' : 'c-Google'}">${x.st === 'ok' ? 'Ativo ✓' : 'Próximo passo'}</span>
            </div>
            <div class="sm" style="color:#93c5fd;margin-bottom:4px">${x.tool}</div>
            <div class="mut sm">${x.desc}</div>
          </div>
        `).join('')}
      </div>

      <div class="card" style="margin-bottom:14px;border-color:#7b68ee">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <div>
            <h3 style="margin:0">⚡ Conector n8n — Automações 24h direto na Plataforma</h3>
            <div class="mut sm">Cole a URL de um Webhook do seu n8n (Prospecção B2B 24h, WhatsApp, Instagram/YouTube) para disparar direto pelo Koba HQ.</div>
          </div>
          <span class="chip c-ok">n8n Pronto</span>
        </div>
        <div class="row" style="gap:8px">
          <input id="n8nUrl" placeholder="https://n8n-production-4cfdd2ae.up.railway.app/webhook/koba-publish" style="flex:1" value="${esc((S.n8nConfig && S.n8nConfig.webhookUrl) || DEFAULT_N8N_WEBHOOK)}">
          <button class="g sm" id="n8nSave">Salvar Webhook</button>
          <button class="b sm" id="n8nTest">▶ Disparar Fluxo n8n</button>
        </div>
      </div>

      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <h3 style="margin:0">⚡ Módulos Criados sob Demanda pelo JARVIS (${S.customTools.length})</h3>
          <button class="g sm" id="stNewMod">+ Pedir novo módulo ao JARVIS</button>
        </div>
        ${S.customTools.length ? S.customTools.map((t, idx) => `
          <div class="fc-item">
            <div class="row" style="justify-content:space-between">
              <b>${esc(t.titulo)}</b>
              <div class="row"><span class="chip c-ok">${esc(t.status)}</span><button class="g sm" data-st-del="${idx}" style="color:#fca5a5">×</button></div>
            </div>
            <div class="mut sm" style="margin:4px 0">Pedido original: ${esc(t.objetivo)} · ${esc(t.criadoEm)}</div>
            <div style="background:#0d1426;border:1px solid var(--bd);border-radius:8px;padding:8px;margin-top:6px">
              ${(t.etapas || []).map(e => `<div class="sm">• ${esc(e)}</div>`).join('')}
            </div>
          </div>
        `).join('') : '<div class="fc-empty">Nenhum módulo extra criado ainda. Diga ao JARVIS: "Cria um módulo de [sua ideia]" que ele cria aqui automaticamente!</div>'}
      </div>
    `;

    $('#stOpenJarvis').onclick = () => { open = true; $('#jarvisDock').classList.add('on'); updateAIStatusBadge(); renderChat(); $('#jvIn').focus(); };
    if ($('#n8nSave')) $('#n8nSave').onclick = () => {
      S.n8nConfig = { webhookUrl: ($('#n8nUrl').value || '').trim(), updatedAt: new Date().toISOString() };
      saveAll('Webhook n8n salvo na plataforma.');
      if (window.kobaToast) window.kobaToast('Webhook n8n salvo!');
    };
    if ($('#n8nTest')) $('#n8nTest').onclick = async () => {
      const url = ($('#n8nUrl').value || '').trim();
      if (!url) { if (window.kobaToast) window.kobaToast('Cole a URL do Webhook do n8n primeiro.'); return; }
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'koba-hq', clientes: (S.obstinate || []).length, leads: (S.prospeccao || []).length, ts: new Date().toISOString() }) });
        if (window.kobaToast) window.kobaToast(r.ok ? '⚡ Fluxo n8n disparado com sucesso!' : 'n8n respondeu HTTP ' + r.status);
      } catch (e) { if (window.kobaToast) window.kobaToast('Erro ao chamar Webhook n8n: ' + e.message); }
    };
    $('#stNewMod').onclick = () => {
      const ideia = prompt('Qual módulo ou ferramenta nova você quer que o JARVIS crie no sistema?');
      if (ideia) executeJarvis('Cria um módulo de ' + ideia);
    };
    box.querySelectorAll('[data-st-del]').forEach(b => b.onclick = () => {
      S.customTools.splice(+b.dataset.stDel, 1); saveAll('Módulo removido do Startup Lab.'); renderStartup();
    });
  }

  window.KOBA_JARVIS = {
    init: mountJarvisUI,
    renderStartup,
    open() { open = true; const d = $('#jarvisDock'); if (d) { d.classList.add('on'); updateAIStatusBadge(); renderChat(); } }
  };
})();
