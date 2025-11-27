# Feature Specification: Personal Habit Tracker

**Feature Branch**: `001-habit-tracker`  
**Created**: 2025-11-27  
**Status**: Draft  
**Input**: User description: "Build a one-page Habit Tracker web app for personal use: Users can add habits (name + target frequency). Each day, users mark habits as done; show streak count. Persist data in browser LocalStorage; no backend. Simple weekly sparkline per habit. Accessibility: keyboard navigation and ARIA labels. Why: Quick personal routine tracking with zero setup."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and View Habits (Priority: P1)

A user opens the app for the first time and creates their daily habits (e.g., "Drink water", "Exercise", "Meditate"). Each habit has a name and target frequency (daily, weekly). The user can view all their habits in a simple list, ready to track.

**Why this priority**: This is the foundation of the app. Without creating and viewing habits, there's no tracking functionality. This story alone delivers a usable (though minimal) habit list manager.

**Independent Test**: Can be fully tested by opening the app, adding 3-5 habits with different names and frequencies, refreshing the browser, and verifying habits persist and display correctly.

**Acceptance Scenarios**:

1. **Given** the app is open, **When** the user clicks "Add Habit" and enters habit name "Drink 8 glasses of water" with frequency "Daily", **Then** the habit appears in the habit list with the correct name and frequency.
2. **Given** the user has created 3 habits, **When** the user refreshes the browser page, **Then** all 3 habits are still visible (data persisted in localStorage).
3. **Given** the user is viewing the habit list, **When** the user presses Tab key, **Then** keyboard focus moves through all interactive elements (Add button, habit inputs, edit/delete buttons) in logical order with visible focus indicators.
4. **Given** the user tries to create a habit with an empty name, **When** they submit the form, **Then** an accessible error message appears explaining that habit name is required.

---

### User Story 2 - Track Daily Progress and Streaks (Priority: P2)

Each day, the user opens the app and marks habits as complete by clicking or tapping them. The app shows their current streak count (consecutive days completed) for each habit, motivating them to maintain consistency.

**Why this priority**: Tracking and streaks are the core value proposition—turning routine tasks into a rewarding game. This builds on P1 by adding the tracking behavior that makes the app useful for daily habit formation.

**Independent Test**: Can be tested by creating a habit, marking it complete for today, verifying the streak shows "1 day", advancing the system date (or simulating date change), marking complete again, and verifying streak increases to "2 days".

**Acceptance Scenarios**:

1. **Given** a habit exists and hasn't been marked today, **When** the user clicks/taps the habit checkbox, **Then** the habit is marked complete for today with a visual indicator (checkmark, color change).
2. **Given** a habit is marked complete for 3 consecutive days, **When** the user views the habit, **Then** the streak counter displays "3 day streak" next to the habit.
3. **Given** a habit was completed yesterday but not today, **When** the date advances to the next day without completion, **Then** the streak resets to 0 when the user next marks it incomplete.
4. **Given** the user is using keyboard navigation, **When** they press Space or Enter on a focused habit checkbox, **Then** the habit toggles between complete and incomplete states.
5. **Given** a habit is marked complete, **When** the user hovers or focuses on the streak counter, **Then** a tooltip shows the last completion date (e.g., "Last completed: Nov 27, 2025").

---

### User Story 3 - Visual Progress with Weekly Sparklines (Priority: P3)

For each habit, the user sees a simple weekly sparkline chart (7 small dots or bars) showing at-a-glance completion patterns for the last 7 days. This provides visual feedback on consistency without requiring detailed analytics.

**Why this priority**: Visual feedback enhances motivation and awareness of patterns, but the app is functional without it (users can still track habits and see streaks). This is a "nice-to-have" enhancement that improves the experience.

**Independent Test**: Can be tested by creating a habit, marking it complete on specific days (e.g., Mon, Wed, Fri), and verifying the sparkline displays filled indicators for those days and empty indicators for others.

**Acceptance Scenarios**:

1. **Given** a habit has been tracked for 7 days with 5 completions, **When** the user views the habit, **Then** a sparkline displays 7 indicators (dots/bars) with 5 filled and 2 empty in chronological order.
2. **Given** a new habit was just created, **When** the user views it, **Then** the sparkline shows 7 empty indicators representing the upcoming week.
3. **Given** the sparkline is displayed, **When** the user hovers over or focuses on an indicator, **Then** an accessible tooltip shows the date and completion status (e.g., "Nov 27: Completed" or "Nov 26: Missed").
4. **Given** the user is using a screen reader, **When** they navigate to the sparkline, **Then** an ARIA label announces the weekly completion summary (e.g., "Completed 5 out of 7 days this week").

---

### User Story 4 - Edit and Delete Habits (Priority: P4)

Users can edit habit names or frequencies when their goals change, or delete habits they no longer want to track. Changes persist across sessions.

**Why this priority**: Flexibility to modify habits is important for long-term use, but not critical for initial MVP. Users can work around this by deleting and recreating habits if needed.

**Independent Test**: Can be tested by creating a habit, editing its name, refreshing the browser to verify persistence, then deleting the habit and verifying it no longer appears after refresh.

**Acceptance Scenarios**:

1. **Given** a habit exists, **When** the user clicks "Edit" and changes the habit name from "Exercise" to "Morning Yoga", **Then** the updated name displays immediately and persists after browser refresh.
2. **Given** a habit exists, **When** the user clicks "Delete" and confirms the action, **Then** the habit is removed from the list and from localStorage.
3. **Given** the user is editing a habit, **When** they press Escape key, **Then** the edit is cancelled and the original habit data is preserved.
4. **Given** the user deletes a habit with a 30-day streak, **When** they confirm deletion, **Then** a warning message alerts them they will lose the streak history (confirmation required).

---

