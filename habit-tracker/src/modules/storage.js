/**
 * localStorage Wrapper
 * Handles saving/loading app state with error handling and multi-tab sync
 */

const STORAGE_KEY = 'habit-tracker-data';
const STORAGE_VERSION = '1.0.0';

/**
 * Check if localStorage is available
 * @returns {boolean} - True if localStorage is available and working
 */
export function isStorageAvailable() {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Save state to localStorage
 * @param {object} state - State object to save
 * @returns {boolean} - True if save was successful
 */
export function saveToStorage(state) {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return false;
  }
  
  try {
    const data = {
      version: STORAGE_VERSION,
      timestamp: new Date().toISOString(),
      state: state,
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    // Handle quota exceeded error
    if (error.name === 'QuotaExceededError') {
      console.error('localStorage quota exceeded:', error);
      
      // Emit custom event for UI to handle
      window.dispatchEvent(new CustomEvent('storage-quota-exceeded', {
        detail: { error }
      }));
      
      return false;
    }
    
    console.error('Error saving to localStorage:', error);
    return false;
  }
}

/**
 * Load state from localStorage
 * @returns {object|null} - Loaded state or null if unavailable/corrupted
 */
export function loadFromStorage() {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return null;
  }
  
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    
    if (!raw) {
      console.log('No saved data found in localStorage');
      return null;
    }
    
    const data = JSON.parse(raw);
    
    // Validate data structure
    if (!data.state || !data.version) {
      console.warn('Invalid data structure in localStorage');
      return null;
    }
    
    // Check version compatibility
    if (data.version !== STORAGE_VERSION) {
      console.warn(`Version mismatch: expected ${STORAGE_VERSION}, got ${data.version}`);
      // Could implement migration logic here in the future
    }
    
    console.log('✓ Loaded data from localStorage:', data.timestamp);
    return data.state;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    
    // Emit custom event for UI to handle corrupted data
    window.dispatchEvent(new CustomEvent('storage-corrupted', {
      detail: { error }
    }));
    
    return null;
  }
}

/**
 * Clear all data from localStorage
 * @returns {boolean} - True if clear was successful
 */
export function clearStorage() {
  if (!isStorageAvailable()) {
    return false;
  }
  
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log('✓ Cleared localStorage');
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
}

/**
 * Listen for storage events (multi-tab sync)
 * @param {function} callback - Function to call when storage changes in another tab
 * @returns {function} - Function to remove event listener
 */
export function onStorageChange(callback) {
  const handler = (event) => {
    // Only respond to our storage key
    if (event.key !== STORAGE_KEY) {
      return;
    }
    
    // Storage was cleared
    if (event.newValue === null) {
      console.log('Storage cleared in another tab');
      callback(null);
      return;
    }
    
    // Storage was updated
    try {
      const data = JSON.parse(event.newValue);
      console.log('Storage updated in another tab');
      callback(data.state);
    } catch (error) {
      console.error('Error parsing storage event:', error);
    }
  };
  
  window.addEventListener('storage', handler);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('storage', handler);
  };
}

/**
 * Get storage usage estimate
 * @returns {object} - Object with usage and quota in bytes
 */
export async function getStorageEstimate() {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage || 0,
        quota: estimate.quota || 0,
        usagePercent: estimate.quota ? (estimate.usage / estimate.quota * 100).toFixed(2) : 0,
      };
    } catch (error) {
      console.error('Error getting storage estimate:', error);
      return null;
    }
  }
  
  return null;
}
