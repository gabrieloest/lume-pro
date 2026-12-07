# LumePro — Assistente de Fotografia Manual & Modo Pro

**LumePro** é um Progressive Web App (PWA) *mobile-first*, *offline-first* e *privacy-first* hospedado no GitHub Pages. Ele auxilia fotógrafos mobile a configurarem os parâmetros ideais do **Modo Pro / Manual** da câmera do smartphone (Samsung Expert RAW, Modo Pro nativo Android, Halide, ProCam, Lightroom Mobile) para cenários específicos de luz e movimento.

---

## Principais Funcionalidades

- **Onboarding com Detecção de Smartphone:** Identifica automaticamente o aparelho no primeiro acesso (`userAgentData` no Android / heurística de tela no iOS) e calibra abertura (`f/1.4` a `f/2.0`), tamanho do sensor e suporte a RAW/DNG.
- **Catálogo de Cenários Guiados:** Configurações prontas para **Astrofotografia** (Via Láctea, Lua Cheia), **Luz & Paisagem** (Golden Hour, Água Sedosa), **Urbano & Ação** (Rastros de Luz, Show/Palco) e **Criativo** (Silhueta, Light Painting), adaptadas automaticamente para **Tripé** ou **Mão Livre**.
- **Calculadoras Fotográficas Offline:**
  - **Calculadora Astro (Regra dos 500 / 350 / NPF):** Calcula o tempo máximo de obturador sem rastro estelar de acordo com a lente utilizada.
  - **Exposição Equivalente & Filtro ND:** Calcula o novo tempo de exposição ao reduzir ISO ou acoplar filtros ND8, ND64 e ND1000.
- **Modo Visão Noturna (Luz Vermelha):** Filtra toda a interface para tons vermelho-escuro, preservando a adaptação das pupilas em sessões noturnas.
- **Diário de Cliques & Impressão PDF:** Salve suas próprias receitas de campo e exporte uma folha limpa para impressão ou PDF (`@media print`).
- **Privacidade & Segurança Local:**
  - Bloqueio opcional por **PIN de 4 dígitos** (hash SHA-256 local).
  - Exportação e importação de backup local em JSON ou criptografado ponta a ponta (**PBKDF2 + AES-GCM 256-bit** via Web Crypto API).

---

## Arquitetura Privacy-First

- **Zero Backend:** Nenhuma telemetria, rastreador ou servidor externo.
- **100% Local:** Todo o estado reside no `localStorage` do dispositivo com proteção defensiva (`try/catch`) e caixa de diagnóstico visual.
- **Sem Dependências Externas:** HTML5, CSS3 e JavaScript puro (*Vanilla*), garantindo instalação instantânea e funcionamento offline completo.

---

## Estrutura de Arquivos

```text
lume-pro/
├── index.html      # Marcação semântica, meta tags PWA, onboarding, PIN lock e modais
├── styles.css      # Design mobile-first OLED, tema Luz Vermelha e @media print
├── app.js          # Motor offline, Web Crypto API, calculadoras e delegação de eventos
├── manifest.json   # Configuração standalone PWA e ícones SVG embutidos
├── sw.js           # Service Worker network-first com fallback offline
└── README.md       # Documentação do projeto