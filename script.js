/* ==========================================================================
   ZenTask Application Core JavaScript
   ========================================================================== */

// --- Global Application State ---
const State = {
  tasks: [],
  filter: 'all',
  sortBy: 'newest',
  searchQuery: '',
  theme: 'dark',
  keyboardFocusedId: null
};

// --- DOM References Cache ---
const DOM = {
  loader: document.getElementById('app-loader'),
  container: document.querySelector('.app-container'),
  dateHeader: document.getElementById('current-date'),
  themeToggleBtn: document.getElementById('theme-toggle'),
  
  // Stats
  statTotal: document.getElementById('stat-total'),
  statPending: document.getElementById('stat-pending'),
  statCompleted: document.getElementById('stat-completed'),
  statPercentage: document.getElementById('stat-percentage'),
  progressBar: document.getElementById('progress-bar'),
  statTotalContainer: document.getElementById('stat-total-container'),
  statPendingContainer: document.getElementById('stat-pending-container'),
  statCompletedContainer: document.getElementById('stat-completed-container'),
  
  // Creation Form
  addForm: document.getElementById('add-task-form'),
  taskInput: document.getElementById('task-input'),
  inputError: document.getElementById('input-error'),
  
  // Search and Filters
  searchInput: document.getElementById('search-input'),
  searchClearBtn: document.getElementById('search-clear-btn'),
  filterControls: document.getElementById('filter-controls'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  sortSelect: document.getElementById('sort-select'),
  clearCompletedBtn: document.getElementById('clear-completed-btn'),
  
  // List Area
  taskList: document.getElementById('task-list'),
  emptyState: document.getElementById('empty-state'),
  
  // Modal Dialog
  confirmModal: document.getElementById('confirm-modal'),
  modalTitle: document.getElementById('modal-title'),
  modalDesc: document.getElementById('modal-desc'),
  modalCancelBtn: document.getElementById('modal-cancel-btn'),
  modalConfirmBtn: document.getElementById('modal-confirm-btn'),
  
  // Toasts
  toastContainer: document.getElementById('toast-container')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', initializeApp);

function initializeApp() {
  // 1. Set current date in header
  updateHeaderDate();

  // 2. Load settings and data from Local Storage
  loadThemeFromStorage();
  loadDataFromStorage();

  // 3. Bind all event listeners
  bindEvents();

  // 4. Initialize loader animation
  setTimeout(() => {
    DOM.loader.classList.add('fade-out');
    // Once loader fades, render the list and update stats
    renderTasks();
    updateStatistics();
  }, 800); // Simulate network/initialization buffer to showcase animations
}

// Set human-friendly date string
function updateHeaderDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  DOM.dateHeader.textContent = new Date().toLocaleDateString('en-US', options);
}

// --- Theme Management ---
function loadThemeFromStorage() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    State.theme = savedTheme;
  } else {
    // Media query fallback for OS settings
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    State.theme = prefersLight ? 'light' : 'dark';
  }
  document.documentElement.setAttribute('data-theme', State.theme);
}

function toggleTheme() {
  const newTheme = State.theme === 'dark' ? 'light' : 'dark';
  State.theme = newTheme;
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  
  showToast(`Theme changed to ${newTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}`, 'success');
}

// --- Data Layer (Local Storage) ---
function loadDataFromStorage() {
  try {
    State.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    State.filter = localStorage.getItem('filter') || 'all';
    State.sortBy = localStorage.getItem('sortBy') || 'newest';
    State.searchQuery = ''; // Always start search empty on mount
    
    // Set UI dropdowns to match stored state
    DOM.sortSelect.value = State.sortBy;
    DOM.filterButtons.forEach(btn => {
      if (btn.dataset.filter === State.filter) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      }
    });

    // Set UI active stats container matching stored filter
    if (DOM.statTotalContainer && DOM.statPendingContainer && DOM.statCompletedContainer) {
      DOM.statTotalContainer.classList.toggle('active-stat', State.filter === 'all');
      DOM.statPendingContainer.classList.toggle('active-stat', State.filter === 'active');
      DOM.statCompletedContainer.classList.toggle('active-stat', State.filter === 'completed');
    }
  } catch (err) {
    console.error('Failed to parse local storage details:', err);
    State.tasks = [];
    showToast('Storage parsing failed. Data reset.', 'danger');
  }
}

