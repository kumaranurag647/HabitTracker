# Research & Technical Decisions: Personal Habit Tracker

**Phase**: 0 (Outline & Research)  
**Date**: 2025-11-27  
**Purpose**: Resolve all NEEDS CLARIFICATION items and document technology choices

## Research Tasks Completed

### 1. Build Tool Selection: Vite

**Decision**: Use Vite 5.x as build tool

**Rationale**:
- **Fast Development**: Vite leverages native ES modules for instant server start and sub-100ms HMR (Hot Module Replacement)
- **Optimized Production**: Built-in Rollup bundling with tree-shaking, code splitting, and minification
- **Zero Configuration**: Works out-of-box for vanilla JS projects; minimal config needed
- **Small Output**: Produces highly optimized bundles; perfect for <30KB constraint
- **Modern Tooling**: First-class support for ES6+ syntax, CSS modules, and modern browser features

**Alternatives Considered**:
- **Webpack**: More mature but slower dev server; heavier configuration overhead
- **Parcel**: Zero-config but less control over bundle optimization; larger output
- **No bundler (plain files)**: Would work but misses minification, tree-shaking, and dev ergonomics

### 2. State Management Pattern

**Decision**: Centralized state with pub/sub (observer pattern)

**Rationale**:
- **Simplicity**: No framework needed; ~50 lines of vanilla JS implementation
- **Reactivity**: UI components subscribe to state changes and auto-update
- **Debugging**: Single source of truth makes state inspection easier
- **Performance**: Efficient selective re-rendering (only subscribed components update)

**Implementation Approach**:
```javascript
// state.js exports:
// - createStore(initialState)
// - getState()
// - setState(updates)
// - subscribe(path, callback)
```

**Alternatives Considered**:
- **Redux/MobX**: Overkill for small app; adds 10-50KB to bundle
- **Direct DOM manipulation**: Harder to maintain; state scattered across code
- **React/Vue**: Violates user constraint (no frameworks); adds 40-100KB

### 3. LocalStorage Schema Design

**Decision**: Normalized JSON structure with efficient indexing

**Schema**:
```json
{
  "version": "1.0",
  "habits": {
    "habit-uuid-1": {
      "id": "habit-uuid-1",
      "name": "Exercise",
      "frequency": "daily",
      "createdAt": "2025-11-27T00:00:00.000Z"
    }
  },
  "completions": {
    "habit-uuid-1": {
      "2025-11-27": true,
      "2025-11-26": true,
      "2025-11-25": false
    }
  },
  "meta": {
    "lastModified": "2025-11-27T12:34:56.789Z"
  }
}
```

**Rationale**:
- **Fast Lookups**: Habits and completions indexed by ID/date (O(1) access)
- **Efficient Updates**: Can update single habit or completion without rewriting entire structure
- **Compact**: No redundant data; dates stored as ISO strings (10 bytes each)
- **Versioned**: Schema version allows future migrations

**Alternatives Considered**:
- **Array-based**: Slower lookups (O(n)); harder to update individual items
- **Separate localStorage keys**: Harder to sync; more quota consumption; complex backup
- **IndexedDB**: More complex API; overkill for simple key-value needs

### 4. Streak Calculation Algorithm

**Decision**: Iterative backward scan from current date

**Algorithm**:
```
function calculateStreak(completions, frequency, currentDate):
  streak = 0
  date = currentDate
  
  if frequency == "daily":
    while completions[date] == true:
      streak++
      date = date - 1 day
    return streak
  
  if frequency == "weekly":
    // Similar logic for Sunday-Saturday weeks
```

**Rationale**:
- **Accurate**: Handles timezone correctly (UTC normalization)
- **Efficient**: Stops at first gap; avg O(streak_length), typically <30 iterations
- **Simple**: No complex date math libraries needed

**Alternatives Considered**:
- **Forward scan from creation date**: Slower (O(total_days)); unnecessary work
- **Caching streaks**: Premature optimization; localStorage writes expensive
- **Date library (date-fns, moment)**: Adds 10-50KB; can write needed logic in 20 lines

### 5. Sparkline Rendering Approach

**Decision**: Inline SVG generation

**Implementation**:
```javascript
function renderSparkline(completions, lastNDays = 7) {
  const bars = [];
  for (let i = 0; i < lastNDays; i++) {
    const date = getDateMinusDays(i);
    const completed = completions[date] || false;
    bars.push(`<rect class="${completed ? 'filled' : 'empty'}" />`);
  }
  return `<svg class="sparkline">${bars.join('')}</svg>`;
}
```

**Rationale**:
- **Lightweight**: No chart library needed; SVG is ~100 bytes per sparkline
- **Accessible**: Can add ARIA labels and title elements for screen readers
- **Styleable**: CSS controls colors, sizes, animations
- **Fast**: Browser-native rendering; no canvas overhead

**Alternatives Considered**:
- **Canvas API**: Harder to make accessible; requires more JS for rendering
- **Chart.js/D3**: Massive overkill (100KB+); way over budget
- **Unicode bar characters**: Not accessible; rendering issues across fonts

### 6. Accessibility Strategy

