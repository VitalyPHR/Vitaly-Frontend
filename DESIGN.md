---
name: Vitaly
description: Prontuário pessoal e familiar digital com calma clínica e precisão editorial
colors:
  vitaly-primary: "#147d72"
  vitaly-dark: "#0e5951"
  vitaly-light: "#e8f4f3"
  vitaly-border: "#a2d2cc"
  surface-bg: "#f4f7f6"
  surface-card: "#ffffff"
  surface-elevated: "#edf2f1"
  text-main: "#0f172a"
  text-muted: "#475569"
  border-subtle: "#dce5e3"
  sos: "#dc2626"
  warning: "#d97706"
  success: "#15803d"
  info: "#1d4ed8"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.vitaly-primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.vitaly-dark}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-main}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  card-clinical:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-main}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Vitaly

## Overview

**Creative North Star: "O Santuário Clínico Editorial"**

O Vitaly combina a precisão de um prontuário médico bem estruturado com a serenidade de uma publicação editorial contemporânea. A interface rejeita o "AI slop" de dashboards genéricos — nada de bordas laterais grossas coloridas em cards (`border-l-4`), nada de *kickers/eyebrows* em caixa alta acima de todos os títulos, nada de caixas dentro de caixas sem função estrutural, e nada de cores hardcoded que quebram no modo escuro.

Nas superfícies operacionais (*Operate*), a ambição do design se manifesta pela contenção, legibilidade imediata, alinhamento óptico impecável e hierarquia inequívoca entre o que exige ação agora (doses pendentes, interações medicamentosas, SOS) e o que é registro histórico. Nas superfícies de apresentação (*Persuade*), a composição respira com tipografia expressiva, fotografia humana autêntica e ritmo espacial generoso.

**Key Characteristics:**
- Superfícies minerais calmas (`#f4f7f6` no claro, `#0b1416` no escuro) que reduzem a fadiga visual.
- Hierarquia tipográfica direta: o título (`h1`, `h2`) lidera pelo peso e escala sem muletas de *eyebrows* em caixa alta.
- Dados clínicos e horários sempre alinhados com `font-variant-numeric: tabular-nums`.
- Contêineres enxutos: agrupamento por proximidade e divisores sutis (`1px solid`) em vez de aninhamento de cards.
- Tokens 100% semânticos com suporte nativo a `.modo-escuro` e `.modo-idoso`.

## Colors

Uma paleta mineral centrada no verde clínico Vitaly, equilibrada por neutros de ardósia suave e cores de estado de alto contraste para segurança médica.

### Primary
- **Vitaly Clinical Teal** (`#147d72` / `--color-vitaly-primary`): Ações primárias, indicadores de progresso confirmado, links ativos e destaques de foco.
- **Vitaly Deep Pine** (`#0e5951` / `--color-vitaly-dark`): Estado hover/active de botões primários e superfícies de contraste profundo.
- **Vitaly Soft Mint Tint** (`#e8f4f3` no claro, `#152a28` no escuro / `--color-vitaly-light`): Fundos sutis de itens selecionados, badges ativos e ícones contextuais.
- **Vitaly Sage Border** (`#a2d2cc` no claro, `#28524d` no escuro / `--color-vitaly-border`): Contornos sutis de elementos selecionados ou em destaque.

### Secondary
- **Clinical Crimson SOS** (`#dc2626` / `--color-sos` & `--color-critical`): Reservado exclusivamente para o acionamento de emergência (SOS), exclusões destrutivas, doses falhadas e erros críticos.
- **Attention Amber** (`#d97706` / `--color-warning` & `--color-attention`): Alertas de estoque baixo, doses atrasadas, interações moderadas e destaque de alergias registradas.
- **Confirmed Emerald** (`#15803d` / `--color-success`): Confirmação de dose tomada e documentos processados com sucesso.

