// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitch();
    initDateTime();
    initWeather();
    initDynamicBackground();
    initNavigation();
    initTodo();
    initPlanner();
    initGoals();
    initPomodoro();
    initQuote();
});

// ============================================
// 2. NAVIGATION CONTROLLER
// ============================================
function initNavigation() {
    const dashboard = document.getElementById('dashboard');
    const featureViews = document.querySelectorAll('.feature-view');
    const featureCards = document.querySelectorAll('.feature-card');
    const backButtons = document.querySelectorAll('.back-btn');
    
    let currentView = null;
    let isNavigating = false;

    // Map card IDs to feature view IDs
    const cardToViewMap = {
        'card-todo': 'view-todo',
        'card-planner': 'view-planner',
        'card-quote': 'view-quote',
        'card-pomodoro': 'view-pomodoro',
        'card-goals': 'view-goals'
    };

    function showFeature(featureName) {
        if (isNavigating || currentView === featureName) return;
        isNavigating = true;

        // Hide dashboard
        dashboard.style.display = 'none';

        // Hide all views just in case
        featureViews.forEach(view => {
            view.classList.remove('active');
        });

        // Show specific feature
        const viewToShow = document.getElementById(featureName);
        if (viewToShow) {
            viewToShow.classList.add('active');
            currentView = featureName;
        }

        // Unlock navigation
        setTimeout(() => {
            isNavigating = false;
        }, 300); // Matches transition duration
    }

    function showDashboard() {
        if (isNavigating || currentView === null) return;
        isNavigating = true;

        // Hide all views
        featureViews.forEach(view => {
            view.classList.remove('active');
        });

        // Show dashboard
        dashboard.style.display = 'grid';
        currentView = null;

        // Unlock navigation
        setTimeout(() => {
            isNavigating = false;
        }, 300);
    }

    // Attach listeners to cards
    featureCards.forEach(card => {
        card.addEventListener('click', () => {
            const viewId = cardToViewMap[card.id];
            if (viewId) {
                showFeature(viewId);
            }
        });

        // Accessibility: allow opening with Enter key
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const viewId = cardToViewMap[card.id];
                if (viewId) {
                    showFeature(viewId);
                }
            }
        });
    });

    // Attach listeners to back buttons
    backButtons.forEach(btn => {
        btn.addEventListener('click', showDashboard);
    });
}

// ============================================
// 1. UTILITY / HELPER FUNCTIONS
// ============================================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error('Error saving to storage', e);
    }
}

function loadFromStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (e) {
        console.error('Error loading from storage', e);
        return null;
    }
}

