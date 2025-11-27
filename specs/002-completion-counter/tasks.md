# Tasks: Daily Completion Counter

**Input**: Design documents from `/specs/002-completion-counter/`
**Prerequisites**: plan.md, spec.md, quickstart.md, contracts/data-flow.md

**Tests**: Tests are NOT included (not requested in feature specification - manual testing will be performed)

**Organization**: Tasks organized by implementation phase with User Story 1 as the core deliverable.

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1 for this feature)
- Include exact file paths in descriptions

## Path Conventions

- Repository root: `habit-tracker/`
- Source code: `habit-tracker/src/`
- Modules: `habit-tracker/src/modules/`
- Styles: `habit-tracker/src/styles/`

---

## Phase 1: Setup (No Changes Required)

**Purpose**: Verify existing infrastructure is ready

**Status**: ✅ All infrastructure exists from Feature 001

- [x] T001 Verify Vite 5.x build system is configured and running
- [x] T002 Verify existing modules (state.js, completions.js, ui.js, utils.js) are available
- [x] T003 Verify CSS tokens in habit-tracker/src/styles/tokens.css are defined
- [x] T004 Verify localStorage state management is operational

**Checkpoint**: Foundation ready - all Feature 001 infrastructure verified

---

## Phase 2: User Story 1 - View Daily Progress Summary (Priority: P1) 🎯 MVP

**Goal**: Display "Completed X of Y habits today" counter at top of habit list with real-time updates

**Independent Test**: Create 5 habits, mark 2 as complete, verify counter displays "Completed 2 of 5 habits today". Toggle habit, verify counter updates immediately. Refresh browser, verify count persists.

### Implementation for User Story 1

**Step 1: Add Calculation Function** (~15 lines)

- [x] T005 [US1] Add `getDailyProgress()` function to habit-tracker/src/modules/completions.js

**Implementation Details**:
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

**Step 2: Add Rendering Function** (~30 lines)

- [x] T006 [US1] Add `renderDailySummary()` function to habit-tracker/src/modules/ui.js

**Implementation Details**:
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

**Step 3: Wire Counter into Main App** (~1 line)

- [x] T007 [US1] Import and call `renderDailySummary()` in habit-tracker/src/main.js `renderApp()` function

**Implementation Details**:
- Add `import { renderDailySummary } from './modules/ui.js';` to imports section
- Add `${renderDailySummary()}` in `renderApp()` HTML template after header, before habit list

**Step 4: Add CSS Styles** (~35 lines)

- [x] T008 [P] [US1] Add `.daily-summary` component styles to habit-tracker/src/styles/components.css

**Implementation Details**:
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

**Checkpoint**: User Story 1 complete - counter should display and update in real-time

---

## Phase 3: Manual Testing & Validation

**Purpose**: Verify all functional requirements and success criteria are met

- [ ] T009 [US1] Test zero state: Verify "No habits yet" message displays when no habits exist (FR-004)
- [ ] T010 [US1] Test initial display: Create 5 habits, verify counter shows "Completed 0 of 5 habits today" (FR-001)
- [ ] T011 [US1] Test real-time increment: Mark habit as complete, verify counter updates within 100ms (FR-002, SC-002)
- [ ] T012 [US1] Test real-time decrement: Uncheck completed habit, verify counter decrements immediately (FR-002, SC-002)
- [ ] T013 [US1] Test habit creation: Add new habit mid-day, verify denominator increments (e.g., "3 of 7" → "3 of 8") (FR-006)
- [ ] T014 [US1] Test habit deletion: Delete completed habit, verify both counts decrement (e.g., "5 of 10" → "4 of 9") (FR-006)
- [ ] T015 [US1] Test persistence: Refresh browser, verify counter shows accurate values (FR-007, SC-001)
- [ ] T016 [US1] Test accessibility: Use screen reader to verify ARIA label announces "Daily progress: X of Y habits completed" (FR-008, SC-004)
- [ ] T017 [US1] Test responsive layout on mobile (320px width): Verify counter text wraps properly (SC-005)
- [ ] T018 [US1] Test responsive layout on tablet (768px width): Verify counter displays correctly (SC-005)
- [ ] T019 [US1] Test responsive layout on desktop (1440px width): Verify counter displays correctly (SC-005)
- [ ] T020 [US1] Test performance with 100+ habits: Verify counter calculates and renders in <100ms (SC-006)
- [ ] T021 [US1] Run Lighthouse accessibility audit: Verify score remains 90+ (SC-004)
- [ ] T022 [US1] Measure bundle size impact: Verify feature adds <1KB uncompressed JS (SC-006)
- [ ] T023 [US1] Measure page load performance: Verify FCP remains <1.5s (SC-006)

**Checkpoint**: All success criteria validated

---

## Phase 4: Edge Case Testing

**Purpose**: Verify edge cases from spec.md are handled correctly

- [ ] T024 [US1] Test edge case: Verify counter at midnight rollover resets to "Completed 0 of X" (FR-003)
- [ ] T025 [US1] Test edge case: Complete all habits, verify celebratory styling appears (FR-005)
- [ ] T026 [US1] Test edge case: Test with 100+ habits, verify number formatting works (handles large values)
- [ ] T027 [US1] Test edge case: Multi-tab sync - open app in second tab, toggle habit, verify counter updates in both tabs (FR-007)
- [ ] T028 [US1] Test edge case: Delete habit that was completed today, verify accurate recalculation (FR-006)

