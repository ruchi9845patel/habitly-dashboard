
const form = document.getElementById('habit-form');
const input = document.getElementById('habit-input');
const list = document.getElementById('habit-list');
const emptyMessage = document.getElementById('empty-message');
const filterEmpty = document.getElementById('filter-empty');

const themeToggle = document.getElementById('theme-toggle');

const STORAGE_KEY = 'habitly-habits';
const THEME_KEY = 'habitly-theme';

let activeFilter = 'all';

let habits = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || [
    { id: 1, name: 'Drink 8 glasses of water', completed: false },
    { id: 2, name: 'Read for 20 minutes', completed: false },
    { id: 3, name: 'Go for a walk', completed: false }
];

// Dark Mode

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    const isDark = theme === 'dark';

    themeToggle.textContent = isDark
        ? '☀️ Light Mode'
        : '🌙 Dark Mode';

    themeToggle.setAttribute(
        'aria-label',
        isDark
            ? 'Switch to light mode'
            : 'Switch to dark mode'
    );

    themeToggle.setAttribute('aria-pressed', isDark);

    document.querySelector('meta[name="theme-color"]').content =
        isDark ? '#14121d' : '#f5f2ff';
}

const savedTheme = localStorage.getItem(THEME_KEY);

applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {

    const currentTheme = document.documentElement.dataset.theme;

    const newTheme = currentTheme === 'dark'
        ? 'light'
        : 'dark';

    applyTheme(newTheme);

    localStorage.setItem(THEME_KEY, newTheme);

});

// Get today's date

function getToday() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Upgrade old habit data

habits = habits.map(habit => ({
    ...habit,
    completions: Array.isArray(habit.completions)
        ? habit.completions
        : (habit.completed ? [getToday()] : [])
}));

// Save habits

function saveHabits() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(habits)
    );

}

// Check today's completion

function isCompletedToday(habit) {

    return habit.completions.includes(getToday());

}

// Calculate streak

function getStreak(habit) {

    let streak = 0;

    const date = new Date();

    if (!isCompletedToday(habit)) {
        date.setDate(date.getDate() - 1);
    }

    while (true) {

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        const dateKey = `${year}-${month}-${day}`;

        if (!habit.completions.includes(dateKey)) {
            break;
        }

        streak++;

        date.setDate(date.getDate() - 1);

    }

    return streak;

}

// Update statistics

function updateStats() {

    const completed = habits.filter(isCompletedToday).length;

    document.getElementById('total-count').textContent = habits.length;

    document.getElementById('completed-count').textContent = completed;

    document.getElementById('progress').textContent =
        habits.length
            ? Math.round((completed / habits.length) * 100) + '%'
            : '0%';

    const best = habits.reduce((max, habit) => {

        return Math.max(max, getStreak(habit));

    }, 0);

    document.getElementById('best-streak').textContent = best;

    // Weekly completion calculation

    let lastSevenDays = 0;

    const today = new Date();

    habits.forEach(habit => {

        habit.completions.forEach(completionDate => {

            const date = new Date(completionDate + 'T12:00:00');

            const difference = Math.floor(
                (new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    today.getDate()
                ) - new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    date.getDate()
                )) / 86400000
            );

            if (difference >= 0 && difference < 7) {
                lastSevenDays++;
            }

        });

    });

    const weeklyRate = habits.length
        ? Math.round((lastSevenDays / (habits.length * 7)) * 100)
        : 0;

    document.getElementById('weekly-rate').textContent =
        weeklyRate + '%';

    emptyMessage.hidden = habits.length > 0;

}

// Weekly chart

function renderChart() {

    const chart = document.getElementById('weekly-chart');

    chart.innerHTML = '';

    const days = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        const dateKey = `${year}-${month}-${day}`;

        const count = habits.filter(habit =>
            habit.completions.includes(dateKey)
        ).length;

        days.push({

            name: date.toLocaleDateString('en-US', {
                weekday: 'short'
            }),

            count: count

        });

    }

    const maxCount = Math.max(...days.map(day => day.count), 1);

    days.forEach(day => {

        const column = document.createElement('div');

        column.className = 'chart-day';

        const value = document.createElement('strong');

        value.textContent = day.count;

        const bar = document.createElement('div');

        bar.className = 'chart-bar';

        bar.style.height = Math.max(
            (day.count / maxCount) * 100,
            3
        ) + '%';

        const label = document.createElement('span');

        label.textContent = day.name;

        column.append(value, bar, label);

        chart.appendChild(column);

    });

}

