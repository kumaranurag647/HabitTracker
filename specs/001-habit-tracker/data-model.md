# Data Model: Personal Habit Tracker

**Phase**: 1 (Design & Contracts)  
**Date**: 2025-11-27  
**Purpose**: Define entities, relationships, and data structures

## Entity Definitions

### 1. Habit

Represents a user's tracked routine or goal.

**Attributes**:
- `id` (string, UUID): Unique identifier generated on creation
- `name` (string, max 100 chars): Display name of the habit (e.g., "Exercise", "Drink water")
- `frequency` (enum: "daily" | "weekly"): Target completion frequency
- `createdAt` (string, ISO 8601 UTC): Timestamp when habit was created

**Validation Rules**:
- `name`: Required, non-empty, max 100 characters, trimmed
- `frequency`: Must be exactly "daily" or "weekly"
- `id`: Auto-generated UUID v4
- `createdAt`: Auto-generated UTC timestamp

**State Transitions**:
- **Created** → Initial state when user submits "Add Habit" form
- **Active** → Default state; habit appears in main list
- **Editing** → Temporary UI state when user clicks "Edit"
- **Deleted** → Removed from storage (no soft delete in MVP)

**Example**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Morning Exercise",
  "frequency": "daily",
  "createdAt": "2025-11-27T00:00:00.000Z"
}
```

---

### 2. Completion Record

Represents a single day's completion status for a habit.

**Attributes**:
- `date` (string, ISO 8601 date): Normalized UTC date (YYYY-MM-DD format at 00:00:00 UTC)
- `habitId` (string, UUID reference): Foreign key to parent Habit
- `completed` (boolean): Whether habit was marked done on this date

**Validation Rules**:
- `date`: Must be valid ISO date string, normalized to day boundary (00:00:00 UTC)
- `habitId`: Must reference existing Habit
- `completed`: Boolean only (true/false)

**Storage Optimization**:
- Stored as nested object indexed by `habitId` → `date` → `completed`
- Only store dates where user interacted (omit dates with no action to save space)
- Boolean values (true/false) instead of objects to minimize JSON size

**Example** (in storage structure):
```json
{
  "completions": {
    "550e8400-e29b-41d4-a716-446655440000": {
      "2025-11-27": true,
      "2025-11-26": true,
      "2025-11-25": false,
      "2025-11-24": true
    }
  }
}
```

---

### 3. Streak (Derived Entity)

**Not stored directly**—calculated on-demand from Completion Records.

**Calculation Logic**:
```
For daily habits:
  streak = count consecutive days with completed=true, working backward from today
  
For weekly habits:
  streak = count consecutive weeks (Sun-Sat) with at least 1 completion
```

**Properties** (computed):
- `currentStreak` (number): Consecutive days/weeks up to current date
- `lastCompletedDate` (string, ISO date): Most recent completion date (for tooltips)
- `isActiveToday` (boolean): Whether habit was marked complete today

**Edge Cases**:
- If today is not completed yet, streak continues from yesterday (grace period)
- If habit is weekly and it's Monday, user can still complete for last week's Sunday
- Streak resets to 0 if there's any gap in completion history

---

### 4. App State (Root Entity)

Centralized state container for entire application.

**Structure**:
```json
{
  "habits": {
    "habitId1": { Habit },
    "habitId2": { Habit }
  },
  "completions": {
    "habitId1": { "2025-11-27": true, ... },
    "habitId2": { "2025-11-26": false, ... }
  },
  "ui": {
    "editingHabitId": null,
    "showModal": false,
    "errorMessage": null
  },
  "meta": {
    "version": "1.0",
    "lastModified": "2025-11-27T12:34:56.789Z"
  }
}
```

**Sections**:
- `habits`: Map of habitId → Habit object (normalized)
- `completions`: Map of habitId → date → boolean (nested indexing)
- `ui`: Transient UI state (not persisted to localStorage)
- `meta`: Schema version and modification timestamp

**Persistence**:
- Only `habits`, `completions`, and `meta` are saved to localStorage
- `ui` state is ephemeral (rebuilt on page load)

---

## Relationships

```
Habit (1) ──< has many >── (N) Completion Record
  │
  └── generates → Streak (computed from Completion Records)
