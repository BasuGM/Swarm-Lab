# Resend.com — Complete Design System Reference

**Source:** https://resend.com/  
**Extracted:** Live production site via browser (CSS custom properties + computed styles)  
**Date:** 2026-12-14

---

## 1. Overview & Philosophy

Resend is email infrastructure for developers. Its site is dark, precise, and product-forward — designed so the technical nature of the product feels elegant rather than dense or cold.

**Philosophy:**
- Quiet chrome that lets code, product UI, and clear type do the talking.
- Dark-first with high contrast and restrained color.
- Developer-oriented clarity without sacrificing visual polish.
- Soft rounding and careful spacing that keep the interface feeling modern and approachable.
- Strong typographic personality that separates it from generic SaaS.

**Visual character:** Near-black background, light text, distinctive display type, generous but controlled spacing, and real product/code surfaces as primary visuals.

---

## 2. Design Tokens

### Color

**Dark-first base (live)**
| Role | Observed Value | Notes |
|------|----------------|-------|
| Background | `#000000` / near-black | Page canvas |
| Foreground / primary text | `#f0f0f0` / `rgb(240, 240, 240)` | Main headings and body |
| Secondary / muted | `#a1a4a5` / `rgb(161, 164, 165)` | Supporting text, nav |
| Borders | Very subtle light overlays (`oklab` near-white at low opacity) | Soft separation |
| Surfaces | Transparent or very dark with light borders | Minimal elevation |

**Accent strategy:** Extremely restrained. Color appears mainly in product states, code highlighting, or subtle interactive feedback rather than large brand blocks. The site stays largely monochrome with light-on-dark.

### Typography

**Font families (live)**
- Display / Hero: **Domaine** (serif) — used for the large H1
- Section headings: **aBCFavorit** (geometric/sans)
- Body & UI: **Inter** (`"Inter Website", ui-sans-serif, system-ui, sans-serif`)
- Mono: Commit Mono (for code)

**Live samples**
| Role | Size | Weight | Line height | Tracking | Color |
|------|------|--------|-------------|----------|-------|
| Hero H1 | 96px | 400 | 96px (1) | -0.96px | light |
| Section H2 | 56px | 400 | ~67px | -2.8px | light |
| Body | 18px | 400 | 27px | normal | muted |
| UI / Nav / Buttons | 14px | 500–600 | 20px | normal | light or muted |

**Key uniqueness:** The combination of a refined serif (Domaine) for the hero with a tight geometric sans for section titles creates a distinctive editorial-meets-developer feel.

### Spacing & Radius

- Comfortable section spacing.
- Buttons and many controls use ~16px radius.
- Soft, modern rounding throughout.
- Content width is generous but controlled.

### Shadows

- Subtle, soft shadows on interactive elements.
- Elevation is light; borders and contrast do more work than heavy shadows.

---

## 3. Typography in Practice

- **Hero:** Extremely large (96px), regular weight, tight tracking, serif face. Creates strong visual impact without bold weight.
- **Section titles:** 56px geometric sans with aggressive negative tracking.
- **Body:** 18px Inter, muted color, comfortable line height.
- **UI text:** 14px medium/semibold Inter.
- **Code:** Mono face for developer-facing examples.

**Hierarchy rule:** Scale and typeface choice create hierarchy more than weight or color. The serif hero is the strongest brand signal.

---

## 4. Layout & Density Patterns

- Dark full-bleed canvas.
- Hero is large, centered or well-balanced, with supporting product/code visuals.
- Sections are clearly separated with generous vertical space.
- Product UI, code snippets, and integration examples are treated as first-class visuals.
- Medium density — more open than Linear, more refined than typical developer tools.
- Navigation is light and secondary.

---

## 5. Component Recipes

### Primary Button (“Get started”)
- Transparent or very dark background
- Light text, 14–16px semibold
- ~16px radius
- Subtle light border (low-opacity white)
- Soft shadow
- High contrast against dark background

### Secondary / Ghost
- Even more transparent
- Muted text
- Same radius language
- Minimal border

### Cards / Product Surfaces
- Dark or transparent with soft borders
- Rounded corners (6–16px range)
- Contain code, screenshots, or UI fragments
- Low visual weight so content stands out

### Code Blocks
- Mono typeface
- Dark background consistent with page
- Syntax highlighting used sparingly
- Treated as visual product elements

### Navigation
- 14px medium
- Muted color that strengthens on hover
- Compact horizontal layout

---

## 6. Interaction & States

- Hover: text brightens or subtle background shift.
- Focus: standard rings.
- Transitions: short and restrained.
- Code and product examples are interactive or clearly presented as live references.
- Dark mode is the default experience.

---

## 7. Application / Feel Checklist

- [ ] Dark-first canvas (near-black)
- [ ] Distinctive display typeface for hero (serif or strong geometric)
- [ ] Tight tracking on large headings
- [ ] Inter (or similar) for body and UI
- [ ] Extremely restrained color — light-on-dark monochrome base
- [ ] Code and product UI as primary visuals
- [ ] Soft 16px-range radius on buttons and controls
- [ ] Subtle borders and soft shadows rather than heavy elevation
- [ ] Comfortable spacing that still feels precise
- [ ] Quiet chrome; content and type do the work
- [ ] Developer-oriented clarity with polished presentation

---

## What Makes Resend Stand Out (Interesting UI Aspects)

These are the details that make Resend feel like Resend rather than a generic dark SaaS site:

1. **Serif hero type (Domaine)** — Using a refined serif at massive size (96px, regular weight) on a dark background creates an unexpected editorial quality for a developer tool.
2. **Aggressive tracking on section titles** — 56px geometric type with -2.8px tracking gives strong personality without relying on bold weight.
3. **Code as visual product** — Code blocks are numerous and treated as designed elements, not just documentation.
4. **Quiet, border-driven elevation** — Soft low-opacity borders and minimal shadows keep the interface feeling light even on a black background.
5. **Restrained monochrome** — Almost no brand color in the marketing chrome. Contrast and type carry the design.
6. **Soft modern radius** — Consistent ~16px rounding on primary actions feels contemporary and approachable.
7. **Developer clarity without density** — The site feels precise and technical but never cramped or overly utilitarian.

Reproducing the serif-or-strong-display hero + dark canvas + code-as-visual + soft borders is what moves a site closest to the Resend feel.

---

## What Not to Copy

- The exact custom fonts (Domaine, aBCFavorit) without alternatives — substitute a refined serif + tight geometric sans.
- Extreme hero size (96px) if your content or brand doesn’t support it.
- Pure black background if your product needs more surface differentiation — keep the high-contrast light-on-dark principle.
- Over-indexing on code blocks if your product isn’t developer-facing.
- The specific playful or product-specific examples — those are content, not system.

---

**Extraction notes:** Live extraction from https://resend.com/. Dark background confirmed, hero uses Domaine at 96px, section titles use aBCFavorit at 56px with strong negative tracking, body uses Inter. Primary buttons use soft borders and ~16px radius. Code blocks are prominent. Tokens and computed styles taken from production elements. This reference focuses on the distinctive typographic and surface language that defines Resend.