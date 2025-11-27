/**
 * Streaks Module
 * Calculate habit streaks based on completion history
 */

import { getHabit } from './habits.js';
import { getCompletionHistory } from './completions.js';
import { 
  getCurrentUTCDate, 
  getDateDaysAgo, 
  daysDifference,
  parseDateUTC 
} from './utils.js';

/**
 * Calculate current streak for a habit
 * @param {string} habitId - Habit ID
 * @returns {number} - Current streak count (in days)
 */
export function calculateStreak(habitId) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    return 0;
  }
  
  const history = getCompletionHistory(habitId);
  const today = getCurrentUTCDate();
  
  // Get all completed dates sorted in descending order
  const completedDates = Object.keys(history)
    .filter(date => history[date] === true)
    .sort()
    .reverse();
  
  if (completedDates.length === 0) {
    return 0;
  }
  
  // Check if habit was completed today or yesterday (grace period)
  const lastCompletion = completedDates[0];
  const daysSinceLastCompletion = daysDifference(lastCompletion, today);
  
  // Grace period logic based on frequency
  const gracePeriod = habit.frequency === 'daily' ? 1 : 7;
  
  if (daysSinceLastCompletion > gracePeriod) {
    // Streak is broken
    return 0;
  }
  
  // Calculate streak by scanning backwards
  let streak = 0;
  let currentDate = today;
  
  if (habit.frequency === 'daily') {
    // Daily frequency: count consecutive days
    streak = calculateDailyStreak(completedDates, today);
  } else {
    // Weekly frequency: count consecutive weeks
    streak = calculateWeeklyStreak(completedDates, today);
  }
  
  return streak;
}

/**
 * Calculate daily streak (consecutive days)
 * @param {string[]} completedDates - Sorted dates (descending)
 * @param {string} today - Current UTC date
 * @returns {number} - Streak count in days
 */
function calculateDailyStreak(completedDates, today) {
  let streak = 0;
  const completedSet = new Set(completedDates);
  
  // Start from today and scan backwards
  for (let i = 0; i < 365; i++) { // Max 365 days
    const checkDate = getDateDaysAgo(i);
    if (completedSet.has(checkDate)) {
      streak++;
    } else {
      // Streak broken
      break;
    }
  }
  
  return streak;
}

/**
 * Calculate weekly streak (at least one completion per week)
 * @param {string[]} completedDates - Sorted dates (descending)
 * @param {string} today - Current UTC date
 * @returns {number} - Streak count in weeks
 */
function calculateWeeklyStreak(completedDates, today) {
  if (completedDates.length === 0) {
    return 0;
  }
  
  let streak = 0;
  const todayDate = parseDateUTC(today);
  
  // Get current week start (Sunday)
  const currentWeekStart = new Date(todayDate);
  currentWeekStart.setUTCDate(todayDate.getUTCDate() - todayDate.getUTCDay());
  
  // Check each week backwards
  let weekStart = new Date(currentWeekStart);
  
  for (let i = 0; i < 52; i++) { // Max 52 weeks
    const weekEnd = new Date(weekStart);
    weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
    
    // Check if any completion falls within this week
    const hasCompletionThisWeek = completedDates.some(dateStr => {
      const date = parseDateUTC(dateStr);
      return date >= weekStart && date <= weekEnd;
    });
    
    if (hasCompletionThisWeek) {
      streak++;
    } else {
      // Streak broken
      break;
    }
    
    // Move to previous week
    weekStart.setUTCDate(weekStart.getUTCDate() - 7);
  }
  
  return streak;
}

/**
 * Format streak count for display
 * @param {number} streak - Streak count
 * @param {string} frequency - 'daily' or 'weekly'
 * @returns {string} - Formatted streak string
 */
export function formatStreak(streak, frequency = 'daily') {
  if (streak === 0) {
    return 'No streak yet';
  }
  
  const unit = frequency === 'daily' ? 'day' : 'week';
  const plural = streak === 1 ? '' : 's';
  
  return `${streak} ${unit}${plural} streak 🔥`;
}

/**
 * Get streak percentage (completion rate)
 * @param {string} habitId - Habit ID
 * @param {number} days - Number of days to look back (default: 30)
 * @returns {number} - Percentage (0-100)
 */
export function getStreakPercentage(habitId, days = 30) {
  const history = getCompletionHistory(habitId);
  
  let completedCount = 0;
  
  for (let i = 0; i < days; i++) {
    const date = getDateDaysAgo(i);
    if (history[date] === true) {
      completedCount++;
    }
  }
  
  return Math.round((completedCount / days) * 100);
}
