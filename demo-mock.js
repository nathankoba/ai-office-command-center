// Static GitHub Pages demo fallback so all /api/* endpoints respond cleanly without a local server
(function () {
  const origFetch = window.fetch.bind(window);
  const demoCity = {
    ok: true,
    treasury: 128450,
    day: 42,
    timeOfDay: 'day',
    season: 'summer',
    weather: 'clear',
    mood: 94,
    decrees: { turbo: false, nightShift: false },
    stocks: [
      { ticker: 'APEX', name: 'Apex Commerce Demo', price: 88.4, change: 3.2, real: true },
      { ticker: 'NEXO', name: 'NEXO BI Platform', price: 142.0, change: 5.1, real: true },
      { ticker: 'KOBA', name: 'Koba AI Ops', price: 215.7, change: 4.8, real: true }
    ],
    agents: [
      { id: 'ag-1', name: 'Strategy AI', role: 'Business Diagnostics', mood: 96, level: 8, status: 'Active' },
      { id: 'ag-2', name: 'Media Ops', role: 'Paid Traffic & ROAS', mood: 92, level: 7, status: 'Active' },
      { id: 'ag-3', name: 'Studio AI', role: 'Video & Voice Pipeline', mood: 95, level: 9, status: 'Active' }
    ],
    events: [
      { time: 'Now', text: 'Open-Source Demo Mode active on GitHub Pages' },
      { time: '2m ago', text: 'AI Agents synchronized with NEXO BI metrics' }
    ]
  };
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    if (url.startsWith('/api/')) {
      let payload = { ok: true, demo: true, items: [], logs: [], status: 'online' };
      if (url.includes('/api/city')) payload = demoCity;
      else if (url.includes('/api/viral-browser')) payload = { ok: true, enabled: false, profiles: [], items: [] };
      else if (url.includes('/api/state') || url.includes('/api/status')) payload = { ok: true, mode: 'demo', agents: demoCity.agents };
      return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return origFetch(input, init);
  };
})();
