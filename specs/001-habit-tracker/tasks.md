````markdown
---
description: "Task list for Personal Habit Tracker implementation"
---

# Tasks: Personal Habit Tracker

**Input**: Design documents from `/specs/001-habit-tracker/`  
**Prerequisites**: plan.md (✓), spec.md (✓), research.md (✓), data-model.md (✓), contracts/ (✓)

**Tests**: No test tasks included (tests not required per constitution)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

Project uses single-page web app structure at repository root:
- HTML: `index.html`
- Config: `vite.config.js`, `package.json`, `.gitignore`, `README.md`
- Styles: `src/styles/*.css`
- JavaScript: `src/main.js`, `src/modules/*.js`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project directory `habit-tracker` at repository root
- [X] T002 Initialize Node.js project with `package.json` (name: "habit-tracker", type: "module")
- [X] T003 Install Vite 5.x as dev dependency via `npm install --save-dev vite`
- [X] T004 [P] Create `.gitignore` with entries: `node_modules/`, `dist/`, `.DS_Store`
- [X] T005 [P] Create `README.md` with setup instructions, dev commands, and project overview
- [X] T006 [P] Create `vite.config.js` with basic Vite configuration (if needed for custom settings)
- [X] T007 Create directory structure: `src/`, `src/styles/`, `src/modules/`
- [X] T008 Create `index.html` with semantic HTML structure (`<header>`, `<main id="app">`, script module tag)
- [X] T009 [P] Create `src/styles/reset.css` with CSS reset/normalize rules
- [X] T010 [P] Create `src/styles/tokens.css` with CSS custom properties (colors, spacing, typography, focus indicators)
- [X] T011 [P] Create `src/styles/layout.css` with responsive grid/flexbox layout and breakpoints (375px, 768px, 1440px)
- [X] T012 Create `src/main.js` as app entry point (imports modules, initializes app)

**Checkpoint**: ✅ Project structure created, Vite dev server starts successfully

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T013 Implement state management in `src/modules/state.js` (createStore, getState, setState, subscribe functions)
- [X] T014 Implement localStorage wrapper in `src/modules/storage.js` (save, load, detect availability, quota error handling)
- [X] T015 [P] Implement date utilities in `src/modules/utils.js` (UTC normalization, timezone conversion, getCurrentUTCDay)
- [X] T016 Implement storage event listener in `src/modules/storage.js` for multi-tab sync
- [X] T017 Add localStorage availability detection to `src/main.js` initialization (show warning banner if unavailable)
- [X] T018 Initialize app state from localStorage on page load in `src/main.js` (handle corrupted data gracefully)
- [X] T019 [P] Create `src/styles/components.css` with BEM base styles (buttons, inputs, forms, focus states)

**Checkpoint**: ✅ Foundation ready - state management working, localStorage I/O functional, user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and View Habits (Priority: P1) 🎯 MVP

**Goal**: Users can create habits with name + frequency, view habit list, data persists across sessions

**Independent Test**: Open app, add 3-5 habits with different names/frequencies, refresh browser, verify habits persist and display correctly with keyboard navigation

### Implementation for User Story 1

- [X] T020 [P] [US1] Implement Habit entity and CRUD operations in `src/modules/habits.js` (createHabit, getHabits, validateHabitName)
- [X] T021 [P] [US1] Create habit form component in `src/modules/ui.js` (renderHabitForm function with name input, frequency select, submit button)
- [X] T022 [US1] Wire habit form submission in `src/main.js` (validate input, call createHabit, save to localStorage, update UI)
- [X] T023 [US1] Implement habit list rendering in `src/modules/ui.js` (renderHabitList function with semantic `<ul>` structure)
- [X] T024 [US1] Add habit form validation in `src/modules/habits.js` (empty name check, max 100 chars, duplicate name check)
- [X] T025 [US1] Display validation errors in `src/modules/ui.js` (accessible error messages with ARIA live regions)
- [X] T026 [US1] Style habit form in `src/styles/components.css` (.habit-form, .habit-form__input, .habit-form__button with BEM)
- [X] T027 [US1] Style habit list in `src/styles/components.css` (.habit-list, .habit-card, .habit-card__name, .habit-card__frequency)
- [X] T028 [US1] Implement keyboard navigation for habit form (Tab order, Enter to submit, Escape to clear)
- [X] T029 [US1] Add ARIA labels to habit form in `src/modules/ui.js` (aria-label for inputs, aria-describedby for errors)
- [X] T030 [US1] Add visible focus indicators in `src/styles/components.css` (:focus styles with 4.5:1 contrast)
- [X] T031 [US1] Implement localStorage auto-save on habit creation in `src/modules/habits.js` (debounced writes after 200ms)

