// Calendar Page JavaScript
// Note: events and recurringEvents data are injected via Liquid in calendar.html

let currentDate = new Date();
let displayMonth = currentDate.getMonth();
let displayYear = currentDate.getFullYear();

const monthNames = [
    'Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún',
    'Júl', 'August', 'September', 'Október', 'November', 'December'
];

const dayNames = ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota', 'Nedeľa'];

function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const monthTitle = document.getElementById('currentMonth');

    monthTitle.textContent = `${monthNames[displayMonth]} ${displayYear}`;

    calendar.innerHTML = '';

    // Add day headers
    dayNames.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-day-header';
        header.textContent = day;
        calendar.appendChild(header);
    });

    // Get first day of month (adjusted for Monday start)
    const firstDay = new Date(displayYear, displayMonth, 1);
    let startingDayOfWeek = firstDay.getDay() - 1; // Adjust for Monday start
    if (startingDayOfWeek === -1) startingDayOfWeek = 6;

    // Get number of days in month
    const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate();

    // Get previous month's last days
    const prevMonthDays = new Date(displayYear, displayMonth, 0).getDate();

    // Add previous month's trailing days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.innerHTML = `<div class="calendar-day-number">${prevMonthDays - i}</div>`;
        calendar.appendChild(day);
    }

    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';

        const dateStr = `${displayYear}-${String(displayMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const currentDayDate = new Date(displayYear, displayMonth, day);
        const dayOfWeek = currentDayDate.getDay();

        // Check if today
        const today = new Date();
        if (day === today.getDate() && displayMonth === today.getMonth() && displayYear === today.getFullYear()) {
            dayElement.classList.add('today');
        }

        // Check for one-time events
        const dayEvents = events.filter(e => e.date === dateStr);

        // Check for recurring events (excluding exceptions)
        const recurringDayEvents = recurringEvents.filter(e =>
            e.day === dayOfWeek && !e.exceptions.includes(dateStr)
        );

        // Combine all events
        const allDayEvents = [...dayEvents, ...recurringDayEvents.map(e => ({
            ...e,
            date: dateStr
        }))];

        if (allDayEvents.length > 0) {
            dayElement.classList.add('has-event');
        }

        dayElement.innerHTML = `<div class="calendar-day-number">${day}</div>`;

        allDayEvents.forEach(event => {
            const eventDiv = document.createElement('div');
            eventDiv.className = event.recurring ? 'calendar-event recurring' : 'calendar-event';
            eventDiv.textContent = event.title;
            dayElement.appendChild(eventDiv);
        });

        dayElement.onclick = () => showEvents(dateStr, dayOfWeek);

        calendar.appendChild(dayElement);
    }

    // Add next month's starting days
    const totalCells = calendar.children.length - 7; // Subtract headers
    const remainingCells = 42 - totalCells - 7; // 6 weeks of days minus headers
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.innerHTML = `<div class="calendar-day-number">${day}</div>`;
        calendar.appendChild(dayElement);
    }
}

function showEvents(dateStr, dayOfWeek) {
    const dayEvents = events.filter(e => e.date === dateStr);
    const recurringDayEvents = recurringEvents.filter(e =>
        e.day === dayOfWeek && !e.exceptions.includes(dateStr)
    );
    const allEvents = [...dayEvents, ...recurringDayEvents];

    const eventDetails = document.getElementById('eventDetails');
    const eventList = document.getElementById('eventList');

    if (allEvents.length > 0) {
        eventList.innerHTML = allEvents.map(event => `
      <div class="event-item">
        <h4>${event.title}${event.recurring ? ' <span style="color: #4CAF50;">(Pravidelná aktivita)</span>' : ''}</h4>
        ${!event.recurring ? `<p><strong>Dátum:</strong> ${formatDate(event.date)}</p>` : ''}
        <p><strong>Čas:</strong> ${event.time}</p>
        <p><strong>Miesto:</strong> ${event.location}</p>
        <p>${event.description}</p>
      </div>
    `).join('');
    eventDetails.classList.add('active');
  } else {
    eventDetails.classList.remove('active');
  }
}

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return `${date.getDate()}. ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
}

function previousMonth() {
  displayMonth--;
  if (displayMonth < 0) {
    displayMonth = 11;
    displayYear--;
  }
  renderCalendar();
}

function nextMonth() {
  displayMonth++;
  if (displayMonth > 11) {
    displayMonth = 0;
    displayYear++;
  }
  renderCalendar();
}

function currentMonth() {
  const today = new Date();
  displayMonth = today.getMonth();
  displayYear = today.getFullYear();
  renderCalendar();
}

// Initialize calendar on page load
renderCalendar();