// ============================================
// 3. TODO LIST
// ============================================
function initTodo() {
    let todos = [];
    let currentFilter = 'all';

    const todoInput = document.getElementById('todo-input');
    const todoAddBtn = document.getElementById('todo-add-btn');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Load saved todos
    function loadTodos() {
        todos = loadFromStorage('todos') || [];
        renderTodos();
    }

    function saveTodos() {
        saveToStorage('todos', todos);
    }

    function addTodo() {
        const text = todoInput.value.trim();
        if (!text) return;

        const newTodo = {
            id: generateId(),
            text: text,
            completed: false,
            important: false,
            createdAt: new Date().toISOString()
        };

        todos.unshift(newTodo);
        saveTodos();
        renderTodos();
        todoInput.value = '';
    }

    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
    }

    function toggleComplete(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
        }
    }

    function toggleImportant(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.important = !todo.important;
            saveTodos();
            renderTodos();
        }
    }

    function renderTodos() {
        todoList.innerHTML = '';

        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = '<div class="empty-state">No tasks yet. Add one above!</div>';
            return;
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''} ${todo.important ? 'important' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <button class="todo-important-btn" aria-label="Mark Important" title="Mark Important">★</button>
                <span class="todo-text">${todo.text}</span>
                <button class="todo-complete-btn" aria-label="Mark Complete" title="Mark Complete">✓</button>
                <button class="todo-delete-btn" aria-label="Delete" title="Delete">🗑</button>
            `;
            todoList.appendChild(li);
        });
    }

    // Event Listeners
    todoAddBtn.addEventListener('click', addTodo);
    
    todoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;
        
        const id = item.dataset.id;
        
        if (e.target.closest('.todo-complete-btn')) {
            toggleComplete(id);
        } else if (e.target.closest('.todo-important-btn')) {
            toggleImportant(id);
        } else if (e.target.closest('.todo-delete-btn')) {
            deleteTodo(id);
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Initialize
    loadTodos();
}

// ============================================
// 4. DAILY PLANNER
// ============================================
function initPlanner() {
    let plannerData = {};
    const plannerSlots = document.querySelector('.planner-slots');

    function loadPlanner() {
        plannerData = loadFromStorage('planner') || {};
    }

    function savePlanner() {
        saveToStorage('planner', plannerData);
    }

    // Debounce helper
    function debounce(func, delay) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    const saveSlotDebounced = debounce((hour, text) => {
        plannerData[hour] = text;
        savePlanner();
    }, 300);

    function clearSlot(hour, inputElement) {
        delete plannerData[hour];
        inputElement.value = '';
        savePlanner();
    }

    function highlightCurrentHour() {
        const currentHour = new Date().getHours();
        document.querySelectorAll('.planner-slot').forEach(slot => {
            if (parseInt(slot.dataset.hour) === currentHour) {
                slot.classList.add('current-hour');
            } else {
                slot.classList.remove('current-hour');
            }
        });
    }

    function formatHourLabel(hour) {
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h = hour % 12 || 12;
        return `${h}:00 ${ampm}`;
    }

    function renderSlots() {
        plannerSlots.innerHTML = '';
        // Create slots from 6 AM (6) to 11 PM (23)
        for (let hour = 6; hour <= 23; hour++) {
            const text = plannerData[hour] || '';
            const slot = document.createElement('div');
            slot.className = 'planner-slot';
            slot.dataset.hour = hour;

            slot.innerHTML = `
                <span class="slot-time">${formatHourLabel(hour)}</span>
                <input type="text" class="slot-input" placeholder="What's the plan?" value="${text}">
                <button class="slot-clear-btn" aria-label="Clear slot" title="Clear">×</button>
            `;
            
            const input = slot.querySelector('.slot-input');
            const clearBtn = slot.querySelector('.slot-clear-btn');

            input.addEventListener('input', (e) => {
                saveSlotDebounced(hour, e.target.value);
            });

            clearBtn.addEventListener('click', () => {
                clearSlot(hour, input);
            });

            plannerSlots.appendChild(slot);
        }
        highlightCurrentHour();
    }

    loadPlanner();
    renderSlots();
    // Update highlighting every minute
    setInterval(highlightCurrentHour, 60000);
}

// ============================================
// 11. DAILY GOALS
// ============================================
function initGoals() {
    let goals = [];
    const goalsInput = document.getElementById('goals-input');
    const goalsAddBtn = document.getElementById('goals-add-btn');
    const goalsList = document.getElementById('goals-list');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.getElementById('goals-progress-text');

    function loadGoals() {
        goals = loadFromStorage('goals') || [];
        renderGoals();
    }

    function saveGoals() {
        saveToStorage('goals', goals);
    }

    function addGoal() {
        const text = goalsInput.value.trim();
        if (!text) return;

        goals.push({
            id: generateId(),
            text: text,
            completed: false
        });
        saveGoals();
        renderGoals();
        goalsInput.value = '';
    }

    function deleteGoal(id) {
        goals = goals.filter(g => g.id !== id);
        saveGoals();
        renderGoals();
    }

    function toggleGoal(id) {
        const goal = goals.find(g => g.id === id);
        if (goal) {
            goal.completed = !goal.completed;
            saveGoals();
            renderGoals();
        }
    }

    function updateProgress() {
        const total = goals.length;
        const completed = goals.filter(g => g.completed).length;
        
        progressText.textContent = `${completed} of ${total} goals completed`;
        
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        progressFill.style.width = `${percentage}%`;
    }

    function renderGoals() {
        goalsList.innerHTML = '';
        
        if (goals.length === 0) {
            goalsList.innerHTML = '<div class="empty-state">No goals set for today.</div>';
            updateProgress();
            return;
        }

        goals.forEach(goal => {
            const li = document.createElement('li');
            li.className = `goal-item ${goal.completed ? 'completed' : ''}`;
            li.dataset.id = goal.id;

            li.innerHTML = `
                <input type="checkbox" class="goal-checkbox" ${goal.completed ? 'checked' : ''}>
                <span class="goal-text">${goal.text}</span>
                <button class="goal-delete-btn" aria-label="Delete Goal" title="Delete">🗑</button>
            `;
            goalsList.appendChild(li);
        });

        updateProgress();
    }

    // Event Listeners
    goalsAddBtn.addEventListener('click', addGoal);
    
    goalsInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addGoal();
    });

    goalsList.addEventListener('click', (e) => {
        const item = e.target.closest('.goal-item');
        if (!item) return;
        const id = item.dataset.id;

        if (e.target.classList.contains('goal-checkbox')) {
            toggleGoal(id);
        } else if (e.target.closest('.goal-delete-btn')) {
            deleteGoal(id);
        }
    });

    loadGoals();
}

// ============================================
// 6. POMODORO TIMER
// ============================================
function initPomodoro() {
    let workDuration = parseInt(document.getElementById('work-duration').value) * 60;
    let breakDuration = parseInt(document.getElementById('break-duration').value) * 60;
    
    let timeRemaining = workDuration;
    let timerInterval = null;
    let isRunning = false;
    let isWorkSession = true;
    let sessionCount = 1;

    const timeDisplay = document.getElementById('pomodoro-time');
    const sessionLabel = document.getElementById('pomodoro-session-label');
    const countDisplay = document.getElementById('pomodoro-session-count');
    
    const startBtn = document.getElementById('pomodoro-start');
    const pauseBtn = document.getElementById('pomodoro-pause');
    const resetBtn = document.getElementById('pomodoro-reset');
    
    const workInput = document.getElementById('work-duration');
    const breakInput = document.getElementById('break-duration');

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function updateDisplay() {
        timeDisplay.textContent = formatTime(timeRemaining);
        sessionLabel.textContent = isWorkSession ? 'Work Session' : 'Break Time';
        sessionLabel.style.color = isWorkSession ? 'var(--accent-primary)' : 'var(--accent-success)';
        countDisplay.textContent = `Session ${sessionCount}`;
    }

    function onTimerComplete() {
        clearInterval(timerInterval);
        isRunning = false;
        
        // Optional: play sound here if you have assets/sounds/timer-complete.mp3
        // new Audio('assets/sounds/timer-complete.mp3').play().catch(e => console.log('Audio disabled'));

        isWorkSession = !isWorkSession;
        if (isWorkSession) {
            sessionCount++;
            timeRemaining = workDuration;
        } else {
            timeRemaining = breakDuration;
        }
        
        updateDisplay();
        startBtn.disabled = false;
        
        // Browser notification if allowed
        if (Notification.permission === 'granted') {
            new Notification(isWorkSession ? 'Break is over! Time to focus.' : 'Work session complete! Take a break.');
        }
    }

    function tick() {
        timeRemaining--;
        updateDisplay();
        if (timeRemaining <= 0) {
            onTimerComplete();
        }
    }

    function startTimer() {
        if (isRunning) return;
        isRunning = true;
        startBtn.disabled = true;
        
        // Ask for notification permission on first start
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
        
        timerInterval = setInterval(tick, 1000);
    }

    function pauseTimer() {
        if (!isRunning) return;
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.disabled = false;
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.disabled = false;
        isWorkSession = true;
        workDuration = parseInt(workInput.value) * 60;
        breakDuration = parseInt(breakInput.value) * 60;
        timeRemaining = workDuration;
        updateDisplay();
    }

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    
    // Update durations if inputs change while paused
    workInput.addEventListener('change', () => {
        if (!isRunning && isWorkSession) resetTimer();
    });
    breakInput.addEventListener('change', () => {
        if (!isRunning && !isWorkSession) resetTimer();
    });

    updateDisplay();
}

// ============================================
// 7. MOTIVATION QUOTE
// ============================================
function initQuote() {
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const newQuoteBtn = document.getElementById('quote-new-btn');
    const loadingSpinner = document.querySelector('.quote-loading');
    
    let isQuoteLoading = false;

    const fallbackQuotes = [
        { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { content: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
        { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { content: "It always seems impossible until it is done.", author: "Nelson Mandela" }
    ];

    function showLoading() {
        loadingSpinner.style.display = 'block';
        quoteText.style.display = 'none';
        quoteAuthor.style.display = 'none';
        newQuoteBtn.disabled = true;
    }

    function hideLoading() {
        loadingSpinner.style.display = 'none';
        quoteText.style.display = 'block';
        quoteAuthor.style.display = 'block';
        newQuoteBtn.disabled = false;
    }

    function displayQuote(text, author) {
        quoteText.textContent = `"${text}"`;
        quoteAuthor.textContent = `— ${author}`;
    }

    function showError() {
        // Use a random fallback quote
        const randomQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
        displayQuote(randomQuote.content, randomQuote.author);
    }

    async function fetchQuote() {
        if (isQuoteLoading) return;
        isQuoteLoading = true;
        showLoading();

        try {
            const response = await fetch('https://api.quotable.io/random');
            if (!response.ok) throw new Error('API Error');
            const data = await response.json();
            displayQuote(data.content, data.author);
        } catch (error) {
            console.error('Failed to fetch quote:', error);
            showError();
        } finally {
            hideLoading();
            isQuoteLoading = false;
        }
    }

    newQuoteBtn.addEventListener('click', fetchQuote);

    // Initial fetch
    fetchQuote();
}

// ============================================
// 8. WEATHER WIDGET
// ============================================
function initWeather() {
    const tempDisplay = document.getElementById('weather-temp');
    const conditionDisplay = document.getElementById('weather-condition');
    const locationDisplay = document.getElementById('weather-location');
    const humidityDisplay = document.getElementById('weather-humidity');
    const windDisplay = document.getElementById('weather-wind');
    const iconDisplay = document.getElementById('weather-icon');
    
    // Using Open-Meteo (No API Key Required) for easy testing
    
    function setWeatherData(temp, condition, location, wind, humidity, iconCode) {
        tempDisplay.textContent = `${temp}°C`;
        conditionDisplay.textContent = condition;
        locationDisplay.textContent = location;
        windDisplay.textContent = `Wind: ${wind} km/h`;
        humidityDisplay.textContent = humidity ? `Humidity: ${humidity}%` : ''; // Open-meteo current_weather might not have humidity sometimes, we'll try to map it
        
        // Map WMO Weather interpretation codes (Open-Meteo) to simple text/emoji
        let emoji = '🌤️';
        if (iconCode === 0) emoji = '☀️';
        else if (iconCode >= 1 && iconCode <= 3) emoji = '⛅';
        else if (iconCode >= 45 && iconCode <= 48) emoji = '🌫️';
        else if (iconCode >= 51 && iconCode <= 67) emoji = '🌧️';
        else if (iconCode >= 71 && iconCode <= 77) emoji = '❄️';
        else if (iconCode >= 80 && iconCode <= 82) emoji = '🌦️';
        else if (iconCode >= 95 && iconCode <= 99) emoji = '⛈️';
        
        iconDisplay.outerHTML = `<span id="weather-icon" style="font-size: 1.5rem; line-height: 1;">${emoji}</span>`;
    }

    function showError() {
        tempDisplay.textContent = '--°C';
        conditionDisplay.textContent = 'Weather Unavailable';
        locationDisplay.textContent = '';
        windDisplay.textContent = '';
        humidityDisplay.textContent = '';
    }

    function fetchWeather(lat, lon, locationName) {
        // We use open-meteo for simplicity here without an API key
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m`;
        
        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error('API Error');
                return res.json();
            })
            .then(data => {
                const current = data.current_weather;
                const humidity = data.hourly.relativehumidity_2m[0] || 65; // fallback approximation if hourly is empty
                
                // Map condition code to text
                const code = current.weathercode;
                let conditionText = 'Clear';
                if (code >= 1 && code <= 3) conditionText = 'Cloudy';
                if (code >= 51 && code <= 67) conditionText = 'Rain';
                if (code >= 71 && code <= 77) conditionText = 'Snow';
                if (code >= 95) conditionText = 'Thunderstorm';

                setWeatherData(current.temperature, conditionText, locationName, current.windspeed, humidity, code);
            })
            .catch(err => {
                console.error(err);
                showError();
            });
    }

    function getLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    fetchWeather(position.coords.latitude, position.coords.longitude, 'Your Location');
                },
                error => {
                    console.log('Location denied, using fallback.');
                    fetchWeather(19.07, 72.87, 'Mumbai, IN'); // Fallback
                }
            );
        } else {
            fetchWeather(19.07, 72.87, 'Mumbai, IN');
        }
    }

    getLocation();
}

