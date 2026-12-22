
const opportunities = [
    {
        title: "Young School Programme",
        category: "Workshop",
        description: "Explore learning opportunities and interact with students and mentors.",
        deadline: "22 December 2026"
    },
    {
        title: "Inter-University Hackathon",
        category: "Competition",
        description: "Collaborate with a team and develop an innovative solution.",
        deadline: "28 December 2026"
    },
    {
        title: "Spotlight Club Recruitment",
        category: "Club",
        description: "Discover theatre, acting and performance opportunities.",
        deadline: "30 December 2026"
    },
    {
        title: "AI and Technology Workshop",
        category: "Workshop",
        description: "Learn about new developments in artificial intelligence.",
        deadline: "25 December 2026"
    }
];

const list = document.getElementById("opportunity-list");
const search = document.getElementById("search");
const filters = document.querySelectorAll(".filter");

let selectedCategory = "All";

let savedItems = JSON.parse(
    localStorage.getItem("campusSaved") || "[]"
);

// PERSONAL GREETING

const now = new Date();
const hour = now.getHours();

let greeting = "Good evening";

if (hour < 12) {
    greeting = "Good morning";
} else if (hour < 17) {
    greeting = "Good afternoon";
}

document.getElementById("greeting").textContent =
    `${greeting}, Mannat.`;

document.getElementById("today-date").textContent =
    now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// LAST VISIT

const previousVisit = localStorage.getItem("campusLastVisit");
const lastVisitElement = document.getElementById("last-visit");

if (previousVisit) {
    const previousDate = new Date(previousVisit);

    lastVisitElement.textContent =
        "Last visit: " +
        previousDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit"
        });
} else {
    lastVisitElement.textContent = "First visit!";
}

localStorage.setItem("campusLastVisit", now.toISOString());

// DISPLAY OPPORTUNITIES

function displayOpportunities() {
    const searchText = search.value.toLowerCase();

    const filtered = opportunities.filter(item => {
        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        const matchesSearch =
            item.title.toLowerCase().includes(searchText) ||
            item.description.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    list.innerHTML = "";

    filtered.forEach(item => {
        const isSaved = savedItems.includes(item.title);

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <span class="category">${item.category}</span>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            <p class="deadline">Deadline: ${item.deadline}</p>
            <button class="save-btn">
                ${isSaved ? "✓ Saved" : "☆ Save opportunity"}
            </button>
        `;

        card.querySelector(".save-btn").addEventListener("click", () => {
            if (savedItems.includes(item.title)) {
                savedItems = savedItems.filter(name => name !== item.title);
            } else {
                savedItems.push(item.title);
            }

            localStorage.setItem(
                "campusSaved",
                JSON.stringify(savedItems)
            );

            displayOpportunities();
            displaySaved();
            updateStats();
        });

        list.appendChild(card);
    });

    if (filtered.length === 0) {
        list.innerHTML = "<p>No opportunities found.</p>";
    }
}

// SAVED OPPORTUNITIES

function displaySaved() {
    const savedList = document.getElementById("saved-list");

    const savedOpportunities = opportunities.filter(item =>
        savedItems.includes(item.title)
    );

    if (savedOpportunities.length === 0) {
        savedList.innerHTML =
            '<p class="empty-message">You haven\'t saved anything yet.</p>';
        return;
    }

    savedList.innerHTML = savedOpportunities.map(item => `
        <div class="saved-item">
            <strong>${item.title}</strong>
            <p>${item.category} · Deadline: ${item.deadline}</p>
        </div>
    `).join("");
}

// DASHBOARD NUMBERS

function updateStats() {
    document.getElementById("total-count").textContent =
        String(opportunities.length).padStart(2, "0");

    document.getElementById("saved-count").textContent =
        String(savedItems.length).padStart(2, "0");

    const closingSoon = opportunities.filter(item => {
        const deadline = new Date(item.deadline);
        const daysLeft = (deadline - now) / (1000 * 60 * 60 * 24);
        return daysLeft >= 0 && daysLeft <= 7;
    });

    document.getElementById("closing-count").textContent =
        String(closingSoon.length).padStart(2, "0");
}

// FILTERS

filters.forEach(button => {
    button.addEventListener("click", () => {
        filters.forEach(filter => filter.classList.remove("active"));

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        displayOpportunities();
    });
});

search.addEventListener("input", displayOpportunities);

// OUTLOOK AND SIGN OUT PLACEHOLDERS

function connectOutlook() {
    alert("Outlook connection will be added when we set up Microsoft authentication.");
}

document.getElementById("connect-outlook")
    .addEventListener("click", connectOutlook);

document.getElementById("outlook-card")
    .addEventListener("click", connectOutlook);

document.getElementById("signout").addEventListener("click", () => {
    alert("Sign-out will become functional once we implement student login.");
});

// INITIALISE DASHBOARD

displayOpportunities();
displaySaved();
updateStats();

