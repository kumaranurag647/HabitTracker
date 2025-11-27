/**
 * Habits Module
 * CRUD operations for habit entities
 */

import { getState, setState } from './state.js';
import { generateUUID } from './utils.js';

/**
 * Create a new habit
 * @param {object} habitData - { name: string, frequency: 'daily'|'weekly' }
 * @returns {object|null} - Created habit or null if validation fails
 */
export function createHabit(habitData) {
  const { name, frequency } = habitData;
  
  // Validate habit data
  const validation = validateHabitName(name);
  if (!validation.valid) {
    return { error: validation.error };
  }
  
  // Check for duplicate names
  const state = getState();
  const isDuplicate = Object.values(state.habits).some(
    h => h.name.toLowerCase() === name.trim().toLowerCase()
  );
  
  if (isDuplicate) {
    return { error: 'A habit with this name already exists' };
  }
  
  // Create habit object
  const habit = {
    id: generateUUID(),
    name: name.trim(),
    frequency: frequency || 'daily',
    createdAt: new Date().toISOString(),
  };
  
  // Add to state
  setState((currentState) => ({
    ...currentState,
    habits: {
      ...currentState.habits,
      [habit.id]: habit,
    },
  }));
  
  console.log('✓ Created habit:', habit.name);
  return { habit };
}

/**
 * Get all habits
 * @returns {object[]} - Array of habit objects
 */
export function getHabits() {
  const state = getState();
  return Object.values(state.habits);
}

/**
 * Get habit by ID
 * @param {string} habitId - Habit ID
 * @returns {object|null} - Habit object or null if not found
 */
export function getHabit(habitId) {
  const state = getState();
  return state.habits[habitId] || null;
}

/**
 * Update habit
 * @param {string} habitId - Habit ID
 * @param {object} updates - { name?, frequency? }
 * @returns {object|null} - Updated habit or error object
 */
export function updateHabit(habitId, updates) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    return { error: 'Habit not found' };
  }
  
  // Validate name if provided
  if (updates.name !== undefined) {
    const validation = validateHabitName(updates.name);
    if (!validation.valid) {
      return { error: validation.error };
    }
    
    // Check for duplicate names (excluding current habit)
    const state = getState();
    const isDuplicate = Object.values(state.habits).some(
      h => h.id !== habitId && h.name.toLowerCase() === updates.name.trim().toLowerCase()
    );
    
    if (isDuplicate) {
      return { error: 'A habit with this name already exists' };
    }
  }
  
  // Update habit
  const updatedHabit = {
    ...habit,
    ...updates,
    name: updates.name ? updates.name.trim() : habit.name,
  };
  
  setState((currentState) => ({
    ...currentState,
    habits: {
      ...currentState.habits,
      [habitId]: updatedHabit,
    },
  }));
  
  console.log('✓ Updated habit:', updatedHabit.name);
  return { habit: updatedHabit };
}

/**
 * Delete habit and all associated completions
 * @param {string} habitId - Habit ID
 * @returns {object} - { success: boolean }
 */
export function deleteHabit(habitId) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    return { success: false };
  }
  
  setState((currentState) => {
    const { [habitId]: removed, ...remainingHabits } = currentState.habits;
    const { [habitId]: removedCompletions, ...remainingCompletions } = currentState.completions;
    
    return {
      ...currentState,
      habits: remainingHabits,
      completions: remainingCompletions,
    };
  });
  
  console.log('✓ Deleted habit:', habit.name);
  return { success: true };
}

/**
 * Validate habit name
 * @param {string} name - Habit name
 * @returns {object} - { valid: boolean, error?: string }
 */
export function validateHabitName(name) {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Habit name is required' };
  }
  
  const trimmed = name.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: 'Habit name cannot be empty' };
  }
  
  if (trimmed.length > 100) {
    return { valid: false, error: 'Habit name must be 100 characters or less' };
  }
  
  return { valid: true };
}

/**
 * Get habits count
 * @returns {number} - Number of habits
 */
export function getHabitsCount() {
  const state = getState();
  return Object.keys(state.habits).length;
}
