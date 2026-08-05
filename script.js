// Select DOM Elements
const taskInput = document.getElementById('taskInput');
const taskCategory = document.getElementById('taskCategory');
const taskDate = document.getElementById('taskDate');
const taskTime = document.getElementById('taskTime');
const addButton = document.getElementById('addButton');
const taskList = document.getElementById('taskList');
const errorMsg = document.getElementById('errorMsg');
const successMsg = document.getElementById('successMsg');
const darkModeToggle = document.getElementById('darkMode');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const greetingText = document.getElementById('greetingText');
const currentDateDisplay = document.getElementById('currentDate');

let currentFilter = 'all';
let currentCategoryFilter = 'all';

// Dynamic Date & Greeting Display
function setDynamicHeader() {
  const now = new Date();
  const hours = now.getHours();
  
  if (hours < 12) {
    greetingText.textContent = "Good Morning";
  } else if (hours < 18) {
    greetingText.textContent = "Good Afternoon";
  } else {
    greetingText.textContent = "Good Evening";
  }

  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  currentDateDisplay.textContent = now.toLocaleDateString('en-US', options);
}

// Extract Tasks for LocalStorage
function getTasks() {
  const taskElements = document.querySelectorAll('.task-item');
  const tasks = [];
  
  taskElements.forEach(element => {
    const textElement = element.querySelector('.task-text');
    const checkbox = element.querySelector('.task-checkbox');
    const dueInfo = element.dataset;

    if (textElement && checkbox) {
      tasks.push({
        text: textElement.textContent,
        completed: checkbox.checked,
        category: dueInfo.category || 'Study',
        date: dueInfo.date || '',
        time: dueInfo.time || ''
      });
    }
  });
  
  return tasks;
}

// Save Tasks to localStorage
function saveTasks() {
  const tasks = getTasks();
  localStorage.setItem('taskmaster_categorized_tasks', JSON.stringify(tasks));
  updateTaskCount();
}

// Load Tasks from localStorage
function loadTasks() {
  const tasksJSON = localStorage.getItem('taskmaster_categorized_tasks');
  if (tasksJSON) {
    const tasks = JSON.parse(tasksJSON);
    tasks.forEach(task => {
      const li = createTaskElement(task.text, task.completed, task.category, task.date, task.time);
      taskList.appendChild(li);
    });
  }
  updateTaskCount();
}