// ============================================
// 9. DATE/TIME & DYNAMIC BACKGROUND
// ============================================
function initDateTime() {
    const dateDisplay = document.getElementById('current-date');
    const timeDisplay = document.getElementById('current-time');

    function update() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = now.toLocaleDateString('en-US', options);
        timeDisplay.textContent = now.toLocaleTimeString('en-US');
    }

    update();
    setInterval(update, 1000);
}

function initDynamicBackground() {
    const body = document.body;
    
    function updateBackground() {
        const hour = new Date().getHours();
        
        // Remove existing classes
        body.classList.remove('bg-morning', 'bg-afternoon', 'bg-evening', 'bg-night');
        
        // Vercel-inspired subtle mesh gradients
        if (hour >= 5 && hour < 12) {
            body.classList.add('bg-morning');
            body.style.background = `
                radial-gradient(at 0% 0%, rgba(245, 166, 35, 0.1) 0px, transparent 50%),
                radial-gradient(at 100% 0%, rgba(238, 0, 0, 0.05) 0px, transparent 50%),
                var(--canvas-soft)
            `;
        } else if (hour >= 12 && hour < 17) {
            body.classList.add('bg-afternoon');
            body.style.background = `
                radial-gradient(at 0% 0%, rgba(0, 112, 243, 0.1) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(80, 227, 194, 0.05) 0px, transparent 50%),
                var(--canvas-soft)
            `;
        } else if (hour >= 17 && hour < 20) {
            body.classList.add('bg-evening');
            body.style.background = `
                radial-gradient(at 100% 0%, rgba(121, 40, 202, 0.1) 0px, transparent 50%),
                radial-gradient(at 0% 100%, rgba(255, 0, 128, 0.05) 0px, transparent 50%),
                var(--canvas-soft)
            `;
        } else {
            body.classList.add('bg-night');
            body.style.background = `
                radial-gradient(at 50% 0%, rgba(0, 112, 243, 0.1) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(121, 40, 202, 0.1) 0px, transparent 50%),
                var(--canvas-soft)
            `;
        }
    }

    updateBackground();
    setInterval(updateBackground, 60000); // Check every minute
}

// ============================================
// 10. THEME SWITCH
// ============================================
function initThemeSwitch() {
    const themeSwitch = document.getElementById('theme-switch');
    const htmlElement = document.documentElement;

    function loadTheme() {
        const savedTheme = loadFromStorage('theme') || 'light';
        htmlElement.setAttribute('data-theme', savedTheme);
        themeSwitch.checked = savedTheme === 'dark';
    }

    function toggleTheme() {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        htmlElement.setAttribute('data-theme', newTheme);
        saveToStorage('theme', newTheme);
    }

    themeSwitch.addEventListener('change', toggleTheme);
    loadTheme();
}
