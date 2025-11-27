# Feature Specification: Daily Completion Counter

**Feature Branch**: `002-completion-counter`  
**Created**: 2025-11-27  
**Status**: Draft  
**Input**: User description: "Add a daily completion counter that displays 'Completed X of Y habits today' summary at the top of the habit list for quick overview of daily progress"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Daily Progress Summary (Priority: P1)

A user opens the habit tracker app and immediately sees a summary showing "Completed 3 of 7 habits today" at the top of their habit list. This provides instant feedback on their daily progress without requiring them to count completed checkboxes manually.

**Why this priority**: This is the core value of the feature - giving users immediate awareness of their daily progress. It's a standalone enhancement that works with the existing habit tracking functionality and delivers value even if implemented alone.

**Independent Test**: Can be fully tested by creating 5 habits, marking 2 as complete, and verifying the counter displays "Completed 2 of 5 habits today". Refresh the browser and verify the count persists correctly.

**Acceptance Scenarios**:

1. **Given** the user has 7 habits and has completed 3 of them today, **When** the user opens the app, **Then** a summary displays "Completed 3 of 7 habits today" prominently at the top of the habit list.
2. **Given** the user has 5 habits and has not completed any today, **When** the user views the app, **Then** the summary displays "Completed 0 of 5 habits today".
3. **Given** the user has 10 habits and has completed all 10 today, **When** the user views the app, **Then** the summary displays "Completed 10 of 10 habits today" with celebratory styling (e.g., green color or checkmark icon).
4. **Given** the user has completed 4 of 8 habits, **When** the user marks another habit as complete, **Then** the counter updates immediately to show "Completed 5 of 8 habits today" without page refresh.
5. **Given** the user has completed 3 habits, **When** the user unchecks one habit, **Then** the counter decrements immediately to show "Completed 2 of X habits today".

---

### Edge Cases

- What happens when the user has zero habits created?  
  → Display "No habits yet. Add your first habit to start tracking!" instead of "Completed 0 of 0 habits today".

- What happens at midnight when the date rolls over?  
  → Counter should reset to "Completed 0 of X habits today" for the new day. Use UTC date comparison to handle timezone changes correctly.

- What happens when the user creates a new habit mid-day?  
  → Denominator increments immediately (e.g., "Completed 3 of 7 habits today" becomes "Completed 3 of 8 habits today"). New habit starts unchecked.

- What happens when the user deletes a habit that was completed today?  
  → Both numerator and denominator decrement (e.g., "Completed 5 of 10" becomes "Completed 4 of 9").

- What happens when the user has 100+ habits?  
  → Counter still displays correctly (e.g., "Completed 82 of 143 habits today"). Ensure number formatting handles large values gracefully.

- What happens when the user has both daily and weekly habits?  
  → Counter includes all habits in the calculation regardless of frequency. (Note: Daily-only filtering is out of scope for this version).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a daily completion counter showing "Completed X of Y habits today" at the top of the habit list, where X is the number of habits completed today and Y is the total number of habits.
- **FR-002**: System MUST update the counter in real-time when a user marks a habit as complete or incomplete, reflecting the change within 100ms without requiring page refresh.
- **FR-003**: System MUST reset the completion counter to "Completed 0 of Y habits" at the start of each new day based on UTC date comparison.
- **FR-004**: System MUST display appropriate zero-state messaging when the user has no habits (e.g., "No habits yet. Add your first habit to start tracking!") instead of showing "0 of 0".
- **FR-005**: System MUST apply celebratory styling (green color, success icon, or similar visual indicator) when the user completes all habits (100% completion).
- **FR-006**: System MUST recalculate the counter when habits are created or deleted, updating both numerator and denominator appropriately.
- **FR-007**: System MUST persist completion state across browser sessions so the counter shows accurate values when the app is reopened on the same day.
- **FR-008**: System MUST render the counter with ARIA labels for screen reader accessibility (e.g., "Daily progress: completed 5 out of 10 habits").

### Key Entities

- **Daily Progress Summary**: Derived data (not stored directly). Calculated from today's completion records and habit list. Attributes include completed count (number of habits completed today), total count (total number of habits), and completion percentage (completed/total * 100).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view their daily completion counter within 100ms of the page loading, displaying accurate counts based on today's completion data.

- **SC-002**: The completion counter updates visually within 100ms when a user toggles a habit's completion status, providing instant feedback without page refresh.

- **SC-003**: The counter resets to "Completed 0 of Y habits" at midnight (00:00 UTC) with 100% reliability, verified by advancing system clock or waiting for date rollover.

- **SC-004**: App achieves Lighthouse accessibility score of 90+ with the new counter component, maintaining keyboard navigation and screen reader compatibility.

- **SC-005**: The counter displays correctly on mobile (320px), tablet (768px), and desktop (1440px) viewports without layout issues or text overflow.

- **SC-006**: The feature adds less than 1KB to the JavaScript bundle size (uncompressed) and does not negatively impact page load performance (FCP remains <1.5s).

- **SC-007**: Users successfully interpret the counter's meaning without additional instructions or tooltips in 90% of test cases (user comprehension test).

## Assumptions

- The counter includes all habits (both daily and weekly frequency) in the calculation for simplicity in this version.
- The counter shows today's progress only; historical daily summaries (e.g., "yesterday you completed 8 of 10") are out of scope for this feature.
- The counter uses the same UTC date normalization as the existing streak calculation to ensure consistency across timezone changes.
- The counter is positioned at the top of the habit list section, below the "Add New Habit" form and above the first habit card.
- No user preferences or settings are required; the counter always displays when habits exist (cannot be hidden or customized in this version).
- Visual progress bars or percentage displays are out of scope for this version; the core text counter provides the minimum requirement.