```

**Cardinality**:
- 1 Habit → Many Completion Records (0 to unlimited, one per day tracked)
- 1 Habit → 1 Streak (computed, not stored)

**Referential Integrity**:
- When Habit is deleted, all associated Completion Records are also deleted
- Orphaned Completion Records (no matching Habit) are ignored/cleaned up on load

---

## Data Constraints

### Storage Limits

**Browser localStorage quota**: 5-10 MB (varies by browser)

**Capacity Estimates**:
- 1 Habit: ~150 bytes (JSON with metadata)
- 1 Completion Record: ~25 bytes (date string + boolean)
- 100 habits × 365 days = ~2.5 MB (well within quota)

**Quota Management**:
- Detect quota exceeded error on write
- Prompt user to delete old habits or archive inactive ones
- Implement "clear history older than 90 days" feature if needed

### Performance Constraints

**Read Performance**:
- Load all habits from localStorage: <10 ms (typical)
- Calculate streaks for 100 habits: <50 ms (avg 30 iterations per habit)
- Render sparklines for 100 habits: <100 ms (browser-native SVG)

**Write Performance**:
- Save single completion update: <5 ms (incremental write)
- Save full state (100 habits): <50 ms (entire JSON serialization)

**Optimization Strategies**:
- Debounce localStorage writes (wait 200ms after last change)
- Use shallow cloning for state updates (avoid deep copies)
- Lazy-render habits outside viewport (virtual scrolling if >50 habits)

---

## Validation Rules Summary

| Field | Required | Type | Constraints | Default |
|-------|----------|------|-------------|---------|
| `habit.id` | Yes | string (UUID) | Auto-generated | UUID v4 |
| `habit.name` | Yes | string | 1-100 chars, trimmed | - |
| `habit.frequency` | Yes | enum | "daily" or "weekly" | - |
| `habit.createdAt` | Yes | string (ISO UTC) | Auto-generated | Current UTC |
| `completion.date` | Yes | string (ISO date) | Valid date, normalized | - |
| `completion.habitId` | Yes | string (UUID) | Must exist in habits | - |
| `completion.completed` | Yes | boolean | true or false | - |

---

## Example: Complete State

```json
{
  "habits": {
    "a1b2c3": {
      "id": "a1b2c3",
      "name": "Morning Exercise",
      "frequency": "daily",
      "createdAt": "2025-11-20T00:00:00.000Z"
    },
    "d4e5f6": {
      "id": "d4e5f6",
      "name": "Read 30 Minutes",
      "frequency": "daily",
      "createdAt": "2025-11-21T00:00:00.000Z"
    },
    "g7h8i9": {
      "id": "g7h8i9",
      "name": "Meal Prep",
      "frequency": "weekly",
      "createdAt": "2025-11-15T00:00:00.000Z"
    }
  },
  "completions": {
    "a1b2c3": {
      "2025-11-27": true,
      "2025-11-26": true,
      "2025-11-25": false,
      "2025-11-24": true
    },
    "d4e5f6": {
      "2025-11-27": true,
      "2025-11-26": false
    },
    "g7h8i9": {
      "2025-11-24": true,
      "2025-11-17": true
    }
  },
  "meta": {
    "version": "1.0",
    "lastModified": "2025-11-27T14:30:00.000Z"
  }
}
```

**Computed Values** (at runtime):
- `a1b2c3` streak: 2 days (Nov 27, 26)
- `d4e5f6` streak: 1 day (Nov 27 only)
- `g7h8i9` streak: 2 weeks (completed on Nov 24 and Nov 17)

---

## Future Extensions (Out of Scope for MVP)

- **Tags**: Array of custom tags per habit for filtering
- **Notes**: Optional text notes per completion
- **Reminders**: Time-based notification preferences
- **Goals**: Target streak counts or completion percentages
- **Archive**: Soft-delete habits to "archived" state instead of hard delete
- **Export**: JSON/CSV export for backup and data portability

These extensions would require schema version bump (1.0 → 2.0) and migration logic.
