/**
 * State Management - Simple Pub/Sub Store
 * Provides centralized state management with subscription capabilities
 * Target size: ~1KB
 */

// Global state container
let state = {
  habits: {},      // { habitId: Habit }
  completions: {}, // { habitId: { date: boolean } }
  ui: {
    editingHabitId: null,
    showModal: false,
  },
  meta: {
    version: '1.0.0',
    lastModified: null,
  }
};

// Subscribers registry
const subscribers = new Set();

/**
 * Get current state (immutable copy)
 * @returns {object} - Deep copy of current state
 */
export function getState() {
  return JSON.parse(JSON.stringify(state));
}

/**
 * Update state and notify subscribers
 * @param {function|object} updater - Function that receives current state and returns updates, or update object
 */
export function setState(updater) {
  const updates = typeof updater === 'function' ? updater(state) : updater;
  
  // Merge updates into state
  state = {
    ...state,
    ...updates,
    meta: {
      ...state.meta,
      lastModified: new Date().toISOString(),
    }
  };
  
  // Notify all subscribers
  notifySubscribers();
}

/**
 * Subscribe to state changes
 * @param {function} callback - Function to call when state changes
 * @returns {function} - Unsubscribe function
 */
export function subscribe(callback) {
  subscribers.add(callback);
  
  // Return unsubscribe function
  return () => {
    subscribers.delete(callback);
  };
}

/**
 * Notify all subscribers of state change
 */
function notifySubscribers() {
  const currentState = getState();
  subscribers.forEach(callback => {
    try {
      callback(currentState);
    } catch (error) {
      console.error('Error in state subscriber:', error);
    }
  });
}

/**
 * Reset state to initial values
 * @param {boolean} notify - Whether to notify subscribers (default: true)
 */
export function resetState(notify = true) {
  state = {
    habits: {},
    completions: {},
    ui: {
      editingHabitId: null,
      showModal: false,
    },
    meta: {
      version: '1.0.0',
      lastModified: new Date().toISOString(),
    }
  };
  
  if (notify) {
    notifySubscribers();
  }
}

/**
 * Get specific slice of state
 * @param {string} key - State key to retrieve
 * @returns {*} - Value at state[key]
 */
export function getStateSlice(key) {
  return state[key];
}

/**
 * Set specific slice of state
 * @param {string} key - State key to update
 * @param {*} value - New value
 */
export function setStateSlice(key, value) {
  setState({ [key]: value });
}
