# LumePro — Assistente de Fotografia Manual & Modo Pro

**LumePro** é um Progressive Web App (PWA) *mobile-first* e *offline-first* projetado para ajudar fotógrafos mobile a configurarem os parâmetros exatos do **Modo Pro / Manual** da câmera do smartphone (Samsung Expert RAW, Modo Pro nativo Android, Halide, ProCam, Lightroom Mobile, entre outros).

Hospedado 100% de forma estática no **GitHub Pages**, sem backend, sem coleta de dados e pronto para uso em campo mesmo sem sinal de internet.

---

## Principais Funcionalidades

- **Catálogo de Cenários Fotográficos:** Receitas rápidas com valores recomendados de **ISO**, **Velocidade do Obturador (Shutter Speed)**, **Foco Manual (MF)**, **Balanço de Branco (Kelvin)**, **Compensação de Exposição (EV)**, **Formato (RAW/DNG vs. JPEG)** e **Checklist prático de campo**.
- **Adaptação Dinâmica ao Equipamento:** Recalcula automaticamente as recomendações com base no uso de **Tripé vs. Mão Livre**, abertura da lente principal (`f/1.4` a `f/2.2`) e suporte a RAW.
- **Calculadoras Fotográficas Offline:**
  - **Calculadora Astro (Regra dos 500 / 350 / NPF):** Calcula o tempo máximo de exposição sem rastro de estrelas de acordo com a lente selecionada (Ultrawide, Principal 1x ou Teleobjetiva).
  - **Exposição Equivalente & Filtro ND:** Calcula o novo tempo de obturador ao reduzir o ISO ou acoplar filtros ND (ND8, ND64, ND1000).
- **Modo Visão Noturna (Luz Vermelha):** Alterna toda a interface para tons vermelho-escuro de baixíssimo brilho, preservando a adaptação das pupilas durante sessões noturnas e de astrofotografia.
- **Diário de Cliques & Backup Local:** Salve suas próprias receitas personalizadas no `localStorage` e faça backup ou restauração via arquivos `.json`.

---

## Estrutura do Projeto

```text
lume-pro/
├── index.html      # Estrutura semântica, meta tags PWA e modais
├── styles.css      # Design OLED alto contraste e tema Luz Vermelha
├── app.js          # Lógica offline, calculadoras, estado local e delegação de eventos
├── manifest.json   # Configuração de instalação PWA (standalone) e ícones SVG embutidos
├── sw.js           # Service Worker (estratégia network-first com fallback offline)
└── README.md       # Documentação do projeto