// Display habits

function renderHabits() {

    list.innerHTML = '';

    const filteredHabits = habits.filter(habit => {

        if (activeFilter === 'done') {
            return isCompletedToday(habit);
        }

        if (activeFilter === 'pending') {
            return !isCompletedToday(habit);
        }

        return true;

    });

    filteredHabits.forEach(habit => {

        const item = document.createElement('li');

        const completed = isCompletedToday(habit);

        item.className = completed ? 'habit done' : 'habit';

        // Checkbox

        const checkbox = document.createElement('input');

        checkbox.type = 'checkbox';

        checkbox.checked = completed;

        checkbox.setAttribute(
            'aria-label',
            'Mark ' + habit.name + ' as completed'
        );

        checkbox.addEventListener('change', () => {

            const today = getToday();

            if (checkbox.checked) {

                if (!habit.completions.includes(today)) {
                    habit.completions.push(today);
                }

            } else {

                habit.completions = habit.completions.filter(
                    date => date !== today
                );

            }

            habit.completed = checkbox.checked;

            saveHabits();

            renderAll();

        });

        // Habit name

        const name = document.createElement('span');

        name.textContent = habit.name;

        // Streak

        const streak = document.createElement('span');

        streak.className = 'streak';

        const streakCount = getStreak(habit);

        streak.textContent =
            '🔥 ' + streakCount +
            (streakCount === 1 ? ' day' : ' days');

        // Delete button

        const deleteButton = document.createElement('button');

        deleteButton.className = 'delete';

        deleteButton.type = 'button';

        deleteButton.textContent = 'Delete';

        deleteButton.setAttribute(
            'aria-label',
            'Delete ' + habit.name
        );

        deleteButton.addEventListener('click', () => {

            habits = habits.filter(h => h.id !== habit.id);

            saveHabits();

            renderAll();

        });

        item.append(checkbox, name, streak, deleteButton);

        list.appendChild(item);

    });

    filterEmpty.hidden =
        filteredHabits.length > 0 || habits.length === 0;

    updateStats();

}

// Filters

document.querySelectorAll('.filter-btn').forEach(button => {

    button.addEventListener('click', () => {

        activeFilter = button.dataset.filter;

        document.querySelectorAll('.filter-btn').forEach(btn => {

            btn.classList.remove('active');

            btn.setAttribute('aria-pressed', 'false');

        });

        button.classList.add('active');

        button.setAttribute('aria-pressed', 'true');

        renderHabits();

    });

});

// Render everything

function renderAll() {

    renderHabits();

    renderChart();

}

// Add new habit

form.addEventListener('submit', event => {

    event.preventDefault();

    const name = input.value.trim();

    if (!name) return;

    habits.push({

        id: Date.now(),

        name: name,

        completed: false,

        completions: []

    });

    input.value = '';

    saveHabits();

    renderAll();

});

// Daily Inspiration

async function loadQuote() {

    const quoteElement = document.getElementById('quote');

    const authorElement = document.getElementById('quote-author');

    const defaultQuote =
        '“Small progress is still progress. Keep believing in yourself and never stop growing.”';

    quoteElement.textContent = defaultQuote;

    authorElement.textContent = '— Habitly Motivation';

    try {

        const response = await fetch(
            'https://dummyjson.com/quotes/random'
        );

        if (!response.ok) {
            throw new Error('Quote API error');
        }

        const data = await response.json();

        const religiousWords =
            /\b(allah|god|jesus|christ|prophet|quran|bible|lord|religion|religious)\b/i;

        if (data.quote && !religiousWords.test(data.quote)) {

            quoteElement.textContent = '“' + data.quote + '”';

            authorElement.textContent = '— ' + data.author;

        }

    } catch (error) {

        quoteElement.textContent = defaultQuote;

        authorElement.textContent = '— Habitly Motivation';

    }

}

// Initialize application

saveHabits();

renderAll();

loadQuote();
