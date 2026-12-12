// ---------- Data ----------
// Predefined events (dates are YYYY-MM-DD)
let events = [
  {
    id: 1,
    name: "Winter Tech Summit",
    date: "2026-01-20",
    description: "A full day of talks on web development and cloud computing."
  },
  {
    id: 2,
    name: "Startup Pitch Night",
    date: "2026-09-12",
    description: "Local founders pitch their ideas to a panel of investors."
  },
  {
    id: 3,
    name: "Spring Music Festival",
    date: "2027-04-05",
    description: "Live bands, food stalls, and an open-air stage."
  },
  {
    id: 4,
    name: "Annual Charity Gala",
    date: "2027-06-18",
    description: "A formal dinner raising funds for local schools."
  }
];

let nextId = events.length + 1;

// ---------- Elements ----------
const form = document.getElementById("event-form");
const nameInput = document.getElementById("event-name");
const dateInput = document.getElementById("event-date");
const descInput = document.getElementById("event-description");
const formMessage = document.getElementById("form-message");
const eventsList = document.getElementById("events-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search");
const eventCount = document.getElementById("event-count");

document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Helpers ----------
// Parse "YYYY-MM-DD" as a local date (avoids timezone shifts)
function parseDate(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isPast(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDate(dateString) < today;
}

function formatDate(dateString) {
  return parseDate(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function sortEvents() {
  events.sort((a, b) => parseDate(a.date) - parseDate(b.date));
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "message " + type;
  formMessage.hidden = false;
}

function hideMessage() {
  formMessage.hidden = true;
}

// ---------- Rendering ----------
function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();

  const visible = events.filter(function (ev) {
    if (!query) return true;
    return (
      ev.name.toLowerCase().includes(query) ||
      ev.date.includes(query) ||
      formatDate(ev.date).toLowerCase().includes(query)
    );
  });

  eventsList.innerHTML = "";

  visible.forEach(function (ev) {
    const card = document.createElement("article");
    card.className = "event-card " + (isPast(ev.date) ? "past" : "upcoming");

    const title = document.createElement("h3");
    title.textContent = ev.name;

    const date = document.createElement("div");
    date.className = "event-date";
    date.textContent = formatDate(ev.date) + (isPast(ev.date) ? " (past)" : "");

    const desc = document.createElement("p");
    desc.className = "event-desc";
    desc.textContent = ev.description;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-delete";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + ev.name);
    del.addEventListener("click", function () {
      deleteEvent(ev.id);
    });

    card.append(title, date, desc, del);
    eventsList.appendChild(card);
  });

  emptyState.hidden = visible.length > 0;
  eventCount.textContent = "(" + visible.length + ")";
}

// ---------- Actions ----------
function deleteEvent(id) {
  events = events.filter(function (ev) {
    return ev.id !== id;
  });
  renderEvents();
}

function addEvent(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const date = dateInput.value;
  const description = descInput.value.trim();

  // Clear previous error styling
  [nameInput, dateInput, descInput].forEach(function (el) {
    el.classList.remove("invalid");
  });

  // Validation: all fields required
  let hasError = false;
  if (!name) { nameInput.classList.add("invalid"); hasError = true; }
  if (!date) { dateInput.classList.add("invalid"); hasError = true; }
  if (!description) { descInput.classList.add("invalid"); hasError = true; }

  if (hasError) {
    showMessage("Please fill in all fields before adding an event.", "warning");
    return;
  }

  events.push({ id: nextId++, name: name, date: date, description: description });
  sortEvents(); // keep events in ascending date order

  form.reset();
  showMessage("Event added.", "success");
  setTimeout(hideMessage, 2500);
  renderEvents();
}

// ---------- Event listeners ----------
form.addEventListener("submit", addEvent);
searchInput.addEventListener("input", renderEvents);

// ---------- Init ----------
sortEvents();
renderEvents();