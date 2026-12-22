
// ==========================================
// CAMPUSCONNECT - DASHBOARD
// Microsoft authentication pending IT approval
// ==========================================

// ==========================================
// PAGE ELEMENTS
// ==========================================

const authScreen = document.getElementById("auth-screen");
const dashboard = document.getElementById("dashboard-shell");

const list = document.getElementById("opportunity-list");
const search = document.getElementById("search");
const filters = document.querySelectorAll(".filter");

let currentUser = null;
let selectedCategory = "All";
let savedItems = [];

// ==========================================
// SAMPLE OPPORTUNITIES
// ==========================================

const opportunities = [
    {
        title: "Young School Programme",
        category: "Workshop",
        description: "Explore learning opportunities and interact with students and mentors.",
        deadline: "22 December 2026",
        deadlineDate: "2026-12-22"
    },
    {
        title: "Inter-University Hackathon",
        category: "Competition",
        description: "Collaborate with a team and develop an innovative solution.",
        deadline: "28 December 2026",
        deadlineDate: "2026-12-28"
    },
    {
        title: "Spotlight Club Recruitment",
        category: "Club",
        description: "Discover theatre, acting and performance opportunities.",
        deadline: "30 December 2026",
        deadlineDate: "2026-12-30"
    },
    {
        title: "AI and Technology Workshop",
        category: "Workshop",
        description: "Learn about new developments in artificial intelligence.",
        deadline: "25 December 2026",
        deadlineDate: "2026-12-25"
    }
];

// ==========================================
// MICROSOFT SIGN-IN
// ==========================================

// Actual Microsoft authentication will be added
// after receiving the university's app registration approval.

function connectOutlook() {
    const message = document.getElementById("auth-message");

    message.textContent =
        "Microsoft sign-in will be available after university app registration approval.";
}

document.getElementById("connect-outlook")
    .addEventListener("click", connectOutlook);

// ==========================================
// INITIAL PAGE STATE
// ==========================================

function initialisePage() {
    dashboard.hidden = true;
    authScreen.hidden = false;
}

initialisePage();

// ==========================================
// SHOW DASHBOARD AFTER AUTHENTICATION
// ==========================================

function showDashboard(user) {
    currentUser = user;

    authScreen.hidden = true;
    dashboard.hidden = false;

    const name = user.name || user.email.split("@")[0];

    const now = new Date();
    const hour = now.getHours();

    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }

    document.getElementById("greeting").textContent =
        `${greeting}, ${name}!`;

    document.getElementById("today-date").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const visitKey = `campusLastVisit_${user.id}`;
    const previousVisit = localStorage.getItem(visitKey);

    document.getElementById("last-visit").textContent =
        previousVisit
            ? "Last visit: " +
              new Date(previousVisit).toLocaleString("en-IN")
            : "First visit!";

    localStorage.setItem(visitKey, now.toISOString());

    savedItems = JSON.parse(
        localStorage.getItem(`campusSaved_${user.id}`) || "[]"
    );

    displayOpportunities();
    displaySaved();
    updateStats();
}

// ==========================================
// DEADLINE MANAGEMENT
// ==========================================

function getActiveOpportunities() {
    const now = new Date();

    return opportunities.filter(item =>
        new Date(item.deadlineDate + "T23:59:59") >= now
    );
}

// ==========================================
// SAVE OPPORTUNITIES
// ==========================================

function saveCurrentItems() {
    if (!currentUser) return;

    localStorage.setItem(
        `campusSaved_${currentUser.id}`,
        JSON.stringify(savedItems)
    );
}

// ==========================================
// DISPLAY OPPORTUNITIES
// ==========================================

function displayOpportunities() {
    if (!currentUser) return;

    const searchText = search.value.toLowerCase();

    const filtered = getActiveOpportunities().filter(item => {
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
                savedItems = savedItems.filter(
                    name => name !== item.title
                );
            } else {
                savedItems.push(item.title);
            }

            saveCurrentItems();
            displayOpportunities();
            displaySaved();
            updateStats();
        });

        list.appendChild(card);
    });

    if (filtered.length === 0) {
        list.innerHTML = "<p>No active opportunities found.</p>";
    }
}

// ==========================================
// DISPLAY SAVED OPPORTUNITIES
// ==========================================

function displaySaved() {
    const savedList = document.getElementById("saved-list");

    const savedOpportunities = getActiveOpportunities().filter(item =>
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

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStats() {
    const active = getActiveOpportunities();

    document.getElementById("total-count").textContent =
        String(active.length).padStart(2, "0");

    const activeSaved = active.filter(item =>
        savedItems.includes(item.title)
    );

    document.getElementById("saved-count").textContent =
        String(activeSaved.length).padStart(2, "0");

    const now = new Date();

    const closingSoon = active.filter(item => {
        const daysLeft =
            (new Date(item.deadlineDate + "T23:59:59") - now) /
            (1000 * 60 * 60 * 24);

        return daysLeft >= 0 && daysLeft <= 7;
    });

    document.getElementById("closing-count").textContent =
        String(closingSoon.length).padStart(2, "0");
}

// ==========================================
// FILTERS
// ==========================================

filters.forEach(button => {
    button.addEventListener("click", () => {
        filters.forEach(filter =>
            filter.classList.remove("active")
        );

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        displayOpportunities();
    });
});

// ==========================================
// SEARCH
// ==========================================

search.addEventListener("input", displayOpportunities);

// ==========================================
// OUTLOOK DASHBOARD CARD
// ==========================================

document.getElementById("outlook-card")
    .addEventListener("click", connectOutlook);

// ==========================================
// SIGN OUT
// ==========================================

document.getElementById("signout").addEventListener("click", () => {
    currentUser = null;
    savedItems = [];

    dashboard.hidden = true;
    authScreen.hidden = false;
});
