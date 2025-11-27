/**
 * Completions Module
 * Track daily/weekly habit completions
 */

import { getState, setState } from './state.js';
import { getCurrentUTCDate } from './utils.js';

/**
 * Mark habit as complete for a specific date
 * @param {string} habitId - Habit ID
 * @param {string} date - UTC date string (YYYY-MM-DD), defaults to today
 * @param {boolean} completed - Whether habit is completed (default: true)
 * @returns {boolean} - True if operation succeeded
 */
export function markComplete(habitId, date = null, completed = true) {
  const completionDate = date || getCurrentUTCDate();
  
  setState((currentState) => {
    const habitCompletions = currentState.completions[habitId] || {};
    
    return {
      ...currentState,
      completions: {
        ...currentState.completions,
        [habitId]: {
          ...habitCompletions,
          [completionDate]: completed,
        },
      },
    };
  });
  
  console.log(`${completed ? '✓' : '✗'} Marked habit ${habitId} as ${completed ? 'complete' : 'incomplete'} for ${completionDate}`);
  return true;
}

/**
 * Toggle completion status for a habit on a specific date
 * @param {string} habitId - Habit ID
 * @param {string} date - UTC date string (YYYY-MM-DD), defaults to today
 * @returns {boolean} - New completion status
 */
export function toggleComplete(habitId, date = null) {
  const completionDate = date || getCurrentUTCDate();
  const currentStatus = getCompletionStatus(habitId, completionDate);
  const newStatus = !currentStatus;
  
  markComplete(habitId, completionDate, newStatus);
  return newStatus;
}

/**
 * Get completion status for a habit on a specific date
 * @param {string} habitId - Habit ID
 * @param {string} date - UTC date string (YYYY-MM-DD)
 * @returns {boolean} - True if completed on that date
 */
export function getCompletionStatus(habitId, date) {
  const state = getState();
  const habitCompletions = state.completions[habitId];
  
  if (!habitCompletions) {
    return false;
  }
  
  return habitCompletions[date] === true;
}

/**
 * Get all completions for a habit
 * @param {string} habitId - Habit ID
 * @returns {object} - Object mapping dates to completion status
 */
export function getCompletionHistory(habitId) {
  const state = getState();
  return state.completions[habitId] || {};
}

/**
 * Get completion count for a habit
 * @param {string} habitId - Habit ID
 * @returns {number} - Number of completed days
 */
export function getCompletionCount(habitId) {
  const history = getCompletionHistory(habitId);
  return Object.values(history).filter(Boolean).length;
}

/**
 * Get completion dates for a habit (sorted ascending)
 * @param {string} habitId - Habit ID
 * @returns {string[]} - Array of UTC date strings
 */
export function getCompletionDates(habitId) {
  const history = getCompletionHistory(habitId);
  return Object.keys(history)
    .filter(date => history[date] === true)
    .sort();
}

/**
 * Get last completion date for a habit
 * @param {string} habitId - Habit ID
 * @returns {string|null} - Last completion date or null
 */
export function getLastCompletionDate(habitId) {
  const dates = getCompletionDates(habitId);
  return dates.length > 0 ? dates[dates.length - 1] : null;
}

/**
 * Check if habit is completed today
 * @param {string} habitId - Habit ID
 * @returns {boolean} - True if completed today
 */
export function isCompletedToday(habitId) {
  const today = getCurrentUTCDate();
  return getCompletionStatus(habitId, today);
}

/**
 * Get today's completion progress across all habits
 * Calculates how many habits have been completed today vs total habits
 * @returns {{completed: number, total: number}} Daily progress counts
 */
export function getDailyProgress() {
  const state = getState();
  const habits = Object.values(state.habits || {});
  const today = getCurrentUTCDate();
  
  const total = habits.length;
  const completed = habits.filter(habit => {
    const habitCompletions = state.completions[habit.id];
    return habitCompletions?.[today] === true;
  }).length;
  
  return { completed, total };
}
