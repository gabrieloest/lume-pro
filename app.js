(() => {
  'use strict';

  const STORAGE_KEY = 'lumepro_state_v4';
  let deferredInstallPrompt = null;
  let isSessionUnlocked = false;

  const DEVICE_PROFILES = {
    'poco-x7-pro': {
      name: 'POCO X7 Pro (Sony IMX882 • f/1.5)',
      aperture: 'f/1.4',
      sensorTier: 'medium',
      raw: true,
      ultrawide: true,
      tele: false,
      recommendedLensFocal: '24',
      appTip: 'Abra o Modo Pro na câmera nativa da HyperOS e ative RAW/DNG no topo. A lente principal f/1.5 com OIS capta bastante luz; evite zoom digital acima de 2x à noite.'
    },
    'samsung-s24u': {
      name: 'Samsung Galaxy S23 / S24 / S25 Ultra',
      aperture: 'f/1.7',
      sensorTier: 'large',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'Use o Samsung Expert RAW (16-bit DNG) ou Modo Pro nativo. Para Via Láctea, o Expert RAW possui modo Astrofoto dedicado.'
    },
    'samsung-s-base': {
      name: 'Samsung Galaxy S22 / S23 / S24 / S25',
      aperture: 'f/1.7',
      sensorTier: 'medium',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'Abra a câmera nativa > Mais > Pro ou baixe o Samsung Expert RAW na Galaxy Store para arquivos DNG.'
    },
    'samsung-a': {
      name: 'Samsung Galaxy Série A (A35 / A54 / A55)',
      aperture: 'f/1.7',
      sensorTier: 'compact',
      raw: false,
      ultrawide: true,
      tele: false,
      recommendedLensFocal: '24',
      appTip: 'Use o Modo Pro nativo (Mais > Pro). Evite ultrapassar ISO 800 à noite para preservar nitidez.'
    },
    'iphone-pro': {
      name: 'Apple iPhone Pro / Pro Max (14 / 15 / 16)',
      aperture: 'f/1.7',
      sensorTier: 'large',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'Use Halide, ProCam, Moment ou Lightroom Mobile em modo ProRAW / DNG para controle manual completo de obturador e ISO.'
    },
    'iphone-base': {
      name: 'Apple iPhone Padrão (13 / 14 / 15 / 16)',
      aperture: 'f/1.4',
      sensorTier: 'medium',
      raw: true,
      ultrawide: true,
      tele: false,
      recommendedLensFocal: '24',
      appTip: 'Use Adobe Lightroom Mobile (gratuito) ou Halide para destravar controle manual de ISO, Velocidade e DNG.'
    },
    'pixel-pro': {
      name: 'Google Pixel 7 / 8 / 9 Pro',
      aperture: 'f/1.7',
      sensorTier: 'large',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'Na Câmera Pixel, toque no ícone de ajustes (canto inferior direito) > Controles Pro para liberar ISO, Obturador e Foco Manual + RAW.'
    },
    'xiaomi-ultra': {
      name: 'Xiaomi 13 / 14 / 15 Pro & Ultra',
      aperture: 'f/1.4',
      sensorTier: 'large',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'Ative o Modo Pro nativo e habilite RAW / UltraRAW (14-bit). Sensores de 1" suportam ISO 1600–3200 limpo.'
    },
    'motorola-edge': {
      name: 'Motorola Edge 40 / 50 Pro & Ultra',
      aperture: 'f/1.4',
      sensorTier: 'medium',
      raw: true,
      ultrawide: true,
      tele: true,
      recommendedLensFocal: '24',
      appTip: 'A abertura f/1.4 capta ~45% mais luz que f/1.8, permitindo usar ISO mais baixo em fotos noturnas.'
    },
    'custom': {
      name: 'Smartphone Padrão (Modo Manual / Pro)',
      aperture: 'f/1.7',
      sensorTier: 'medium',
      raw: true,
      ultrawide: true,
      tele: false,
      recommendedLensFocal: '24',
      appTip: 'Abra o Modo Pro / Manual da câmera nativa ou use o Adobe Lightroom Mobile para controle total.'
    }
  };

  const DEFAULT_STATE = {
    schemaVersion: 4,
    nightVision: false,
    activeView: 'presets',
    activeCategory: 'all',
    selectedScenarioId: null,
    onboardingCompleted: false,
    pinHash: null,
    gear: {
      devicePreset: 'custom',
      aperture: 'f/1.7',
      sensorTier: 'medium',
      stabilization: 'handheld',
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
      desc: 'Captura do núcleo galáctico e nebulosas com baixo ruído e estrelas pontuais.',
      requiresTripod: true,
      tripod: {
        iso: '1600 – 3200',
        shutter: '15s – 30s',
        focus: 'Infinito (0.95 – 1.0)',
        wb: '3900K – 4200K',
        ev: '0.0 EV',
        checklist: [
          'Afaste-se 50 a 100 km da poluição luminosa urbana durante a Lua Nova.',
          'Use sempre a lente principal (1x) sem zoom digital para máxima captação de luz.',
          'Ative o temporizador de 5s ou controle remoto Bluetooth para evitar vibração.',
          'Capture 5 a 10 fotos consecutivas em RAW/DNG para empilhamento (stacking) e redução de ruído.'
        ]
      },
      handheld: {
        iso: '3200 – 6400',
        shutter: '1/4s – 1/2s',
        focus: 'Infinito (0.95 – 1.0)',
        wb: '4000K',
        ev: '+0.3 EV',
        checklist: [
          'Sem tripé, apoie o smartphone contra uma pedra, carro ou muro para evitar borrões.',
          'Use a lente principal (1x) pois possui a maior abertura óptica.',
          'Ative o modo RAW/DNG para recuperar sombras na pós-produção.'
        ]
      }
    },
    {
      id: 'star-trails',
      category: 'astro',
      categoryLabel: 'Astrofotografia',
      title: 'Rastros de Estrelas (Star Trails)',
      desc: 'Registra o movimento aparente de rotação da Terra em arcos ou círculos estelares.',
      requiresTripod: true,
      tripod: {
        iso: '1600',
        shutter: '30s (× 100–120 fotos)',
        focus: 'Infinito (1.0)',
        wb: '4000K',
        ev: '0.0 EV',
        checklist: [
          'Aponte para Norte ou Sul para obter círculos concêntricos; Leste ou Oeste geram linhas retas.',
          'Programe 100 a 120 disparos seguidos de 30s (cerca de 1 hora) usando disparo contínuo ou app intervalômetro (Intervalometer no Android / Even Longer no iOS).',
          'Conecte um powerbank ao aparelho: 1 hora de longa exposição consome bastante bateria.',
          'Empilhe os quadros posteriormente (StarStaX / Sequator / Photoshop).'
        ]
      },
      handheld: {
        iso: '3200',
        shutter: '1/2s (Não recomendado)',
        focus: 'Infinito (1.0)',
        wb: '4000K',
        ev: '0.0 EV',
        checklist: [
          'Impossível capturar rastros de estrelas segurando na mão (exige 45–60 min contínuos).',
          'Fixe o aparelho em um tripé firme e ative o Modo Tripé no topo.'
        ]
      }
    },
    {
      id: 'auroras',
      category: 'astro',
      categoryLabel: 'Astrofotografia',
      title: 'Auroras Boreais / Austrais',
      desc: 'Congela cortinas de luzes polares rápidas sem transformar o céu em borrão.',
      requiresTripod: true,
      tripod: {
        iso: '3200',
        shutter: '5s – 8s',
        focus: 'Infinito (0.95 – 1.0)',
        wb: '4000K – 4500K',
        ev: '0.0 EV',
        checklist: [
          'Não ultrapasse 5s a 8s: auroras se movem rápido e exposições longas (20s+) perdem a definição das cortinas.',
          'Use a lente principal (1x) e proteja o tripé contra rajadas de vento.',
          'Capture sequências contínuas em RAW para escolher o pico de intensidade solar.'
        ]
      },
      handheld: {
        iso: '3200 – 6400',
        shutter: '1/4s – 1/2s',
        focus: 'Infinito (1.0)',
        wb: '4200K',
        ev: '+0.3 EV',
        checklist: [
          'Apoie o aparelho em superfície rígida e use lente 1x.',
          'Ative o Modo Tripé se tiver apoio firme para atingir 5 segundos.'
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
          'Use a maior lente teleobjetiva óptica disponível (se houver); evite zoom digital exagerado.',
          'Trave a medição de luz (AE Lock) diretamente sobre o disco lunar.'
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
          'Limpe a lente com pano de microfibra para evitar lens flare.'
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
          'Ative o modo contínuo (burst) e dispare 5 fotos seguidas; escolha a mais nítida.'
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
          'Posicione o tripé em passarela ou calçada firme longe de vibrações.',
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
          'Holofotes enganam o fotômetro: reduza EV para -1.0 para salvar detalhes do rosto.',
          'Use lente principal (1x) sempre que possível para maior entrada de luz.'
        ]
      },
      handheld: {
        iso: '400 – 1250',
        shutter: '1/200s – 1/320s',
        focus: 'AF-C ou MF no palco',
        wb: '4600K',
        ev: '-1.0 EV',
        checklist: [
          'Priorize velocidade acima de 1/200s para congelar gestos rápidos.',
          'Trave o Balanço de Branco em ~4600K para preservar as cores da iluminação.'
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
          'Desligue o flash e o Auto-HDR para o celular não tentar clarear as sombras.',
          'Fotografe de baixo para cima para isolar o contorno contra o céu.'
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
          'Trave o foco manualmente antes de apagar as luzes usando uma lanterna como guia.',
          'Use roupas escuras para não aparecer no quadro durante o movimento.',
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
          'Apoie o celular em uma mesa ou tripé improvisado.',
          'Ative o Modo Tripé no topo para ver os tempos ideais de 8s a 15s.'
        ]
      }
    }
  ];

  // Utilitários de Diagnóstico & Segurança
  function showRuntimeError(msg) {
    const box = document.getElementById('runtime-error-box');
    const text = document.getElementById('runtime-error-message');
    if (box && text) {
      text.textContent = msg;
      box.classList.remove('hidden');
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

  // Estado Local Defensivo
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
      showRuntimeError(`Erro ao carregar estado local: ${err.message}`);
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showRuntimeError(`Falha ao salvar dados localmente: ${err.message}`);
    }
  }

  // Hash SHA-256 com fallback determinístico para PIN
  async function hashPin(pin) {
    const data = new TextEncoder().encode(`lumepro_salt_${pin}`);
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let hash = 2166136261;
    for (let i = 0; i < data.length; i++) {
      hash ^= data[i];
      hash = Math.imul(hash, 16777619);
    }
    return `fnv_${(hash >>> 0).toString(16)}`;
  }

  // Criptografia Ponta a Ponta (PBKDF2 + AES-GCM 256-bit) para Backup
  async function encryptBackup(jsonString, password) {
    const enc = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    const key = await window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv }, key, enc.encode(jsonString)
    );
    const toB64 = (arr) => btoa(String.fromCharCode(...new Uint8Array(arr)));
    return JSON.stringify({
      encrypted: true,
      alg: 'PBKDF2-AES-GCM-256',
      salt: toB64(salt),
      iv: toB64(iv),
      ciphertext: toB64(cipherBuf)
    }, null, 2);
  }

  async function decryptBackup(payloadObj, password) {
    const fromB64 = (b64) => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    const key = await window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: fromB64(payloadObj.salt), iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const plainBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64(payloadObj.iv) },
      key,
      fromB64(payloadObj.ciphertext)
    );
    return new TextDecoder().decode(plainBuf);
  }

  // Autodetecção de Smartphone
  async function detectSmartphoneModel() {
    let rawModel = '';
    const ua = navigator.userAgent || '';
    try {
      if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
        const hints = await navigator.userAgentData.getHighEntropyValues(['model']);
        if (hints.model) rawModel = hints.model.trim();
      }
    } catch (_) {}

    if (!rawModel) {
      const m = ua.match(/Android\s[\d.]+;\s([^;)]+)/i);
      if (m && m[1] && m[1] !== 'K') rawModel = m[1].trim();
      else if (/iPhone/i.test(ua)) rawModel = 'iPhone';
    }

    const code = rawModel.toUpperCase();
    let profileKey = 'custom';
    let label = rawModel ? `Aparelho detectado: ${rawModel}` : 'Selecione o modelo do seu smartphone abaixo:';

    if (/POCO\s?X7\s?PRO|2412DPC0A/i.test(code)) {
      profileKey = 'poco-x7-pro';
      label = `Detectado: POCO X7 Pro (${rawModel})`;
    } else if (/SM-S9[0-9]8|SM-N986|SM-S918|SM-S928|SM-S938/.test(code)) {
      profileKey = 'samsung-s24u';
      label = `Detectado: Samsung Galaxy Ultra (${rawModel})`;
    } else if (/SM-S9[0-9][16]|SM-G99/.test(code)) {
      profileKey = 'samsung-s-base';
      label = `Detectado: Samsung Galaxy S (${rawModel})`;
    } else if (/SM-A[35][456]/.test(code)) {
      profileKey = 'samsung-a';
      label = `Detectado: Samsung Galaxy Série A (${rawModel})`;
    } else if (/PIXEL\s?[789]\s?PRO/i.test(code)) {
      profileKey = 'pixel-pro';
      label = `Detectado: Google ${rawModel}`;
    } else if (/2210132|2304FPN6|23116PN5|24030PN6|XIAOMI.*(PRO|ULTRA)/i.test(code)) {
      profileKey = 'xiaomi-ultra';
      label = `Detectado: Xiaomi Flagship (${rawModel})`;
    } else if (/XT2301|XT2401|EDGE\s?[45]0/i.test(code)) {
      profileKey = 'motorola-edge';
      label = `Detectado: Motorola Edge (${rawModel})`;
    } else if (/IPHONE/i.test(code)) {
      const maxDim = Math.max(window.screen.width, window.screen.height);
      const dpr = window.devicePixelRatio || 1;
      if (dpr >= 3 && maxDim >= 852) {
        profileKey = 'iphone-pro';
        label = 'Detectado: Apple iPhone Pro / Pro Max';
      } else {
        profileKey = 'iphone-base';
        label = 'Detectado: Apple iPhone Padrão';
      }
    }

    return { profileKey, label };
  }

  function applyDeviceProfile(profileKey) {
    const profile = DEVICE_PROFILES[profileKey] || DEVICE_PROFILES.custom;
    state.gear.devicePreset = profileKey;
    state.gear.aperture = profile.aperture;
    state.gear.sensorTier = profile.sensorTier;
    state.gear.raw = profile.raw;
    state.gear.ultrawide = profile.ultrawide;
    state.gear.tele = profile.tele;
    const astroLens = document.getElementById('astro-lens');
    if (astroLens && profile.recommendedLensFocal) astroLens.value = profile.recommendedLensFocal;
  }

  // Renderizações Isoladas com try/catch
  function renderThemeAndOverlays() {
    try {
      const btnNight = document.getElementById('btn-night-vision');
      if (state.nightVision) {
        document.documentElement.setAttribute('data-theme', 'red');
        btnNight?.setAttribute('aria-pressed', 'true');
      } else {
        document.documentElement.removeAttribute('data-theme');
        btnNight?.setAttribute('aria-pressed', 'false');
      }

      const pinOverlay = document.getElementById('pin-lock-overlay');
      const onboardOverlay = document.getElementById('onboarding-overlay');

      if (state.pinHash && !isSessionUnlocked) {
        pinOverlay?.classList.add('active');
        onboardOverlay?.classList.remove('active');
      } else {
        pinOverlay?.classList.remove('active');
        if (!state.onboardingCompleted) {
          onboardOverlay?.classList.add('active');
        } else {
          onboardOverlay?.classList.remove('active');
        }
      }
    } catch (err) {
      showRuntimeError(`Erro ao renderizar tema/overlays: ${err.message}`);
    }
  }

  function renderGearAndSettings() {
    try {
      const isTripod = state.gear.stabilization === 'tripod';
      const quickLabel = document.getElementById('tripod-status-label');
      if (quickLabel) quickLabel.textContent = isTripod ? 'Tripé Ativo' : 'Mão Livre';

      const banner = document.getElementById('gear-summary-banner');
      if (banner) {
        const rawTxt = state.gear.raw ? 'RAW' : 'JPEG';
        const stabTxt = isTripod ? 'Modo Tripé' : 'Modo Mão Livre';
        banner.innerHTML = `<span><strong>${escapeHTML(state.gear.aperture)}</strong> • ${rawTxt}</span><span>${stabTxt}</span>`;
      }

      const profile = DEVICE_PROFILES[state.gear.devicePreset] || DEVICE_PROFILES.custom;
      const devSelect = document.getElementById('gear-device-preset');
      const appTip = document.getElementById('device-app-tip');
      const apEl = document.getElementById('gear-aperture');
      const sensorEl = document.getElementById('gear-sensor-tier');
      const stabEl = document.getElementById('gear-stabilization');
      const rawEl = document.getElementById('gear-raw');
      const uwEl = document.getElementById('gear-ultrawide');
      const teleEl = document.getElementById('gear-tele');

      if (devSelect) devSelect.value = state.gear.devicePreset || 'custom';
      if (appTip) appTip.textContent = profile.appTip;
      if (apEl) apEl.value = state.gear.aperture;
      if (sensorEl) sensorEl.value = state.gear.sensorTier || 'medium';
      if (stabEl) stabEl.value = state.gear.stabilization;
      if (rawEl) rawEl.checked = state.gear.raw;
      if (uwEl) uwEl.checked = state.gear.ultrawide;
      if (teleEl) teleEl.checked = state.gear.tele;

      const pinControls = document.getElementById('pin-active-controls');
      const btnSetPin = document.getElementById('btn-set-pin');
      if (state.pinHash) {
        pinControls?.classList.remove('hidden');
        if (btnSetPin) btnSetPin.textContent = 'Alterar PIN';
      } else {
        pinControls?.classList.add('hidden');
        if (btnSetPin) btnSetPin.textContent = 'Ativar PIN';
      }
    } catch (err) {
      showRuntimeError(`Erro ao renderizar ajustes: ${err.message}`);
    }
  }

  function adaptIsoForGear(isoRange) {
    if (state.gear.sensorTier === 'compact' && isoRange.includes('3200')) {
      return isoRange.replace('3200', '1600 (teto sensor)');
    }
    if (state.gear.aperture === 'f/1.4' && isoRange.includes('3200')) {
      return isoRange.replace('3200', '2500 (ganho f/1.4–f/1.5)');
    }
    return isoRange;
  }

  function renderScenarios() {
    try {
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
              <div><span>ISO</span>${escapeHTML(adaptIsoForGear(profile.iso))}</div>
              <div><span>SHUTTER</span>${escapeHTML(profile.shutter)}</div>
              <div><span>WB</span>${escapeHTML(profile.wb)}</div>
            </div>
          </article>
        `;
      }).join('');
    } catch (err) {
      showRuntimeError(`Erro ao renderizar cenários: ${err.message}`);
    }
  }

  function renderCalculators() {
    try {
      const focal = Number(document.getElementById('astro-lens')?.value) || 24;
      const rule = Number(document.getElementById('astro-rigor')?.value) || 350;
      const astroRes = document.getElementById('astro-result');
      const astroTip = document.getElementById('astro-tip');
      if (astroRes) astroRes.textContent = `${(rule / focal).toFixed(1)}s`;
      if (astroTip) {
        astroTip.textContent = focal >= 70
          ? 'Lentes tele exigem rastreador estelar acima de 5s.'
          : 'Use temporizador de 5s e foco manual em Infinito (∞).';
      }

      const baseShutter = Number(document.getElementById('nd-base-shutter')?.value) || 0.016667;
      const baseIso = Number(document.getElementById('nd-base-iso')?.value) || 400;
      const targetIso = Number(document.getElementById('nd-target-iso')?.value) || 50;
      const ndStops = Number(document.getElementById('nd-stops')?.value) || 0;
      const newSeconds = baseShutter * (baseIso / targetIso) * Math.pow(2, ndStops);

      const ndRes = document.getElementById('nd-result');
      const ndWarn = document.getElementById('nd-warning');
      if (ndRes) {
        ndRes.textContent = newSeconds >= 1
          ? (newSeconds >= 10 ? `${Math.round(newSeconds)}s` : `${newSeconds.toFixed(1)}s`)
          : `1/${Math.round(1 / newSeconds)}s`;
      }
      if (ndWarn) {
        ndWarn.textContent = newSeconds > 0.066
          ? 'Tripé obrigatório para evitar fotos tremidas neste tempo.'
          : 'Velocidade segura para captura na mão livre.';
      }
    } catch (err) {
      showRuntimeError(`Erro nas calculadoras: ${err.message}`);
    }
  }

  function renderDiary() {
    try {
      const container = document.getElementById('custom-presets-list');
      const countLabel = document.getElementById('diary-count-label');
      if (countLabel) countLabel.textContent = `${state.customPresets.length} presets salvos`;
      if (!container) return;

      if (!state.customPresets.length) {
        container.innerHTML = `<p class="card-subtitle">Nenhum preset salvo ainda. Crie um acima ou salve a partir de um cenário.</p>`;
        return;
      }

      container.innerHTML = state.customPresets.map(p => `
        <article class="scenario-card">
          <div class="scenario-top">
            <span class="badge-cat">${escapeHTML(p.date || 'Preset')}</span>
            <button type="button" class="btn-danger-sm" data-action="delete-preset" data-id="${escapeHTML(p.id)}">Excluir</button>
          </div>
          <h3>${escapeHTML(p.title)}</h3>
          <p class="scenario-desc">${escapeHTML(p.notes || 'Sem observações.')}</p>
          <div class="quick-specs">
            <div><span>ISO</span>${escapeHTML(p.iso)}</div>
            <div><span>SHUTTER</span>${escapeHTML(p.shutter)}</div>
            <div><span>WB / MF</span>${escapeHTML(p.wb)} • ${escapeHTML(p.focus)}</div>
          </div>
        </article>
      `).join('');
    } catch (err) {
      showRuntimeError(`Erro ao renderizar diário: ${err.message}`);
    }
  }

  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll('.nav-item').forEach(btn => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `view-${viewName}`);
    });
    persistState();
  }

  function openScenarioModal(id) {
    const sc = SCENARIOS.find(item => item.id === id);
    if (!sc) return;

    state.selectedScenarioId = id;
    const isTripod = state.gear.stabilization === 'tripod';
    const profile = isTripod ? sc.tripod : sc.handheld;
    const formatText = state.gear.raw ? 'RAW / DNG' : 'JPEG Alta Qualidade';

    document.getElementById('modal-category').textContent = sc.categoryLabel;
    document.getElementById('modal-title').textContent = sc.title;

    const alertEl = document.getElementById('modal-tripod-alert');
    alertEl.textContent = sc.requiresTripod && !isTripod
      ? 'Modo Mão Livre ativo: parâmetros limitados para evitar tremor. Ative o Tripé no topo para longa exposição.'
      : `Calibrado para ${state.gear.aperture} (${isTripod ? 'Tripé' : 'Mão Livre'}).`;

    const hudItems = [
      { label: 'ISO', value: adaptIsoForGear(profile.iso), note: 'Sensibilidade' },
      { label: 'Obturador (S)', value: profile.shutter, note: isTripod ? 'Timer 3s/5s' : 'Mãos firmes' },
      { label: 'Foco Manual (MF)', value: profile.focus, note: 'Use Focus Peaking' },
      { label: 'Balanço Branco', value: profile.wb, note: 'Kelvin fixo' },
      { label: 'Compensação EV', value: profile.ev, note: 'Exposição' },
      { label: 'Formato', value: formatText, note: 'Sem Auto-HDR' }
    ];

    document.getElementById('modal-hud').innerHTML = hudItems.map(i => `
      <div class="hud-item">
        <div class="hud-item-label">${escapeHTML(i.label)}</div>
        <div class="hud-item-value">${escapeHTML(i.value)}</div>
        <div class="hud-item-note">${escapeHTML(i.note)}</div>
      </div>
    `).join('');

    document.getElementById('modal-checklist').innerHTML = profile.checklist
      .map(c => `<li>${escapeHTML(c)}</li>`).join('');

    document.getElementById('scenario-modal')?.classList.add('active');
  }

  function closeScenarioModal() {
    document.getElementById('scenario-modal')?.classList.remove('active');
    state.selectedScenarioId = null;
  }

  // Captura do Prompt de Instalação PWA (beforeinstallprompt)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
      installBtn.style.display = 'inline-flex';
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
      installBtn.style.display = 'none';
    }
  });

  // Delegação Centralizada de Cliques
  document.addEventListener('click', async (event) => {
    try {
      const target = event.target.closest('[data-action]');
      if (!target) return;

      const action = target.dataset.action;

      if (action === 'install-pwa') {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        const choiceResult = await deferredInstallPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          target.style.display = 'none';
        }
        deferredInstallPrompt = null;
      } else if (action === 'dismiss-error') {
        document.getElementById('runtime-error-box')?.classList.add('hidden');
      } else if (action === 'reload-app') {
        window.location.reload();
      } else if (action === 'reset-app-state') {
        localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
      } else if (action === 'finish-onboarding') {
        const selectedDevice = document.getElementById('onboard-device-select')?.value || 'custom';
        const selectedStab = document.getElementById('onboard-stab-select')?.value || 'handheld';
        applyDeviceProfile(selectedDevice);
        state.gear.stabilization = selectedStab;
        state.onboardingCompleted = true;
        persistState();
        renderThemeAndOverlays();
        renderGearAndSettings();
        renderScenarios();
        renderCalculators();
      } else if (action === 'redetect-device') {
        const { profileKey, label } = await detectSmartphoneModel();
        const onbSelect = document.getElementById('onboard-device-select');
        const onbMsg = document.getElementById('onboarding-detect-msg');
        if (onbSelect) onbSelect.value = profileKey;
        if (onbMsg) onbMsg.textContent = label;
        state.onboardingCompleted = false;
        renderThemeAndOverlays();
      } else if (action === 'set-pin') {
        const rawPin = document.getElementById('pin-setup-input')?.value.trim() || '';
        if (!/^\d{4}$/.test(rawPin)) {
          showRuntimeError('O PIN deve conter exatamente 4 dígitos numéricos.');
          return;
        }
        state.pinHash = await hashPin(rawPin);
        isSessionUnlocked = true;
        document.getElementById('pin-setup-input').value = '';
        persistState();
        renderGearAndSettings();
      } else if (action === 'remove-pin') {
        state.pinHash = null;
        isSessionUnlocked = true;
        persistState();
        renderGearAndSettings();
      } else if (action === 'unlock-pin') {
        const attempt = document.getElementById('pin-unlock-input')?.value.trim() || '';
        const errEl = document.getElementById('pin-unlock-error');
        const attemptHash = await hashPin(attempt);
        if (attemptHash === state.pinHash) {
          isSessionUnlocked = true;
          errEl?.classList.add('hidden');
          document.getElementById('pin-unlock-input').value = '';
          renderThemeAndOverlays();
        } else {
          errEl?.classList.remove('hidden');
        }
      } else if (action === 'toggle-night-vision') {
        state.nightVision = !state.nightVision;
        persistState();
        renderThemeAndOverlays();
      } else if (action === 'toggle-tripod') {
        state.gear.stabilization = state.gear.stabilization === 'tripod' ? 'handheld' : 'tripod';
        persistState();
        renderGearAndSettings();
        renderScenarios();
      } else if (action === 'switch-view') {
        switchView(target.dataset.view);
      } else if (action === 'filter-category') {
        state.activeCategory = target.dataset.category;
        document.querySelectorAll('#category-filters .pill').forEach(p => {
          p.classList.toggle('active', p.dataset.category === state.activeCategory);
        });
        persistState();
        renderScenarios();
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
          iso: adaptIsoForGear(profile.iso),
          shutter: profile.shutter,
          wb: profile.wb,
          focus: profile.focus,
          notes: profile.checklist[0] || '',
          date: new Date().toLocaleDateString('pt-BR')
        });
        persistState();
        renderDiary();
        closeScenarioModal();
        switchView('diary');
      } else if (action === 'save-custom-preset') {
        const title = document.getElementById('preset-title')?.value.trim();
        const iso = document.getElementById('preset-iso')?.value.trim();
        const shutter = document.getElementById('preset-shutter')?.value.trim();
        const wb = document.getElementById('preset-wb')?.value.trim();
        const focus = document.getElementById('preset-focus')?.value.trim();
        const notes = document.getElementById('preset-notes')?.value.trim();

        if (!title || !iso || !shutter) {
          showRuntimeError('Preencha Nome, ISO e Obturador para salvar no diário.');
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
        persistState();
        renderDiary();
        document.getElementById('custom-preset-form')?.reset();
      } else if (action === 'delete-preset') {
        state.customPresets = state.customPresets.filter(p => p.id !== target.dataset.id);
        persistState();
        renderDiary();
      } else if (action === 'print-diary') {
        window.print();
      } else if (action === 'export-backup') {
        const passphrase = document.getElementById('backup-passphrase')?.value || '';
        const exportObj = {
          app: 'LumePro',
          exportedAt: new Date().toISOString(),
          gear: state.gear,
          customPresets: state.customPresets
        };
        const rawJson = JSON.stringify(exportObj, null, 2);
        const content = passphrase.trim()
          ? await encryptBackup(rawJson, passphrase.trim())
          : rawJson;

        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = passphrase.trim()
          ? `lumepro-encrypted-backup-${new Date().toISOString().slice(0, 10)}.json`
          : `lumepro-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      showRuntimeError(`Erro na ação: ${err.message}`);
    }
  });

  // Delegação Centralizada de Mudanças (Inputs / Selects)
  document.addEventListener('change', (event) => {
    try {
      const target = event.target.closest('[data-change]');
      if (!target) return;

      const changeAction = target.dataset.change;

      if (changeAction === 'select-device-profile') {
        applyDeviceProfile(target.value);
        persistState();
        renderGearAndSettings();
        renderScenarios();
        renderCalculators();
      } else if (changeAction === 'update-gear') {
        state.gear.devicePreset = 'custom';
        state.gear.aperture = document.getElementById('gear-aperture').value;
        state.gear.sensorTier = document.getElementById('gear-sensor-tier').value;
        state.gear.stabilization = document.getElementById('gear-stabilization').value;
        state.gear.raw = document.getElementById('gear-raw').checked;
        state.gear.ultrawide = document.getElementById('gear-ultrawide').checked;
        state.gear.tele = document.getElementById('gear-tele').checked;
        persistState();
        renderGearAndSettings();
        renderScenarios();
      } else if (changeAction === 'calc-astro' || changeAction === 'calc-nd') {
        renderCalculators();
      } else if (changeAction === 'import-backup') {
        const file = target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            let parsed = JSON.parse(e.target.result);
            if (parsed && parsed.encrypted) {
              const pass = document.getElementById('backup-passphrase')?.value.trim();
              if (!pass) {
                throw new Error('Este arquivo está criptografado. Informe a senha acima antes de importar.');
              }
              const decryptedStr = await decryptBackup(parsed, pass);
              parsed = JSON.parse(decryptedStr);
            }
            if (!parsed || !Array.isArray(parsed.customPresets)) {
              throw new Error('Estrutura de backup inválida.');
            }
            state.customPresets = parsed.customPresets;
            if (parsed.gear) state.gear = { ...state.gear, ...parsed.gear };
            persistState();
            renderGearAndSettings();
            renderScenarios();
            renderDiary();
          } catch (impErr) {
            showRuntimeError(`Falha na importação: ${impErr.message}`);
          }
        };
        reader.readAsText(file);
        target.value = '';
      }
    } catch (err) {
      showRuntimeError(`Erro ao processar alteração: ${err.message}`);
    }
  });

  // Inicialização
  async function init() {
    try {
      if (!state.onboardingCompleted) {
        const { profileKey, label } = await detectSmartphoneModel();
        const onbSelect = document.getElementById('onboard-device-select');
        const onbMsg = document.getElementById('onboarding-detect-msg');
        if (onbSelect) onbSelect.value = profileKey;
        if (onbMsg) onbMsg.textContent = label;
      }

      renderThemeAndOverlays();
      renderGearAndSettings();
      renderScenarios();
      renderCalculators();
      renderDiary();
      switchView(state.activeView || 'presets');

      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('./sw.js')
            .then((reg) => {
              if (reg && typeof reg.update === 'function') reg.update();
            })
            .catch((err) => {
              showRuntimeError(`Aviso Service Worker: ${err.message}`);
            });
        });
      }
    } catch (err) {
      showRuntimeError(`Erro crítico na inicialização: ${err.message}`);
    }
  }

  init();
})();