/**
 * UI Module
 * Rendering functions for all UI components
 */

import { escapeHTML } from './utils.js';
import { getCachedSparkline } from './sparklines.js';
import { getDailyProgress } from './completions.js';

/**
 * Render daily completion summary
 * Displays "Completed X of Y habits today" counter at top of habit list
 * Includes zero-state handling and accessibility features
 * @returns {string} HTML for daily summary component
 */
export function renderDailySummary() {
  const { completed, total } = getDailyProgress();
  
  // Zero state: No habits created yet
  if (total === 0) {
    return `
      <div class="daily-summary" role="status" aria-label="No habits yet">
        <p class="daily-summary__message">No habits yet. Add your first habit!</p>
      </div>
    `;
  }
  
  // Calculate percentage for ARIA label
  const percentage = Math.round((completed / total) * 100);
  const ariaLabel = `Daily progress: ${completed} of ${total} habits completed, ${percentage} percent`;
  
  // Apply celebratory styling when all habits completed
  const isAllComplete = completed === total && total > 0;
  const summaryClass = isAllComplete ? 'daily-summary daily-summary--complete' : 'daily-summary';
  
  return `
    <div class="${summaryClass}" role="status" aria-label="${ariaLabel}">
      <p class="daily-summary__message">
        ${isAllComplete ? '🎉 ' : ''}Completed <strong class="daily-summary__count">${completed}</strong> 
        of <strong class="daily-summary__count">${total}</strong> 
        habits today${isAllComplete ? '!' : ''}
      </p>
    </div>
  `;
}

/**
 * Render habit form
 * @param {object} options - { onSubmit: function }
 * @returns {HTMLElement} - Form element
 */
export function renderHabitForm({ onSubmit }) {
  const form = document.createElement('form');
  form.className = 'habit-form';
  form.id = 'habit-form';
  form.setAttribute('aria-label', 'Add new habit');
  
  form.innerHTML = `
    <div class="habit-form__fields">
      <div class="form-group">
        <label for="habit-name" class="form-group__label">
          Habit Name
        </label>
        <input
          type="text"
          id="habit-name"
          name="name"
          class="input habit-form__input"
          placeholder="e.g., Morning meditation"
          aria-label="Habit name"
          aria-required="true"
          maxlength="100"
          required
        >
        <div id="habit-name-error" class="form-group__error" role="alert" aria-live="polite"></div>
      </div>
      
      <div class="form-group">
        <label for="habit-frequency" class="form-group__label">
          Frequency
        </label>
        <select
          id="habit-frequency"
          name="frequency"
          class="select habit-form__select"
          aria-label="Habit frequency"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>
    </div>
    
    <button type="submit" class="btn btn--primary habit-form__button">
      <span aria-hidden="true">+</span>
      Add Habit
    </button>
  `;
  
  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const name = formData.get('name');
    const frequency = formData.get('frequency');
    
    if (onSubmit) {
      onSubmit({ name, frequency });
    }
  });
  
  return form;
}

/**
 * Display form validation error
 * @param {string} error - Error message
 */
export function showFormError(error) {
  const errorEl = document.getElementById('habit-name-error');
  const inputEl = document.getElementById('habit-name');
  
  if (errorEl && inputEl) {
    errorEl.textContent = error;
    inputEl.classList.add('input--error');
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.setAttribute('aria-describedby', 'habit-name-error');
    
    // Focus the input
    inputEl.focus();
  }
}

/**
 * Clear form validation error
 */
export function clearFormError() {
  const errorEl = document.getElementById('habit-name-error');
  const inputEl = document.getElementById('habit-name');
  
  if (errorEl && inputEl) {
    errorEl.textContent = '';
    inputEl.classList.remove('input--error');
    inputEl.removeAttribute('aria-invalid');
    inputEl.removeAttribute('aria-describedby');
  }
}

/**
 * Reset habit form
 */
export function resetHabitForm() {
  const form = document.querySelector('.habit-form');
  if (form) {
    form.reset();
    clearFormError();
    
    // Focus name input
    const nameInput = document.getElementById('habit-name');
    if (nameInput) {
      nameInput.focus();
    }
  }
}

/**
 * Render habit list
 * @param {object[]} habits - Array of habit objects
 * @param {object} options - { onEdit?, onDelete?, onToggleComplete? }
 * @returns {HTMLElement} - List element
 */
export function renderHabitList(habits, options = {}) {
  const container = document.createElement('div');
  container.className = 'habit-list-container';
  
  if (habits.length === 0) {
    container.innerHTML = `
      <div class="habit-list-empty">
        <p>No habits yet. Add your first habit above to get started!</p>
      </div>
    `;
    return container;
  }
  
  const list = document.createElement('ul');
  list.className = 'habit-list';
  list.setAttribute('role', 'list');
  list.setAttribute('aria-label', 'Your habits');
  
  habits.forEach(habit => {
    const item = renderHabitCard(habit, options);
    list.appendChild(item);
  });
  
  container.appendChild(list);
  return container;
}

/**
 * Render single habit card
 * @param {object} habit - Habit object
 * @param {object} options - { onEdit?, onDelete?, onToggleComplete?, streak?, completedToday? }
 * @returns {HTMLElement} - List item element
 */
