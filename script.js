
/* ==========================================
   CAMPUSCONNECT - SUPABASE CONFIGURATION
========================================== */

const SUPABASE_URL = "https://lmiyxcsnqoqrerxxwhyk.supabase.co";

const SUPABASE_KEY = "sb_publishable_fLGHbSzKAal1rZlGR5SMYg_JazMsTrZ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* ==========================================
   AUTHENTICATION ELEMENTS
========================================== */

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

const signoutButton = document.getElementById("signout");

let isSignup = false;
let currentUser = null;
let selectedCategory = "All";
let savedItems = [];
let dashboardUserId = null;


/* ==========================================
   OPPORTUNITIES
========================================== */

// Sample opportunities.
// These are demonstration entries, not live university announcements.

const opportunities = [
    {
        id: "young-school",
        title: "Young School Programme",
        category: "Workshop",
        description:
            "Explore learning opportunities and interact with students and mentors.",
        deadline: "22 December 2026",
        deadlineDate: "2026-12-22"
    },
    {
        id: "hackathon",
        title: "Inter-University Hackathon",
        category: "Competition",
        description:
            "Collaborate with a team and develop an innovative solution.",
        deadline: "28 December 2026",
        deadlineDate: "2026-12-28"
    },
    {
        id: "spotlight",
        title: "Spotlight Club Recruitment",
        category: "Club",
        description:
            "Discover theatre, acting and performance opportunities.",
        deadline: "30 December 2026",
        deadlineDate: "2026-12-30"
    },
    {
        id: "ai-workshop",
        title: "AI and Technology Workshop",
        category: "Workshop",
        description:
            "Learn about new developments in artificial intelligence.",
        deadline: "24 December 2026",
        deadlineDate: "2026-12-24"
    }
];


/* ==========================================
   PAGE ELEMENTS
========================================== */

const opportunityList =
    document.getElementById("opportunity-list");

const search =
    document.getElementById("search");

const filters =
    document.querySelectorAll(".filter");

const savedList =
    document.getElementById("saved-list");


/* ==========================================
   DATE HELPERS
========================================== */

function getDeadline(item) {
    const [year, month, day] =
        item.deadlineDate.split("-").map(Number);

    return new Date(year, month - 1, day, 23, 59, 59);
}


function getActiveOpportunities() {
    const now = new Date();

    return opportunities.filter(item =>
        getDeadline(item) >= now
    );
}


function formatDeadline(item) {
    return getDeadline(item).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


/* ==========================================
   LOCAL STORAGE HELPERS
========================================== */

function getStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        return value ? JSON.parse(value) : fallback;

    } catch (error) {
        console.error("Could not read saved browser data:", error);
        return fallback;
    }
}


function setStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;

    } catch (error) {
        console.error("Could not save browser data:", error);
        return false;
    }
}


function getSavedStorageKey() {
    return currentUser
        ? `campusSaved_${currentUser.id}`
        : null;
}


function saveCurrentItems() {
    const key = getSavedStorageKey();

    if (!key) return;

    if (!setStorage(key, savedItems)) {
        alert("Your saved items could not be stored in this browser.");
    }
}


/* ==========================================
   AUTHENTICATION MODE SWITCH
========================================== */

authToggle.addEventListener("click", () => {

    isSignup = !isSignup;

    authName.hidden = !isSignup;
    nameLabel.hidden = !isSignup;

    authHeading.textContent = isSignup
        ? "Create your account."
        : "Welcome back.";

    authDescription.textContent = isSignup
        ? "Join CampusConnect with your Plaksha email."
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

    authPassword.setAttribute(
        "autocomplete",
        isSignup ? "new-password" : "current-password"
    );

    authMessage.textContent = "";

    authForm.reset();
});