**Checkpoint**: ✅ User Story 1 complete - Users can create habits, view list, data persists, full keyboard accessibility

---

## Phase 4: User Story 2 - Track Daily Progress and Streaks (Priority: P2)

**Goal**: Users can mark habits complete, see streak counts, visual feedback on completion

**Independent Test**: Create habit, mark complete today (streak shows "1 day"), simulate next day, mark complete again (streak shows "2 days")

### Implementation for User Story 2

- [X] T032 [P] [US2] Implement completion tracking in `src/modules/completions.js` (markComplete, getCompletionStatus, getCompletionHistory)
- [X] T033 [P] [US2] Implement streak calculation in `src/modules/streaks.js` (calculateStreak function with daily/weekly logic, backward scan algorithm)
- [X] T034 [US2] Add completion checkbox to habit card in `src/modules/ui.js` (render checkbox with current status, habitId data attribute)
- [X] T035 [US2] Wire checkbox toggle in `src/main.js` (event delegation, call markComplete, update localStorage, re-render streak)
- [X] T036 [US2] Display streak count in habit card in `src/modules/ui.js` (call calculateStreak, format as "X day streak")
- [X] T037 [US2] Add completion visual feedback in `src/styles/components.css` (.habit-card--completed state with checkmark, color change)
- [X] T038 [US2] Implement streak tooltip in `src/modules/ui.js` (last completion date on hover/focus with ARIA tooltip)
- [X] T039 [US2] Style streak counter in `src/styles/components.css` (.habit-card__streak with typography, spacing)
- [X] T040 [US2] Add keyboard interaction for checkbox in `src/main.js` (Space/Enter to toggle on focused checkbox)
- [X] T041 [US2] Add ARIA labels for completion status in `src/modules/ui.js` (aria-label for checkbox, aria-live for streak updates)
- [X] T042 [US2] Handle date changes for streak calculation in `src/modules/streaks.js` (UTC date comparison, grace period logic, verify during DST spring-forward and fall-back transitions)
- [X] T043 [US2] Optimize streak calculation performance in `src/modules/streaks.js` (stop at first gap, cache current date)
- [X] T043a [US2] Fix streak calculation timing in `src/main.js` (ensure calculateStreak() reads from persisted state after toggleComplete() completes using setTimeout or callback pattern to prevent stale values before state propagation)

**Checkpoint**: ✅ User Story 2 complete - Users can track completions, see streaks update in real-time, smooth visual feedback, keyboard accessible

---

## Phase 5: User Story 3 - Visual Progress with Weekly Sparklines (Priority: P3)

**Goal**: Users see weekly sparkline (7-day visualization) for each habit showing completion pattern

**Independent Test**: Create habit, mark complete on Mon/Wed/Fri, verify sparkline shows 3 filled + 4 empty indicators in correct order

### Implementation for User Story 3

- [X] T044 [P] [US3] Implement sparkline data generation in `src/modules/sparklines.js` (getSparklineData function returns 7-day completion array)
- [X] T045 [P] [US3] Implement SVG sparkline rendering in `src/modules/sparklines.js` (renderSparkline function generates inline SVG with rects)
- [X] T046 [US3] Add sparkline to habit card in `src/modules/ui.js` (call renderSparkline, insert SVG after habit name)
- [X] T047 [US3] Style sparkline in `src/styles/components.css` (.sparkline, .sparkline__bar--filled, .sparkline__bar--empty)
- [X] T048 [US3] Add sparkline tooltips in `src/modules/sparklines.js` (date + completion status on hover/focus for each bar)
- [X] T049 [US3] Add ARIA label for sparkline in `src/modules/sparklines.js` (weekly completion summary for screen readers)
- [X] T050 [US3] Handle empty sparkline for new habits in `src/modules/sparklines.js` (show 7 empty indicators)
- [X] T051 [US3] Optimize sparkline performance in `src/modules/sparklines.js` (cache SVG strings, use template literals)

