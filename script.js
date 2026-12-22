
// ==========================================
// CAMPUSCONNECT - SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://lmiyxcsnqoqrerxxwhyk.supabase.co";
const SUPABASE_KEY = "sb_publishable_fLGHbSzKAal1rZlGR5SMYg_JazMsTrZ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ==========================================
// AUTHENTICATION ELEMENTS
// ==========================================

const authScreen = document.getElementById("auth-screen");
const dashboard = document.getElementById("dashboard-shell");
const authForm = document.getElementById("auth-form");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authHeading = document.getElementById("auth-heading");
const authDescription = document.getElementById("auth-description");
const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");
const authToggle = document.getElementById("auth-toggle");
const authSwitchText = document.getElementById("auth-switch-text");
const nameLabel = document.getElementById("name-label");

let isSignup = false;
let currentUser = null;

// ==========================================
// OPPORTUNITIES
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

const list = document.getElementById("opportunity-list");
const search = document.getElementById("search");
const filters = document.querySelectorAll(".filter");

let selectedCategory = "All";
let savedItems = [];

// ==========================================
// DATE HELPERS
// ==========================================

function getDeadline(item) {
    return new Date(item.deadlineDate + "T23:59:59");
}

function getActiveOpportunities() {
    const now = new Date();

    return opportunities.filter(item =>
        getDeadline(item) >= now
    );
}

// ==========================================
// LOGIN / SIGNUP SWITCH
// ==========================================

authToggle.addEventListener("click", () => {
    isSignup = !isSignup;

    authName.hidden = !isSignup;
    nameLabel.hidden = !isSignup;

    authHeading.textContent = isSignup
        ? "Create your account."
        : "Welcome back.";

    authDescription.textContent = isSignup
        ? "Join CampusConnect with your verified Plaksha email."
        : "Sign in with your Plaksha email to access your dashboard.";

    authSubmit.textContent = isSignup
        ? "Create account"
        : "Sign in";

    authSwitchText.textContent = isSignup
        ? "Already have an account?"
        : "New to CampusConnect?";

    authToggle.textContent = isSignup
        ? "Sign in"
        : "Create account";

    authMessage.textContent = "";
    authForm.reset();
});

// ==========================================
// SIGN UP AND SIGN IN
// ==========================================

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;
    const name = authName.value.trim();

    if (!/^[^@\s]+@plaksha\.edu\.in$/.test(email)) {
        authMessage.textContent =
            "Please use a valid @plaksha.edu.in email address.";
        return;
    }

    if (password.length < 8) {
        authMessage.textContent =
            "Your password must have at least 8 characters.";
        return;
    }

    if (isSignup && !name) {
        authMessage.textContent = "Please enter your full name.";
        return;
    }

    authSubmit.disabled = true;
    authMessage.textContent = "Please wait...";

    try {
        if (isSignup) {
            const { data, error } =
                await supabaseClient.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: name
                        },
                        emailRedirectTo:
                            window.location.origin +
                            window.location.pathname
                    }
                });

            if (error) throw error;

            if (data.session) {
                authMessage.textContent =
                    "Account created successfully!";
            } else {
                authMessage.textContent =
                    "Account created! Check your Plaksha inbox for verification, then sign in.";
            }
        } else {
            const { error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;
        }
    } catch (error) {
        authMessage.textContent = error.message;
    } finally {
        authSubmit.disabled = false;
    }
});

// ==========================================
// SHOW STUDENT DASHBOARD
// ==========================================

async function showDashboard(user) {
    currentUser = user;

    authScreen.hidden = true;
    dashboard.hidden = false;

    const name =
        user.user_metadata?.full_name ||
        user.email.split("@")[0];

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

    const lastVisitElement =
        document.getElementById("last-visit");

    lastVisitElement.textContent = previousVisit
        ? "Last visit: " +
          new Date(previousVisit).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              hour: "numeric",
              minute: "2-digit"
          })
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
// CHECK EXISTING LOGIN SESSION
// ==========================================

async function initialiseAuth() {
    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    if (data.session) {
        await showDashboard(data.session.user);
    } else {
        dashboard.hidden = true;
        authScreen.hidden = false;
    }
}

supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session) {
        showDashboard(session.user);
    }

    if (event === "SIGNED_OUT") {
        currentUser = null;
        savedItems = [];
        dashboard.hidden = true;
        authScreen.hidden = false;
    }
});

initialiseAuth();

// ==========================================
// SAVE OPPORTUNITIES PER STUDENT
// ==========================================

function saveCurrentItems() {
    if (!currentUser) return;

    localStorage.setItem(
        `campusSaved_${currentUser.id}`,
        JSON.stringify(savedItems)
    );
}

// ==========================================
// DISPLAY ACTIVE OPPORTUNITIES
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
    const activeOpportunities = getActiveOpportunities();

    document.getElementById("total-count").textContent =
        String(activeOpportunities.length).padStart(2, "0");

    const activeSaved = activeOpportunities.filter(item =>
        savedItems.includes(item.title)
    );

    document.getElementById("saved-count").textContent =
        String(activeSaved.length).padStart(2, "0");

    const now = new Date();

    const closingSoon = activeOpportunities.filter(item => {
        const daysLeft =
            (getDeadline(item) - now) / (1000 * 60 * 60 * 24);

        return daysLeft >= 0 && daysLeft <= 7;
    });

    document.getElementById("closing-count").textContent =
        String(closingSoon.length).padStart(2, "0");
}

// ==========================================
// FILTERS AND SEARCH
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

search.addEventListener("input", displayOpportunities);

// ==========================================
// OUTLOOK CONNECTION - PENDING APPROVAL
// ==========================================

function connectOutlook() {
    alert(
        "Microsoft Outlook integration is awaiting app registration and university approval."
    );
}

document.getElementById("connect-outlook")
    .addEventListener("click", connectOutlook);

document.getElementById("outlook-card")
    .addEventListener("click", connectOutlook);

// ==========================================
// SIGN OUT
// ==========================================

document.getElementById("signout").addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    }
});