### Neutral
- **Mineral Canvas** (`#f4f7f6` no claro, `#0b1416` no escuro / `--color-surface-bg`): Plano de fundo base da aplicação.
- **Pure Clinical Sheet** (`#ffffff` no claro, `#132024` no escuro / `--color-surface-card`): Superfície primária de painéis, listas clínicas e formulários.
- **Subtle Tonal Well** (`#edf2f1` no claro, `#1a2b30` no escuro / `--color-surface-elevated`): Fundo secundário para inputs, barras de filtro e áreas embutidas sem necessidade de borda extra.
- **Deep Slate Ink** (`#0f172a` no claro, `#f1f5f9` no escuro / `--color-text-main`): Texto primário, nomes de medicamentos e títulos.
- **Muted Clinical Slate** (`#475569` no claro, `#94a3b8` no escuro / `--color-text-muted`): Metadados, legendas, horários secundários e instruções de apoio (contraste ≥ 4.6:1 garantido).
- **Hairline Divider** (`#dce5e3` no claro, `#24383e` no escuro / `--color-border-subtle`): Linhas divisórias de 1px e contornos de painéis.

### Named Rules
**The One Voice Rule.** O verde primário (`--color-vitaly-primary`) guia o olhar para a ação principal da tela e o estado ativo da navegação. Nunca o utilize como listra grossa decorativa em bordas de cards.
**The Zero Hardcode Rule.** Nenhum componente operacional pode usar classes de cor fixas (`bg-white`, `text-slate-900`, `bg-[#f7f9fb]`) que ignorem as variáveis semânticas de `.modo-escuro` e `.modo-idoso`.

## Typography

**Display & Body Font:** `'Inter', system-ui, -apple-system, sans-serif`

**Character:** Limpa, humanista e altamente legível em corpos pequenos ou ampliados (Modo Idoso), com suporte nativo a algarismos tabulares para dosagens, horários e métricas clínicas.

### Hierarchy
- **Display** (`700`, `clamp(2rem, 3.8vw, 3.25rem)`, `1.12` line-height, `-0.035em` tracking): Títulos hero na landing page e painel de marca.
- **Headline / Page Title** (`700`, `clamp(1.5rem, 2.2vw, 1.875rem)`, `1.2` line-height, `-0.025em` tracking): Título principal (`h1`) de cada tela operacional.
- **Title / Section Heading** (`600`, `1.125rem` / `18px`, `1.35` line-height, `-0.015em` tracking): Títulos de painéis clínicos (`h2`) e nomes de pacientes.
- **Body** (`400`–`500`, `1rem` / `16px`, `1.6` line-height, `60–72ch` max-width): Instruções de dosagem, observações médicas e mensagens do assistente.
- **Label & Metadata** (`500`–`600`, `0.8125rem`–`0.875rem`, `1.4` line-height): Rótulos de campos, badges de status e datas.

### Named Rules
**The No-Kicker Rule.** Títulos de página (`h1`) e de seção (`h2`) nunca são precedidos por um subtítulo decorativo em caixa alta (*eyebrow/kicker*). O próprio título estabelece a hierarquia pelo peso e espaço ao redor.
**The Tabular Clinical Rule.** Horários (`08:00`), quantidades de estoque (`12 comp.`), idades (`68 anos`), pesos (`72.5 kg`) e contadores utilizam obrigatoriamente `tabular-nums`.

## Layout

O layout operacional utiliza um shell responsivo com barra superior fixa (`64px` de altura padrão, `88px` no Modo Idoso), navegação lateral fixa no desktop (`248px` em `≥1024px`) e barra inferior de 5 ações no mobile (`<1024px`). O container central tem largura máxima de `1280px` com padding fluido (`16px` mobile, `24px` tablet, `32px` desktop).

- **Ritmo Espacial:** Escala baseada em múltiplos de `4px` (`8px` para itens intimamente ligados, `16px` entre campos, `24px` entre painéis, `32px` entre seções principais).
- **Desintoxicação de Containers:** Grupos de itens equivalentes (doses do dia, exames recentes, lista de documentos, preferências de configuração) usam listas divididas por linhas de `1px` (`divide-y`) dentro de um único painel limpo, nunca cards aninhados dentro de cards.

## Elevation & Depth

O sistema adota **Camadas Tonais com Elevação Mínima**. Em repouso, os painéis clínicos definem seus limites por contraste de superfície (`--color-surface-card` sobre `--color-surface-bg`) e uma borda de `1px solid var(--color-border-subtle)`, acompanhada de uma sombra ambiente quase imperceptível.

