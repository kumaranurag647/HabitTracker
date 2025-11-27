/**
 * Sparklines Module
 * Generate weekly sparkline visualizations for habit completion patterns
 */

import { getCompletionStatus } from './completions.js';
import { getLastNDates, formatDateLocal } from './utils.js';

/**
 * Get sparkline data for last N days
 * @param {string} habitId - Habit ID
 * @param {number} days - Number of days (default: 7)
 * @returns {Array<{date: string, completed: boolean}>} - Array of completion data
 */
export function getSparklineData(habitId, days = 7) {
  const dates = getLastNDates(days).reverse(); // Oldest to newest
  
  return dates.map(date => ({
    date,
    completed: getCompletionStatus(habitId, date),
  }));
}

/**
 * Render SVG sparkline
 * @param {string} habitId - Habit ID
 * @param {number} days - Number of days to show (default: 7)
 * @returns {string} - SVG HTML string
 */
export function renderSparkline(habitId, days = 7) {
  const data = getSparklineData(habitId, days);
  const barWidth = 8;
  const barHeight = 20;
  const gap = 4;
  const width = (barWidth + gap) * days - gap;
  const height = barHeight;
  
  // Generate summary for screen readers
  const completedCount = data.filter(d => d.completed).length;
  const summary = `${completedCount} of ${days} days completed this week`;
  
  // Generate SVG bars
  const bars = data.map((d, i) => {
    const x = i * (barWidth + gap);
    const fillClass = d.completed ? 'sparkline__bar--filled' : 'sparkline__bar--empty';
    const dateLabel = formatDateLocal(d.date);
    
    return `
      <rect
        x="${x}"
        y="0"
        width="${barWidth}"
        height="${barHeight}"
        class="sparkline__bar ${fillClass}"
        role="img"
        aria-label="${dateLabel}: ${d.completed ? 'completed' : 'not completed'}"
      >
        <title>${dateLabel}: ${d.completed ? 'Completed ✓' : 'Not completed'}</title>
      </rect>
    `;
  }).join('');
  
  return `
    <svg
      class="sparkline"
      width="${width}"
      height="${height}"
      viewBox="0 0 ${width} ${height}"
      role="img"
      aria-label="${summary}"
    >
      <title>${summary}</title>
      ${bars}
    </svg>
  `;
}

/**
 * Get sparkline summary text
 * @param {string} habitId - Habit ID
 * @param {number} days - Number of days (default: 7)
 * @returns {string} - Summary text
 */
export function getSparklineSummary(habitId, days = 7) {
  const data = getSparklineData(habitId, days);
  const completedCount = data.filter(d => d.completed).length;
  const percentage = Math.round((completedCount / days) * 100);
  
  return `${completedCount}/${days} days (${percentage}%)`;
}

/**
 * Cache for sparkline SVG strings to optimize performance
 */
const sparklineCache = new Map();

/**
 * Get cached sparkline or generate new one
 * @param {string} habitId - Habit ID
 * @param {number} days - Number of days
 * @returns {string} - SVG HTML string
 */
export function getCachedSparkline(habitId, days = 7) {
  const cacheKey = `${habitId}-${days}-${getSparklineData(habitId, days).map(d => d.completed ? '1' : '0').join('')}`;
  
  if (sparklineCache.has(cacheKey)) {
    return sparklineCache.get(cacheKey);
  }
  
  const svg = renderSparkline(habitId, days);
  sparklineCache.set(cacheKey, svg);
  
  // Limit cache size to prevent memory issues
  if (sparklineCache.size > 100) {
    const firstKey = sparklineCache.keys().next().value;
    sparklineCache.delete(firstKey);
  }
  
  return svg;
}