function saveTasksToStorage() {
  try {
    localStorage.setItem('tasks', JSON.stringify(State.tasks));
  } catch (err) {
    console.error('Failed to write task details to Local Storage:', err);
    showToast('Storage write failed. Changes may not persist.', 'danger');
  }
}

function saveFilterSettingsToStorage() {
  localStorage.setItem('filter', State.filter);
  localStorage.setItem('sortBy', State.sortBy);
}

// --- State Mutations (CRUD Operations) ---

/**
 * Creates and appends a new task item
 */
function addTask() {
  const inputVal = DOM.taskInput.value.trim();
  
  // Clear any existing errors
  DOM.inputError.textContent = '';
  DOM.taskInput.classList.remove('input-invalid');

  if (!inputVal) {
    DOM.inputError.textContent = 'Please enter a task description.';
    DOM.taskInput.classList.add('input-invalid');
    DOM.taskInput.focus();
    return;
  }

  // Prevent duplicates (case-insensitive checks)
  const isDuplicate = State.tasks.some(task => 
    task.title.toLowerCase() === inputVal.toLowerCase()
  );

  if (isDuplicate) {
    DOM.inputError.textContent = 'This task already exists in your list.';
    DOM.taskInput.classList.add('input-invalid');
    DOM.taskInput.focus();
    showToast('Duplicate task description ignored', 'warning');
    return;
  }

  const newTask = {
    id: Date.now().toString(), // Reliable unique ID
    title: inputVal,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  State.tasks.push(newTask);
  saveTasksToStorage();
  
  DOM.taskInput.value = '';
  showToast(`Task "${shortenText(inputVal, 20)}" created`, 'success');

  renderTasks();
  updateStatistics();
  
  // Move focus back to input for rapid entry
  DOM.taskInput.focus();
}

/**
 * Toggles the completion state of a task
 */
function toggleTaskCompletion(id) {
  const task = State.tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  task.updatedAt = new Date().toISOString();
  saveTasksToStorage();

  const msg = task.completed ? 'Task completed' : 'Task restored to pending';
  showToast(`${msg}: "${shortenText(task.title, 20)}"`, 'success');

  renderTasks();
  updateStatistics();
}

/**
 * Initiates the editing flow inside a task card
 */
function enterEditMode(id) {
  const card = document.querySelector(`[data-task-id="${id}"]`);
  if (!card) return;

  card.classList.add('editing');
  
  const editInput = card.querySelector('.edit-input');
  editInput.value = editInput.dataset.original;
  editInput.focus();
  editInput.select();
}

/**
 * Saves edited details of a task
 */
function saveTaskEdit(id) {
  const card = document.querySelector(`[data-task-id="${id}"]`);
  if (!card) return;

  const editInput = card.querySelector('.edit-input');
  const newTitle = editInput.value.trim();

  if (!newTitle) {
    showToast('Task description cannot be empty', 'warning');
    exitEditMode(id);
    return;
  }

  // Check duplicate edits (excluding itself)
  const isDuplicate = State.tasks.some(task => 
    task.id !== id && task.title.toLowerCase() === newTitle.toLowerCase()
  );

  if (isDuplicate) {
    showToast('A matching task already exists', 'warning');
    exitEditMode(id);
    return;
  }

  const task = State.tasks.find(t => t.id === id);
  if (task && task.title !== newTitle) {
    task.title = newTitle;
    task.updatedAt = new Date().toISOString();
    saveTasksToStorage();
    showToast('Task details updated', 'success');
  }

  exitEditMode(id);
  renderTasks();
  updateStatistics();
}

/**
 * Cancels editing flow
 */
function exitEditMode(id) {
  const card = document.querySelector(`[data-task-id="${id}"]`);
  if (card) {
    card.classList.remove('editing');
    // Restore focus to card container
    card.focus();
  }
}

/**
 * Triggers confirmation modal before deleting a task
 */
function confirmDeleteTask(id) {
  const task = State.tasks.find(t => t.id === id);
  if (!task) return;

  showConfirmModal(
    'Delete Task',
    `Are you sure you want to permanently delete "${shortenText(task.title, 40)}"?`,
    () => {
      // Mark as removing to run the exit transitions
      const card = document.querySelector(`[data-task-id="${id}"]`);
      if (card) {
        card.classList.add('removing');
        card.addEventListener('animationend', () => {
          State.tasks = State.tasks.filter(t => t.id !== id);
          if (State.keyboardFocusedId === id) {
            State.keyboardFocusedId = null;
          }
          saveTasksToStorage();
          showToast('Task deleted successfully', 'danger');
          renderTasks();
          updateStatistics();
        }, { once: true });
      } else {
        State.tasks = State.tasks.filter(t => t.id !== id);
        saveTasksToStorage();
        showToast('Task deleted', 'danger');
        renderTasks();
        updateStatistics();
      }
    }
  );
}

/**
 * Triggers confirmation modal before clearing all completed tasks
 */
function confirmClearCompleted() {
  const completedCount = State.tasks.filter(t => t.completed).length;
  if (completedCount === 0) return;

  showConfirmModal(
    'Clear Completed Tasks',
    `Are you sure you want to delete all ${completedCount} completed tasks? This cannot be undone.`,
    () => {
      // Find cards to animate
      const completedCards = DOM.taskList.querySelectorAll('.task-card.completed');
      if (completedCards.length > 0) {
        let animatedCount = 0;
        completedCards.forEach(card => {
          card.classList.add('removing');
          card.addEventListener('animationend', () => {
            animatedCount++;
            if (animatedCount === completedCards.length) {
              State.tasks = State.tasks.filter(t => !t.completed);
              saveTasksToStorage();
              showToast('All completed tasks cleared', 'danger');
              renderTasks();
              updateStatistics();
            }
          }, { once: true });
        });
      } else {
        State.tasks = State.tasks.filter(t => !t.completed);
        saveTasksToStorage();
        showToast('Completed tasks cleared', 'danger');
        renderTasks();
        updateStatistics();
      }
    }
  );
}

// --- Filtering and Sorting Engine ---

function getProcessedTasks() {
  // 1. Filter
  let list = State.tasks;
  if (State.filter === 'active') {
    list = list.filter(t => !t.completed);
  } else if (State.filter === 'completed') {
    list = list.filter(t => t.completed);
  }

  // 2. Search filter
  if (State.searchQuery.trim()) {
    const q = State.searchQuery.toLowerCase().trim();
    list = list.filter(t => t.title.toLowerCase().includes(q));
  }

  // 3. Sort
  const sorted = [...list];
  switch (State.sortBy) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'oldest':
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    case 'alphabetical-az':
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'alphabetical-za':
      sorted.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case 'completed-first':
      sorted.sort((a, b) => (b.completed ? 1 : 0) - (a.completed ? 1 : 0));
      break;
    case 'pending-first':
      sorted.sort((a, b) => (a.completed ? 1 : 0) - (b.completed ? 1 : 0));
      break;
  }
  return sorted;
}

