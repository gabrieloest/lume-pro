(() => {
  'use strict';

  const STORAGE_KEY = 'lumepro_state_v1';

  const DEFAULT_STATE = {
    nightVision: false,
    activeTab: 'presets',
    activeCategory: 'all',
    selectedScenarioId: null,
    gear: {
      aperture: 'f/1.7',
      stabilization: 'handheld', // 'handheld' | 'tripod'
      raw: true,
      ultrawide: true,
      tele: false
    },
    customPresets: []
  };

  const SCENARIOS = [
    {
      id: 'milky-way',
      category: 'astro',
      categoryLabel: 'Astrofotografia',
      title: 'Via Láctea & Céu Estrelado',
      desc: 'Captura detalhada do núcleo galáctico com baixo ruído e estrelas pontuais.',
      requiresTripod: true,
      tripod: {
        iso: '1600 – 3200',
        shutter: '15s – 20s',
        focus: 'Infinito (0.95 – 1.0)',
        wb: '3900K – 4200K',
        ev: '0.0 EV',
        checklist: [
          'Use tripé firme e desative estabilização óptica (OIS) se o app permitir.',
          'Ative o temporizador de 5s para evitar vibração ao tocar na tela.',
          'Use Focus Peaking ou dê zoom digital 10x em uma estrela brilhante para cravar o foco.',
          'Fotografe longe de poluição luminosa e durante a Lua Nova.'
        ]
      },
      handheld: {
        iso: '3200 – 6400',
        shutter: '1/4s – 1/2s',
        focus: 'Infinito (0.95 – 1.0)',
        wb: '4000K',
        ev: '+0.3 EV',
        checklist: [
          'Sem tripé, apoie o celular contra uma pedra, carro ou muro para evitar borrões.',
          'Use a lente principal (1x) pois possui a maior abertura (f/1.7–f/1.8).',
          'Ative o modo RAW/DNG para recuperar sombras na pós-produção.',
          'Considere usar a Calculadora Astro na aba ao lado se conseguir apoiar o aparelho.'
        ]
      }
    },
    {
      id: 'full-moon',
      category: 'astro',
      categoryLabel: 'Astrofotografia',
      title: 'Lua Cheia (Crateras Nítidas)',
      desc: 'Evita que a Lua fique estourada como um círculo branco sem textura.',
      requiresTripod: false,
      tripod: {
        iso: '50 – 100',
        shutter: '1/250s – 1/500s',
        focus: 'Infinito (1.0)',
        wb: '5000K – 5400K',
        ev: '-1.7 EV a -2.0 EV',
        checklist: [
          'A Lua reflete luz solar direta: trate-a como uma paisagem diurna.',
          'Use a maior lente teleobjetiva óptica disponível (3x ou 5x); evite zoom digital.',
          'Trave a medição de luz (AE Lock) diretamente sobre o disco lunar.',
          'Use temporizador de 3s para evitar micro-vibrações em lentes tele.'
        ]
      },
      handheld: {
        iso: '50 – 100',
        shutter: '1/250s – 1/500s',
        focus: 'Infinito (1.0)',
        wb: '5200K',
        ev: '-1.7 EV',
        checklist: [
          'Velocidade alta (1/250s+) garante nitidez mesmo segurando com as mãos.',
          'Prefira lente teleobjetiva óptica (se disponível) e apoie os cotovelos no corpo.',
          'Reduza o ISO ao mínimo (50 ou 100) para eliminar granulação no céu escuro.'
        ]
      }
    },
    {
      id: 'golden-hour',
      category: 'landscape',
      categoryLabel: 'Luz & Paisagem',
      title: 'Pôr do Sol / Golden Hour',
      desc: 'Preserva os tons dourados e alaranjados sem lavar o céu.',
      requiresTripod: false,
      tripod: {
        iso: '50 – 100',
        shutter: '1/60s – 1/250s',
        focus: '0.85 – Infinito',
        wb: '5800K – 6500K',
        ev: '-0.7 EV',
        checklist: [
          'Subexponha levemente (-0.7 EV) para proteger os realces ao redor do sol.',
          'Configure o Balanço de Branco acima de 5800K para impedir que o celular neutralize o dourado.',
          'Limpe a lente com pano de microfibra para evitar reflexos (lens flare) excessivos.'
        ]
      },
      handheld: {
        iso: '50 – 100',
        shutter: '1/125s – 1/500s',
        focus: '0.85 – Infinito',
        wb: '6000K',
        ev: '-0.7 EV',
        checklist: [
          'Evite o Balanço de Branco Automático (AWB), que costuma esfriar o pôr do sol.',
          'Fotografe em RAW/DNG para equilibrar o céu brilhante e o primeiro plano escuro.'
        ]
      }
    },
    {
      id: 'silky-water',
      category: 'landscape',
      categoryLabel: 'Luz & Paisagem',
      title: 'Cachoeira / Água Sedosa',
      desc: 'Cria o efeito véu de noiva suave no movimento da água.',
      requiresTripod: true,
      tripod: {
        iso: '50 (Mínimo)',
        shutter: '1/2s – 2s',
        focus: 'Manual no sujeito (0.6 – 0.8)',
        wb: '5200K – 5600K',
        ev: '0.0 EV',
        checklist: [
          'Tripé indispensável para manter pedras e árvores perfeitamente nítidas.',
          'Em luz do dia forte, use um filtro ND64 ou ND1000 para atingir 1s+ sem estourar o branco.',
          'Fotografe em horários nublados ou crepúsculo se não possuir filtro ND.'
        ]
      },
      handheld: {
        iso: '50',
        shutter: '1/8s – 1/15s',
        focus: 'Manual no sujeito (0.6 – 0.8)',
        wb: '5400K',
        ev: '-0.3 EV',
        checklist: [
          'Apoie o aparelho firmemente em um corrimão, rocha ou mochila.',
          'Ative o modo contínuo (burst) e dispare 5 fotos seguidas; escolha a mais nítida.',
          'Para efeito sedoso intenso (>1s), mude para Modo Tripé na barra superior.'
        ]
      }
    },
    {
      id: 'light-trails',
      category: 'urban',
      categoryLabel: 'Urbano & Ação',
      title: 'Rastros de Luz / Tráfego Noturno',
      desc: 'Transforma faróis e lanternas de carros em linhas contínuas de neon.',
      requiresTripod: true,
      tripod: {
        iso: '50 – 100',
        shutter: '4s – 10s',
        focus: '0.85 – Infinito',
        wb: '3600K – 4200K',
        ev: '-0.3 EV',
        checklist: [
          'Posicione o tripé em passarela ou calçada firme longe de vibrações de caminhões.',
          'Sincronize o disparo de 5s–8s exatamente quando os carros entrarem na curva.',
          'Mantenha ISO baixo (50–100) para evitar estouro nas luzes dos postes.'
        ]
      },
      handheld: {
        iso: '100 – 200',
        shutter: '1/4s – 1/2s',
        focus: '0.85 – Infinito',
        wb: '3800K',
        ev: '-0.3 EV',
        checklist: [
          'Apoie a base do smartphone no guarda-corpo da passarela ou mureta.',
          'Use temporizador de 3s para não balançar o enquadramento no clique.'
        ]
      }
    },
    {
      id: 'concert-stage',
      category: 'urban',
      categoryLabel: 'Urbano & Ação',
      title: 'Show / Palco & Luzes Coloridas',
      desc: 'Congela artistas em movimento sob holofotes intensos sem estourar rostos.',
      requiresTripod: false,
      tripod: {
        iso: '400 – 800',
        shutter: '1/160s – 1/250s',
        focus: 'AF-C ou MF no palco',
        wb: '4500K – 5000K',
        ev: '-1.0 EV',
        checklist: [
          'Holofotes enganam o fotômetro: reduza EV para -1.0 ou -1.3 para salvar detalhes do rosto.',
          'Use lente principal (1x) sempre que possível; lentes tele em celulares têm abertura menor e geram ruído.'
        ]
      },
      handheld: {
        iso: '400 – 1250',
        shutter: '1/200s – 1/320s',
        focus: 'AF-C ou MF no palco',
        wb: '4600K',
        ev: '-1.0 EV',
        checklist: [
          'Priorize velocidade acima de 1/200s para congelar gestos rápidos do artista.',
          'Trave o Balanço de Branco em ~4600K para preservar as cores originais da iluminação do palco.'
        ]
      }
    },
    {
      id: 'silhouette',
      category: 'creative',
      categoryLabel: 'Criativo',
      title: 'Silhueta Dramática',
      desc: 'Recorte escuro perfeito do sujeito contra um fundo muito iluminado.',
      requiresTripod: false,
      tripod: {
        iso: '50 – 100',
        shutter: '1/500s – 1/1000s',
        focus: 'Manual no contorno do sujeito',
        wb: '5800K – 6500K',
        ev: '-1.5 EV',
        checklist: [
          'Posicione o sujeito de perfil entre a câmera e o céu/janela brilhante.',
          'Exponha para a área mais clara do fundo até o sujeito ficar totalmente preto.'
        ]
      },
      handheld: {
        iso: '50 – 100',
        shutter: '1/500s – 1/2000s',
        focus: 'Manual no contorno do sujeito',
        wb: '6000K',
        ev: '-1.5 EV',
        checklist: [
          'Desligue completamente o flash e o Auto-HDR para o celular não tentar clarear as sombras.',
          'Agache-se e fotografe de baixo para cima para isolar o contorno contra o céu.'
        ]
      }
    },
    {
      id: 'light-painting',
      category: 'creative',
      categoryLabel: 'Criativo',
      title: 'Light Painting / Desenho com Luz',
      desc: 'Desenhos no ar com lanternas, bastões LED ou palha de aço.',
      requiresTripod: true,
      tripod: {
        iso: '50 – 100',
        shutter: '8s – 15s',
        focus: 'Manual no ponto onde ficará a pessoa',
        wb: '4200K – 4800K',
        ev: '0.0 EV',
        checklist: [
          'Trave o foco manualmente antes de apagar as luzes (peça para alguém segurar uma lanterna no ponto de foco).',
          'Use roupas escuras para não aparecer como fantasma no quadro durante o movimento.',
          'Use temporizador de 5s para dar tempo de se posicionar.'
        ]
      },
      handheld: {
        iso: '100',
        shutter: '2s – 4s',
        focus: 'Manual no ponto de ação',
        wb: '4400K',
        ev: '0.0 EV',
        checklist: [
          'Apoie o celular em uma mesa ou tripé improvisado — impossível fazer light painting segurando na mão.',
          'Ative o Modo Tripé no topo para ver os tempos ideais de 8s a 15s.'
        ]
      }
    }
  ];

  let state = loadState();

  function showDiagnostic(msg) {
    const box = document.getElementById('diagnostic-box');
    const text = document.getElementById('diagnostic-message');
    if (box && text) {
      text.textContent = msg;
      box.classList.remove('hidden');
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        gear: { ...DEFAULT_STATE.gear, ...(parsed.gear || {}) },
        customPresets: Array.isArray(parsed.customPresets) ? parsed.customPresets : []
      };
    } catch (err) {
      showDiagnostic('Falha ao ler dados locais. Usando configurações padrão.');
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showDiagnostic('Não foi possível salvar no armazenamento local (modo privado ou cota cheia).');
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyTheme() {
    const btn = document.getElementById('btn-night-vision');
    if (state.nightVision) {
      document.documentElement.setAttribute('data-theme', 'red');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (btn) btn.setAttribute('aria-pressed', 'false');
    }
  }

  function syncGearUI() {
    const isTripod = state.gear.stabilization === 'tripod';
    const quickLabel = document.getElementById('tripod-status-label');
    if (quickLabel) quickLabel.textContent = isTripod ? 'Tripé Ativo' : 'Mão Livre';

    const banner = document.getElementById('gear-summary-banner');
    if (banner) {
      const rawLabel = state.gear.raw ? 'RAW/DNG' : 'JPEG';
      const modeLabel = isTripod ? 'Modo Tripé (Longa Exposição)' : 'Modo Mão Livre (Anti-Tremor)';
      banner.innerHTML = `<span><strong>${escapeHTML(state.gear.aperture)}</strong> • ${rawLabel}</span><span>${modeLabel}</span>`;
    }

    const apertureEl = document.getElementById('gear-aperture');
    const stabEl = document.getElementById('gear-stabilization');
    const rawEl = document.getElementById('gear-raw');
    const uwEl = document.getElementById('gear-ultrawide');
    const teleEl = document.getElementById('gear-tele');

    if (apertureEl) apertureEl.value = state.gear.aperture;
    if (stabEl) stabEl.value = state.gear.stabilization;
    if (rawEl) rawEl.checked = state.gear.raw;
    if (uwEl) uwEl.checked = state.gear.ultrawide;
    if (teleEl) teleEl.checked = state.gear.tele;
  }

  function adjustIsoForAperture(isoRange) {
    if (state.gear.aperture === 'f/2.0') {
      return `${isoRange} (+1/3 stop p/ f/2.0)`;
    }
    return isoRange;
  }

  function renderScenarios() {
    const container = document.getElementById('scenarios-list');
    if (!container) return;

    const isTripod = state.gear.stabilization === 'tripod';
    const filtered = SCENARIOS.filter(s => state.activeCategory === 'all' || s.category === state.activeCategory);

    container.innerHTML = filtered.map(sc => {
      const profile = isTripod ? sc.tripod : sc.handheld;
      const tripodBadge = sc.requiresTripod
        ? (isTripod ? 'Tripé OK' : 'Requer Tripé')
        : 'Mão Livre OK';

      return `
        <article class="scenario-card" data-action="open-scenario" data-id="${escapeHTML(sc.id)}">
          <div class="scenario-top">
            <span class="badge-cat">${escapeHTML(sc.categoryLabel)}</span>
            <span class="tripod-tag">${tripodBadge}</span>
          </div>
          <h3>${escapeHTML(sc.title)}</h3>
          <p class="scenario-desc">${escapeHTML(sc.desc)}</p>
          <div class="quick-specs">
            <div><span>ISO</span>${escapeHTML(profile.iso)}</div>
            <div><span>SHUTTER</span>${escapeHTML(profile.shutter)}</div>
            <div><span>WB</span>${escapeHTML(profile.wb)}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  function openScenarioModal(id) {
    const sc = SCENARIOS.find(item => item.id === id);
    if (!sc) return;

    state.selectedScenarioId = id;
    const isTripod = state.gear.stabilization === 'tripod';
    const profile = isTripod ? sc.tripod : sc.handheld;
    const formatText = state.gear.raw ? 'RAW / DNG (10/12-bit)' : 'JPEG Alta Qualidade';

    document.getElementById('modal-category').textContent = sc.categoryLabel;
    document.getElementById('modal-title').textContent = sc.title;

    const alertEl = document.getElementById('modal-tripod-alert');
    if (sc.requiresTripod && !isTripod) {
      alertEl.textContent = 'Aviso: Você está em Modo Mão Livre. Os valores abaixo foram limitados para evitar foto tremida. Ative o Tripé para o resultado ideal.';
    } else if (isTripod) {
      alertEl.textContent = 'Modo Tripé ativo: parâmetros otimizados para máxima nitidez e menor ISO possível.';
    } else {
      alertEl.textContent = 'Modo Mão Livre ativo: velocidade ajustada para disparo seguro sem suporte.';
    }

    const hudItems = [
      { label: 'ISO', value: adjustIsoForAperture(profile.iso), note: 'Sensibilidade do sensor' },
      { label: 'Obturador (S)', value: profile.shutter, note: isTripod ? 'Use timer de 3s/5s' : 'Segure firme com 2 mãos' },
      { label: 'Foco Manual (MF)', value: profile.focus, note: 'Ative Focus Peaking' },
      { label: 'Balanço Branco (WB)', value: profile.wb, note: 'Trave em Kelvin fixo' },
      { label: 'Compensação (EV)', value: profile.ev, note: 'Ajuste fino de exposição' },
      { label: 'Formato Arquivo', value: formatText, note: 'Desative HDR automático' }
    ];

    document.getElementById('modal-hud').innerHTML = hudItems.map(item => `
      <div class="hud-item">
        <div class="hud-item-label">${escapeHTML(item.label)}</div>
        <div class="hud-item-value">${escapeHTML(item.value)}</div>
        <div class="hud-item-note">${escapeHTML(item.note)}</div>
      </div>
    `).join('');

    document.getElementById('modal-checklist').innerHTML = profile.checklist
      .map(tip => `<li>${escapeHTML(tip)}</li>`)
      .join('');

    document.getElementById('scenario-modal').classList.remove('hidden');
  }

  function closeScenarioModal() {
    document.getElementById('scenario-modal').classList.add('hidden');
    state.selectedScenarioId = null;
  }

  function calculateAstro() {
    const focalEl = document.getElementById('astro-lens');
    const rigorEl = document.getElementById('astro-rigor');
    const resEl = document.getElementById('astro-result');
    const tipEl = document.getElementById('astro-tip');
    if (!focalEl || !rigorEl || !resEl) return;

    const focal = Number(focalEl.value) || 24;
    const rule = Number(rigorEl.value) || 350;
    const maxSeconds = rule / focal;

    resEl.textContent = `${maxSeconds.toFixed(1)}s`;
    if (focal >= 70) {
      tipEl.textContent = 'Lentes tele exigem rastreador estelar (star tracker) para exposições acima de 5s.';
    } else if (focal <= 15) {
      tipEl.textContent = 'Lente Ultrawide permite exposições longas captando grande área da Via Láctea.';
    } else {
      tipEl.textContent = 'Use temporizador de 5s e foco manual em Infinito (∞).';
    }
  }

  function formatShutterSpeed(seconds) {
    if (seconds >= 1) {
      return seconds >= 10 ? `${Math.round(seconds)}s` : `${seconds.toFixed(1)}s`;
    }
    const denom = Math.round(1 / seconds);
    return `1/${denom}s`;
  }

  function calculateND() {
    const baseShutter = Number(document.getElementById('nd-base-shutter')?.value) || 0.016667;
    const baseIso = Number(document.getElementById('nd-base-iso')?.value) || 400;
    const targetIso = Number(document.getElementById('nd-target-iso')?.value) || 50;
    const ndStops = Number(document.getElementById('nd-stops')?.value) || 0;

    const isoFactor = baseIso / targetIso;
    const ndFactor = Math.pow(2, ndStops);
    const newSeconds = baseShutter * isoFactor * ndFactor;

    const resEl = document.getElementById('nd-result');
    const warnEl = document.getElementById('nd-warning');
    if (resEl) resEl.textContent = formatShutterSpeed(newSeconds);
    if (warnEl) {
      warnEl.textContent = newSeconds > 0.066
        ? 'Tripé obrigatório para evitar fotos tremidas neste tempo de exposição.'
        : 'Velocidade segura para captura na mão livre.';
    }
  }

  function renderCustomPresets() {
    const container = document.getElementById('custom-presets-list');
    if (!container) return;

    if (!state.customPresets.length) {
      container.innerHTML = `<p class="card-subtitle">Nenhum preset salvo ainda. Salve suas receitas acima ou copie um cenário pronto.</p>`;
      return;
    }

    container.innerHTML = state.customPresets.map(p => `
      <article class="scenario-card">
        <div class="scenario-top">
          <span class="badge-cat">${escapeHTML(p.date || 'Preset Salvo')}</span>
          <button type="button" class="btn-danger-sm" data-action="delete-preset" data-id="${escapeHTML(p.id)}">Excluir</button>
        </div>
        <h3>${escapeHTML(p.title)}</h3>
        <p class="scenario-desc">${escapeHTML(p.notes || 'Sem observações adicionais.')}</p>
        <div class="quick-specs">
          <div><span>ISO</span>${escapeHTML(p.iso)}</div>
          <div><span>SHUTTER</span>${escapeHTML(p.shutter)}</div>
          <div><span>WB / MF</span>${escapeHTML(p.wb)} • ${escapeHTML(p.focus)}</div>
        </div>
      </article>
    `).join('');
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
    saveState();
  }

  // Delegação Centralizada de Cliques
  document.addEventListener('click', (event) => {
    try {
      const target = event.target.closest('[data-action]');
      if (!target) return;

      const action = target.dataset.action;

      if (action === 'close-diagnostic') {
        document.getElementById('diagnostic-box')?.classList.add('hidden');
      } else if (action === 'toggle-night-vision') {
        state.nightVision = !state.nightVision;
        applyTheme();
        saveState();
      } else if (action === 'toggle-tripod') {
        state.gear.stabilization = state.gear.stabilization === 'tripod' ? 'handheld' : 'tripod';
        syncGearUI();
        renderScenarios();
        saveState();
      } else if (action === 'switch-tab') {
        switchTab(target.dataset.tab);
      } else if (action === 'filter-category') {
        state.activeCategory = target.dataset.category;
        document.querySelectorAll('#category-filters .pill').forEach(p => {
          p.classList.toggle('active', p.dataset.category === state.activeCategory);
        });
        renderScenarios();
        saveState();
      } else if (action === 'open-scenario') {
        openScenarioModal(target.dataset.id);
      } else if (action === 'close-modal') {
        closeScenarioModal();
      } else if (action === 'clone-to-diary') {
        const sc = SCENARIOS.find(item => item.id === state.selectedScenarioId);
        if (!sc) return;
        const profile = state.gear.stabilization === 'tripod' ? sc.tripod : sc.handheld;
        state.customPresets.unshift({
          id: `preset_${Date.now()}`,
          title: `${sc.title} (${state.gear.stabilization === 'tripod' ? 'Tripé' : 'Mão Livre'})`,
          iso: profile.iso,
          shutter: profile.shutter,
          wb: profile.wb,
          focus: profile.focus,
          notes: profile.checklist[0] || '',
          date: new Date().toLocaleDateString('pt-BR')
        });
        saveState();
        renderCustomPresets();
        closeScenarioModal();
        switchTab('diary');
      } else if (action === 'save-custom-preset') {
        const title = document.getElementById('preset-title')?.value.trim();
        const iso = document.getElementById('preset-iso')?.value.trim();
        const shutter = document.getElementById('preset-shutter')?.value.trim();
        const wb = document.getElementById('preset-wb')?.value.trim();
        const focus = document.getElementById('preset-focus')?.value.trim();
        const notes = document.getElementById('preset-notes')?.value.trim();

        if (!title || !iso || !shutter) {
          showDiagnostic('Preencha ao menos Nome, ISO e Obturador para salvar o preset.');
          return;
        }

        state.customPresets.unshift({
          id: `preset_${Date.now()}`,
          title,
          iso,
          shutter,
          wb: wb || 'Auto',
          focus: focus || 'AF',
          notes: notes || '',
          date: new Date().toLocaleDateString('pt-BR')
        });

        saveState();
        renderCustomPresets();
        document.getElementById('custom-preset-form')?.reset();
      } else if (action === 'delete-preset') {
        const id = target.dataset.id;
        state.customPresets = state.customPresets.filter(p => p.id !== id);
        saveState();
        renderCustomPresets();
      } else if (action === 'export-json') {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lumepro-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      showDiagnostic(`Erro na interação: ${err.message}`);
    }
  });

  // Delegação Centralizada de Alterações (Inputs / Selects)
  document.addEventListener('change', (event) => {
    try {
      const target = event.target.closest('[data-change]');
      if (!target) return;

      const changeAction = target.dataset.change;

      if (changeAction === 'update-gear') {
        state.gear.aperture = document.getElementById('gear-aperture').value;
        state.gear.stabilization = document.getElementById('gear-stabilization').value;
        state.gear.raw = document.getElementById('gear-raw').checked;
        state.gear.ultrawide = document.getElementById('gear-ultrawide').checked;
        state.gear.tele = document.getElementById('gear-tele').checked;
        syncGearUI();
        renderScenarios();
        saveState();
      } else if (changeAction === 'calc-astro') {
        calculateAstro();
      } else if (changeAction === 'calc-nd') {
        calculateND();
      } else if (changeAction === 'import-json') {
        const file = target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const imported = JSON.parse(e.target.result);
            if (!imported || !Array.isArray(imported.customPresets)) {
              throw new Error('Arquivo JSON inválido.');
            }
            state.customPresets = imported.customPresets;
            if (imported.gear) state.gear = { ...state.gear, ...imported.gear };
            saveState();
            syncGearUI();
            renderScenarios();
            renderCustomPresets();
          } catch (parseErr) {
            showDiagnostic(`Falha ao importar JSON: ${parseErr.message}`);
          }
        };
        reader.readAsText(file);
        target.value = '';
      }
    } catch (err) {
      showDiagnostic(`Erro ao atualizar parâmetro: ${err.message}`);
    }
  });

  // Inicialização & Registro do Service Worker
  function init() {
    try {
      applyTheme();
      syncGearUI();
      renderScenarios();
      renderCustomPresets();
      calculateAstro();
      calculateND();
      switchTab(state.activeTab || 'presets');

      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('./sw.js').catch((err) => {
            showDiagnostic(`Aviso Offline (SW): ${err.message}`);
          });
        });
      }
    } catch (err) {
      showDiagnostic(`Erro crítico na inicialização: ${err.message}`);
    }
  }

  init();
})();