/* ==========================================
   SIGN UP AND SIGN IN
========================================== */

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;
    const name = authName.value.trim();

    // Basic client-side email check.
    // This is not a substitute for server-side restrictions.

    if (!/^[^@\s]+@plaksha\.edu\.in$/.test(email)) {
        authMessage.textContent =
            "Please use your @plaksha.edu.in email address.";
        return;
    }

    if (password.length < 8) {
        authMessage.textContent =
            "Your password must have at least 8 characters.";
        return;
    }

    if (isSignup && !name) {
        authMessage.textContent =
            "Please enter your full name.";
        return;
    }

    authSubmit.disabled = true;
    authMessage.textContent = "Please wait...";

    try {

        if (isSignup) {

            const { data, error } =
                await supabaseClient.auth.signUp({
                    email: email,
                    password: password,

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

                isSignup = false;

            } else {

                authMessage.textContent =
                    "Account created! Please check your Plaksha inbox and verify your email before signing in.";
            }

        } else {

            const { error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) throw error;

            authMessage.textContent = "Signing in...";

        }

    } catch (error) {

        authMessage.textContent =
            error.message || "Something went wrong. Please try again.";

    } finally {

        authSubmit.disabled = false;

    }

});


/* ==========================================
   SHOW DASHBOARD
========================================== */

async function showDashboard(user) {

    if (!user) return;

    // Avoid loading the same user's dashboard repeatedly.

    if (dashboardUserId === user.id && !dashboard.hidden) {
        return;
    }

    currentUser = user;
    dashboardUserId = user.id;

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


    // Today's date

    document.getElementById("today-date").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });


    // Last visit

    const visitKey = `campusLastVisit_${user.id}`;

    const previousVisit =
        localStorage.getItem(visitKey);

    const lastVisitElement =
        document.getElementById("last-visit");

    if (previousVisit) {

        lastVisitElement.textContent =
            "Last visit: " +
            new Date(previousVisit).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit"
            });

    } else {

        lastVisitElement.textContent = "First visit!";

    }

    localStorage.setItem(visitKey, now.toISOString());


    // Load saved opportunities for this student

    const storedItems = getStorage(
        `campusSaved_${user.id}`,
        []
    );

    savedItems = Array.isArray(storedItems)
        ? storedItems.filter(id => typeof id === "string")
        : [];


    // Render dashboard

    displayOpportunities();
    displaySaved();
    updateStats();

}


/* ==========================================
   CHECK EXISTING SESSION
========================================== */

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


// Listen for login and logout changes.

supabaseClient.auth.onAuthStateChange((event, session) => {

    if (event === "SIGNED_IN" && session) {

        showDashboard(session.user);

    }

    if (event === "SIGNED_OUT") {

        currentUser = null;
        dashboardUserId = null;
        savedItems = [];

        dashboard.hidden = true;
        authScreen.hidden = false;

        authForm.reset();

        authMessage.textContent = "";

    }

});


/* ==========================================
   CREATE OPPORTUNITY CARD
========================================== */

function createOpportunityCard(item) {

    const card = document.createElement("article");

    card.className = "card";

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = item.category;

    const title = document.createElement("h3");
    title.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description;

    const deadline = document.createElement("p");
    deadline.className = "deadline";
    deadline.textContent =
        "Deadline: " + formatDeadline(item);

    const saveButton = document.createElement("button");
    saveButton.className = "save-btn";

    const isSaved = savedItems.includes(item.id);

    saveButton.textContent = isSaved
        ? "✓ Saved"
        : "☆ Save opportunity";

    saveButton.setAttribute(
        "aria-pressed",
        String(isSaved)
    );

    saveButton.addEventListener("click", () => {

        toggleSaved(item.id);

    });

    card.appendChild(category);
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(deadline);
    card.appendChild(saveButton);

    return card;

}


/* ==========================================
   DISPLAY OPPORTUNITIES
========================================== */

