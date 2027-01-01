---
name: baseline-ui-dashboard
description: Build and polish quiet, editorial, code-first web UI for static dashboards and docs sites, based on ibelick/ui-skills (baseline-ui, ui-skills-root, Playbook) and its DESIGN.md tokens. Use when creating, redesigning, or reviewing HTML/CSS dashboard, landing, or docs UI, or when the user says the UI looks bad, sloppy, too long, or AI-generated.
disable-model-invocation: true
---

# Baseline UI Dashboard

Based on [ibelick/ui-skills](https://github.com/ibelick/ui-skills): the `baseline-ui`
skill, the `ui-skills-root` routing rule, the ui-skills.com Playbook, and the repo's
`DESIGN.md` tokens. One skill, no registry lookup needed at build time.

## Routing (from ui-skills-root)

1. Is the task UI-related? If not, no skill needed.
2. Pick the smallest useful context: prefer 1 skill, 2 only for two clear angles,
   3 max for broad redesigns. Never load more.
3. For a fast cleanup of an existing page, this skill (baseline craft) is the default.

## Design tokens (from ibelick DESIGN.md)

Quiet, editorial, code-first. A precise developer tool, not a marketing site.

| Token | Value | Use |
|---|---|---|
| page / surface | `#FFFFFF` | page bg, cards, header |
| surface-subtle | `#F5F5F5` | subtle fills, table head |
| fill-subtle | `#FAFAFA` | hover, code bg |
| fill-strong | `#F5F5F5` | ghost hover |
| fill-inverse | `#151515` | primary button |
| content-primary | `#151515` | headings, body |
| content-secondary | `#595959` | muted text that must stay readable (raised from `#757575` for contrast) |
| content-muted | `#757575` | captions only |
| line | `#EDEDED` | borders, dividers |
| accent | `#1F78FF` | links and actions only — one accent per view |

- Fonts: Inter for UI copy, JetBrains Mono for code/commands/identifiers.
- Type: H1 `36px/450/tracking-tight`, H2 `20–28px`, body `16px`, small `13–14px`, code `12px`.
- Sentence case for all labels and links. Headings stay neutral; brand color is for links/actions.

## Hard rules (baseline-ui + Playbook)

- NEVER gradients, glow, or decorative color when neutral is sufficient. One accent per view.
- Borders show structure; shadows show depth. Max elevation: `0 0 0 1px rgba(21,21,21,.06), 0 2px 4px rgba(21,21,21,.04)`.
- Restrained radius: cards/controls `8–12px`. Nested: `inner radius = outer radius − padding`.
- Group with spacing before dividers. Sections separated by whitespace + one light rule.
- Buttons: lg `h-10 px-5 rounded-xl`, md `h-8 px-3 rounded-lg` (desktop); all interactive targets ≥44px on touch.
  Primary = inverse fill; secondary = white + line border; ghost = subtle fill.
- Visible `:focus-visible` ring on everything interactive (`2px` accent, `2px` offset).
- Every form field has a visible label; placeholder is never the label. Errors go next to the field.
- Status is never color alone — always pair color with text or an icon.
- Empty state gets exactly one clear action.
- Typography: `text-wrap: balance` on headings, `pretty` on paragraphs, `tabular-nums` on data/prices/counts.
  Body measure 60–75ch. Heading line-height ≈1.1–1.25. Do not invent letter-spacing except tight tracking on large headings.
- Images: neutral `1px` outline (no tinted ring), fixed `aspect-ratio` so layout never shifts while loading.
- Animation only if asked: compositor props only (`transform`, `opacity`), `ease-out`, ≤200ms,
  start entrances near 95% scale (never scale from 0), press feedback `scale(.96)`, honor `prefers-reduced-motion`.
  No blueprint blur/backdrop animation, no `will-change` outside an active animation.
- Keep full-width buttons inside page margins. ~12px gap between nearby bordered controls.
- Icon-only buttons need `aria-label`. Outline icons by default, fill for active. Icon stroke matches text weight.
- Long technical strings wrap or scroll; long titles truncate with `line-clamp` in dense UI.

## Stack rule for this project

This repo ships dependency-free static HTML (opened via `file://`, deployed to GitHub Pages).
Do NOT add Tailwind/React/animation libraries for the dashboard. Translate the rules above
to plain CSS custom properties using the tokens table. If a future app repo uses Tailwind,
apply the same tokens as Tailwind theme values instead.

## Workflow

Copy this checklist and track progress:

```
Task Progress:
- [ ] Audit current UI: list violations (exact snippet) + why + fix
- [ ] Apply tokens (color/type/radius/shadow) before touching layout
- [ ] Fix hierarchy: one accent, sentence case, spacing-first grouping
- [ ] Fix data typography: tabular-nums, measure, balance/pretty
- [ ] Fix interaction: 44px targets, focus rings, visible labels, press feedback
- [ ] Verify: rebuild, check links, open rendered page, screenshot desktop + mobile width
```

Audit format (from baseline-ui): violations quote the exact line/snippet, one short
sentence why it matters, one concrete code-level fix.

## Verify

- [ ] No `gradient`, `glow`/large colored shadows, purple/multicolor accents in CSS
- [ ] Exactly one accent color; headings neutral
- [ ] All interactive elements reachable by keyboard with visible focus
- [ ] Numbers/prices use `tabular-nums`; images have `aspect-ratio`
- [ ] Page is short: landing = summary + links only, long content lives on subpages
- [ ] Works from `file://` and from a static server (`python -m http.server --directory dashboard`)

Source: https://github.com/ibelick/ui-skills — `DESIGN.md`, Playbook at ui-skills.com/playbook,
skills `ibelick/skills: baseline-ui, ui-skills-root` (MIT).

## Navigation

- Back/Forward must restore scroll instantly: set `history.scrollRestoration`, disable smooth scrolling during restore, save `window.scrollY` keyed by pathname in `sessionStorage` on scroll/pagehide, and restore again on `pageshow` (bfcache). Smooth-scroll-to-top on Back is a defect.

- Generated site output contains HTML only; `.md` sources stay in `docs/`/`architectures/`. Never mirror sources into the publish folder.
