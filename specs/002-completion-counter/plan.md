# Implementation Plan: Daily Completion Counter

**Branch**: `002-completion-counter` | **Date**: 2025-11-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-completion-counter/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add a daily completion counter component that displays "Completed X of Y habits today" at the top of the habit list, providing users with immediate visibility into their daily progress. The counter updates in real-time as habits are toggled, uses existing completion tracking infrastructure from Feature 001, and requires minimal new code (~50-80 lines). Technical approach: Create new calculation function in existing `completions.js` module, add rendering function in `ui.js`, wire up in `main.js` event handlers, and style with BEM CSS in `components.css`.

## Technical Context

**Language/Version**: JavaScript ES6+ (modern evergreen browsers)  
**Primary Dependencies**: None (uses existing Vite 5.x build tooling from Feature 001)  
**Storage**: Browser localStorage (already implemented in Feature 001)  
**Testing**: Manual testing against constitution quality gates (Lighthouse, keyboard nav, cross-browser)  
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge last 2 versions)
**Project Type**: Single-page web application (extends existing habit tracker from Feature 001)  
**Performance Goals**: <100ms counter calculation, <1KB bundle size addition, maintain FCP <1.5s  
**Constraints**: No new dependencies, reuse existing state management, maintain 60 FPS interactions  
**Scale/Scope**: Support 100+ habits without performance degradation, instant counter updates

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality (NON-NEGOTIABLE)

- ✅ **Semantic HTML**: Will use semantic structure for counter (e.g., `<div class="daily-summary" role="status">`)
- ✅ **CSS Organization**: BEM naming for counter component (`.daily-summary`, `.daily-summary__count`, `.daily-summary__message`)
- ✅ **JavaScript Modularity**: Add ~30 line calculation function to `src/modules/completions.js`, ~30 line render function to `src/modules/ui.js`
- ✅ **Code Comments**: Document counter calculation logic and zero-state handling
- ✅ **No Dead Code**: No unused code; all functions called from main render loop

**Status**: ✅ PASS

### II. User Experience Consistency

- ✅ **Design System**: Reuse existing CSS custom properties from `tokens.css` for colors, spacing, typography
- ✅ **Responsive Design**: Counter adapts to mobile (320px+), tablet (768px+), desktop (1024px+) with text wrapping if needed
- ✅ **Accessibility (a11y)**: ARIA role="status" for live updates, aria-label="Daily progress: X of Y habits", 4.5:1 contrast ratio
- ✅ **Loading States**: No async operations; counter calculates synchronously from existing state
- ✅ **Error Feedback**: Zero-state message when no habits exist ("No habits yet. Add your first habit!")

**Status**: ✅ PASS

### III. Performance Standards

- ✅ **Initial Load**: Counter calculation adds <5ms to render time; FCP remains <1.5s
- ✅ **Runtime Performance**: O(n) calculation where n = number of habits; instant for <1000 habits
- ✅ **Asset Optimization**: No images; inline text only; CSS minified in production
- ✅ **Local Storage**: Reads from existing state (no additional localStorage operations)
- ✅ **Bundle Size**: Estimated 0.5-0.8KB uncompressed JS (<0.3KB gzipped); well under 1KB target

**Status**: ✅ PASS

### Development Standards

- ✅ **No Backend Dependencies**: Pure client-side calculation from existing state
- ✅ **Progressive Enhancement**: Counter displays without JavaScript (could show static placeholder)
- ✅ **Client-Side Routing**: N/A (single view)
- ✅ **State Management**: Uses existing centralized state from Feature 001; no new state needed

**Status**: ✅ PASS

### Technology Stack

- ✅ **Core Technologies**: HTML5, CSS3, Vanilla JavaScript ES6+ (consistent with Feature 001)
- ✅ **Build Tools**: Vite 5.x (already configured in Feature 001)
- ✅ **Browser Support**: Modern evergreen browsers (last 2 versions)
- ✅ **Dependencies**: Zero new dependencies; uses existing modules

**Status**: ✅ PASS

**Overall Constitution Check**: ✅ **PASSED** - All gates satisfied, ready for Phase 0 research.

**Post-Phase 1 Re-check**: ✅ **PASSED** - Design artifacts created. All design decisions align with constitution principles. No new violations introduced. Counter integrates cleanly with existing architecture.

## Project Structure

### Documentation (this feature)

```text
specs/002-completion-counter/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command) - OPTIONAL for simple feature
├── data-model.md        # Phase 1 output (/speckit.plan command) - OPTIONAL (uses existing entities)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
habit-tracker/
├── index.html           # No changes needed
├── vite.config.js       # No changes needed
├── package.json         # No changes needed
├── src/
│   ├── main.js          # MODIFY: Update renderApp() to include counter rendering
│   ├── styles/
│   │   ├── tokens.css   # No changes (reuse existing CSS custom properties)
│   │   ├── components.css # MODIFY: Add .daily-summary BEM styles
│   │   └── layout.css   # No changes needed
│   └── modules/
│       ├── completions.js # MODIFY: Add getDailyProgress() function
│       ├── ui.js        # MODIFY: Add renderDailySummary() function
│       ├── habits.js    # No changes (read-only access)
│       ├── state.js     # No changes (read-only access)
│       └── utils.js     # No changes (reuse getCurrentUTCDate())
```

**Structure Decision**: Using single-page web application structure from Feature 001. This feature extends the existing habit tracker with minimal file modifications: add calculation function to `completions.js`, add rendering function to `ui.js`, update `main.js` render loop, and add CSS styles to `components.css`. No new files required; leverages existing modular architecture.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. All constitution requirements satisfied.
