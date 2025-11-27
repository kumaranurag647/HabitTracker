/**
 * Habit Tracker - Main Application Entry Point
 * Initializes the app, checks localStorage availability, and sets up UI
 */

import { getState, setState, subscribe, resetState } from './modules/state.js';
import { 
  isStorageAvailable, 
  loadFromStorage, 
  saveToStorage, 
  onStorageChange 
} from './modules/storage.js';
import { debounce } from './modules/utils.js';
import { createHabit, getHabits, getHabit, updateHabit, deleteHabit } from './modules/habits.js';
import { toggleComplete, isCompletedToday } from './modules/completions.js';
import { calculateStreak } from './modules/streaks.js';
import { 
  renderHabitForm, 
  renderHabitList,
  renderHabitCard,
  renderSection,
  showFormError,
  clearFormError,
  resetHabitForm,
  showConfirmModal,
  renderDailySummary
} from './modules/ui.js';

console.log('🚀 Habit Tracker initializing...');

// Flag to prevent re-render during user interactions
let preventRerender = false;

// Auto-save state to localStorage (debounced)
const autoSave = debounce((state) => {
  if (isStorageAvailable()) {
    const saved = saveToStorage(state);
    if (saved) {
      console.log('💾 Auto-saved to localStorage');
    }
  }
}, 200);

// Subscribe to state changes for auto-save and re-render
subscribe((state) => {
  autoSave(state);
  // Skip re-render during user interactions to prevent focus loss
  if (!preventRerender) {
    renderApp();
  }
});

// Handle storage events from other tabs
onStorageChange((newState) => {
  if (newState === null) {
    console.log('Storage cleared in another tab - resetting state');
    resetState();
  } else {
    console.log('Storage updated in another tab - syncing state');
    setState(newState);
  }
});

// Handle storage quota exceeded
window.addEventListener('storage-quota-exceeded', () => {
  alert('Storage quota exceeded! Please delete some habits to free up space.');
});

// Handle corrupted storage data
window.addEventListener('storage-corrupted', () => {
  const shouldReset = confirm(
    'Storage data is corrupted. Would you like to reset the app?\n\n' +
    'Click OK to start fresh, or Cancel to continue without loading saved data.'
  );
  
  if (shouldReset) {
    resetState();
    saveToStorage(getState());
  }
});

/**
 * Display localStorage availability status
 */
function checkStorageAvailability() {
  const statusEl = document.getElementById('storage-status');
  
  if (isStorageAvailable()) {
    if (statusEl) {
      statusEl.textContent = '✓ Storage available';
      statusEl.style.color = 'var(--color-success)';
    }
    return true;
  } else {
    if (statusEl) {
      statusEl.textContent = '⚠ Storage unavailable - data will not persist';
      statusEl.style.color = 'var(--color-warning)';
    }
    
    // Show warning banner
    const main = document.querySelector('.main');
    const warning = document.createElement('div');
    warning.className = 'storage-warning';
    warning.setAttribute('role', 'alert');
    warning.innerHTML = `
      <p><strong>Warning:</strong> localStorage is not available. Your data will not be saved when you close this page.</p>
      <p>Please check your browser settings or use a different browser.</p>
    `;
    main.insertBefore(warning, main.firstChild);
    
    return false;
  }
}

/**
 * Handle habit form submission
 */
function handleHabitSubmit({ name, frequency }) {
  console.log('Form submitted with:', { name, frequency });
  clearFormError();
  
  const form = document.getElementById('habit-form');
  const editingId = form?.dataset.editingId;
  
  if (editingId) {
    // Update existing habit
    preventRerender = true;
    const result = updateHabit(editingId, { name, frequency });
    preventRerender = false;
    
    if (result.error) {
      showFormError(result.error);
    } else {
      console.log('✓ Habit updated:', result.habit.name);
      
      // Clear editing mode
      delete form.dataset.editingId;
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.textContent = 'Add Habit';
      }
      
      resetHabitForm();
      // Trigger re-render after habit update
      renderApp();
    }
  } else {
    // Create new habit
    preventRerender = true;
    const result = createHabit({ name, frequency });
    preventRerender = false;
    
    if (result.error) {
      showFormError(result.error);
    } else {
      console.log('✓ Habit created:', result.habit.name);
      resetHabitForm();
      // Trigger re-render after habit creation
      renderApp();
    }
  }
}