**Checkpoint**: ✅ User Story 3 complete - Weekly sparklines display correctly, accessible tooltips, screen reader summary

---

## Phase 6: User Story 4 - Edit and Delete Habits (Priority: P4)

**Goal**: Users can edit habit names/frequencies, delete habits with confirmation

**Independent Test**: Create habit, edit name, refresh to verify persistence, delete habit, verify removal after refresh

### Implementation for User Story 4

- [X] T052 [P] [US4] Implement edit operations in `src/modules/habits.js` (updateHabit function validates and updates habit)
- [X] T053 [P] [US4] Implement delete operation in `src/modules/habits.js` (deleteHabit function removes habit and completions)
- [X] T054 [US4] Add edit button to habit card in `src/modules/ui.js` (render edit icon/button with aria-label)
- [X] T055 [US4] Add delete button to habit card in `src/modules/ui.js` (render delete icon/button with aria-label)
- [X] T056 [US4] Implement edit mode UI in `src/modules/ui.js` (toggle habit card to edit state with input fields)
- [X] T057 [US4] Wire edit button click in `src/main.js` (enter edit mode, focus name input, enable save/cancel)
- [X] T058 [US4] Wire delete button click in `src/main.js` (show confirmation modal, call deleteHabit on confirm)
- [X] T059 [US4] Implement confirmation modal in `src/modules/ui.js` (renderConfirmModal with warning message, confirm/cancel buttons)
- [X] T060 [US4] Add streak warning to delete confirmation in `src/modules/ui.js` (show streak count in warning if >0)
- [X] T061 [US4] Implement save/cancel for edit mode in `src/main.js` (save calls updateHabit, cancel restores original)
- [X] T062 [US4] Add Escape key handler for edit mode in `src/main.js` (cancel edit, restore original habit data)
- [X] T063 [US4] Style edit/delete buttons in `src/styles/components.css` (.habit-card__actions, .btn--edit, .btn--delete)
- [X] T064 [US4] Style edit mode in `src/styles/components.css` (.habit-card--editing with inline input fields)
- [X] T065 [US4] Style confirmation modal in `src/styles/components.css` (.modal, .modal__overlay, .modal__content with focus trap)
- [X] T066 [US4] Add ARIA labels for edit/delete actions in `src/modules/ui.js` (aria-label, aria-describedby for modal)
- [X] T067 [US4] Implement modal keyboard navigation in `src/main.js` (focus trap, Tab cycles buttons, Escape closes)

**Checkpoint**: ✅ User Story 4 complete - Users can edit/delete habits, confirmation prevents accidents, fully accessible

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality gates

