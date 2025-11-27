/**
 * Utility Functions
 * Date handling, formatting, and other helper functions
 */

/**
 * Get current UTC date in YYYY-MM-DD format
 * @returns {string} - UTC date string
 */
export function getCurrentUTCDate() {
  const now = new Date();
  return formatDateUTC(now);
}

/**
 * Format Date object to UTC date string (YYYY-MM-DD)
 * @param {Date} date - Date object
 * @returns {string} - UTC date string
 */
export function formatDateUTC(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse UTC date string to Date object
 * @param {string} dateStr - UTC date string (YYYY-MM-DD)
 * @returns {Date} - Date object
 */
export function parseDateUTC(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Format date for display in local timezone
 * @param {string} utcDateStr - UTC date string (YYYY-MM-DD)
 * @returns {string} - Formatted local date (e.g., "Nov 27, 2025")
 */
export function formatDateLocal(utcDateStr) {
  const date = parseDateUTC(utcDateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get date N days ago from today (UTC)
 * @param {number} daysAgo - Number of days in the past
 * @returns {string} - UTC date string
 */
export function getDateDaysAgo(daysAgo) {
  const now = new Date();
  const past = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
  return formatDateUTC(past);
}

/**
 * Get array of last N dates (UTC) in descending order
 * @param {number} count - Number of dates to return
 * @returns {string[]} - Array of UTC date strings
 */
export function getLastNDates(count) {
  const dates = [];
  for (let i = 0; i < count; i++) {
    dates.push(getDateDaysAgo(i));
  }
  return dates;
}

/**
 * Calculate difference in days between two UTC dates
 * @param {string} date1 - UTC date string (YYYY-MM-DD)
 * @param {string} date2 - UTC date string (YYYY-MM-DD)
 * @returns {number} - Difference in days
 */
export function daysDifference(date1, date2) {
  const d1 = parseDateUTC(date1);
  const d2 = parseDateUTC(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Generate UUID v4
 * @returns {string} - UUID string
 */
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Debounce function execution
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {function} - Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function execution
 * @param {function} func - Function to throttle
 * @param {number} limit - Minimum time between executions in milliseconds
 * @returns {function} - Throttled function
 */
export function throttle(func, limit) {
  let inThrottle;
  
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Clamp number between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} - Clamped value
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} - Escaped string
 */
export function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} - Formatted number string
 */
export function formatNumber(num) {
  return num.toLocaleString('en-US');
}