/**
 * Setup keyboard navigation for habit form
 */
function setupKeyboardNavigation() {
  document.addEventListener('keydown', (e) => {
    // Escape key clears the form or cancels edit mode
    if (e.key === 'Escape') {
      const nameInput = document.getElementById('habit-name');
      const form = document.getElementById('habit-form');
      
      if (nameInput && document.activeElement === nameInput) {
        // Cancel editing mode if active
        if (form?.dataset.editingId) {
          delete form.dataset.editingId;
          const submitBtn = form.querySelector('button[type="submit"]');
          if (submitBtn) {
            submitBtn.textContent = 'Add Habit';
          }
        }
        
        resetHabitForm();
      }
    }
    
    // Space or Enter on checkbox toggles completion
    if (e.key === ' ' || e.key === 'Enter') {
      const target = e.target;
      if (target.classList.contains('habit-card__checkbox')) {
        e.preventDefault();
        target.click();
      }
    }
  });
}

/**
 * Setup event listeners for habit interactions
 */
function setupEventListeners() {
  // Event delegation for checkbox toggling
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('habit-card__checkbox')) {
      const habitId = e.target.dataset.habitId;
      if (habitId) {
        // Prevent re-render to avoid losing focus
        preventRerender = true;
        
        const newStatus = toggleComplete(habitId);
        console.log(`Toggled habit ${habitId} to ${newStatus ? 'complete' : 'incomplete'}`);
        
        // Defer streak and counter updates to next tick to ensure state has propagated
        setTimeout(() => {
          // Manually update the visual state
          const habitCard = e.target.closest('.habit-card');
          if (habitCard) {
            if (newStatus) {
              habitCard.classList.add('habit-card--completed');
            } else {
              habitCard.classList.remove('habit-card--completed');
            }
            
            // Update streak display with fresh state
            const streak = calculateStreak(habitId);
            const streakEl = habitCard.querySelector('.habit-card__streak');
            if (streakEl) {
              const habit = getHabit(habitId);
              if (streak > 0) {
                streakEl.innerHTML = `
                  <span class="streak-icon" aria-hidden="true">🔥</span>
                  <span class="streak-text">${streak} ${habit.frequency === 'daily' ? 'day' : 'week'}${streak === 1 ? '' : 's'}</span>
                `;
              } else {
                streakEl.innerHTML = `
                  <span class="streak-text streak-text--none">No streak yet</span>
                `;
              }
            }
          }
          
          // Update daily completion counter with fresh state
          const summaryEl = document.querySelector('.daily-summary');
          if (summaryEl) {
            const summaryHTML = renderDailySummary();
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = summaryHTML;
            summaryEl.replaceWith(tempDiv.firstElementChild);
          }
          
          // Clear flag after UI updates complete
          preventRerender = false;
        }, 0);
      }
    }
  });
  
  // Event delegation for edit button
  document.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('.btn-icon--edit');
    if (editBtn) {
      const habitId = editBtn.dataset.habitId;
      const habit = getHabit(habitId);
      
      if (habit) {
        // Get form elements
        const nameInput = document.getElementById('habit-name');
        const frequencySelect = document.getElementById('habit-frequency');
        
        if (nameInput && frequencySelect) {
          // Populate form with habit data
          nameInput.value = habit.name;
          frequencySelect.value = habit.frequency;
          
          // Set editing state
          const form = document.getElementById('habit-form');
          if (form) {
            form.dataset.editingId = habitId;
            
            // Update submit button text
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
              submitBtn.textContent = 'Update Habit';
            }
            
            // Focus name input
            nameInput.focus();
            nameInput.select();
            
            // Scroll to form
            form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      }
    }
    
    // Event delegation for delete button
    const deleteBtn = e.target.closest('.btn-icon--delete');
    if (deleteBtn) {
      const habitId = deleteBtn.dataset.habitId;
      const habit = getHabit(habitId);
      
      if (habit) {
        const confirmed = await showConfirmModal({
          title: 'Delete Habit?',
          message: `Are you sure you want to delete "${habit.name}"? This will also delete all completion history.`,
          confirmText: 'Delete',
          cancelText: 'Cancel'
        });
        
        if (confirmed) {
          preventRerender = true;
          const result = deleteHabit(habitId);
          preventRerender = false;
          
          if (result.success) {
            console.log(`✓ Deleted habit: ${habit.name}`);
            // Trigger re-render after deletion
            renderApp();
          }
        }
      }
    }
  });
}

