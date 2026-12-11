const events = [
    { id: 1, name: "Campus Code Sprint", category: "Technical", date: "16 Jan 2027", time: "10:00 AM", venue: "Academic Block 5", description: "Team up to solve programming challenges and practise problem solving." },
    { id: 2, name: "Acoustic Evening", category: "Cultural", date: "19 Jan 2027", time: "6:00 PM", venue: "Student Plaza", description: "An evening of student performances, acoustic music and open mic sessions." },
    { id: 3, name: "Web Design Basics", category: "Workshops", date: "21 Jan 2027", time: "4:00 PM", venue: "Computer Lab", description: "Build a simple responsive webpage using HTML and CSS." },
    { id: 4, name: "Inter-Branch Football", category: "Sports", date: "23 Jan 2027", time: "4:30 PM", venue: "Sports Ground", description: "A friendly football tournament for teams from different branches." },
    { id: 5, name: "Robotics Showcase", category: "Technical", date: "27 Jan 2027", time: "11:00 AM", venue: "Academic Block 4", description: "Explore student-built robots and learn about their design." },
    { id: 6, name: "Campus Photography Walk", category: "Cultural", date: "30 Jan 2027", time: "7:30 AM", venue: "Main Gate", description: "Explore campus with fellow photography enthusiasts. Bring a camera or phone." },
    { id: 7, name: "Git and GitHub Workshop", category: "Workshops", date: "3 Feb 2027", time: "5:00 PM", venue: "Computer Lab", description: "Learn commits, repositories and basic collaboration using Git." },
    { id: 8, name: "Badminton Doubles", category: "Sports", date: "6 Feb 2027", time: "9:00 AM", venue: "Indoor Sports Hall", description: "Join a friendly doubles competition open to students of all skill levels." },
    { id: 9, name: "Innovation Pitch Day", category: "Technical", date: "10 Feb 2027", time: "2:00 PM", venue: "Seminar Hall", description: "Present a campus problem and pitch a practical technology solution." }
];

const search = document.querySelector("#search");
const category = document.querySelector("#category");
const eventList = document.querySelector("#event-list");
const savedList = document.querySelector("#saved-list");
const selectedEvent = document.querySelector("#selected-event");
const form = document.querySelector("#registration-form");
const confirmation = document.querySelector("#confirmation");
let savedIds = [];

try {
    savedIds = JSON.parse(localStorage.getItem("campusconnect-saved")) || [];
} catch (error) {
    savedIds = [];
}
if (!Array.isArray(savedIds)) {
    savedIds = [];
}
savedIds = events.filter(event => savedIds.includes(event.id)).map(event => event.id);

function createCard(event) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.category = event.category;
    const isSaved = savedIds.includes(event.id);

    // Only fixed event data from the array is inserted here.
    card.innerHTML = `
        <p class="eyebrow">${event.category}</p>
        <h3>${event.name}</h3>
        <p>${event.date} · ${event.time}</p>
        <p class="muted">${event.venue}</p>
        <details><summary>Event details</summary><p>${event.description}</p></details>
        <div class="card-actions">
            <button type="button" class="save-button" data-id="${event.id}" aria-pressed="${isSaved}">${isSaved ? "Saved ✓" : "Save"}</button>
            <button type="button" class="register-button" data-id="${event.id}">Register</button>
        </div>`;
    if (isSaved) {
        card.querySelector(".save-button").classList.add("active");
    }
    return card;
}

function renderCards(list, container, emptyMessage) {
    container.textContent = "";
    if (list.length === 0) {
        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = emptyMessage;
        container.appendChild(message);
    }
    list.forEach(event => container.appendChild(createCard(event)));
}

function renderEvents() {
    const query = search.value.trim().toLowerCase();
    const filteredEvents = events.filter(event => {
        const matchesName = event.name.toLowerCase().includes(query);
        const matchesCategory = category.value === "All" || event.category === category.value;
        return matchesName && matchesCategory;
    });
    renderCards(filteredEvents, eventList, "No matching events. Try another search or category.");
    document.querySelector("#result-count").textContent = `${filteredEvents.length} events found`;
}

function renderSavedEvents() {
    const savedEvents = events.filter(event => savedIds.includes(event.id));
    renderCards(savedEvents, savedList, "No saved events yet. Explore events and save your favourites.");
    document.querySelector("#saved-count").textContent = savedEvents.length;
}

function toggleSave(id) {
    if (savedIds.includes(id)) {
        savedIds = savedIds.filter(savedId => savedId !== id);
    } else {
        savedIds.push(id);
    }
    try {
        localStorage.setItem("campusconnect-saved", JSON.stringify(savedIds));
    } catch (error) {
        alert("Browser storage is unavailable. Saved events will not persist after refresh.");
    }
    renderEvents();
    renderSavedEvents();
}

function handleCardClick(click) {
    const button = click.target.closest("button");
    if (!button) {
        return;
    }
    const id = Number(button.dataset.id);
    if (button.classList.contains("save-button")) {
        toggleSave(id);
        const replacement = click.currentTarget.querySelector(`.save-button[data-id="${id}"]`);
        if (replacement) {
            replacement.focus();
        } else {
            search.focus();
        }
    } else if (button.classList.contains("register-button")) {
        selectedEvent.value = id;
        confirmation.textContent = "";
        document.querySelector("#student-name").focus();
        document.querySelector("#registration").scrollIntoView();
    }
}

search.addEventListener("input", renderEvents);
category.addEventListener("change", renderEvents);
eventList.addEventListener("click", handleCardClick);
savedList.addEventListener("click", handleCardClick);

events.forEach(event => {
    const option = document.createElement("option");
    option.value = event.id;
    option.textContent = event.name;
    selectedEvent.appendChild(option);
});

form.addEventListener("submit", function (submitEvent) {
    submitEvent.preventDefault();
    const name = document.querySelector("#student-name").value.trim();
    const event = events.find(event => event.id === Number(selectedEvent.value));
    if (name === "" || !event) {
        confirmation.textContent = "Please enter your name and select an event.";
        return;
    }
    confirmation.textContent = `Demo registration successful for ${event.name}.`;
    form.reset();
});
form.addEventListener("input", function () {
    confirmation.textContent = "";
});

renderEvents();
renderSavedEvents();
