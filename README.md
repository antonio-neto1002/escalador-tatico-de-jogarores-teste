# ⚽ Escalador Tático

Montador de escalação de futebol com campo desenhado em SVG. HTML/CSS/JS vanilla — sem frameworks.

![Preview](https://img.shields.io/badge/stack-HTML%2FCSS%2FJS-orange) ![License](https://img.shields.io/badge/license-MIT-green)

## Como rodar

```bash
# Opção 1: Python (recomendado)
python -m http.server 8000
# Acesse http://localhost:8000

# Opção 2: Node.js
npx serve .

# Opção 3: VS Code
# Instale a extensão "Live Server" → botão direito → "Open with Live Server"
```

> ⚠️ Não abra o `index.html` direto no navegador (`file://`). O CORS bloqueia carregamento de arquivos externos (fonts, etc).

## Estrutura do projeto

```
escalador-tatico/
├── index.html      ← Estrutura HTML (176 linhas)
├── styles.css      ← Estilos organizados por seção (573 linhas)
├── app.js          ← Lógica da aplicação (894 linhas)
└── README.md
```

### `index.html`
HTML semântico e limpo. Referencia `styles.css` e `app.js`. Contém:
- Campo SVG com linhas, áreas e círculo central
- Sidebar com controles (formação, cor, ações)
- Modal de edição de jogadores
- Modal de comparação de formações
- Painel de reservas
- Toast de notificações

### `styles.css`
CSS organizado em seções com comentários:
- **Reset & Variables** — cores, fontes, espaçamento
- **Layout** — flexbox principal
- **Sidebar** — controles laterais
- **Field** — campo SVG
- **Players** — estilos dos jogadores
- **Formation Animation** — keyframes de transição
- **Formation Tooltip** — tooltip flutuante
- **Modal** — edição de jogadores
- **Reserve Bench** — banco de reservas
- **Compare Modal** — comparação de formações
- **Toast** — notificações
- **Responsive** — mobile (≤768px)

### `app.js`
JavaScript modular com seções bem definidas:

| Seção | Responsabilidade |
|-------|-----------------|
| `CONSTANTS & DATA` | Coordenadas das 6 formações, posições, análises táticas |
| `STATE` | Objeto central com todo o estado da aplicação |
| `PERSISTENCE` | Salva/carrega do `localStorage` |
| `URL SHARING` | Codifica/decodifica estado na URL (Base64) |
| `TOAST` | Notificações visuais |
| `PLAYER RENDERING` | Cria elementos SVG dos jogadores |
| `FORMATION ANIMATION` | Transições com easing `easeOutBack` + stagger |
| `DRAG & DROP` | Reposicionamento livre (mouse + touch) |
| `MODAL` | Edição de nome, número e posição |
| `RESERVE BENCH` | Banco de reservas com drag-and-drop |
| `EXPORT PNG` | Exporta campo como imagem PNG |
| `FORMATION COMPARISON` | Compara duas formações lado a lado |
| `RESET` | Reseta tudo ao estado padrão |
| `INIT` | Event listeners e inicialização |

## Funcionalidades

### ✅ Implementadas

| Feature | Descrição |
|---------|-----------|
| **Campo SVG** | Campo de futebol com listras, linhas, áreas e círculo central |
| **6 formações** | 4-4-2, 4-3-3, 4-2-3-1, 3-5-2, 5-3-2, 4-1-4-1 |
| **Edição de jogadores** | Nome, número da camisa e posição customizada |
| **Cor do kit** | 8 cores disponíveis para recolorear todos os jogadores |
| **Drag-and-drop** | Arrastar jogadores para reposicionar livremente no campo |
| **Persistência** | Salva automaticamente no `localStorage` |
| **Exportar PNG** | Gera imagem do campo com nome do time |
| **Link compartilhável** | Codifica escalação na URL (Base64) |
| **Comparação** | Visualiza duas formações lado a lado com análise tática |
| **Banco de reservas** | Lista de reservas com drag para substituir jogadores |
| **Animações** | Transições suaves ao trocar formação (easeOutBack + stagger) |
| **Tooltip** | Tooltip flutuante mostrando a formação durante a transição |
| **Responsivo** | Sidebar colapsável no mobile (≤768px) |

## Formações e posições

```
4-4-2:   GK LD ZAG ZAG LD MEI MEI MEI MEI ATA ATA
4-3-3:   GK LD ZAG ZAG LD MEI VOL MEI PNT CA  PNT
4-2-3-1: GK LD ZAG ZAG LD VOL VOL MEI MEI MEI CA
3-5-2:   GK ZAG ZAG ZAG ALA VOL MEI ALA MEI ATA ATA
5-3-2:   GK ALA ZAG ZAG ZAG ALA VOL MEI MEI ATA ATA
4-1-4-1: GK LD ZAG ZAG LD VOL ALA MEI MEI ALA CA
```

## Análise tática

Cada formação possui análise de prós e contras exibida na comparação:

- **4-4-2** — Equilíbrio, fácil organização, pouca criatividade no meio
- **4-3-3** — Pressão alta, 3 opções de ataque, dependência do CA
- **4-2-3-1** — Versatilidade, barr dupla, transição lenta
- **3-5-2** — Superioridade no meio, fragilidade nas costas dos alas
- **5-3-2** — Fortaleza defensiva, ataque limitado
- **4-1-4-1** — Volante protege, CA isolado

## Paleta de cores

| Cor | Uso |
|-----|-----|
| `#0f1c14` | Fundo da aplicação |
| `#162118` | Superfícies (sidebar, modais) |
| `#1e5c38` / `#1a5535` | Verde do campo (listras) |
| `#f0c040` | Dourado — destaque principal |
| `#c99a10` | Dourado escuro — hover |
| `#e0a020` | Amarelo — goleiro |
| `#8aad96` | Texto muted |

## Navegadores suportados

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Licença

MIT
