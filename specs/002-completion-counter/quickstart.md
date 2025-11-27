# Quickstart: Daily Completion Counter

**Branch**: `002-completion-counter` | **Related**: [spec.md](./spec.md) | [plan.md](./plan.md)

This guide shows how to implement the daily completion counter feature in the existing habit tracker.

## Prerequisites

- Completed Feature 001 (habit tracker core functionality)
- Existing modules: `completions.js`, `ui.js`, `main.js`
- Existing state management from `state.js`
- CSS tokens defined in `tokens.css`

## Implementation Steps

### Step 1: Add Calculation Function

**File**: `src/modules/completions.js`

Add function to calculate daily progress:

```javascript
/**
 * Get today's completion progress
 * @returns {{completed: number, total: number}} Daily progress counts
 */
export function getDailyProgress() {
  const state = getState();
  const habits = state.habits || [];
  const today = getCurrentUTCDate();
  const completionsToday = state.completions?.[today] || {};
  
  const total = habits.length;
  const completed = habits.filter(habit => completionsToday[habit.id]).length;
  
  return { completed, total };
}
```

**Lines of Code**: ~15 lines  
**Complexity**: O(n) where n = number of habits  
**Dependencies**: Uses existing `getState()` from `state.js` and `getCurrentUTCDate()` from `utils.js`

### Step 2: Add Rendering Function

**File**: `src/modules/ui.js`

Add function to render the counter component:

```javascript
/**
 * Render daily completion summary
 * @returns {string} HTML for daily summary component
 */
export function renderDailySummary() {
  const { completed, total } = getDailyProgress();
  
  if (total === 0) {
    return `
      <div class="daily-summary" role="status" aria-label="No habits yet">
        <p class="daily-summary__message">No habits yet. Add your first habit!</p>
      </div>
    `;
  }
  
  const percentage = Math.round((completed / total) * 100);
  const ariaLabel = `Daily progress: ${completed} of ${total} habits completed, ${percentage} percent`;
  
  return `
    <div class="daily-summary" role="status" aria-label="${ariaLabel}">
      <p class="daily-summary__message">
        Completed <strong class="daily-summary__count">${completed}</strong> 
        of <strong class="daily-summary__count">${total}</strong> 
        habits today
      </p>
    </div>
  `;
}
```

**Lines of Code**: ~25 lines  
**Complexity**: O(1) (rendering only, calculation happens in Step 1)  
**Accessibility**: Includes ARIA role and descriptive label for screen readers

### Step 3: Wire Up in Main App

**File**: `src/main.js`

Update the main render function to include the counter:

```javascript
// Inside renderApp() function, add at the top of the content:
function renderApp() {
  const state = getState();
  
  document.getElementById('app').innerHTML = `
    <div class="container">
      <header class="header">
        <h1>Habit Tracker</h1>
      </header>
      
      ${renderDailySummary()}  <!-- ADD THIS LINE -->
      
      <div class="add-habit">
        <!-- existing add habit form -->
      </div>
      
      ${renderHabitList(state.habits)}
    </div>
  `;
  
  // ... rest of renderApp
}
```

**Modification**: Add single line calling `renderDailySummary()` before habit list  
**Impact**: Counter appears at top of page, updates on every render

### Step 4: Add CSS Styles

**File**: `src/styles/components.css`

Add BEM-style CSS for the counter component:

```css
/* Daily Summary Component */
.daily-summary {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
  text-align: center;
}

.daily-summary__message {
  color: var(--color-text);
  font-size: var(--font-size-md);
  line-height: var(--line-height-relaxed);
  margin: 0;
}

.daily-summary__count {
  color: var(--color-primary);
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-lg);
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .daily-summary {
    padding: var(--spacing-sm);
  }
  
  .daily-summary__message {
    font-size: var(--font-size-sm);
  }
}
```

**Lines of Code**: ~35 lines  
**Design Tokens**: Uses existing CSS custom properties from `tokens.css`  
**Responsive**: Adjusts padding and font size on mobile devices

## Testing Checklist

- [ ] **Zero State**: Counter shows "No habits yet" message when no habits exist
- [ ] **Initial Display**: Counter shows "Completed 0 of N habits today" on page load
- [ ] **Real-time Update**: Counter increments immediately when habit is checked
- [ ] **Real-time Decrement**: Counter decrements immediately when habit is unchecked
- [ ] **Accuracy**: Counter matches actual completion count in localStorage
- [ ] **Accessibility**: Screen reader announces "Daily progress: X of Y habits completed"
- [ ] **Responsive**: Counter text wraps properly on mobile (320px width)
- [ ] **Performance**: Counter renders in <100ms with 100+ habits

## Success Criteria

Per [spec.md](./spec.md#success-criteria):

- ✅ SC-001: Counter visible above habit list on page load
- ✅ SC-002: Counter updates within 100ms of toggling habit
- ✅ SC-003: Counter shows zero state when no habits exist
- ✅ SC-004: Screen reader announces progress updates
- ✅ SC-005: Counter readable on mobile (320px+)
- ✅ SC-006: Counter renders in <100ms with 100 habits
- ✅ SC-007: Counter adds <1KB to bundle size

## Development Notes

### Integration Points

1. **State Management**: Reads from existing `state.habits` and `state.completions`
2. **Date Utilities**: Uses `getCurrentUTCDate()` from `utils.js` for consistency
3. **Render Loop**: Hooks into existing `renderApp()` function in `main.js`
4. **Event Handling**: No new events; counter updates via existing render cycle

### Performance Considerations

- Counter calculation is O(n) but runs synchronously (no debouncing needed)
- Filter operation on habits array is fast for typical use cases (<100 habits)
- No additional localStorage reads (uses already-loaded state)
- HTML string concatenation is lightweight (<100 bytes)

### Edge Cases Handled

- **No habits**: Shows friendly zero state message
- **All habits completed**: Shows "Completed N of N habits today"
- **No completions today**: Shows "Completed 0 of N habits today"
- **Multi-tab sync**: Counter updates automatically when state syncs from other tabs
- **New day**: Counter resets to 0/N at midnight (UTC-based date calculation)
- **Habit deletion**: Counter recalculates with new total

## File Summary

| File | Change Type | Lines Added | Purpose |
|------|-------------|-------------|---------|
| `completions.js` | Modify | ~15 | Add `getDailyProgress()` calculation |
| `ui.js` | Modify | ~25 | Add `renderDailySummary()` rendering |
| `main.js` | Modify | ~1 | Wire counter into render loop |
| `components.css` | Modify | ~35 | Style counter component |
| **TOTAL** | - | **~76 lines** | Complete feature implementation |

**Estimated Effort**: 1-2 hours (coding + testing)  
**Bundle Impact**: +0.5-0.8KB uncompressed (+0.2-0.3KB gzipped)