// Format Due Date and Time
function formatDueDateTime(dateStr, timeStr) {
  if (!dateStr && !timeStr) return '';
  let result = '';
  if (dateStr) {
    const d = new Date(dateStr);
    result += `📅 ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  }
  if (timeStr) {
    result += ` 🕒 ${timeStr}`;
  }
  return result;
}

// Create Task Element
function createTaskElement(taskText, isCompleted = false, category = 'Study', dueDate = '', dueTime = '') {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.category = category;
  li.dataset.date = dueDate;
  li.dataset.time = dueTime;

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = isCompleted;

  // Task Details Container
  const detailsDiv = document.createElement('div');
  detailsDiv.className = 'task-details';

  // Category Badge + Task Text Meta
  const metaDiv = document.createElement('div');
  metaDiv.className = 'task-meta';

  const categoryBadge = document.createElement('span');
  categoryBadge.className = `badge badge-${category.toLowerCase()}`;
  categoryBadge.textContent = category;

  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = taskText;
  if (isCompleted) span.classList.add('completed');

  metaDiv.appendChild(categoryBadge);
  metaDiv.appendChild(span);
  detailsDiv.appendChild(metaDiv);

  // Due Info
  const dueInfoText = formatDueDateTime(dueDate, dueTime);
  if (dueInfoText) {
    const dueSpan = document.createElement('span');
    dueSpan.className = 'task-due-info';
    dueSpan.textContent = dueInfoText;
    detailsDiv.appendChild(dueSpan);
  }

  checkbox.addEventListener('change', function () {
    if (this.checked) {
      span.classList.add('completed');
    } else {
      span.classList.remove('completed');
    }
    saveTasks();
    applyFilter();
  });

  // Action Buttons
  const actionsContainer = document.createElement('div');
  actionsContainer.className = 'task-actions';

  // Edit Button
  const editBtn = document.createElement('button');
  editBtn.className = 'edit-btn';
  editBtn.textContent = 'Edit';

  editBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (editBtn.textContent === 'Edit') {
      const currentText = span.textContent;
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'edit-input';
      input.value = currentText;

      metaDiv.replaceChild(input, span);
      editBtn.textContent = 'Save';
      input.focus();

      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') editBtn.click();
      });
    } else {
      const input = metaDiv.querySelector('.edit-input');
      const newText = input.value.trim();

      if (newText !== '') {
        span.textContent = newText;
        metaDiv.replaceChild(span, input);
        editBtn.textContent = 'Edit';
        saveTasks();
      }
    }
  });

  // Delete Button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';

  deleteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    li.remove();
    saveTasks();
    applyFilter();
  });

  actionsContainer.appendChild(editBtn);
  actionsContainer.appendChild(deleteBtn);

  li.appendChild(checkbox);
  li.appendChild(detailsDiv);
  li.appendChild(actionsContainer);

  return li;
}

// Add Task Handler with Strict Validation
function addTask() {
  const text = taskInput.value.trim();
  const categoryVal = taskCategory.value;
  const dateVal = taskDate.value;
  const timeVal = taskTime.value;

  if (text === "" || dateVal === "" || timeVal === "") {
    errorMsg.textContent = "Please fill in all fields: Task Name, Date, and Time!";
    errorMsg.style.display = 'block';
    setTimeout(() => { errorMsg.style.display = 'none'; }, 3500);
    return;
  }

  const li = createTaskElement(text, false, categoryVal, dateVal, timeVal);
  taskList.appendChild(li);

  successMsg.textContent = "Task added successfully!";
  successMsg.style.display = 'block';
  setTimeout(() => { successMsg.style.display = 'none'; }, 2000);

  saveTasks();
  applyFilter();

  // Reset inputs
  taskInput.value = "";
  taskDate.value = "";
  taskTime.value = "";
  taskInput.focus();
}

// Counter Update
function updateTaskCount() {
  const tasks = getTasks();
  const activeCount = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;
}

// Combined Filter Logic (Status + Category + Search Query)
function applyFilter() {
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const items = taskList.querySelectorAll('.task-item');
  
  items.forEach(item => {
    const isCompleted = item.querySelector('.task-checkbox').checked;
    const itemCategory = item.dataset.category;
    const textElement = item.querySelector('.task-text');
    const taskText = textElement ? textElement.textContent.toLowerCase() : '';

    const matchesStatus = (currentFilter === 'all') || 
                          (currentFilter === 'active' && !isCompleted) || 
                          (currentFilter === 'completed' && isCompleted);

    const matchesCategory = (currentCategoryFilter === 'all') || (itemCategory === currentCategoryFilter);
    const matchesSearch = taskText.includes(query);

    if (matchesStatus && matchesCategory && matchesSearch) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

// Status Filter Listeners
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    applyFilter();
  });
});

// Category Filter Listener
if (categoryFilter) {
  categoryFilter.addEventListener('change', (e) => {
    currentCategoryFilter = e.target.value;
    applyFilter();
  });
}

// Search Input Listener
if (searchInput) {
  searchInput.addEventListener('input', applyFilter);
}

// Clear Completed Tasks
clearCompletedBtn.addEventListener('click', () => {
  const items = taskList.querySelectorAll('.task-item');
  items.forEach(item => {
    if (item.querySelector('.task-checkbox').checked) {
      item.remove();
    }
  });
  saveTasks();
  applyFilter();
});

// Theme Management
function loadThemePreference() {
  const darkMode = localStorage.getItem('darkMode');
  if (darkMode === 'true') {
    document.body.classList.add('dark-mode');
    if (darkModeToggle) darkModeToggle.checked = true;
  }
}

if (darkModeToggle) {
  darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
  });
}

// Initialize Application
function init() {
  setDynamicHeader();
  loadThemePreference();
  loadTasks();

  addButton.addEventListener('click', addTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
}

document.addEventListener('DOMContentLoaded', init);