**Decision**: WCAG 2.1 Level AA compliance with manual verification

**Key Techniques**:
- **Semantic HTML**: `<button>`, `<input>`, `<label>`, `<form>` over divs
- **ARIA Labels**: `aria-label`, `aria-describedby`, `aria-live` for dynamic content
- **Keyboard Nav**: Tab order, Enter/Space handlers, Escape to close modals
- **Focus Management**: Visible `:focus` indicators, focus trap in modals
- **Color Contrast**: 4.5:1 ratio for text; verified with Chrome DevTools

**Testing Approach**:
- Lighthouse accessibility audit (target score ≥90)
- Manual keyboard navigation (no mouse)
- Screen reader testing (NVDA on Windows or VoiceOver on Mac)
- Color contrast checker

**Reference**: [MDN Web Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

### 7. Responsive Layout Strategy

**Decision**: Mobile-first CSS Grid + Flexbox

**Breakpoints**:
- **Mobile**: 320px - 767px (single column, stacked layout)
- **Tablet**: 768px - 1023px (2-column grid for habits)
- **Desktop**: 1024px+ (3-column grid or wider cards)

**Implementation**:
```css
.habit-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr; /* mobile default */
}

@media (min-width: 768px) {
  .habit-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1024px) {
  .habit-grid { grid-template-columns: repeat(3, 1fr); }
}
```

**Rationale**:
- **Progressive Enhancement**: Mobile-first ensures core layout works everywhere
- **Performance**: CSS Grid is hardware-accelerated; no JS layout calculations
- **Flexibility**: Easy to adjust without breaking existing styles

### 8. Date/Time Handling

**Decision**: UTC storage, local display

**Approach**:
- **Internal**: Store all timestamps as UTC ISO strings (`2025-11-27T00:00:00.000Z`)
- **Display**: Convert to user's local timezone using `toLocaleDateString()`
- **Normalization**: Normalize dates to day boundaries in UTC (00:00:00.000)

**Rationale**:
- **Consistency**: UTC prevents timezone bugs (travel, DST)
- **Simplicity**: No timezone library needed (use native Date API)
- **Correctness**: Day boundaries calculated correctly regardless of user location

**Utilities Needed**:
```javascript
// utils.js
export function normalizeToUTC(date) { /* ... */ }
export function formatLocalDate(utcString) { /* ... */ }
export function getCurrentUTCDay() { /* ... */ }
```

### 9. Multi-Tab Synchronization

**Decision**: Storage event listener pattern

**Implementation**:
```javascript
window.addEventListener('storage', (event) => {
  if (event.key === 'habitTrackerData') {
    // Reload state from localStorage
    const newData = JSON.parse(event.newValue);
    setState(newData);
  }
});
```

**Rationale**:
- **Native**: Browser fires `storage` event when localStorage changes in other tabs
- **Real-time**: Changes propagate instantly (<100ms)
- **Zero Overhead**: No polling, no libraries, no network calls

**Reference**: [MDN Storage Event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)

### 10. Error Handling Strategy

**Decision**: Graceful degradation with user-friendly messages

**Scenarios**:
1. **localStorage unavailable** → Show warning banner, fall back to in-memory state
2. **Quota exceeded** → Prompt user to delete old habits or archive
3. **Corrupted data** → Reset to empty state with confirmation
4. **Invalid input** → Inline validation messages near form fields

**Implementation Pattern**:
```javascript
try {
  localStorage.setItem('habitTrackerData', JSON.stringify(state));
} catch (e) {
  if (e.name === 'QuotaExceededError') {
    showError('Storage full. Please delete old habits.');
  } else {
    showError('Unable to save data. Changes may be lost.');
  }
}
```

**Rationale**:
- **Never Crash**: App remains usable even if storage fails
- **Clear Messaging**: Users understand what went wrong and how to fix it
- **Progressive Enhancement**: Core features work even in degraded mode

## Summary of Key Decisions

| Decision Area | Choice | Bundle Impact | Rationale |
|---------------|--------|---------------|-----------|
| Build Tool | Vite 5.x | 0 KB (dev only) | Fast, optimized, zero-config |
| State Management | Pub/sub pattern | ~1 KB | Simple, reactive, no dependencies |
| Storage Schema | Normalized JSON | 0 KB | Fast lookups, efficient updates |
| Streak Algorithm | Backward scan | ~0.5 KB | Efficient, accurate, simple |
| Sparklines | Inline SVG | ~0.5 KB | Lightweight, accessible, styleable |
| Accessibility | WCAG 2.1 AA | 0 KB | Standards-based, manual testing |
| Responsive Layout | CSS Grid/Flexbox | ~1 KB | Mobile-first, performant |
| Date Handling | UTC storage + utils | ~1 KB | Timezone-safe, no library needed |
| Multi-tab Sync | Storage event | ~0.5 KB | Native, real-time, zero overhead |
| Error Handling | Graceful degradation | ~1 KB | Never crash, clear messages |

**Total Estimated JS**: ~6 KB for utilities + patterns (well under 30 KB constraint)

## No Remaining Clarifications

All technical unknowns have been resolved. Ready to proceed to Phase 1 (Design & Contracts).
