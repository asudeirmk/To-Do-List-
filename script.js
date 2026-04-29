/* ========================================
   Modern To-Do List - JavaScript
   ======================================== */

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const activeCountEl = document.getElementById('active-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// State
let todos = [];
let currentFilter = 'all';

// Initialize app
document.addEventListener('DOMContentLoaded', init);

function init() {
    loadTodos();
    renderTodos();
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    // Form submission
    todoForm.addEventListener('submit', addTodo);
    
    // Clear completed button
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });
}

// Add new todo
function addTodo(e) {
    e.preventDefault();
    
    const text = todoInput.value.trim();
    if (!text) return;
    
    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo);
    saveTodos();
    renderTodos();
    
    // Clear input
    todoInput.value = '';
    todoInput.focus();
}

// Delete todo
function deleteTodo(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    if (todoItem) {
        todoItem.classList.add('removing');
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 400);
    }
}

// Toggle todo completion
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Clear all completed todos
function clearCompleted() {
    const completedTodos = todos.filter(t => t.completed);
    
    if (completedTodos.length === 0) return;
    
    // Animate removal
    const completedItems = todoList.querySelectorAll('.todo-item.completed');
    completedItems.forEach(item => item.classList.add('removing'));
    
    setTimeout(() => {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    }, 400);
}

// Set filter
function setFilter(filter) {
    currentFilter = filter;
    
    // Update active button
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTodos();
}

// Get filtered todos
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

// Render todos
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // Update active count
    const activeTodos = todos.filter(t => !t.completed);
    activeCountEl.textContent = activeTodos.length;
    
    // Clear list
    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        renderEmptyState();
        return;
    }
    
    // Render each todo
    filteredTodos.forEach(todo => {
        const li = createTodoElement(todo);
        todoList.appendChild(li);
    });
}

// Create todo element
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;
    
    li.innerHTML = `
        <label class="task-checkbox">
            <input type="checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="checkbox-custom"></span>
        </label>
        <span class="task-text">${escapeHtml(todo.text)}</span>
        <button class="delete-btn" title="Delete task">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Event listeners
    const checkbox = li.querySelector('input');
    checkbox.addEventListener('change', () => toggleTodo(todo.id));
    
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
    
    return li;
}

// Render empty state
function renderEmptyState() {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    
    let message = '';
    switch (currentFilter) {
        case 'active':
            message = 'No active tasks. Add a new task to get started!';
            break;
        case 'completed':
            message = 'No completed tasks yet. Complete some tasks to see them here!';
            break;
        default:
            message = 'No tasks yet. Add a new task to get started!';
    }
    
    emptyState.innerHTML = `
        <i class="fas fa-clipboard-list"></i>
        <p>${message}</p>
    `;
    
    todoList.appendChild(emptyState);
}

// Save to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Load from localStorage
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        try {
            todos = JSON.parse(stored);
        } catch (e) {
            todos = [];
        }
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}