**Checkpoint**: All edge cases handled correctly

---

## Phase 5: Polish & Final Validation

**Purpose**: Code quality, documentation, and final checks

- [ ] T029 [P] [US1] Add code comments to `getDailyProgress()` explaining calculation logic
- [ ] T030 [P] [US1] Add code comments to `renderDailySummary()` explaining zero-state handling
- [ ] T031 [US1] Verify no dead code exists in new functions
- [ ] T032 [US1] Verify BEM CSS naming conventions followed (.daily-summary, .daily-summary__count, etc.)
- [ ] T033 [US1] Run quickstart.md validation checklist
- [ ] T034 [US1] Test user comprehension: Verify counter message is self-explanatory without tooltips (SC-007)
- [ ] T035 [P] [US1] Update feature documentation if needed
- [ ] T036 [US1] Final cross-browser testing (Chrome, Firefox, Safari, Edge)

**Checkpoint**: Feature complete and production-ready

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: ✅ Complete - all infrastructure exists from Feature 001
- **User Story 1 (Phase 2)**: Can start immediately - no blocking dependencies
  - T005-T008 can run in parallel (T008 has [P] marker)
  - T007 depends on T005 and T006 being complete (needs imports)
- **Manual Testing (Phase 3)**: Depends on Phase 2 implementation complete
  - All testing tasks (T009-T023) can run in any order
- **Edge Case Testing (Phase 4)**: Depends on Phase 2 implementation complete
  - All edge case tests (T024-T028) can run in any order
- **Polish (Phase 5)**: Depends on all testing phases complete
  - T029-T030 and T035 marked [P] can run in parallel
  - T033 should run after T029-T032 complete

### Task Dependencies Within User Story 1

**Sequential Dependencies**:
1. T005 (calculation function) must complete before T007 (wire into main)
2. T006 (rendering function) must complete before T007 (wire into main)
3. T005-T008 must complete before T009 (testing begins)

**Parallel Opportunities**:
- T005 and T006 can be coded in parallel (different functions)
- T008 (CSS) can be coded in parallel with T005-T006 (different file)
- All testing tasks (T009-T028) can run in any order after implementation
- T029, T030, T035 (documentation) can run in parallel

### Critical Path

```
T005 (getDailyProgress) ─┐
                          ├─→ T007 (wire into main) ─→ T009-T028 (testing) ─→ T029-T036 (polish)
T006 (renderDailySummary) ─┘

T008 (CSS) can run anytime before T009 (testing)
```

---

## Parallel Example: Implementation Phase

```bash
# Step 1: Launch in parallel (different files, no dependencies):
Task T005: "Add getDailyProgress() to completions.js"
Task T006: "Add renderDailySummary() to ui.js"  
Task T008: "Add CSS styles to components.css"

# Step 2: After T005 and T006 complete:
Task T007: "Wire counter into main.js renderApp()"

# Step 3: After T007 complete, launch all testing in parallel:
Task T009-T028: "Run all manual and edge case tests"
```

---

## Implementation Strategy

### MVP Delivery (Recommended)

1. ✅ **Phase 1**: Setup verification (instant - already complete)
2. **Phase 2**: Implement User Story 1 (1-2 hours)
   - Code T005-T008 (~76 lines total)
   - Test basic functionality
3. **Phase 3**: Manual testing (30-60 minutes)
   - Verify all 15 test cases pass
4. **Phase 4**: Edge case testing (30 minutes)
   - Verify all 5 edge cases handled
5. **Phase 5**: Polish and deploy (30 minutes)
   - Add comments, final validation, deploy

**Total Estimated Effort**: 3-4 hours from start to production

### Quality Gates

- **After Phase 2**: Counter displays and updates correctly
- **After Phase 3**: All functional requirements (FR-001 to FR-008) verified
- **After Phase 4**: All edge cases from spec.md handled
- **After Phase 5**: All success criteria (SC-001 to SC-007) met, ready for production

---

## File Summary

| File | Change Type | Lines Added | Task IDs |
|------|-------------|-------------|----------|
| `completions.js` | Modify | ~15 | T005 |
| `ui.js` | Modify | ~30 | T006 |
| `main.js` | Modify | ~1-2 | T007 |
| `components.css` | Modify | ~35 | T008 |
| **TOTAL** | - | **~81 lines** | T005-T008 |

**Bundle Impact**: +0.5-0.8KB uncompressed (+0.2-0.3KB gzipped)  
**Performance Impact**: +<5ms to render time, maintains FCP <1.5s  
**Accessibility**: WCAG 2.1 AA compliant with ARIA labels

---

## Notes

- **No tests requested**: Feature specification does not require automated tests - manual testing only
- **Single user story**: This feature has only one user story (P1), making it ideal for rapid MVP delivery
- **Minimal changes**: Only 4 files modified with ~81 lines of code total
- **Zero dependencies**: Uses existing Feature 001 infrastructure completely
- **Immediate value**: Counter provides instant user feedback with minimal implementation effort
- **Independent delivery**: Can be deployed standalone without affecting existing habit tracker functionality
- Commit after completing each implementation task (T005-T008)
- Run tests continuously during Phase 3 to catch issues early
- Mark tasks complete in order to track progress