export function renderHabitCard(habit, options = {}) {
  const li = document.createElement('li');
  li.className = 'habit-card';
  li.setAttribute('data-habit-id', habit.id);
  li.setAttribute('role', 'listitem');
  
  const name = escapeHTML(habit.name);
  const frequency = habit.frequency === 'daily' ? 'Daily' : 'Weekly';
  const streak = options.streak !== undefined ? options.streak : 0;
  const completedToday = options.completedToday || false;
  
  // Add completed class if completed today
  if (completedToday) {
    li.classList.add('habit-card--completed');
  }
  
  li.innerHTML = `
    <div class="habit-card__header">
      <div class="habit-card__checkbox-wrapper">
        <input
          type="checkbox"
          class="checkbox habit-card__checkbox"
          id="checkbox-${habit.id}"
          data-habit-id="${habit.id}"
          ${completedToday ? 'checked' : ''}
          aria-label="Mark ${name} as complete for today"
        >
      </div>
      <div class="habit-card__content">
        <h3 class="habit-card__name">${name}</h3>
        <p class="habit-card__frequency">${frequency}</p>
      </div>
      <div class="habit-card__actions">
        <button
          class="btn-icon btn-icon--edit"
          data-habit-id="${habit.id}"
          aria-label="Edit ${name}"
          title="Edit habit"
        >
          <span aria-hidden="true">✏️</span>
        </button>
        <button
          class="btn-icon btn-icon--delete"
          data-habit-id="${habit.id}"
          aria-label="Delete ${name}"
          title="Delete habit"
        >
          <span aria-hidden="true">🗑️</span>
        </button>
      </div>
    </div>
    <div class="habit-card__sparkline-container">
      ${getCachedSparkline(habit.id, 7)}
    </div>
    <div class="habit-card__footer">
      <div class="habit-card__streak" role="status" aria-live="polite">
        ${streak > 0 ? `
          <span class="streak-icon" aria-hidden="true">🔥</span>
          <span class="streak-text">${streak} ${habit.frequency === 'daily' ? 'day' : 'week'}${streak === 1 ? '' : 's'}</span>
        ` : `
          <span class="streak-text streak-text--none">No streak yet</span>
        `}
      </div>
    </div>
  `;
  
  return li;
}

/**
 * Render section with title and content
 * @param {string} title - Section title
 * @param {HTMLElement} content - Section content
 * @returns {HTMLElement} - Section element
 */
export function renderSection(title, content) {
  const section = document.createElement('section');
  section.className = 'app-section';
  
  const heading = document.createElement('h2');
  heading.className = 'app-section__title';
  heading.textContent = title;
  
  section.appendChild(heading);
  section.appendChild(content);
  
  return section;
}

/**
 * Render empty state message
 * @param {string} message - Message to display
 * @returns {HTMLElement} - Empty state element
 */
export function renderEmptyState(message) {
  const div = document.createElement('div');
  div.className = 'empty-state';
  div.innerHTML = `<p>${escapeHTML(message)}</p>`;
  return div;
}

/**
 * Render confirmation modal
 * @param {object} options - { title, message, confirmText, cancelText, onConfirm, onCancel }
 * @returns {HTMLElement} - Modal element
 */
export function renderConfirmModal({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, onCancel }) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-title');
  modal.setAttribute('aria-describedby', 'modal-message');
  
  modal.innerHTML = `
    <div class="modal__backdrop"></div>
    <div class="modal__content">
      <h2 id="modal-title" class="modal__title">${escapeHTML(title)}</h2>
      <p id="modal-message" class="modal__message">${escapeHTML(message)}</p>
      <div class="modal__actions">
        <button class="btn btn--secondary modal__cancel" data-action="cancel">
          ${escapeHTML(cancelText)}
        </button>
        <button class="btn btn--danger modal__confirm" data-action="confirm">
          ${escapeHTML(confirmText)}
        </button>
      </div>
    </div>
  `;
  
  // Event handlers
  const confirmBtn = modal.querySelector('[data-action="confirm"]');
  const cancelBtn = modal.querySelector('[data-action="cancel"]');
  const backdrop = modal.querySelector('.modal__backdrop');
  
  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    closeModal(modal);
  };
  
  const handleCancel = () => {
    if (onCancel) onCancel();
    closeModal(modal);
  };
  
  confirmBtn.addEventListener('click', handleConfirm);
  cancelBtn.addEventListener('click', handleCancel);
  backdrop.addEventListener('click', handleCancel);
  
  // Keyboard handling
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
    
    // Trap focus within modal
    if (e.key === 'Tab') {
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };
  
  modal.addEventListener('keydown', handleKeyDown);
  
  return modal;
}

/**
 * Close and remove modal from DOM
 * @param {HTMLElement} modal - Modal element to close
 */
export function closeModal(modal) {
  if (modal && modal.parentNode) {
    modal.parentNode.removeChild(modal);
  }
}

/**
 * Show confirmation modal
 * @param {object} options - Modal configuration
 * @returns {Promise<boolean>} - Resolves true if confirmed, false if cancelled
 */
export function showConfirmModal(options) {
  return new Promise((resolve) => {
    const modal = renderConfirmModal({
      ...options,
      onConfirm: () => {
        if (options.onConfirm) options.onConfirm();
        resolve(true);
      },
      onCancel: () => {
        if (options.onCancel) options.onCancel();
        resolve(false);
      }
    });
    
    document.body.appendChild(modal);
    
    // Focus first button (cancel for accessibility)
    const cancelBtn = modal.querySelector('[data-action="cancel"]');
    if (cancelBtn) {
      setTimeout(() => cancelBtn.focus(), 100);
    }
  });
}

