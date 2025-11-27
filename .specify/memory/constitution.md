<!--
SYNC IMPACT REPORT
==================
Version Change: Initial → 1.0.0
Rationale: Initial constitution creation with foundational principles for single-page web app

Modified Principles: N/A (initial creation)
Added Sections:
  - Core Principles (Code Quality, UX Consistency, Performance)
  - Development Standards
  - Quality Gates
  - Governance
Removed Sections: N/A (initial creation)

Templates Status:
  ✅ plan-template.md - Reviewed (Constitution Check section compatible)
  ✅ spec-template.md - Reviewed (User scenarios and requirements align)
  ✅ tasks-template.md - Reviewed (Phase-based structure supports principles)

Follow-up TODOs: None
-->

# HabitTracker Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)

All code MUST be clean, maintainable, and self-documenting:

- **Semantic HTML**: Use proper HTML5 semantic elements (`<header>`, `<main>`, `<section>`, `<article>`, etc.) to ensure accessibility and clarity
- **CSS Organization**: Follow component-based CSS structure with clear naming conventions (BEM or similar); avoid inline styles except for dynamic values
- **JavaScript Modularity**: Organize code into focused, single-responsibility functions and modules; no functions exceeding 50 lines without justification
- **Code Comments**: Document complex logic, browser-specific workarounds, and non-obvious decisions; code should be readable without comments for simple operations
- **No Dead Code**: Remove commented-out code, unused variables, and obsolete functions before committing

**Rationale**: Single-page web apps accumulate complexity quickly. Clean code ensures the app remains maintainable as features grow and prevents technical debt that slows development velocity.

### II. User Experience Consistency

User interface MUST be predictable, accessible, and delightful:

- **Design System**: Maintain consistent spacing, typography, colors, and component patterns across all features; define CSS custom properties (variables) for theme values
- **Responsive Design**: All features MUST work seamlessly on mobile (320px+), tablet (768px+), and desktop (1024px+) viewports
- **Accessibility (a11y)**: WCAG 2.1 Level AA compliance required—keyboard navigation, ARIA labels, sufficient color contrast (4.5:1 for text), focus indicators
- **Loading States**: Every asynchronous operation MUST show loading feedback (spinners, skeleton screens, or progress indicators)
- **Error Feedback**: User-friendly error messages with clear recovery steps; no technical jargon or stack traces shown to users

**Rationale**: Habit tracking is a daily activity. Inconsistent UX frustrates users and reduces retention. Accessibility ensures the app serves all users, including those with disabilities.

### III. Performance Standards

Application MUST be fast and lightweight:

- **Initial Load**: First Contentful Paint (FCP) under 1.5 seconds on 3G connection; Largest Contentful Paint (LCP) under 2.5 seconds
- **Runtime Performance**: Maintain 60 FPS during animations and interactions; no janky scrolling or layout shifts (CLS < 0.1)
- **Asset Optimization**: Images optimized and lazy-loaded; JavaScript and CSS minified in production; use modern formats (WebP for images, ES6+ with fallbacks)
- **Local Storage**: Use localStorage or IndexedDB for data persistence; minimize API calls; implement efficient data structures for habit tracking history
- **Bundle Size**: Total JavaScript bundle under 200KB (gzipped); critical CSS inlined; defer non-critical assets

**Rationale**: Users access habit trackers frequently throughout the day, often on mobile devices with limited bandwidth. Fast performance reduces friction and encourages consistent usage.

## Development Standards

### Single-Page Architecture

- **No Backend Dependencies**: App MUST function entirely in the browser; all data stored locally using localStorage or IndexedDB
- **Progressive Enhancement**: Core functionality (view habits, mark complete) MUST work without JavaScript; enhanced features can require JS
- **Client-Side Routing**: If multiple views needed, use hash-based routing (`#/habits`, `#/stats`) or History API; maintain browser back/forward navigation
- **State Management**: Centralized state management for habit data, UI state, and user preferences; avoid global variables except for the state container

### Technology Stack

- **Core Technologies**: HTML5, CSS3, Vanilla JavaScript (ES6+) or lightweight framework (React, Vue, Svelte) if justified
- **Build Tools**: Modern bundler (Vite, Webpack, Parcel) for development; live reload during development; production optimization
- **Browser Support**: Modern evergreen browsers (Chrome, Firefox, Safari, Edge last 2 versions); graceful degradation for older browsers
- **Dependencies**: Minimize third-party libraries; justify each dependency based on bundle size impact and maintenance burden

## Quality Gates

All features MUST pass these checks before completion:

### Code Quality Checks

- **Linting**: Pass ESLint (JavaScript) and Stylelint (CSS) with zero errors; warnings must be justified
- **Formatting**: Use Prettier or similar for consistent code formatting; configure in project with shared settings
- **Validation**: HTML validated via W3C Validator; CSS validated for syntax errors

### UX Validation

- **Responsive Testing**: Feature tested on mobile (375px), tablet (768px), and desktop (1440px) viewports
- **Accessibility Audit**: Lighthouse accessibility score ≥ 90; manual keyboard navigation verified; screen reader tested (NVDA or VoiceOver)
- **Cross-Browser Testing**: Feature verified in Chrome, Firefox, Safari; Edge if significant user base

### Performance Validation

- **Lighthouse Score**: Performance score ≥ 90 on mobile simulation; check FCP, LCP, CLS metrics
- **Bundle Analysis**: Verify feature does not bloat bundle size beyond 10% increase; use tree-shaking for unused code
- **Load Testing**: Verify app performance with 100+ habits and 365 days of historical data

### Documentation Requirements

- **README**: Clear setup instructions, development commands, and project structure
- **Code Documentation**: Complex algorithms and business logic documented with inline comments
- **User Guide**: Optional but recommended—brief guide for end users on key features

## Governance

### Amendment Process

This constitution is a living document:

1. **Proposal**: Any team member can propose amendments via documented pull request or issue
2. **Review**: Amendments require rationale explaining why change is needed and impact on existing work
3. **Approval**: Constitution changes require consensus (all active contributors agree)
4. **Migration**: Breaking changes require migration plan for existing code/specs

### Version Semantics

- **MAJOR**: Backward-incompatible changes (removing/redefining core principles, changing technology stack)
- **MINOR**: Additive changes (new principles, expanded guidance, new quality gates)
- **PATCH**: Clarifications, wording improvements, typo fixes, non-semantic refinements

### Compliance

- All specifications (`spec.md`) MUST reference constitution principles in success criteria
- All plans (`plan.md`) MUST include "Constitution Check" section validating compliance
- All tasks (`tasks.md`) MUST include quality gate checkpoints for each principle
- Code reviews MUST verify adherence to Code Quality, UX Consistency, and Performance Standards

### Complexity Justification

Any violation of core principles (e.g., exceeding bundle size, skipping accessibility) MUST be:

1. **Documented**: Explain why violation is unavoidable
2. **Temporary**: Include plan to resolve in future iteration
3. **Approved**: Require explicit sign-off from project lead or team consensus

**Version**: 1.0.0 | **Ratified**: 2025-11-27 | **Last Amended**: 2025-11-27