- [X] T068 [P] Add responsive layout breakpoints in `src/styles/layout.css` (mobile 320px+, tablet 768px+, desktop 1024px+)
- [X] T069 [P] Optimize CSS for production in `src/styles/components.css` (remove unused styles, optimize selectors)
- [X] T070 Add error boundary for quota exceeded in `src/modules/storage.js` (catch quota error, show user-friendly message)
- [X] T071 Add error boundary for corrupted data in `src/modules/storage.js` (catch parse error, reset to empty state with confirmation)
- [X] T072 Implement habit list virtual scrolling in `src/modules/ui.js` (if >50 habits, only render visible items)
- [X] T073 Add loading state animation in `src/styles/components.css` (CSS keyframes for habit card skeleton while loading)
- [X] T074 [P] Verify bundle size in build output (run `npm run build`, check dist/assets/*.js < 30KB uncompressed)
- [X] T075 [P] Run Lighthouse accessibility audit (target score ≥90, fix any critical violations)
- [X] T076 [P] Run Lighthouse performance audit (target score ≥90, FCP <1.5s, LCP <2.5s)
- [X] T077 [P] Test keyboard navigation end-to-end (Tab through all elements, Space/Enter for actions, no mouse needed)
- [X] T078 [P] Test cross-browser compatibility (Chrome, Firefox, Safari, Edge - verify core features work)
- [X] T079 [P] Test responsive design (375px, 768px, 1440px viewports - verify layout adapts correctly)
- [X] T080 [P] Validate HTML via W3C Validator (fix any errors or warnings)
- [X] T081 Add color contrast verification in `src/styles/tokens.css` (ensure all text meets 4.5:1 ratio)
- [X] T082 Run quickstart.md validation (follow all steps, verify app works as documented)

**Checkpoint**: ✅ All quality gates passed, app ready for deployment

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P4)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Uses habits from US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Uses completions from US2 but independently testable
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - Uses habits from US1 but independently testable

### Within Each User Story

- Setup tasks (T001-T012) must complete before Foundational
- Foundational tasks (T013-T019) must complete before ANY user story tasks
- Within each story: Infrastructure (modules) before UI before styling before accessibility
- Edit/delete (US4) should complete after core CRUD (US1) for cleaner implementation
- Polish tasks can start after all selected user stories are complete

### Parallel Opportunities

- **Setup Phase**: Tasks T004, T005, T006, T009, T010, T011 can run in parallel (different files)
- **Foundational Phase**: Tasks T015, T019 can run in parallel with T013-T014 (different files)
- **User Story 1**: Tasks T020, T021 can run in parallel (different modules)
- **User Story 2**: Tasks T032, T033 can run in parallel (different modules)
- **User Story 3**: Tasks T044, T045 can run in parallel (same module but different functions)
- **User Story 4**: Tasks T052, T053 can run in parallel (same module but different functions)
- **Polish Phase**: Tasks T068, T069, T074, T075, T076, T077, T078, T079, T080 can run in parallel (different concerns)

### Critical Path

1. T001-T012 (Setup) → 2. T013-T019 (Foundational) → 3. T020-T031 (US1 Create/View) → 4. T082 (Quickstart validation)

**Minimum viable product requires**: Phase 1 (Setup), Phase 2 (Foundational), Phase 3 (User Story 1)

---

## Parallel Example: User Story 1

```powershell
# Launch all parallelizable tasks for User Story 1:
# Developer A:
Task: "Implement Habit entity and CRUD operations in src/modules/habits.js"

# Developer B:
Task: "Create habit form component in src/modules/ui.js"

# Both can work simultaneously on different files
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T012)
2. Complete Phase 2: Foundational (T013-T019) - **CRITICAL - blocks all stories**
3. Complete Phase 3: User Story 1 (T020-T031)
4. **STOP and VALIDATE**: Run quickstart.md, test end-to-end
5. Deploy/demo if ready

**Result**: Functional habit tracker with create/view/persist - usable MVP in ~20 tasks

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 (Create/View) → Test independently → Deploy/Demo (MVP! ✨)
3. Add User Story 2 (Track/Streaks) → Test independently → Deploy/Demo
4. Add User Story 3 (Sparklines) → Test independently → Deploy/Demo
5. Add User Story 4 (Edit/Delete) → Test independently → Deploy/Demo
6. Add Polish → Final quality gates → Production release

Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T019)
2. Once Foundational is done (✓):
   - Developer A: User Story 1 (T020-T031) - **Priority 1**
   - Developer B: User Story 2 (T032-T043) - starts after US1 tasks T020-T023 done
   - Developer C: User Story 3 (T044-T051) - starts after US2 tasks T032-T033 done
3. Stories complete and integrate independently
4. All developers: Polish phase together (T068-T082)

---

## Notes

- **[P] tasks** = different files, no dependencies - can run in parallel
- **[Story] label** maps task to specific user story for traceability
- **No test tasks**: Tests not required per project constitution
- Each user story should be independently completable and testable
- Commit after each task or logical group of tasks
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Bundle size target: <30KB JS uncompressed (<10KB gzipped)
- Performance targets: FCP <1.5s, LCP <2.5s, 60 FPS interactions
- Accessibility target: WCAG 2.1 Level AA, Lighthouse score ≥90

---

**Total Tasks**: 82 tasks  
**Estimated MVP (US1 only)**: 31 tasks (Setup + Foundational + US1)  
**Estimated Full Feature**: 82 tasks (all user stories + polish)

**Task Breakdown by Phase**:
- Phase 1 (Setup): 12 tasks
- Phase 2 (Foundational): 7 tasks
- Phase 3 (US1 - Create/View): 12 tasks
- Phase 4 (US2 - Track/Streaks): 12 tasks
- Phase 5 (US3 - Sparklines): 8 tasks
- Phase 6 (US4 - Edit/Delete): 16 tasks
- Phase 7 (Polish): 15 tasks

**Suggested MVP Scope**: Phase 1 + Phase 2 + Phase 3 = 31 tasks (~60-80 hours for solo developer)

````
