
const form = document.getElementById('habit-form');
const input = document.getElementById('habit-input');
const list = document.getElementById('habit-list');
const emptyMessage = document.getElementById('empty-message');

const STORAGE_KEY = 'habitly-habits';

let habits = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || [
    { id: 1, name: 'Drink 8 glasses of water', completed: false },
    { id: 2, name: 'Read for 20 minutes', completed: false },
    { id: 3, name: 'Go for a walk', completed: false }
];

// Save habits in LocalStorage
function saveHabits() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

// Update dashboard statistics
function updateStats() {
    const completed = habits.filter(habit => habit.completed).length;

    document.getElementById('total-count').textContent = habits.length;
    document.getElementById('completed-count').textContent = completed;

    document.getElementById('progress').textContent =
        habits.length
            ? Math.round((completed / habits.length) * 100) + '%'
            : '0%';

    emptyMessage.hidden = habits.length > 0;
}

// Display habits
function renderHabits() {
    list.innerHTML = '';

    habits.forEach(habit => {
        const item = document.createElement('li');

        item.className = 'habit' + (habit.completed ? ' done' : '');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = habit.completed;

        checkbox.addEventListener('change', () => {
            habit.completed = checkbox.checked;
            saveHabits();
            renderHabits();
        });

        const name = document.createElement('span');
        name.textContent = habit.name;

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete';
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', () => {
            habits = habits.filter(h => h.id !== habit.id);
            saveHabits();
            renderHabits();
        });

        item.append(checkbox, name, deleteButton);
        list.appendChild(item);
    });

    updateStats();
}

// Add new habit
form.addEventListener('submit', event => {
    event.preventDefault();

    const name = input.value.trim();

    if (!name) return;

    habits.push({
        id: Date.now(),
        name: name,
        completed: false
    });

    input.value = '';

    saveHabits();
    renderHabits();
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
        const response = await fetch('https://dummyjson.com/quotes/random');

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
renderHabits();
loadQuote();

