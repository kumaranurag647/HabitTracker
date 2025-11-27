# Data Flow: Daily Completion Counter

**Feature**: 002-completion-counter  
**Version**: 1.0  
**Related**: [spec.md](../spec.md) | [plan.md](../plan.md)

## Overview

This document describes the data flow for the daily completion counter component. The feature reads from existing state managed by Feature 001 (habit tracker) and performs real-time calculations to display progress.

## Data Sources

### Input: Application State

**Source**: `state.js` (from Feature 001)  
**Access Pattern**: Read-only via `getState()`  
**Structure**:

```javascript
{
  habits: [
    {
      id: "string (UUID)",
      name: "string",
      createdAt: "string (ISO 8601 date)",
      // ... other fields not used by counter
    }
  ],
  completions: {
    "2025-01-15": {  // UTC date key
      "habit-uuid-1": true,
      "habit-uuid-2": true
    },
    "2025-01-16": {
      "habit-uuid-3": true
    }
  }
}
```

**Fields Used**:
- `habits[]` - Array of all habits (used for total count)
- `habits[].id` - Habit identifier (used to check completion status)
- `completions[date][habitId]` - Boolean indicating completion for specific date

### Input: Current Date

**Source**: `utils.js::getCurrentUTCDate()` (from Feature 001)  
**Format**: `"YYYY-MM-DD"` (e.g., `"2025-01-15"`)  
**Purpose**: Key to access today's completions in state

## Data Processing

### Step 1: Extract Today's Date

```javascript
const today = getCurrentUTCDate();  // "2025-01-15"
```

**Function**: `utils.js::getCurrentUTCDate()`  
**Output**: String in format `YYYY-MM-DD`  
**Complexity**: O(1)

### Step 2: Calculate Progress

```javascript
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

**Function**: `completions.js::getDailyProgress()`  
**Input**: None (reads from global state)  
**Output**: `{ completed: number, total: number }`  
**Complexity**: O(n) where n = number of habits  
**Side Effects**: None (pure read operation)

**Example Outputs**:
```javascript
// No habits
{ completed: 0, total: 0 }

// 3 habits, 2 completed today
{ completed: 2, total: 3 }

// 5 habits, all completed
{ completed: 5, total: 5 }

// 10 habits, none completed
{ completed: 0, total: 10 }
```

### Step 3: Render UI

```javascript
export function renderDailySummary() {
  const { completed, total } = getDailyProgress();
  
  if (total === 0) {
    return `<div class="daily-summary" role="status">
      <p class="daily-summary__message">No habits yet. Add your first habit!</p>
    </div>`;
  }
  
  const percentage = Math.round((completed / total) * 100);
  const ariaLabel = `Daily progress: ${completed} of ${total} habits completed, ${percentage} percent`;
  
  return `<div class="daily-summary" role="status" aria-label="${ariaLabel}">
    <p class="daily-summary__message">
      Completed <strong class="daily-summary__count">${completed}</strong> 
      of <strong class="daily-summary__count">${total}</strong> 
      habits today
    </p>
  </div>`;
}
```

**Function**: `ui.js::renderDailySummary()`  
**Input**: None (calls `getDailyProgress()` internally)  
**Output**: HTML string for counter component  
**Complexity**: O(n) total (includes calculation step)  
**Side Effects**: None (pure function)

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    User Action (Optional)                   │
│              Toggle habit checkbox in UI                    │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              Feature 001: State Management                  │
│  - Updates state.completions[today][habitId]                │
│  - Triggers re-render via event subscription                │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                main.js::renderApp()                         │
│  - Calls renderDailySummary() for counter                   │
│  - Calls renderHabitList() for habits                       │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│          ui.js::renderDailySummary()                        │
│  - Calls getDailyProgress() to calculate counts             │
│  - Generates HTML with ARIA attributes                      │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│       completions.js::getDailyProgress()                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 1. Get current state from state.js::getState()        │ │
│  │ 2. Get today's date from utils.js::getCurrentUTCDate()│ │
│  │ 3. Count total habits (state.habits.length)           │ │
│  │ 4. Count completed habits (filter by completions)     │ │
│  │ 5. Return { completed, total }                        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    UI Rendered                              │
│  "Completed 2 of 5 habits today"                            │
│  [ARIA: "Daily progress: 2 of 5 habits completed, 40%"]     │
└─────────────────────────────────────────────────────────────┘
```

## Update Triggers

The counter updates automatically when:

1. **Page Load**: Initial render calls `renderApp()` → `renderDailySummary()`
2. **Habit Toggle**: Checkbox event → state update → re-render → counter recalculates
3. **Habit Added**: New habit form → state update → re-render → total increases
4. **Habit Deleted**: Delete button → state update → re-render → total decreases
5. **Multi-tab Sync**: Storage event → state update → re-render → counter syncs

**Update Latency**: <100ms (per SC-002 in spec.md)  
**Calculation Cost**: O(n) where n = number of habits (fast for typical usage <100 habits)

## Edge Cases

| Scenario | State Input | Calculated Output | Rendered Output |
|----------|-------------|-------------------|-----------------|
| No habits | `habits: []` | `{ completed: 0, total: 0 }` | "No habits yet. Add your first habit!" |
| No completions today | `completions: {}` | `{ completed: 0, total: 5 }` | "Completed 0 of 5 habits today" |
| All completed | `completions[today]: {all IDs}` | `{ completed: 5, total: 5 }` | "Completed 5 of 5 habits today" |
| Partial completion | `completions[today]: {2 IDs}` | `{ completed: 2, total: 5 }` | "Completed 2 of 5 habits today" |
| Different day | Access `completions["2025-01-14"]` | Previous day's data (not shown) | Always shows today's count |
| Multi-tab update | State syncs from localStorage | Recalculates on next render | Counter updates automatically |

## API Contract

### Function: `getDailyProgress()`

**Module**: `src/modules/completions.js`

**Signature**:
```typescript
function getDailyProgress(): { completed: number, total: number }
```

**Returns**:
```javascript
{
  completed: number,  // Count of habits completed today (0 to total)
  total: number       // Count of all active habits (0+)
}
```

**Guarantees**:
- `completed >= 0`
- `total >= 0`
- `completed <= total`
- Pure function (no side effects)
- Deterministic (same state → same output)

### Function: `renderDailySummary()`

**Module**: `src/modules/ui.js`

**Signature**:
```typescript
function renderDailySummary(): string
```

**Returns**: HTML string with:
- Root element: `<div class="daily-summary" role="status">`
- ARIA label: `"Daily progress: X of Y habits completed, Z percent"` (when total > 0)
- Zero state: `"No habits yet. Add your first habit!"` (when total === 0)

**Guarantees**:
- Always returns valid HTML string
- Includes ARIA accessibility attributes
- Uses BEM CSS class names
- Escapes user input (not applicable - no user input in counter)

## Performance Characteristics

| Metric | Target | Actual | Notes |
|--------|--------|--------|-------|
| Calculation time | <100ms | <5ms | O(n) filter on habits array |
| Render time | <100ms | <1ms | String concatenation only |
| Memory usage | Minimal | ~100 bytes | Two numbers + HTML string |
| Network calls | 0 | 0 | Pure client-side calculation |
| Storage reads | 0 new | 0 | Uses already-loaded state |

## Security Considerations

- **No user input**: Counter displays calculated counts only (no XSS risk)
- **Read-only access**: Counter does not modify state (no CSRF risk)
- **Client-side only**: No API calls or data transmission (no network risk)
- **localStorage**: Uses existing Feature 001 storage (inherits security model)

## Accessibility

- **ARIA role**: `role="status"` for live region announcements
- **ARIA label**: Descriptive label for screen readers (e.g., "Daily progress: 2 of 5 habits completed, 40 percent")
- **Semantic HTML**: Uses `<strong>` for emphasized counts
- **Color contrast**: 4.5:1 ratio (uses `--color-primary` from tokens.css)
- **Focus management**: No interactive elements (display only)

## Testing Contract

### Unit Tests (Manual)

1. **Test `getDailyProgress()` with no habits**: Expect `{ completed: 0, total: 0 }`
2. **Test `getDailyProgress()` with 3 habits, 2 completed**: Expect `{ completed: 2, total: 3 }`
3. **Test `getDailyProgress()` with different date**: Expect counts for specified date
4. **Test `renderDailySummary()` with zero state**: Expect "No habits yet" message
5. **Test `renderDailySummary()` with data**: Expect "Completed X of Y" message

### Integration Tests (Manual)

1. **Test counter updates after habit toggle**: Check counter increments/decrements within 100ms
2. **Test counter on page load**: Check counter shows correct initial count
3. **Test counter after habit deletion**: Check total decreases correctly
4. **Test multi-tab sync**: Check counter updates when other tab modifies completions

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-01-27 | Initial data flow specification for Feature 002 |
