/* Koba Ops - regras de conciliação e repasse (roda no navegador e no Node para teste) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KO = factory();
})(this, function () {
  const sem = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    const first = text.split(/\r?\n/)[0] || '';
    const delim = first.split(';').length > first.split(',').length ? ';' : ',';
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    const headers = (rows.shift() || []).map(h => h.trim());
    const data = rows.filter(r => r.some(x => x.trim() !== '')).map(r => {
      const o = {}; headers.forEach((h, i) => o[h] = (r[i] === undefined ? '' : r[i]).trim()); return o;
    });
    return { headers, data, delim };
  }

  function num(s) {
    if (typeof s === 'number') return s;
    s = String(s || '').replace(/[R$\s]/g, '');
    if (!s) return 0;
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    const n = parseFloat(s); return isNaN(n) ? 0 : n;
  }

  function parseDate(s) {
    s = String(s || '').trim();
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/);
    if (m) return new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0));
    const d = new Date(s); return isNaN(d) ? null : d;
  }

  function classify(src) {
    const s = sem(src);
    if (!s || s.includes('(not set)')) return 'Sem origem';
    if (/igshopping|ig shopping/.test(s)) return 'IGShopping';
    if (/(direct|\(none\)|direto)/.test(s) && !/(cpc|paid)/.test(s)) return 'Direto';
    if (/google/.test(s) && /(cpc|paid|ads|pmax|shopping)/.test(s)) return 'Google Ads';
    if (/(meta|facebook|instagram|fb|\big\b)/.test(s) && /(cpc|paid|ads|social|\bad\b)/.test(s)) return 'Meta Ads';
    if (/organic|organico/.test(s)) return 'Orgânico';
    return 'Outro';
  }

  const idKey = v => String(v || '').replace(/\D/g, '') || String(v || '').trim();
  const fmt = n => 'R$ ' + (Math.round(n * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* orders: [{id,total,freight,net,date(Date),paid(bool)}]; ga4: [{id,source}]; meta/google: [{value,date}] */
  function reconcile(o) {
    const windowMin = o.windowMin == null ? 90 : o.windowMin;
    const tol = o.tol == null ? 0.02 : o.tol;
    const gaMap = new Map();
    (o.ga4 || []).forEach(g => { if (g.id) gaMap.set(idKey(g.id), { source: g.source, channel: classify(g.source) }); });
    const used = { meta: new Set(), google: new Set() };
    const find = (list, key, ord) => {
      const hits = [];
      (list || []).forEach((c, i) => {
        if (used[key].has(i)) return;
        const dv = Math.min(Math.abs(c.value - ord.total), Math.abs(c.value - (ord.total - ord.freight)));
        if (dv > tol) return;
        if (c.date && ord.date && Math.abs(c.date - ord.date) / 60000 > windowMin) return;
        hits.push(i);
      });
      return hits.length ? hits[0] : -1;
    };
    const rows = []; let skipped = 0; const seen = new Set();
    (o.orders || []).forEach(ord => {
      const k = idKey(ord.id);
      if (seen.has(k)) return; seen.add(k);
      if (ord.paid === false) { skipped++; return; }
      const base = (ord.net ? ord.net : ord.total) - (ord.freight || 0);
      const r = { id: k, date: ord.date, total: ord.total, freight: ord.freight || 0, base, channel: 'Em conferência', evidence: 'Pago na loja; sem origem confirmada', conf: 'conferir', flags: [] };
      const ga = gaMap.get(k);
      const mi = find(o.meta, 'meta', ord), gi = find(o.google, 'google', ord);
      if (ga && ga.channel !== 'Sem origem') {
        r.channel = ga.channel; r.evidence = 'GA4 por ID (' + ga.source + ')'; r.conf = 'alta';
        if (ga.channel !== 'Meta Ads' && mi >= 0) { r.flags.push('Meta também reivindica este pedido'); used.meta.add(mi); }
        if (ga.channel !== 'Google Ads' && gi >= 0) { r.flags.push('Google também reivindica este pedido'); used.google.add(gi); }
        if (ga.channel === 'Meta Ads' && mi >= 0) used.meta.add(mi);
        if (ga.channel === 'Google Ads' && gi >= 0) used.google.add(gi);
      } else if (mi >= 0 && gi >= 0) {
        r.channel = 'Meta / Google'; r.evidence = 'Meta e Google por valor e faixa de horário'; r.conf = 'média';
        used.meta.add(mi); used.google.add(gi);
      } else if (mi >= 0) {
        r.channel = 'Meta Ads'; r.evidence = 'Meta por valor e faixa de horário'; r.conf = 'média'; used.meta.add(mi);
      } else if (gi >= 0) {
        r.channel = 'Google Ads'; r.evidence = 'Google por valor e faixa de horário'; r.conf = 'média'; used.google.add(gi);
      }
      rows.push(r);
    });
    const summary = {};
    rows.forEach(r => { const s = summary[r.channel] = summary[r.channel] || { n: 0, total: 0, base: 0 }; s.n++; s.total += r.total; s.base += r.base; });
    const orderIds = new Set(rows.map(r => r.id));
    const orphans = [...gaMap.keys()].filter(k => !orderIds.has(k));
    const unusedMeta = (o.meta || []).filter((_, i) => !used.meta.has(i)).length;
    const unusedGoogle = (o.google || []).filter((_, i) => !used.google.has(i)).length;
    return { rows, summary, orphans, skipped, unusedMeta, unusedGoogle };
  }

  /* Repasse: o parceiro dono do canal recebe pct% da base; atribuição compartilhada divide em partes iguais. */
  function repasse(rows, cfg) {
    cfg = cfg || {};
    const pct = cfg.pct == null ? 50 : cfg.pct;
    const scen = cfg.scenarios || [50, 45, 42, 40];
    const owners = cfg.owners || { 'Meta Ads': 'Marcelo', 'Google Ads': 'Nathan' };
    const black = cfg.black || {};
    const calc = (scenarioPct) => {
      const tot = { Marcelo: 0, Nathan: 0, semDono: 0 };
      rows.forEach(r => {
        const p = (black[r.id] && scenarioPct != null) ? scenarioPct : pct;
        const parte = r.base * p / 100;
        if (r.channel === 'Meta / Google') {
          tot[owners['Meta Ads']] += parte / 2; tot[owners['Google Ads']] += parte / 2;
        } else if (owners[r.channel]) tot[owners[r.channel]] += parte;
        else tot.semDono += parte;
      });
      return tot;
    };
    return { padrao: calc(null), cenarios: scen.map(s => ({ pct: s, ...calc(s) })) };
  }

  function demo() {
    return {
      vendas: 'Número do Pedido;Data;Status do Pagamento;Total;Valor do Frete;Total líquido\n' +
        '9001;22/11/2026 09:10;Confirmado;227,12;20,00;215,00\n9002;22/11/2026 10:05;Confirmado;215,31;18,00;204,00\n' +
        '9003;22/11/2026 11:40;Confirmado;211,00;15,00;200,00\n9004;22/11/2026 13:20;Confirmado;354,26;25,00;340,00\n' +
        '9005;22/11/2026 14:00;Confirmado;578,80;0,00;560,00\n9006;22/11/2026 16:05;Confirmado;203,95;20,00;195,00\n' +
        '9007;22/11/2026 17:30;Confirmado;314,04;22,00;300,00\n9008;22/11/2026 18:10;Pendente;100,00;10,00;90,00\n' +
        '9009;22/11/2026 19:45;Confirmado;167,04;14,05;160,00\n',
      ga4: 'ID da transação,Origem / mídia\n9001,google / cpc\n9002,(direct) / (none)\n9003,facebook / paid\n9005,IGShopping / referral\n9007,google / cpc\n9099,google / cpc\n',
      meta: 'Valor da compra,Data/hora\n215,31,22/11/2026 10:15\n203,95,22/11/2026 16:10\n999,00,22/11/2026 12:00\n'.replace('215,31,', '"215,31",').replace('203,95,', '"203,95",').replace('999,00,', '"999,00",'),
      google: 'Valor da conversão,Data/hora\n"183,95",22/11/2026 16:20\n"152,99",22/11/2026 19:50\n'
    };
  }

  return { parseCSV, num, parseDate, classify, reconcile, repasse, demo, fmt, idKey };
});
