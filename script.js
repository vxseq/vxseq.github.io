// Меню на телефоне
const burger = document.querySelector('.burger');

burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
    }
});

// Часы в подвале
function updateClock() {
    const clock = document.getElementById('clock');
    clock.textContent = new Date().toLocaleTimeString('ru-RU');
}

updateClock();
setInterval(updateClock, 1000);

// При первом открытии берём тему из настроек системы
const theme = document.getElementById('theme');

function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    theme.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
}

let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved !== null) dark = saved === 'dark';
} catch {
    // Без доступа к хранилищу оставляем системную тему.
}
setTheme(dark);

theme.addEventListener('click', () => {
    dark = !dark;
    setTheme(dark);
    try {
        localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
    } catch {
        theme.title = 'Тема действует только на этой странице';
    }
});

// Показываем каждый блок один раз при прокрутке
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        }
    });
    for (const block of document.querySelectorAll('.reveal')) {
        observer.observe(block);
    }
}

// Одна функция для биографии и расписания
function setupToggle(id, title) {
    const block = document.getElementById(id);
    if (!block) return;

    const button = document.querySelector('[aria-controls="' + id + '"]');
    button.addEventListener('click', () => {
        block.hidden = !block.hidden;
        button.textContent = (block.hidden ? 'Показать ' : 'Скрыть ') + title;
        button.setAttribute('aria-expanded', String(!block.hidden));
    });
}

setupToggle('details', 'подробности');
setupToggle('lessons', 'расписание');

// Главная страница
const dialog = document.querySelector('dialog');
if (dialog) {
    document.getElementById('hello').addEventListener('click', () => {
        dialog.showModal();
    });
    document.getElementById('close').addEventListener('click', () => {
        dialog.close();
    });

    const mail = document.getElementById('mail');
    const hint = document.getElementById('mail-error');
    mail.addEventListener('invalid', () => {
        hint.textContent = 'Введи адрес почты, например name@example.com';
    });
    mail.addEventListener('input', () => {
        hint.textContent = '';
    });
}

// Пишем ошибку под тем полем, в котором она возникла
const feedback = document.getElementById('feedback');

function checkField(field) {
    const value = field.value.trim();
    let error = '';
    if (field.type === 'checkbox') {
        if (!field.checked) error = 'Подтверди согласие на обработку данных';
    } else if (!value) {
        error = 'Заполни это поле';
    } else if (field.type === 'email' &&
               (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
        error = 'Введи почту в формате name@example.com';
    } else if (value.length < field.minLength) {
        error = 'Минимум символов: ' + field.minLength;
    }
    field.setAttribute('aria-invalid', String(error !== ''));
    document.getElementById(field.id + '-error').textContent = error;
    return error === '';
}

if (feedback) {
    for (const field of feedback.querySelectorAll('input, textarea')) {
        const hint = document.createElement('p');
        hint.id = field.id + '-error';
        hint.setAttribute('role', 'alert');
        field.setAttribute('aria-describedby', hint.id);
        const label = field.closest('label');
        if (label) label.after(hint);
        else field.after(hint);
        field.addEventListener('input', () => checkField(field));
    }
}

// На статическом сайте проверяем форму в браузере
for (const form of document.querySelectorAll('form[method="post"]')) {
    const status = form.querySelector('[role="status"]');
    form.addEventListener('input', () => {
        status.textContent = '';
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (form === feedback) {
            let firstError = null;
            for (const field of form.querySelectorAll('input, textarea')) {
                if (!checkField(field) && !firstError) firstError = field;
            }
            if (firstError) {
                firstError.focus();
                return;
            }
        }
        status.textContent = 'Поля заполнены верно. Данные не отправлялись.';
    });
}

// Добавление друга в список и таблицу
const friendForm = document.getElementById('friend-form');
if (friendForm) {
    const add = document.getElementById('add-friend');
    const name = document.getElementById('friend');
    const list = document.querySelector('.gallery');
    const contacts = document.querySelector('tbody');

    function toggleFriendForm() {
        friendForm.hidden = !friendForm.hidden;
        add.textContent = friendForm.hidden ? 'Добавить друга' : 'Отмена';
        add.setAttribute('aria-expanded', String(!friendForm.hidden));
        if (!friendForm.hidden) name.focus();
    }

    add.addEventListener('click', toggleFriendForm);
    friendForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = name.value.trim();
        if (!text) {
            name.value = '';
            name.reportValidity();
            return;
        }
        const item = document.createElement('li');
        const avatar = document.createElement('span');
        avatar.textContent = text[0].toUpperCase();
        item.append(avatar, text);
        list.appendChild(item);

        const row = contacts.insertRow();
        row.insertCell().textContent = text;
        row.insertCell().textContent = 'Не указан';
        row.insertCell().textContent = 'Не указана';
        document.getElementById('contacts').textContent = contacts.rows.length;
        friendForm.reset();
        toggleFriendForm();
    });
}

