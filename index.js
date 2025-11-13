        document.addEventListener('DOMContentLoaded', function() {
            // Elements
            const taskInput = document.getElementById('taskInput');
            const addBtn = document.getElementById('addBtn');
            const taskList = document.getElementById('taskList');
            const emptyState = document.getElementById('emptyState');
            const filterBtns = document.querySelectorAll('.filter-btn');
            const themeToggle = document.getElementById('themeToggle');
            const totalTasksEl = document.getElementById('totalTasks');
            const completedTasksEl = document.getElementById('completedTasks');
            const dateFilter = document.getElementById('dateFilter');
            const categoryFilter = document.getElementById('categoryFilter');
            const viewBtns = document.querySelectorAll('.view-btn');
            const reviewSection = document.getElementById('reviewSection');
            const categoriesSection = document.getElementById('categoriesSection');
            const completedTasksList = document.getElementById('completedTasksList');
            const totalTasksStat = document.getElementById('totalTasksStat');
            const completedTasksStat = document.getElementById('completedTasksStat');
            const completionRate = document.getElementById('completionRate');
            const avgCompletion = document.getElementById('avgCompletion');
            const exportBtn = document.getElementById('exportBtn');
            const wallpaperTitle = document.getElementById('current-wallpaper-title');
            const categorySelect = document.getElementById('categorySelect');
            const prioritySelect = document.getElementById('prioritySelect');
            const categoriesGrid = document.getElementById('categoriesGrid');
            const productivityScore = document.getElementById('productivityScore');
            
            // State
            let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            let currentFilter = 'all';
            let isDarkMode = localStorage.getItem('darkMode') === 'true';
            let currentView = 'working';
            
            // Wallpaper collection
            const animeWallpapers = [
                { 
                    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80', 
                    title: 'Anime Cityscape' 
                },
                { 
                    url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80', 
                    title: 'Anime Sky' 
                },
                { 
                    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80', 
                    title: 'Anime Gaming' 
                },
                { 
                    url: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80', 
                    title: 'Anime Tokyo' 
                },
                { 
                    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80', 
                    title: 'Anime Night' 
                }
            ];
            
            let currentWallpaperIndex = 0;
            
            // Initialize
            updateStats();
            renderTasks();
            applyTheme();
            changeWallpaper(); // Set initial wallpaper
            setInterval(changeWallpaper, 60000); // Change wallpaper every minute
            updateCategoriesView();
            
            // Event Listeners
            addBtn.addEventListener('click', addTask);
            taskInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') addTask();
            });
            
            filterBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    if (this.dataset.filter) {
                        filterBtns.forEach(b => b.classList.remove('active'));
                        this.classList.add('active');
                        currentFilter = this.dataset.filter;
                    } else if (this.dataset.priority) {
                        filterBtns.forEach(b => b.classList.remove('active'));
                        this.classList.add('active');
                        currentFilter = this.dataset.priority;
                    }
                    renderTasks();
                });
            });
            
            themeToggle.addEventListener('click', toggleTheme);
            
            dateFilter.addEventListener('change', function() {
                renderTasks();
            });
            
            categoryFilter.addEventListener('change', function() {
                renderTasks();
            });
            
            viewBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    viewBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    currentView = this.dataset.view;
                    
                    if (currentView === 'working') {
                        reviewSection.classList.remove('active');
                        categoriesSection.classList.remove('active');
                        taskList.style.display = 'block';
                    } else if (currentView === 'review') {
                        reviewSection.classList.add('active');
                        categoriesSection.classList.remove('active');
                        taskList.style.display = 'none';
                        updateReviewStats();
                    } else if (currentView === 'categories') {
                        categoriesSection.classList.add('active');
                        reviewSection.classList.remove('active');
                        taskList.style.display = 'none';
                        updateCategoriesView();
                    }
                });
            });
            
            exportBtn.addEventListener('click', exportData);
            
            // Functions
            function addTask() {
                const text = taskInput.value.trim();
                if (text === '') {
                    showAnimation(taskInput, 'shake');
                    return;
                }
                
                const now = new Date();
                const task = {
                    id: Date.now(),
                    text: text,
                    completed: false,
                    category: categorySelect.value,
                    priority: prioritySelect.value,
                    createdAt: now.toISOString(),
                    completedAt: null
                };
                
                tasks.unshift(task);
                saveTasks();
                renderTasks();
                updateStats();
                
                // Clear input and focus
                taskInput.value = '';
                taskInput.focus();
                
                // Show success animation
                showAnimation(addBtn, 'bounce');
            }
            
            function deleteTask(id) {
                const taskElement = document.querySelector(`[data-id="${id}"]`);
                if (taskElement) {
                    taskElement.classList.add('removing');
                    setTimeout(() => {
                        tasks = tasks.filter(task => task.id !== id);
                        saveTasks();
                        renderTasks();
                        updateStats();
                    }, 300);
                }
            }
            
            function toggleComplete(id) {
                const now = new Date();
                tasks = tasks.map(task => {
                    if (task.id === id) {
                        const updatedTask = { 
                            ...task, 
                            completed: !task.completed 
                        };
                        
                        if (updatedTask.completed && !task.completedAt) {
                            updatedTask.completedAt = now.toISOString();
                        } else if (!updatedTask.completed) {
                            updatedTask.completedAt = null;
                        }
                        
                        return updatedTask;
                    }
                    return task;
                });
                saveTasks();
                renderTasks();
                updateStats();
            }
            
            function editTask(id) {
                const task = tasks.find(t => t.id === id);
                if (!task) return;
                
                const newText = prompt('Edit tugas:', task.text);
                if (newText !== null && newText.trim() !== '') {
                    task.text = newText.trim();
                    
                    const newCategory = prompt('Edit kategori (work, personal, study, health, shopping):', task.category);
                    if (newCategory && ['work', 'personal', 'study', 'health', 'shopping'].includes(newCategory)) {
                        task.category = newCategory;
                    }
                    
                    const newPriority = prompt('Edit prioritas (low, medium, high):', task.priority);
                    if (newPriority && ['low', 'medium', 'high'].includes(newPriority)) {
                        task.priority = newPriority;
                    }
                    
                    saveTasks();
                    renderTasks();
                }
            }
            
            function renderTasks() {
                let filteredTasks = filterTasksByDate(tasks);
                filteredTasks = filterTasksByCategory(filteredTasks);
                
                filteredTasks = filteredTasks.filter(task => {
                    if (currentFilter === 'all') return true;
                    if (currentFilter === 'pending') return !task.completed;
                    if (currentFilter === 'completed') return task.completed;
                    if (['high', 'medium', 'low'].includes(currentFilter)) return task.priority === currentFilter;
                    return true;
                });
                
                if (filteredTasks.length === 0) {
                    taskList.innerHTML = '';
                    taskList.appendChild(emptyState);
                    emptyState.style.display = 'block';
                    return;
                }
                
                emptyState.style.display = 'none';
                taskList.innerHTML = '';
                
                filteredTasks.forEach(task => {
                    const taskElement = createTaskElement(task);
                    taskList.appendChild(taskElement);
                });
            }
            
            function filterTasksByDate(tasks) {
                const filterValue = dateFilter.value;
                const now = new Date();
                
                if (filterValue === 'all') return tasks;
                
                return tasks.filter(task => {
                    const taskDate = new Date(task.createdAt);
                    
                    if (filterValue === 'today') {
                        return taskDate.toDateString() === now.toDateString();
                    }
                    
                    if (filterValue === 'week') {
                        const startOfWeek = new Date(now);
                        startOfWeek.setDate(now.getDate() - now.getDay());
                        startOfWeek.setHours(0, 0, 0, 0);
                        
                        return taskDate >= startOfWeek;
                    }
                    
                    if (filterValue === 'month') {
                        return taskDate.getMonth() === now.getMonth() && 
                               taskDate.getFullYear() === now.getFullYear();
                    }
                    
                    return true;
                });
            }
            
            function filterTasksByCategory(tasks) {
                const filterValue = categoryFilter.value;
                if (filterValue === 'all') return tasks;
                
                return tasks.filter(task => task.category === filterValue);
            }
            
            function createTaskElement(task) {
                const taskElement = document.createElement('div');
                taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
                taskElement.setAttribute('data-id', task.id);
                taskElement.draggable = true;
                
                const createdDate = new Date(task.createdAt);
                const dateString = createdDate.toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
                
                let completedDateString = '';
                if (task.completed && task.completedAt) {
                    const completedDate = new Date(task.completedAt);
                    completedDateString = completedDate.toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    });
                }
                
                const categoryNames = {
                    'work': 'Pekerjaan',
                    'personal': 'Personal',
                    'study': 'Belajar',
                    'health': 'Kesehatan',
                    'shopping': 'Belanja'
                };
                
                const priorityNames = {
                    'high': 'Tinggi',
                    'medium': 'Medium',
                    'low': 'Rendah'
                };
                
                taskElement.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <div class="task-content">
                        <div class="task-text">${task.text}</div>
                        <div class="task-meta">
                            <span class="task-category">${categoryNames[task.category]}</span>
                            <span class="task-priority priority-${task.priority}">${priorityNames[task.priority]}</span>
                            <span class="task-date">Dibuat: ${dateString}</span>
                            ${completedDateString ? `<span class="task-date">Selesai: ${completedDateString}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-btn edit-btn"><i class="fas fa-edit"></i></button>
                        <button class="task-btn delete-btn"><i class="fas fa-trash"></i></button>
                    </div>
                `;
                
                // Event listeners for task actions
                const checkbox = taskElement.querySelector('.task-checkbox');
                const editBtn = taskElement.querySelector('.edit-btn');
                const deleteBtn = taskElement.querySelector('.delete-btn');
                
                checkbox.addEventListener('change', () => {
                    toggleComplete(task.id);
                    showAnimation(taskElement, 'pulse');
                });
                
                deleteBtn.addEventListener('click', () => deleteTask(task.id));
                
                editBtn.addEventListener('click', () => {
                    editTask(task.id);
                    showAnimation(taskElement, 'pulse');
                });
                
                // Drag and drop functionality
                taskElement.addEventListener('dragstart', () => {
                    taskElement.classList.add('dragging');
                });
                
                taskElement.addEventListener('dragend', () => {
                    taskElement.classList.remove('dragging');
                });
                
                return taskElement;
            }
            
            function updateStats() {
                const total = tasks.length;
                const completed = tasks.filter(task => task.completed).length;
                const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
                
                totalTasksEl.textContent = `Total: ${total} tugas`;
                completedTasksEl.textContent = `Selesai: ${completed}`;
                productivityScore.textContent = `Produktivitas: ${rate}%`;
            }
            
            function updateReviewStats() {
                const total = tasks.length;
                const completed = tasks.filter(task => task.completed).length;
                const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
                
                // Calculate average completion per day for the last 7 days
                const lastWeek = new Date();
                lastWeek.setDate(lastWeek.getDate() - 7);
                
                const completedLastWeek = tasks.filter(task => 
                    task.completed && new Date(task.completedAt) >= lastWeek
                ).length;
                
                const avgPerDay = Math.round(completedLastWeek / 7);
                
                totalTasksStat.textContent = total;
                completedTasksStat.textContent = completed;
                completionRate.textContent = `${rate}%`;
                avgCompletion.textContent = avgPerDay;
                
                // Update completed tasks list
                updateCompletedTasksList();
            }
            
            function updateCompletedTasksList() {
                const completedTasks = tasks
                    .filter(task => task.completed)
                    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
                
                if (completedTasks.length === 0) {
                    completedTasksList.innerHTML = '<p class="empty-state">Belum ada tugas yang selesai</p>';
                    return;
                }
                
                completedTasksList.innerHTML = '';
                
                completedTasks.forEach(task => {
                    const completedDate = new Date(task.completedAt);
                    const dateString = completedDate.toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    });
                    
                    const categoryNames = {
                        'work': 'Pekerjaan',
                        'personal': 'Personal',
                        'study': 'Belajar',
                        'health': 'Kesehatan',
                        'shopping': 'Belanja'
                    };
                    
                    const taskElement = document.createElement('div');
                    taskElement.className = 'completed-task-item';
                    taskElement.innerHTML = `
                        <strong>${task.text}</strong>
                        <div class="task-meta">
                            <span class="task-category">${categoryNames[task.category]}</span>
                            <span class="task-date">Selesai: ${dateString}</span>
                        </div>
                    `;
                    
                    completedTasksList.appendChild(taskElement);
                });
            }
            
            function updateCategoriesView() {
                const categories = {
                    'work': { name: 'Pekerjaan', icon: 'fas fa-briefcase' },
                    'personal': { name: 'Personal', icon: 'fas fa-user' },
                    'study': { name: 'Belajar', icon: 'fas fa-graduation-cap' },
                    'health': { name: 'Kesehatan', icon: 'fas fa-heartbeat' },
                    'shopping': { name: 'Belanja', icon: 'fas fa-shopping-cart' }
                };
                
                categoriesGrid.innerHTML = '';
                
                for (const [key, category] of Object.entries(categories)) {
                    const categoryTasks = tasks.filter(task => task.category === key);
                    const completed = categoryTasks.filter(task => task.completed).length;
                    const total = categoryTasks.length;
                    
                    const card = document.createElement('div');
                    card.className = 'category-card';
                    card.innerHTML = `
                        <i class="${category.icon}"></i>
                        <h3>${category.name}</h3>
                        <div class="count">${completed}/${total}</div>
                        <progress value="${completed}" max="${total}"></progress>
                    `;
                    
                    card.addEventListener('click', () => {
                        categoryFilter.value = key;
                        viewBtns.forEach(b => b.classList.remove('active'));
                        document.querySelector('[data-view="working"]').classList.add('active');
                        currentView = 'working';
                        reviewSection.classList.remove('active');
                        categoriesSection.classList.remove('active');
                        taskList.style.display = 'block';
                        renderTasks();
                    });
                    
                    categoriesGrid.appendChild(card);
                }
            }
            
            function saveTasks() {
                localStorage.setItem('tasks', JSON.stringify(tasks));
            }
            
            function toggleTheme() {
                isDarkMode = !isDarkMode;
                applyTheme();
                localStorage.setItem('darkMode', isDarkMode);
                
                // Animate the theme toggle button
                showAnimation(themeToggle, 'rotate');
            }
            
            function applyTheme() {
                if (isDarkMode) {
                    document.body.classList.add('dark-mode');
                    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
                } else {
                    document.body.classList.remove('dark-mode');
                    themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
                }
            }
            
            function changeWallpaper() {
                currentWallpaperIndex = (currentWallpaperIndex + 1) % animeWallpapers.length;
                const wallpaper = animeWallpapers[currentWallpaperIndex];
                
                document.body.style.backgroundImage = `url(${wallpaper.url})`;
                wallpaperTitle.textContent = wallpaper.title;
                
                // Preload next wallpaper for smoother transition
                const nextIndex = (currentWallpaperIndex + 1) % animeWallpapers.length;
                const nextWallpaper = animeWallpapers[nextIndex];
                const img = new Image();
                img.src = nextWallpaper.url;
            }
            
            function showAnimation(element, animation) {
                element.classList.add(animation);
                setTimeout(() => {
                    element.classList.remove(animation);
                }, 500);
            }
            
            function exportData() {
                const dataStr = JSON.stringify(tasks, null, 2);
                const dataBlob = new Blob([dataStr], {type: 'application/json'});
                
                const link = document.createElement('a');
                link.href = URL.createObjectURL(dataBlob);
                link.download = `todo-data-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
            }
            
            // Add drag and drop sorting
            taskList.addEventListener('dragover', e => {
                e.preventDefault();
                const afterElement = getDragAfterElement(taskList, e.clientY);
                const draggable = document.querySelector('.dragging');
                if (afterElement == null) {
                    taskList.appendChild(draggable);
                } else {
                    taskList.insertBefore(draggable, afterElement);
                }
            });
            
            function getDragAfterElement(container, y) {
                const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
                
                return draggableElements.reduce((closest, child) => {
                    const box = child.getBoundingClientRect();
                    const offset = y - box.top - box.height / 2;
                    if (offset < 0 && offset > closest.offset) {
                        return { offset: offset, element: child };
                    } else {
                        return closest;
                    }
                }, { offset: Number.NEGATIVE_INFINITY }).element;
            }
        });