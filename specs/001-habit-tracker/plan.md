# Implementation Plan: Personal Habit Tracker

**Branch**: `001-habit-tracker` | **Date**: 2025-11-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-habit-tracker/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a single-page habit tracker web application that allows users to create, track, and visualize daily/weekly habits with streak counting. The app uses localStorage for persistence (no backend), displays weekly sparklines for visual progress, and emphasizes accessibility with full keyboard navigation and ARIA labels. Technical approach: Vite bundler with vanilla HTML/CSS/JS, component-based architecture, and a centralized state management pattern for habit data.

## Technical Context

**Language/Version**: JavaScript ES6+ (modern evergreen browsers)  
**Primary Dependencies**: Vite 5.x (build tool only, zero runtime dependencies)  
**Storage**: Browser localStorage with JSON serialization  
**Testing**: Manual testing against constitution quality gates (Lighthouse, keyboard nav, cross-browser)  
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge last 2 versions)
**Project Type**: Single-page web application  
**Performance Goals**: FCP <1.5s, LCP <2.5s, 60 FPS interactions, <30KB JS bundle (uncompressed, <10KB gzipped)  
**Constraints**: No external network calls, fully offline-capable, no backend, progressive enhancement for core features  
**Scale/Scope**: Support 100+ habits with 365 days history per habit without performance degradation
**State Management Pattern**: State updates are debounced (200ms) for localStorage persistence performance; UI updates requiring fresh state (e.g., streak calculation) must synchronize with state propagation using deferred execution (setTimeout) or callback pattern to prevent reading stale state values.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality (NON-NEGOTIABLE)

- ✅ **Semantic HTML**: Will use `<header>`, `<main>`, `<section>`, `<form>`, `<ul>`, `<li>` for structure
- ✅ **CSS Organization**: BEM naming for components (`.habit-card`, `.habit-card__name`, etc.); CSS custom properties for design tokens
- ✅ **JavaScript Modularity**: ES6 modules per feature area (state.js, storage.js, ui.js, habits.js, streaks.js); max 50 lines per function
- ✅ **Code Comments**: Document streak calculation logic, localStorage sync mechanism, and date normalization
- ✅ **No Dead Code**: Vite tree-shaking eliminates unused code; manual review before commits

**Status**: ✅ PASS

### II. User Experience Consistency

- ✅ **Design System**: CSS custom properties for colors, spacing, typography; consistent button/input patterns
- ✅ **Responsive Design**: CSS Grid + Flexbox for mobile-first layout (320px → 1440px+); tested at breakpoints 375px, 768px, 1440px
- ✅ **Accessibility (a11y)**: WCAG 2.1 Level AA target; keyboard nav, ARIA labels, focus indicators, 4.5:1 contrast ratio
- ✅ **Loading States**: localStorage reads are synchronous but fast; visual feedback on habit completion toggle
- ✅ **Error Feedback**: User-friendly messages for empty habit names, storage quota, localStorage unavailable

**Status**: ✅ PASS

### III. Performance Standards

- ✅ **Initial Load**: Vite optimization + minimal dependencies → target FCP <1.5s, LCP <2.5s
- ✅ **Runtime Performance**: Virtual scrolling if >50 habits using Intersection Observer API or requestAnimationFrame-based rendering; debounced localStorage writes; requestAnimationFrame for animations
- ✅ **Asset Optimization**: No images needed (SVG sparklines inline); CSS/JS minified; modern ES6+ syntax with minimal polyfills
- ✅ **Local Storage**: Efficient JSON schema; date keys normalized to ISO strings; incremental writes
- ⚠️ **Bundle Size**: Constitution requires <200KB gzipped; user constraint is <30KB uncompressed (~10KB gzipped) - **MORE STRICT**

**Status**: ✅ PASS (user constraint is stricter, which satisfies constitution)

### Development Standards

- ✅ **No Backend Dependencies**: Pure client-side app; all data in localStorage
- ✅ **Progressive Enhancement**: Core habit list displays without JS; interactions require JS (acceptable per constitution)
- ✅ **Client-Side Routing**: Single view (no routing needed for MVP)
- ✅ **State Management**: Centralized `AppState` object with pub/sub pattern for UI updates

**Status**: ✅ PASS

### Technology Stack

- ✅ **Core Technologies**: HTML5, CSS3, Vanilla JavaScript ES6+ (no framework per user requirement)
- ✅ **Build Tools**: Vite 5.x for development server, HMR, and production bundling/minification
- ✅ **Browser Support**: Modern evergreen browsers (last 2 versions)
- ✅ **Dependencies**: Zero runtime dependencies; Vite as dev dependency only

**Status**: ✅ PASS

**Overall Constitution Check**: ✅ **PASSED** - All gates satisfied, ready for Phase 0 research.

**Post-Phase 1 Re-check**: ✅ **PASSED** - Design artifacts created (research.md, data-model.md, storage-schema.json, quickstart.md). All design decisions align with constitution principles. No new violations introduced.

## Project Structure

### Documentation (this feature)

```text
specs/001-habit-tracker/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── storage-schema.json  # localStorage data structure contract
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
habit-tracker/
├── index.html           # Single-page app entry point; semantic HTML structure
├── vite.config.js       # Vite configuration for dev server and build
├── package.json         # Project metadata and Vite dev dependency
├── .gitignore           # Ignore node_modules, dist
├── README.md            # Setup, development, and build instructions
├── src/
│   ├── main.js          # App initialization; state setup; event binding
│   ├── styles/
│   │   ├── reset.css    # CSS reset/normalize
│   │   ├── tokens.css   # CSS custom properties (colors, spacing, typography)
│   │   ├── layout.css   # Grid/flexbox layout and responsive breakpoints
│   │   └── components.css # BEM-style component styles (habit-card, form, sparkline)
│   ├── modules/
│   │   ├── state.js     # Centralized state management with pub/sub
│   │   ├── storage.js   # localStorage wrapper (save/load/sync/detect availability)
│   │   ├── habits.js    # Habit CRUD operations (create, edit, delete)
│   │   ├── streaks.js   # Streak calculation logic (consecutive days/weeks)
│   │   ├── completions.js # Completion tracking (mark done, get history)
│   │   ├── sparklines.js  # Sparkline rendering (SVG generation for 7-day view)
│   │   ├── ui.js        # UI rendering (habit list, forms, modals)
│   │   └── utils.js     # Date utilities (UTC normalization, timezone conversion)
│   └── assets/
│       └── (none initially; icons as inline SVG if needed)
└── dist/                # Vite build output (gitignored)
    ├── index.html
    ├── assets/
    │   ├── index-[hash].js  # Bundled and minified JS
    │   └── index-[hash].css # Bundled and minified CSS
```

**Structure Decision**: Using **single-page web application** structure. No backend, no separate frontend/backend split. All source code under `src/` with modular JavaScript organization. Vite serves `index.html` as entry point and bundles all assets into `dist/` for production. This aligns with constitution's single-page architecture and user's "no backend" requirement.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. All constitution requirements satisfied.