### Shadow Vocabulary
- **Panel Rest** (`0 1px 3px 0 rgb(15 23 42 / 0.03), 0 1px 2px -1px rgb(15 23 42 / 0.02)`): Sombra base para painéis em repouso.
- **Interactive Lift** (`0 8px 20px -4px rgb(15 23 42 / 0.06)`): Elevação sutil em cards clicáveis no `:hover`.
- **Floating Overlay** (`0 16px 36px -6px rgb(15 23 42 / 0.14)`): Exclusivo para menus dropdown, modais e toasts.

### Named Rules
**The Clean Edge Rule.** Bordas de painéis são uniformes (`1px solid`). É proibido aplicar `border-left`, `border-right` ou `border-top` mais grossos (`2px`, `3px`, `4px`) em elementos com `border-radius`.

## Shapes

- **Botões, Inputs e Links de Navegação:** `12px` (`--radius-button` / `rounded-xl`).
- **Painéis Clínicos e Modais:** `16px` (`--radius-card` / `rounded-2xl`).
- **Badges de Status e Pílulas de Filtro:** `9999px` (`rounded-full`) ou `8px` (`rounded-lg`) para contadores compactos.

## Components

### Buttons
- **Shape:** Cantos suavemente arredondados (`12px` radius), altura mínima de toque de `44px`–`48px` (`64px` no `.modo-idoso`).
- **Primary:** Fundo `--color-vitaly-primary`, texto `#ffffff`, peso `600`, transição suave para `--color-vitaly-dark` no hover.
- **Secondary / Outline:** Fundo `--color-surface-card`, borda `1px solid var(--color-border-subtle)`, texto `--color-text-main`, hover em `--color-vitaly-light`.
- **Destructive / SOS:** Fundo `--color-critical-bg` com texto e borda `--color-critical` para ações secundárias de risco, ou preenchimento sólido `--color-sos` para emergência.

### Chips & Tabs
- **Style:** Abas e filtros funcionam como pílulas ou segmentos limpos dentro de um trilho tonal (`--color-surface-elevated`) ou linha divisória inferior sem colisão de raio.
- **State:** Item selecionado recebe fundo `--color-vitaly-primary` com texto branco ou fundo `--color-vitaly-light` com texto `--color-vitaly-primary` e `font-weight: 600`.

### Cards / Containers
- **Corner Style:** `16px` (`rounded-2xl`).
- **Background:** `--color-surface-card`.
- **Border:** Uniforme de `1px solid var(--color-border-subtle)`.
- **Internal Padding:** `20px` no mobile, `24px` no desktop.

### Inputs / Fields
- **Style:** Altura mínima de `48px`, raio de `12px`, borda `1px solid var(--color-field-border)`, fundo `--color-surface-card`.
- **Focus:** `outline: 2px solid var(--color-vitaly-primary)` com `outline-offset: 2px` e anel suave via `color-mix`.

### Navigation
- **Header:** Exibe seletor rápido de perfil ativo com iniciais, tipo de perfil e atalhos de conta.
- **Sidebar / BottomNav:** Agrupa fluxos por contexto (*Painel*, *Saúde*, *Cuidado*, *Emergência*) com destaque semântico imediato para o botão SOS.

## Do's and Don'ts

### Do:
- **Do** usar variáveis semânticas (`bg-surface-card`, `text-text-main`, `text-text-muted`, `border-border-subtle`) em 100% das páginas e componentes.
- **Do** garantir que todos os botões de ícone (editar, excluir, fechar) tenham no mínimo `44x44px` (`h-11 w-11`).
- **Do** integrar contadores diretamente nas abas ou cabeçalhos de seção em vez de criar fileiras de cards repetitivos acima das abas.
- **Do** usar `tabular-nums` em todos os horários de doses, contadores e resultados laboratoriais.

### Don't:
- **Don't** usar `border-l-2`, `border-l-4`, `border-t-3`, `border-t-4` ou `border-b-2` combinados com `rounded-*` em cards, abas ou itens de calendário.
- **Don't** colocar *kickers/eyebrows* em caixa alta acima dos títulos de página (`h1`) ou numerar seções decorativamente (`01 /`, `02 /`).
- **Don't** usar glifos Unicode (`✳`, `✕`) no lugar de ícones SVG consistentes da biblioteca `lucide-react`.
- **Don't** repetir banners de "Perfil em acompanhamento" ou cartões promocionais genéricos dentro das telas operacionais.