// Слайдер с миниатюрами
const large = document.getElementById('large');
if (large) {
    const images = Array.from(document.querySelectorAll('.thumbs img'));
    let current = 0;

    function showSlide(index) {
        current = (index + images.length) % images.length;
        const photo = images[current];
        large.src = photo.src;
        large.alt = photo.alt;
        document.getElementById('caption').textContent = photo.alt;
        for (const image of images) {
            image.parentElement.setAttribute('aria-pressed', String(image === photo));
        }
    }

    images.forEach((image, index) => {
        image.parentElement.addEventListener('click', () => showSlide(index));
    });
    document.getElementById('back').addEventListener('click', () => showSlide(current - 1));
    document.getElementById('next').addEventListener('click', () => showSlide(current + 1));
    showSlide(0);
}

// Поиск по предмету с учётом выбранного дня
const day = document.getElementById('day');
if (day) {
    const search = document.getElementById('search');

    function filterLessons() {
        const query = search.value.trim().toLowerCase();
        let count = 0;
        for (const group of document.querySelectorAll('#schedule tbody')) {
            const title = group.querySelector('th');
            const rows = [];
            for (const row of group.rows) {
                const subject = row.querySelectorAll('td')[1].textContent;
                const rightDay = day.value === 'all' || group.id === day.value;
                row.hidden = !rightDay || !subject.toLowerCase().includes(query);
                if (!row.hidden) rows.push(row);
            }
            // День должен стоять рядом с первым найденным занятием.
            if (rows.length) {
                rows[0].prepend(title);
                title.rowSpan = rows.length;
            }
            count += rows.length;
        }
        document.getElementById('total').textContent = count;
        document.getElementById('empty').hidden = count !== 0;
    }

    day.addEventListener('change', filterLessons);
    search.addEventListener('input', filterLessons);
    filterLessons();

    // Проверка регистрации
    const birth = document.getElementById('birth');
    birth.max = new Date().toISOString().slice(0, 10);
    const password = document.getElementById('password');
    const repeat = document.getElementById('repeat');

    function checkPasswords() {
        let error = '';
        if (repeat.value && password.value !== repeat.value) {
            error = 'Пароли не совпадают';
        }
        repeat.setCustomValidity(error);
        document.getElementById('error').textContent = error;
    }

    password.addEventListener('input', checkPasswords);
    repeat.addEventListener('input', checkPasswords);
}

// Координаты в процентах от левого верхнего угла схемы
const map = document.getElementById('map');
if (map) {
    const pin = document.getElementById('pin');
    const coords = document.getElementById('coords');

    function mark(x, y) {
        pin.hidden = false;
        pin.style.left = x + '%';
        pin.style.top = y + '%';
        coords.textContent = 'Место встречи: X = ' + x + '%, Y = ' + y + '%';
    }

    map.addEventListener('click', (event) => {
        if (event.detail === 0) {
            mark(50, 50);
            return;
        }
        const rect = map.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        mark(Math.round(x * 100), Math.round(y * 100));
    });
}

// Задачи храним в виде массива с текстом и отметкой о выполнении
const taskForm = document.getElementById('task-form');
if (taskForm) {
    const input = document.getElementById('task');
    const list = document.getElementById('tasks');
    const count = document.getElementById('count');
    const error = document.getElementById('storage-error');
    let tasks = [];

    try {
        const saved = JSON.parse(localStorage.getItem('portfolio-tasks') || '[]');
        if (Array.isArray(saved)) {
            tasks = saved.filter(item => item && typeof item.text === 'string'
                                      && typeof item.done === 'boolean');
        }
    } catch {
        error.textContent = 'Не удалось прочитать сохранённые задачи.';
    }

    function saveTasks() {
        try {
            localStorage.setItem('portfolio-tasks', JSON.stringify(tasks));
            error.textContent = '';
        } catch {
            error.textContent = 'Задачи останутся на странице до её закрытия.';
        }
    }

    function updateCount() {
        const done = tasks.filter(task => task.done).length;
        count.textContent = tasks.length ? 'Выполнено: ' + done + ' из ' + tasks.length
                                         : 'Задач пока нет';
    }

    function addRow(task) {
        const row = document.createElement('li');
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.checked = task.done;
        label.append(check, task.text);

        const remove = document.createElement('button');
        remove.textContent = 'Удалить';
        row.append(label, remove);
        list.appendChild(row);

        check.addEventListener('change', () => {
            task.done = check.checked;
            updateCount();
            saveTasks();
        });

        remove.addEventListener('click', () => {
            tasks.splice(tasks.indexOf(task), 1);
            row.remove();
            updateCount();
            saveTasks();
        });
    }

    for (const task of tasks) addRow(task);
    updateCount();

    taskForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
            input.value = '';
            input.reportValidity();
            return;
        }
        const task = { text, done: false };
        tasks.push(task);
        addRow(task);
        updateCount();
        saveTasks();
        taskForm.reset();
        input.focus();
    });
}