/**
 * Render the app UI
 */
function renderApp() {
  const app = document.getElementById('app');
  const habits = getHabits();
  
  // Check if form already exists
  const existingForm = app.querySelector('.habit-form');
  if (!existingForm) {
    // Render form section
    const formSection = renderSection(
      'Add New Habit',
      renderHabitForm({ onSubmit: handleHabitSubmit })
    );
    formSection.id = 'form-section';
    app.appendChild(formSection);
  }
  
  // Remove existing habit list section
  const existingListSection = document.getElementById('habits-section');
  if (existingListSection) {
    existingListSection.remove();
  }
  
  // Render habit list with streaks and completion status
  const listContainer = document.createElement('div');
  listContainer.className = 'habit-list-container';
  
  // Add daily completion summary (only if habits exist)
  if (habits.length > 0) {
    const summaryHTML = renderDailySummary();
    const summaryDiv = document.createElement('div');
    summaryDiv.innerHTML = summaryHTML;
    listContainer.appendChild(summaryDiv.firstElementChild);
  }
  
  if (habits.length === 0) {
    listContainer.innerHTML = `
      <div class="habit-list-empty">
        <p>No habits yet. Add your first habit above to get started!</p>
      </div>
    `;
  } else {
    const list = document.createElement('ul');
    list.className = 'habit-list';
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', 'Your habits');
    
    habits.forEach(habit => {
      try {
        const streak = calculateStreak(habit.id);
        const completedToday = isCompletedToday(habit.id);
        const item = renderHabitCard(habit, { streak, completedToday });
        list.appendChild(item);
      } catch (error) {
        console.error('Error rendering habit card:', error);
      }
    });
    
    listContainer.appendChild(list);
  }
  
  const listSection = renderSection(
    `Your Habits${habits.length > 0 ? ` (${habits.length})` : ''}`,
    listContainer
  );
  listSection.id = 'habits-section';
  app.appendChild(listSection);
}

/**
 * Initialize app
 */
function init() {
  console.log('📦 Checking localStorage availability...');
  const hasStorage = checkStorageAvailability();
  
  // Prevent re-render during initial load
  preventRerender = true;
  
  if (hasStorage) {
    console.log('✓ localStorage available');
    
    // Try to load saved state
    const savedState = loadFromStorage();
    if (savedState) {
      console.log('✓ Loaded saved state from localStorage');
      setState(savedState);
    } else {
      console.log('ℹ No saved state found - using default state');
    }
  } else {
    console.warn('⚠ localStorage unavailable - app will run in memory-only mode');
  }
  
  // Re-enable re-renders
  preventRerender = false;
  
  // Render initial UI
  renderApp();
  
  // Setup keyboard navigation
  setupKeyboardNavigation();
  
  // Setup event listeners
  setupEventListeners();
  
  console.log('✓ Habit Tracker initialized');
  console.log('Current state:', getState());
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
