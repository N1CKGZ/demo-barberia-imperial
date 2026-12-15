# DESIGN.md — Imperial · Casa de Barbería & Afeitado Clásico

> **Brand**: **Imperial — Casa de Barbería & Afeitado Clásico**
> **Location**: Av. Benito Juárez 38, Planta Baja, Col. Centro, 39000 Chilpancingo, Gro.
> **Language**: Natural Mexican Spanish (`es-MX`)
> **Tone**: Tactile, architectural, unhurried, masculine without cliché — like stepping into an independent grooming house built of smoked walnut, saddle leather, and warm limestone.

## 1. Material-Derived Palette (`oklch` + Hex)

Strictly bans `#09090B` obsidian black and `#D4AF37` metallic gold.

| Role | Token | Hex | `oklch()` | Contrast / Usage |
|---|---|---|---|---|
| **Smoked Espresso Walnut** | `--surface-walnut` | `#171614` | `oklch(0.198 0.005 70)` | Hero, Workshop Chapter, Live Scheduler, Footer |
| **Warm Pewter** | `--surface-pewter` | `#24221F` | `oklch(0.252 0.006 68)` | Elevated dark controls, active chair rows, schedule slots |
| **Archival Stone Parchment** | `--surface-parchment` | `#EFECE6` | `oklch(0.941 0.009 82)` | High-contrast editorial light sections (Service Ledger, Membership, Visit/FAQ) |
| **Warm Linen** | `--surface-linen` | `#E5E0D6` | `oklch(0.905 0.014 82)` | Interactive Style Finder band & subtle recessed panels |
| **Oxblood Saddle Leather** | `--accent-oxblood` | `#8C2D23` | `oklch(0.422 0.132 28)` | Primary tactile CTAs (`7.8:1` with `#EFECE6`), active marks on light |
| **Oxblood Highlight (Dark)** | `--accent-oxblood-light` | `#E39488` | `oklch(0.735 0.095 26)` | Accessible crimson-clay text accents on `#171614` (`7.9:1`) |
| **Warm Burnished Sand** | `--ink-sand` | `#C8B79F` | `oklch(0.785 0.036 74)` | Subtle hairlines & secondary labels on dark (`9.1:1` on walnut) |
| **Muted Walnut Ink** | `--ink-muted` | `#524D46` | `oklch(0.422 0.011 72)` | Secondary captions on parchment (`7.1:1`) |

## 2. Typography Architecture (Self-Hosted Variable Fonts)

- **Display**: `Bricolage Grotesque Variable` (`@fontsource-variable/bricolage-grotesque`) — architectural, expressive, tight leading (`0.94–1.04`), negative tracking (`-0.03em`).
- **Body / UI**: `DM Sans Variable` (`@fontsource-variable/dm-sans`) — crisp, neutral humanist body & buttons.
- **Chair Telemetry / Mono**: `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`) — exclusively for chair times, durations, and MXN prices with `font-variant-numeric: tabular-nums`.

## 3. Signature Craft & Interactive Modules

1. **Immediate Editorial Hero**: Smoked Walnut & Parchment spread, `SplitText` masked lines, `clip-path` plate reveal on `./images/hero-imperial.webp`, zero pulsing badges.
2. **Interactive Service Ledger & Add-Ons (`#servicios`)**: Borderless hairline ledger on Archival Parchment with category filtering (View Transitions / GSAP `Flip`) and 1-click preload into `#agenda`.
3. **Cut & Beard Style Finder (`#guia`)**: Hair texture × style goal configurator with smooth View Transitions morphing, maintenance cadence, product prescription, and direct booking handoff.
4. **Master Barbers & Craft Chapter (`#sillas`)**: GSAP `ScrollTrigger` editorial spread featuring Silla 01–03 with `./images/barber-chair.webp`, `./images/barber-detail.webp`, and `./images/lounge-interior.webp`.
5. **Monthly Chair Membership Savings Calculator (`#membresia`)**: Transparent visit-frequency + beard comparator showing exact monthly & annual MXN savings.
6. **Live Chair & Barber Availability Scheduler (`#agenda`)**: Per-chair 7-day calendar (Mondays closed), strict closing-time math (`Mar–Sáb 10:00–20:00`, `Dom 10:00–16:00`), inline validation, instant chair pass, real `.ics` download, and WhatsApp handoff (`527561170294`).
