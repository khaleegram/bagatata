---
name: bagatata-design
description: Design language for the Bagatata website - dark gold "luxury engineering" look with animated CSS-3D illustrations, glass cards and a mobile-first hero. Use when building or restyling any page, section, form or illustration for Bagatata so it matches the existing site, or when the user asks for "crazy", premium, animated or 3D design in the Bagatata style.
---

# Bagatata design language

Dark, warm, premium. Think "gold instrument panel": near-black surfaces, one gold accent, big tight display type, glowing glass cards, and slow floating 3D illustrations. Nothing is white, flat or "form-ish". Most visitors are on phones, so mobile is the primary design, not an afterthought.

Reference implementation: `/final-year-projects`
- `src/app/final-year-projects/page.tsx` (hero)
- `src/components/sections/FypScene.tsx` + `src/styles/final-year-scene.css` (3D scenes)
- `src/components/sections/ProjectRequestForm.tsx` + `src/styles/final-year.css` (form, layout, mobile hero)
- Site-wide tokens live in `src/styles/globals.css`; hero/orbital in `hero.css`, `orbital.css`.

## 1. Tokens (use the variables, never new hexes)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#0c0c0b` | page |
| `--bg-raised` | `#151411` | cards |
| `--gold` | `#ddb47a` | the only accent |
| `--gold-dark` | `#a7773d` | borders, gradient end |
| `--paper` | `#f1eee6` | primary text on dark |
| `--text-secondary` / `--text-muted` | `#d2d3cf` / `#bdc0b9` | body / captions |
| `--line` | `#f1eee61f` | hairlines |
Gold tints for borders/glows: `#ddb47a24` (idle border) -> `#ddb47a55` (hover) -> `var(--gold)` (selected). Glow shadows: `#c9903f2e`-`#c9903f40`.
Text on gold fills is `#1c170f`, never white.

## 2. Typography
- Display (headings): `var(--font-display)` Archivo 700-800, `letter-spacing: -0.035em`, line-height ~1.03. Fluid: `clamp(46px, 6.4vw, 96px)` for page heroes.
- Gold headline accent: gradient text `linear-gradient(100deg,#f5d29a,var(--gold) 55%,#cf9a52)` with `background-clip:text`. Keep the end stop bright or it looks muddy.
- Body: Inter. Labels/eyebrows/captions: JetBrains Mono, uppercase, `letter-spacing ~0.06-0.08em`.
- **Readability floor (learned the hard way):** nothing the user must read is below 12px; mono labels 12-13px; body 15-18px; form inputs 16px (stops iOS zoom). The brand tagline is >= 8.6px/600 weight. Tiny type is allowed only *inside* decorative UI mock-ups, which must be `aria-hidden` and captioned illustrative.
- Don't thin text with `-webkit-font-smoothing: antialiased` on dark backgrounds.

## 3. Surfaces
- **Glass card:** `background: radial-gradient(ellipse at 100% 0,#b9812f1f,transparent 50%), linear-gradient(180deg,#171510,#0f0e0b); border:1px solid #ddb47a2e; border-radius:28px; box-shadow:0 40px 90px #0009, inset 0 1px 0 #ddb47a22;` plus a 1px gold hairline across the top edge (`::before`, gradient transparent->gold->transparent).
- **Hero background:** `radial-gradient(ellipse at 78% 40%,#9e65251f,transparent 55%)` over `--bg`, plus a faint 112px gold grid (`#ddb47a07`) masked with a radial gradient.
- **Header** is a floating glass pill; don't restyle it per page.
- Radii: cards 22-28px, rows 14-16px, chips/buttons fully round.

## 4. Buttons
Pill buttons: gold fill, `#1c170f` text, 13px/600, `padding:6px 7px 6px 24px`, with a round dark icon chip (42px, `#2b241b`, arrow `#e9c898`) on the right. Hover: lift 2px and rotate the arrow 45deg. Primary CTA gets `box-shadow:0 12px 40px #c9903f40`. One primary per screen.

## 5. Forms (dark, never white)
- Choice screens: **radio rows** for the main choice (icon tile + title + one-line description, gold border + glow + filled icon when checked) and **pill chips** for secondary choices (selected = solid gold). Hide the native input but keep it focusable (`position:absolute; opacity:0; inset:0`) and show `:has(input:focus-visible)` outlines.
- Inputs: `background:#0a0908; border:1px solid #ddb47a33; color:var(--paper); color-scheme:dark`; focus = gold border + `0 0 0 4px #ddb47a1c`. Placeholders `#8d8c85`.
- Numbered gold-dot section legends (1-5), conditional sections that appear as the user chooses (fade/rise in), custom dark checkbox with gold tick.
- Server-side validation against fixed option lists, honeypot, rate limit, a reference number on success, and a clear "unavailable" state when delivery isn't configured. Never fake success.
- Copy: short, plain, human. No legal-sounding disclaimers stuffed under the button.