function displayOpportunities() {

    if (!currentUser) return;

    const searchText =
        search.value.trim().toLowerCase();

    const filtered =
        getActiveOpportunities().filter(item => {

            const matchesCategory =
                selectedCategory === "All" ||
                item.category === selectedCategory;

            const matchesSearch =
                item.title.toLowerCase().includes(searchText) ||
                item.description.toLowerCase().includes(searchText) ||
                item.category.toLowerCase().includes(searchText);

            return matchesCategory && matchesSearch;

        });


    opportunityList.replaceChildren();

    if (filtered.length === 0) {

        const message = document.createElement("p");

        message.className = "no-results";

        message.textContent =
            "No active opportunities found. Try another search or category.";

        opportunityList.appendChild(message);

        return;

    }


    filtered.forEach(item => {

        const card = createOpportunityCard(item);

        opportunityList.appendChild(card);

    });

}


/* ==========================================
   SAVE / UNSAVE OPPORTUNITIES
========================================== */

function toggleSaved(id) {

    if (!currentUser) return;

    if (savedItems.includes(id)) {

        savedItems = savedItems.filter(
            savedId => savedId !== id
        );

    } else {

        savedItems.push(id);

    }

    saveCurrentItems();

    displayOpportunities();
    displaySaved();
    updateStats();

}


/* ==========================================
   DISPLAY SAVED OPPORTUNITIES
========================================== */

function displaySaved() {

    if (!currentUser) return;

    const savedOpportunities =
        getActiveOpportunities().filter(item =>
            savedItems.includes(item.id)
        );

    savedList.replaceChildren();


    if (savedOpportunities.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "You haven't saved anything yet.";

        savedList.appendChild(message);

        return;

    }


    savedOpportunities.forEach(item => {

        const savedItem = document.createElement("div");
        savedItem.className = "saved-item";

        const title = document.createElement("strong");
        title.textContent = item.title;

        const details = document.createElement("p");

        details.textContent =
            `${item.category} · Deadline: ${formatDeadline(item)}`;

        const removeButton = document.createElement("button");

        removeButton.className = "save-btn";
        removeButton.textContent = "Remove from saved";

        removeButton.addEventListener("click", () => {
            toggleSaved(item.id);
        });

        savedItem.appendChild(title);
        savedItem.appendChild(details);
        savedItem.appendChild(removeButton);

        savedList.appendChild(savedItem);

    });

}


/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function updateStats() {

    if (!currentUser) return;

    const activeOpportunities =
        getActiveOpportunities();

    document.getElementById("total-count").textContent =
        String(activeOpportunities.length).padStart(2, "0");


    const activeSaved =
        activeOpportunities.filter(item =>
            savedItems.includes(item.id)
        );

    document.getElementById("saved-count").textContent =
        String(activeSaved.length).padStart(2, "0");


    const now = new Date();

    const closingSoon =
        activeOpportunities.filter(item => {

            const daysLeft =
                (getDeadline(item) - now) /
                (1000 * 60 * 60 * 24);

            return daysLeft >= 0 && daysLeft <= 7;

        });

    document.getElementById("closing-count").textContent =
        String(closingSoon.length).padStart(2, "0");

}


/* ==========================================
   CATEGORY FILTERS
========================================== */

filters.forEach(button => {

    button.addEventListener("click", () => {

        filters.forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory =
            button.dataset.category;

        displayOpportunities();

    });

});


/* ==========================================
   SEARCH
========================================== */

search.addEventListener("input", () => {

    displayOpportunities();

});


/* ==========================================
   OUTLOOK CONNECTION
   PENDING UNIVERSITY APPROVAL
========================================== */

function connectOutlook() {

    alert(
        "Outlook integration is not active yet.\n\n" +
        "CampusConnect is awaiting Microsoft app registration " +
        "and university approval. Your mailbox is not being accessed."
    );

}


document.getElementById("connect-outlook-header")
    .addEventListener("click", connectOutlook);


document.getElementById("outlook-card")
    .addEventListener("click", connectOutlook);


/* ==========================================
   SIGN OUT
========================================== */

signoutButton.addEventListener("click", async () => {

    signoutButton.disabled = true;

    try {

        const { error } =
            await supabaseClient.auth.signOut();

        if (error) throw error;

    } catch (error) {

        alert("Could not sign out: " + error.message);

    } finally {

        signoutButton.disabled = false;

    }

});


/* ==========================================
   START APPLICATION
========================================== */

initialiseAuth();