// --- DOM Rendering Engine ---

function renderTasks() {
  const processed = getProcessedTasks();
  DOM.taskList.innerHTML = '';

  // Handle Visibility of Empty States
  if (processed.length === 0) {
    DOM.taskList.classList.add('hide');
    DOM.emptyState.classList.remove('hide');
    
    // Custom empty messages depending on state
    if (State.searchQuery.trim()) {
      DOM.emptyState.querySelector('.empty-title').textContent = 'No matching tasks found';
      DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Try adjusting your search keywords.';
    } else if (State.filter === 'completed') {
      DOM.emptyState.querySelector('.empty-title').textContent = 'No completed tasks';
      DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Keep focusing. Your completed items will appear here.';
    } else if (State.filter === 'active') {
      DOM.emptyState.querySelector('.empty-title').textContent = 'All clear!';
      DOM.emptyState.querySelector('.empty-subtitle').textContent = 'No pending tasks left. Enjoy your day!';
    } else {
      DOM.emptyState.querySelector('.empty-title').textContent = 'No tasks yet';
      DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Start by creating your first task above.';
    }
  } else {
    DOM.taskList.classList.remove('hide');
    DOM.emptyState.classList.add('hide');

    // Create fragment for high-performance DOM batch insertions
    const fragment = document.createDocumentFragment();

    processed.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-card ${task.completed ? 'completed' : ''}`;
      li.dataset.taskId = task.id;
      li.setAttribute('tabindex', '0');
      li.setAttribute('role', 'listitem');
      li.setAttribute('aria-label', `Task: ${task.title}. Status: ${task.completed ? 'Completed' : 'Pending'}`);
      
      // Keep track of active selection glows
      if (State.keyboardFocusedId === task.id) {
        li.classList.add('keyboard-focused');
      }

      // Highlight matched search terms safely
      const highlightedTitle = highlightText(task.title, State.searchQuery);
      const dateString = formatTaskDate(task.createdAt);

      li.innerHTML = `
        <!-- Display Elements -->
        <div class="task-left">
          <label class="checkbox-container">
            <input 
              type="checkbox" 
              class="task-checkbox" 
              ${task.completed ? 'checked' : ''} 
              aria-label="Mark task as complete" 
              tabindex="-1"
            />
            <span class="checkmark"></span>
          </label>
          <div class="task-details">
            <span class="task-title">${highlightedTitle}</span>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.15rem;">
              <span class="task-date"><i class="fa-regular fa-clock" style="font-size: 0.7rem; margin-right: 0.15rem;"></i>${dateString}</span>
              <span class="badge ${task.completed ? 'badge-completed' : 'badge-pending'}">${task.completed ? 'Completed' : 'Pending'}</span>
            </div>
          </div>
        </div>

        <div class="task-actions">
          <button class="action-btn edit-btn" aria-label="Edit Task title" tabindex="-1">
            <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
          </button>
          <button class="action-btn delete-btn" aria-label="Delete Task" tabindex="-1">
            <i class="fa-solid fa-trash" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Inline Edit Elements -->
        <form class="edit-form" onSubmit="event.preventDefault();">
          <input 
            type="text" 
            class="edit-input" 
            data-original="${escapeHTML(task.title)}" 
            value="${escapeHTML(task.title)}"
            aria-label="Edit task title"
            maxlength="150"
            required
          />
          <button type="submit" class="action-btn save-btn" aria-label="Save changes" tabindex="-1" style="color: var(--success-color);">
            <i class="fa-solid fa-check" aria-hidden="true"></i>
          </button>
          <button type="button" class="action-btn cancel-btn" aria-label="Cancel editing" tabindex="-1" style="color: var(--danger-color);">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </form>
      `;

      fragment.appendChild(li);
    });

    DOM.taskList.appendChild(fragment);
  }

  // Toggle "Clear Completed" visibility
  const completedCount = State.tasks.filter(t => t.completed).length;
  if (completedCount > 0) {
    DOM.clearCompletedBtn.classList.remove('hide');
  } else {
    DOM.clearCompletedBtn.classList.add('hide');
  }
}

function updateStatistics() {
  const total = State.tasks.length;
  const completed = State.tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  DOM.statTotal.textContent = total;
  DOM.statPending.textContent = pending;
  DOM.statCompleted.textContent = completed;
  DOM.statPercentage.textContent = `${percentage}%`;

  DOM.progressBar.style.width = `${percentage}%`;
  DOM.progressBar.setAttribute('aria-valuenow', percentage);
}

// --- Utilities & Helpers ---

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function highlightText(text, search) {
  if (!search || !search.trim()) return escapeHTML(text);
  
  const cleanSearch = search.trim();
  // Escape special regex chars
  const escapedSearch = cleanSearch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const regex = new RegExp(`(${escapedSearch})`, 'gi');
  
  const escapedText = escapeHTML(text);
  return escapedText.replace(regex, '<span class="search-highlight">$1</span>');
}

function formatTaskDate(dateStr) {
  const date = new Date(dateStr);
  const dateOptions = { month: 'short', day: 'numeric' };
  const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
  
  const formattedDate = date.toLocaleDateString('en-US', dateOptions);
  const formattedTime = date.toLocaleTimeString('en-US', timeOptions);
  
  return `${formattedDate}, ${formattedTime}`;
}

function shortenText(text, maxLen) {
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen) + '...';
}

// --- Toast Notifications ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'polite');

  // Decide icon based on toast class
  let icon = 'fa-circle-info';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'danger') icon = 'fa-circle-trash';
  if (type === 'warning') icon = 'fa-triangle-exclamation';

  toast.innerHTML = `
    <i class="fa-solid ${icon} toast-icon" aria-hidden="true"></i>
    <span class="toast-message">${message}</span>
  `;

  DOM.toastContainer.appendChild(toast);

  // Auto remove transitions
  setTimeout(() => {
    toast.classList.add('hiding');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 3200);
}

// --- Custom Confirmation Modal Dialog ---
let currentOnConfirm = null;

function showConfirmModal(title, desc, onConfirm) {
  DOM.modalTitle.textContent = title;
  DOM.modalDesc.textContent = desc;
  currentOnConfirm = onConfirm;
  DOM.confirmModal.showModal();
}

function closeConfirmModal(confirmed = false) {
  DOM.confirmModal.close();
  if (confirmed && typeof currentOnConfirm === 'function') {
    currentOnConfirm();
  }
  currentOnConfirm = null;
}

// --- Event Handlers & Delegation ---

function bindEvents() {
  // Form submission
  DOM.addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
  });

  // Real-time search
  DOM.searchInput.addEventListener('input', (e) => {
    State.searchQuery = e.target.value;
    
    // Toggle search clear button visibility
    if (State.searchQuery.trim()) {
      DOM.searchClearBtn.classList.remove('hide');
    } else {
      DOM.searchClearBtn.classList.add('hide');
    }
    
    renderTasks();
  });

  // Search clear button click
  DOM.searchClearBtn.addEventListener('click', () => {
    DOM.searchInput.value = '';
    State.searchQuery = '';
    DOM.searchClearBtn.classList.add('hide');
    DOM.searchInput.focus();
    renderTasks();
  });

  // Filter clicks
  DOM.filterControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (btn) {
      setFilter(btn.dataset.filter);
    }
  });

  // Stats Card click actions (act as quick filters)
  const handleStatCardFilter = (filterName) => {
    setFilter(filterName);
    showToast(`Filter: ${filterName === 'all' ? 'All' : filterName.charAt(0).toUpperCase() + filterName.slice(1)} tasks`, 'success');
  };

  DOM.statTotalContainer.addEventListener('click', () => handleStatCardFilter('all'));
  DOM.statPendingContainer.addEventListener('click', () => handleStatCardFilter('active'));
  DOM.statCompletedContainer.addEventListener('click', () => handleStatCardFilter('completed'));

  // Keyboard navigation support for Stats Cards (Enter / Space to select)
  const bindStatCardKeyboard = (container, filterName) => {
    container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStatCardFilter(filterName);
      }
    });
  };

  bindStatCardKeyboard(DOM.statTotalContainer, 'all');
  bindStatCardKeyboard(DOM.statPendingContainer, 'active');
  bindStatCardKeyboard(DOM.statCompletedContainer, 'completed');

  // Sort select changes
  DOM.sortSelect.addEventListener('change', (e) => {
    State.sortBy = e.target.value;
    saveFilterSettingsToStorage();
    renderTasks();
  });

  // Theme switch button
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);

  // Clear completed button
  DOM.clearCompletedBtn.addEventListener('click', confirmClearCompleted);

  // Modal actions
  DOM.modalCancelBtn.addEventListener('click', () => closeConfirmModal(false));
  DOM.modalConfirmBtn.addEventListener('click', () => closeConfirmModal(true));
  DOM.confirmModal.addEventListener('cancel', () => closeConfirmModal(false)); // handles ESC key on native modal

  // Event Delegation for Task Card actions
  DOM.taskList.addEventListener('click', handleListClicks);
  DOM.taskList.addEventListener('change', handleListChanges);
  DOM.taskList.addEventListener('submit', handleListSubmissions);
  DOM.taskList.addEventListener('keydown', handleListKeyDowns);
  
  // Track visual focus state for arrow key support
  DOM.taskList.addEventListener('focusin', handleListFocusIn);

  // Bind ripple animation checks on document click
  document.addEventListener('click', handleRippleEffect);
}

// Centralized visual state filter updates
function setFilter(filterName) {
  State.filter = filterName;
  State.keyboardFocusedId = null;
  saveFilterSettingsToStorage();

  // Highlight correct filter tab button
  DOM.filterButtons.forEach(btn => {
    const isActive = btn.dataset.filter === filterName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  // Highlight corresponding dashboard stats item
  if (DOM.statTotalContainer && DOM.statPendingContainer && DOM.statCompletedContainer) {
    DOM.statTotalContainer.classList.toggle('active-stat', filterName === 'all');
    DOM.statPendingContainer.classList.toggle('active-stat', filterName === 'active');
    DOM.statCompletedContainer.classList.toggle('active-stat', filterName === 'completed');
  }

  renderTasks();
}

// Event Delegation handlers

function handleListClicks(e) {
  const target = e.target;
  const card = target.closest('.task-card');
  if (!card) return;

  const id = card.dataset.taskId;

  // Edit Button Click
  if (target.closest('.edit-btn')) {
    enterEditMode(id);
    return;
  }

  // Delete Button Click
  if (target.closest('.delete-btn')) {
    confirmDeleteTask(id);
    return;
  }

  // Save Edit Check icon click
  if (target.closest('.save-btn')) {
    saveTaskEdit(id);
    return;
  }

  // Cancel Edit cross icon click
  if (target.closest('.cancel-btn')) {
    exitEditMode(id);
    return;
  }
}

function handleListChanges(e) {
  const target = e.target;
  const card = target.closest('.task-card');
  if (!card) return;

  const id = card.dataset.taskId;

  // Toggle checkmark completion
  if (target.classList.contains('task-checkbox')) {
    toggleTaskCompletion(id);
  }
}

function handleListSubmissions(e) {
  const target = e.target;
  const card = target.closest('.task-card');
  if (!card) return;

  // Handle Edit Input Enter key form submission
  if (target.classList.contains('edit-form')) {
    e.preventDefault();
    const id = card.dataset.taskId;
    saveTaskEdit(id);
  }
}

function handleListFocusIn(e) {
  const card = e.target.closest('.task-card');
  if (card) {
    // Clear old highlights
    const oldFocused = DOM.taskList.querySelector('.keyboard-focused');
    if (oldFocused) oldFocused.classList.remove('keyboard-focused');

    State.keyboardFocusedId = card.dataset.taskId;
    card.classList.add('keyboard-focused');
  }
}

function handleListKeyDowns(e) {
  const card = e.target.closest('.task-card');
  if (!card) return;

  const id = card.dataset.taskId;
  const isEditing = card.classList.contains('editing');

  if (isEditing) {
    const editInput = card.querySelector('.edit-input');
    
    // Esc: Cancel edit
    if (e.key === 'Escape') {
      e.preventDefault();
      exitEditMode(id);
    }
    
    // Ctrl + Enter: Save edit
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      saveTaskEdit(id);
    }
    return;
  }

  // Keyboard navigation when NOT editing
  switch (e.key) {
    case 'ArrowDown':
    case 'Down':
      e.preventDefault();
      focusNextCard(card);
      break;
      
    case 'ArrowUp':
    case 'Up':
      e.preventDefault();
      focusPrevCard(card);
      break;
      
    case 'Delete':
      e.preventDefault();
      confirmDeleteTask(id);
      break;

    case ' ':
    case 'Spacebar':
      e.preventDefault();
      toggleTaskCompletion(id);
      break;

    case 'Enter':
      // Enter opens edit mode if checkbox is not focused
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'LABEL') {
        e.preventDefault();
        enterEditMode(id);
      }
      break;
  }
}

// Arrow Key Navigation Utilities
function focusNextCard(currentCard) {
  const cards = Array.from(DOM.taskList.querySelectorAll('.task-card'));
  const idx = cards.indexOf(currentCard);
  if (idx !== -1 && idx < cards.length - 1) {
    cards[idx + 1].focus();
  }
}

function focusPrevCard(currentCard) {
  const cards = Array.from(DOM.taskList.querySelectorAll('.task-card'));
  const idx = cards.indexOf(currentCard);
  if (idx > 0) {
    cards[idx - 1].focus();
  }
}

// --- Visual Ripple Effect Action ---
function handleRippleEffect(e) {
  const button = e.target.closest('.ripple');
  if (!button) return;

  const circle = document.createElement('span');
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  const rect = button.getBoundingClientRect();
  
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${e.clientX - rect.left - radius}px`;
  circle.style.top = `${e.clientY - rect.top - radius}px`;
  circle.className = 'ripple-span';

  // Clear any existing ripples inside the same button
  const oldRipple = button.querySelector('.ripple-span');
  if (oldRipple) oldRipple.remove();

  button.appendChild(circle);
}