## 6. Animated CSS-3D illustrations
Pure CSS, no libraries, GPU-friendly, ~0 JS. Recipe:
1. **Stage:** square (`aspect-ratio:1`), `container-type:size`, `perspective:1400px`. Size *everything inside in `cqmin`* so a scene scales to any container (desktop panel, phone backdrop).
2. **Tilt wrapper** `.fyp-tilt` reads `--rx/--ry`; a tiny `onPointerMove` handler (skip `pointerType==="touch"`) sets them to +/-18deg/14deg with a 0.5s transition.
3. **Scenes** are stacked absolutely and cross-faded by `data-scene` (opacity + scale .9 -> 1, 0.6-0.8s). One scene per idea; keep each to ~3-5 objects.
4. **Isometric floor:** `transform: rotateX(56-60deg) rotateZ(-30..-38deg); transform-style: preserve-3d;` then lift children with `translateZ(var(--z))`.
5. **Float:** keyframes that only change `translateZ(calc(var(--z) + 3cqmin))`, 5-8s ease-in-out infinite, staggered `animation-delay`.
6. **Fake typing:** bars with `transform-origin:left` animating `scaleX(.12 -> 1)`, staggered.
7. **True 3D bars:** register `@property --h {syntax:"<length>";inherits:true;initial-value:0px}`, animate `--h`, and build each bar from 3 faces (top `translateZ(var(--h))`, front `rotateX(90deg)` from `top:100%`, side `rotateY(-90deg)` from `left:100%`), gold gradients light->dark for fake lighting.
8. **Billboards** inside a tilted plane (e.g. a lens) need the counter-rotation `rotateZ(+a) rotateX(-b)` so they face the camera.
9. **Idle scene** is the real brand `OrbitalStage` (gold ribbon B). Never redraw or alter the logo.
10. **Cycling hero:** a `cycling` prop advances scenes every ~4.8s; reduced-motion users stay on the first.
11. Always add a caption "<Scene> - illustrative" (illustrations are not screenshots) and wrap in `role="img"` with an aria-label.
12. `@media (prefers-reduced-motion: reduce)`: kill all animation/transition inside the stage.

## 7. Mobile-first layout rules
- One column <= 980px; test 320, 360, 390, 768 and assert no horizontal overflow.
- **Scene as hero backdrop (signature mobile move):** the stage is `position:absolute; top:0; left:50%; width:min(100vw,560px); translateX(-50%); pointer-events:none; z-index:0` with a bottom fade `mask-image: linear-gradient(#000 62%, transparent 98%)` and no border/background box. The copy sits above (`z-index:2`) with `padding-top: calc(min(100vw,560px) * .58)` so the headline lands low inside the art, followed by one support sentence, then the page's main action. Put `isolation:isolate` on the grid and a soft `text-shadow:0 2px 22px #000b` on the headline.
- On mobile remove secondary chrome (tag pills, duplicate CTAs). One idea per screen; the form/main task starts right after the hero.
- Don't show the same illustration twice in a row; the preview panel only appears once a choice is made.
- Tap targets >= 44px; stack fields to one column; chips become full-width.
- Sticky side panels on desktop become normal flow on mobile (`display:contents` + `order`).

## 8. Motion
Entrances: `fyp-rise` (opacity 0, translateY 18px, 0.5-0.8s, `cubic-bezier(.2,.8,.2,1)`), staggered 80ms. Hovers: translateY(-2px) + border brightens. Ambient: slow float/pulse only (5-8s). Nothing loops faster than ~3s. Always honor `prefers-reduced-motion`.

## 9. Truth and brand guardrails (from AGENTS.md)
- Keep the supplied gold ribbon B untouched.
- No invented metrics, testimonials, users, partners, awards, statuses, addresses, emails or socials. Placeholder/config-backed content only.
- Label every non-screenshot interface drawing as illustrative.
- Cybersecurity/medical tech are not Bagatata services; ChatCart never holds funds; Loomis is not a wholly-owned subsidiary; Bagatata Holdings is not operating.
- Keep data (`src/content`), logic (`src/lib`) and UI (`src/components`) separate; TypeScript strict.

## 10. Checklist before calling it done
1. `pnpm typecheck && pnpm lint`.
2. Screenshot at 390px and 1440px (Playwright) and *look* at them; check each scene/state.
3. No horizontal overflow at 320px; headline readable over the art.
4. No text < 12px (except aria-hidden mock-ups); contrast >= 4.5:1.
5. Reduced-motion works; keyboard can operate every control.
6. Add/adjust a Playwright test for the interaction. Run the suite *without* fake email env vars for the "unconfigured" tests, and don't leave a stale dev server on :3000 or Playwright will reuse it.