### Edge Cases

- What happens when localStorage reaches browser storage quota (typically 5-10MB)?  
  → Display user-friendly warning: "Storage full. Please delete old habits to free space." Prevent adding new habits until space is available.

- What happens when a user has 100+ habits tracked over a year?  
  → App should remain performant. Implement pagination or scrolling for habit list. Archive completed/inactive habits older than 90 days to separate view.

- What happens when the user's system date changes (timezone travel, manual clock adjustment)?  
  → Use UTC timestamps for all date comparisons to ensure consistency. Display dates in user's local timezone.

- What happens when a user opens the app in multiple browser tabs simultaneously?  
  → Use `storage` event listener to sync changes across tabs in real-time. Changes in one tab reflect immediately in others. If same habit is toggled in multiple tabs within the debounce window (200ms), last write wins; UI updates optimistically with eventual consistency.

- What happens if localStorage is disabled or unavailable (private browsing mode)?  
  → Detect on app load and display warning: "Local storage unavailable. Data will not persist after closing browser." Allow temporary in-memory usage.

- What happens when a habit has a weekly frequency but user tracks daily?  
  → For weekly habits, track completions per week (Sunday-Saturday). Show progress as "2/7 days this week" instead of streak count.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create new habits with a name (required, max 100 characters) and frequency selection (daily or weekly).
- **FR-002**: System MUST display all created habits in a list view with name, frequency, current streak count, and weekly sparkline.
- **FR-003**: Users MUST be able to mark a habit as complete for the current day via click, tap, or keyboard interaction (Space/Enter).
- **FR-004**: System MUST calculate and display streak counts (consecutive days/weeks of completion) for each habit, updating in real-time.
- **FR-005**: System MUST persist all habit data (name, frequency, completion history, timestamps) in browser localStorage with automatic save on every change.
- **FR-006**: System MUST load persisted habit data from localStorage on app initialization and handle missing/corrupted data gracefully.
- **FR-007**: System MUST display a weekly sparkline (7-day visualization) for each habit showing completion status per day (filled = complete, empty = missed).
- **FR-008**: Users MUST be able to edit habit names and frequencies after creation, with changes persisting to localStorage.
- **FR-009**: Users MUST be able to delete habits with confirmation prompt, removing all associated data from localStorage.
- **FR-010**: System MUST support full keyboard navigation (Tab, Shift+Tab, Space, Enter, Escape) for all interactive elements.
- **FR-011**: System MUST include ARIA labels, roles, and live regions for screen reader accessibility (form inputs, buttons, habit status, streak counts).
- **FR-012**: System MUST detect localStorage availability on load and warn users if data persistence is unavailable.
- **FR-013**: System MUST sync data across multiple browser tabs using storage event listeners when changes occur.
- **FR-014**: System MUST display user-friendly error messages for validation failures (empty habit name, duplicate names) without technical jargon.
- **FR-015**: System MUST use UTC timestamps internally for date tracking and convert to user's local timezone for display.
- **FR-016**: System MUST ensure streak calculations use fully persisted state data after completion toggling, preventing stale values during asynchronous localStorage operations and debounced auto-save cycles.

### Key Entities

- **Habit**: Represents a user's tracked routine. Attributes include unique ID (generated), name (string, max 100 chars), frequency (enum: "daily" or "weekly"), creation date (UTC timestamp), and completion history (array of completion records).

- **Completion Record**: Represents a single completion event for a habit. Attributes include date (UTC timestamp normalized to day start), habit ID (reference), and status (boolean: completed or not).

- **Streak**: Derived data (not stored directly). Calculated from completion records as consecutive days/weeks where habit was marked complete up to current date.

- **App State**: Centralized state container managing all habits, UI state (edit mode, selected habit), and user preferences. Serialized to localStorage as JSON.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new habit and see it appear in the list in under 5 seconds (including name input, frequency selection, and submit).

- **SC-002**: Users can mark a habit as complete and see the streak count update visually within 100ms of user action; persistence to localStorage completes within 1 second including debounce delay (200ms).

- **SC-003**: App loads all persisted habits from localStorage and displays them in under 2 seconds on initial page load (tested with 50 habits and 365 days of history).

- **SC-004**: App achieves Lighthouse accessibility score of 90+ with zero critical accessibility violations (keyboard navigation, ARIA labels, color contrast).

- **SC-005**: App achieves Lighthouse performance score of 90+ on mobile simulation with FCP under 1.5s and LCP under 2.5s.

- **SC-006**: Users can complete all primary tasks (create habit, mark complete, view streak) using only keyboard navigation without requiring mouse/touch input.

- **SC-007**: App bundle size remains under 200KB (gzipped) including all JavaScript, CSS, and assets.

- **SC-008**: App handles 100 habits with 365 days of completion history per habit without performance degradation (60 FPS scrolling, instant interactions).

- **SC-009**: Data persists correctly across browser sessions with 100% accuracy (no data loss on refresh, close/reopen, or tab switch).

- **SC-010**: App displays user-friendly error recovery for all edge cases (localStorage unavailable, storage quota exceeded, corrupted data) without crashing.

## Assumptions

- Users access the app from modern evergreen browsers (Chrome, Firefox, Safari, Edge last 2 versions) with localStorage enabled.
- Target frequency options are limited to "daily" and "weekly" for MVP; more complex patterns (e.g., "3x per week") are out of scope.
- Sparklines display last 7 days only; historical analytics beyond 7 days are not required for MVP.
- No user authentication or multi-device sync required; app is single-browser, single-user focused.
- Habits are ordered by creation date (newest first) by default; custom sorting is out of scope for MVP.
- Weekly frequency uses Sunday-Saturday calendar week definition for completion tracking.
- No data export/import functionality required for MVP; users manage data within the app only.
