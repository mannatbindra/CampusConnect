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
let isPasswordRecovery = false;


/* ==========================================
   FORGOT PASSWORD UI
========================================== */

const forgotPasswordButton = document.createElement("button");

forgotPasswordButton.type = "button";
forgotPasswordButton.id = "forgot-password";
forgotPasswordButton.textContent = "Forgot password?";

forgotPasswordButton.style.cssText = `
    background: none;
    border: none;
    padding: 8px 0;
    cursor: pointer;
    text-decoration: underline;
    font: inherit;
    color: #ffffff;
`;

authForm.insertAdjacentElement("afterend", forgotPasswordButton);


const resetPanel = document.createElement("section");

resetPanel.id = "password-reset-panel";
resetPanel.hidden = true;

resetPanel.innerHTML = `
    <h2>Reset your password</h2>
    <p>Enter your new password below.</p>

    <form id="password-reset-form">

        <label for="new-password">New password</label>
        <input
            type="password"
            id="new-password"
            minlength="8"
            autocomplete="new-password"
            required
        >

        <label for="confirm-password">Confirm new password</label>
        <input
            type="password"
            id="confirm-password"
            minlength="8"
            autocomplete="new-password"
            required
        >

        <button type="submit" id="reset-password-submit">
            Update password
        </button>

    </form>

    <p id="reset-password-message" role="status"></p>
`;

forgotPasswordButton.insertAdjacentElement("afterend", resetPanel);

const resetForm = document.getElementById("password-reset-form");
const newPasswordInput = document.getElementById("new-password");
const confirmPasswordInput = document.getElementById("confirm-password");
const resetSubmit = document.getElementById("reset-password-submit");
const resetMessage = document.getElementById("reset-password-message");


function showPasswordRecovery() {

    isPasswordRecovery = true;

    dashboard.hidden = true;
    authScreen.hidden = false;

    authHeading.textContent = "Choose a new password.";
    authDescription.textContent =
        "Create a new password for your CampusConnect account.";

    authForm.hidden = true;
    forgotPasswordButton.hidden = true;
    resetPanel.hidden = false;

    authToggle.hidden = true;
    authSwitchText.hidden = true;

    authMessage.textContent = "";
    resetMessage.textContent = "";
}


function showLoginScreen() {

    isPasswordRecovery = false;

    resetPanel.hidden = true;
    authForm.hidden = false;
    forgotPasswordButton.hidden = false;

    authToggle.hidden = false;
    authSwitchText.hidden = false;

    authHeading.textContent = "Welcome back.";
    authDescription.textContent =
        "Sign in with your Plaksha email to access your dashboard.";

    authMessage.textContent = "";
    resetMessage.textContent = "";

    authForm.reset();
    resetForm.reset();
}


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
   DEADLINE REMINDERS
========================================== */

const deadlineReminders = document.createElement("section");

deadlineReminders.id = "deadline-reminders";
deadlineReminders.className = "deadline-reminders";

deadlineReminders.setAttribute(
    "aria-label",
    "Urgent opportunity deadline alerts"
);


// IMPORTANT:
// Put reminders at the VERY TOP of the Opportunities section.
// They appear before the heading, search, filters and opportunity cards.

const opportunitiesSection =
    document.getElementById("opportunities");

opportunitiesSection.insertAdjacentElement(
    "afterbegin",
    deadlineReminders
);


// Reminder styling

const deadlineAlertStyles = document.createElement("style");

deadlineAlertStyles.textContent = `

    #deadline-reminders {
        display: grid;
        gap: 12px;
        margin: 0 0 24px;
        width: 100%;
    }

    #deadline-reminders[hidden] {
        display: none;
    }

    .deadline-alert {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 17px 20px;
        border: 1px solid currentColor;
        border-left-width: 6px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.045);
        color: #f5f5f5;
        width: 100%;
        box-sizing: border-box;
    }

    .deadline-alert__copy {
        min-width: 0;
    }

    .deadline-alert__eyebrow {
        display: block;
        margin-bottom: 5px;
        font-size: 0.74rem;
        font-weight: 900;
        letter-spacing: 0.09em;
        text-transform: uppercase;
    }

    .deadline-alert__title {
        display: block;
        font-size: 1rem;
        font-weight: 800;
        line-height: 1.4;
        overflow-wrap: anywhere;
    }

    .deadline-alert__date {
        display: block;
        margin-top: 4px;
        font-size: 0.86rem;
        opacity: 0.9;
    }

    .deadline-alert__count {
        flex: 0 0 auto;
        padding: 9px 13px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 900;
        letter-spacing: 0.04em;
        text-align: center;
        white-space: nowrap;
    }

    /* 3 DAYS / 2 DAYS LEFT */

    .deadline-alert--soon {
        color: #ffd166;
        border-color: rgba(255, 209, 102, 0.75);
        background: rgba(255, 184, 54, 0.15);
    }

    .deadline-alert--soon .deadline-alert__title,
    .deadline-alert--soon .deadline-alert__date {
        color: #fff2cf;
    }

    .deadline-alert--soon .deadline-alert__count {
        color: #241a05;
        background: #ffd166;
    }

    /* 1 DAY LEFT / DUE TODAY */

    .deadline-alert--urgent {
        color: #ff7185;
        border-color: rgba(255, 91, 117, 0.9);
        background: rgba(255, 66, 97, 0.2);
        box-shadow: 0 0 0 1px rgba(255, 91, 117, 0.18);
    }

    .deadline-alert--urgent .deadline-alert__title,
    .deadline-alert--urgent .deadline-alert__date {
        color: #ffe3e8;
    }

    .deadline-alert--urgent .deadline-alert__title {
        font-weight: 950;
    }

    .deadline-alert--urgent .deadline-alert__eyebrow {
        font-weight: 950;
    }

    .deadline-alert--urgent .deadline-alert__count {
        color: #ffffff;
        background: #d93655;
    }

    @media (max-width: 520px) {

        .deadline-alert {
            align-items: flex-start;
            padding: 13px;
        }

        .deadline-alert__count {
            padding: 7px 9px;
            font-size: 0.7rem;
        }

    }

`;

document.head.appendChild(deadlineAlertStyles);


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
   DISPLAY DEADLINE REMINDERS
========================================== */

function displayDeadlineReminders() {

    const now = new Date();

    const today = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    const oneDay = 1000 * 60 * 60 * 24;


    // Find opportunities with 3 days or fewer remaining.

    const urgentOpportunities = getActiveOpportunities()

        .map(item => ({

            ...item,

            daysLeft: Math.round(
                (
                    new Date(item.deadlineDate + "T00:00:00") -
                    today
                ) / oneDay
            )

        }))

        .filter(item =>
            item.daysLeft >= 0 && item.daysLeft <= 3
        )

        .sort((a, b) =>
            getDeadline(a) - getDeadline(b)
        );


    deadlineReminders.replaceChildren();


    if (urgentOpportunities.length === 0) {

        deadlineReminders.hidden = true;
        return;

    }


    deadlineReminders.hidden = false;


    urgentOpportunities.forEach(item => {

        const urgent = item.daysLeft <= 1;

        const alert = document.createElement("article");

        alert.className = urgent
            ? "deadline-alert deadline-alert--urgent"
            : "deadline-alert deadline-alert--soon";

        alert.setAttribute(
            "role",
            urgent ? "alert" : "status"
        );


        const copy = document.createElement("div");

        copy.className = "deadline-alert__copy";


        const eyebrow = document.createElement("span");

        eyebrow.className = "deadline-alert__eyebrow";

        eyebrow.textContent = urgent
            ? "Urgent deadline"
            : "Deadline approaching";


        const title = document.createElement("strong");

        title.className = "deadline-alert__title";
        title.textContent = item.title;


        const date = document.createElement("span");

        date.className = "deadline-alert__date";

        date.textContent =
            "Apply by " + formatDeadline(item);


        const count = document.createElement("span");

        count.className = "deadline-alert__count";


        if (item.daysLeft === 0) {

            count.textContent = "DUE TODAY";

        } else if (item.daysLeft === 1) {

            count.textContent = "1 DAY LEFT";

        } else {

            count.textContent =
                `${item.daysLeft} DAYS LEFT`;

        }


        copy.append(eyebrow, title, date);

        alert.append(copy, count);

        deadlineReminders.appendChild(alert);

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

        console.error(
            "Could not read saved browser data:",
            error
        );

        return fallback;

    }

}


function setStorage(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.error(
            "Could not save browser data:",
            error
        );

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

        console.error(
            "Could not update the local favourites backup."
        );

    }

}


/* ==========================================
   CLOUD FAVOURITES
========================================== */

// Each browser migrates its existing local favourites
// once. Afterwards, Supabase is the main source of truth.

async function loadSavedItemsFromCloud(user) {

    const storageKey = `campusSaved_${user.id}`;

    const migrationKey =
        `campusSavedMigrated_${user.id}`;


    const localItems = getStorage(storageKey, []);

    const validLocalItems = Array.isArray(localItems)
        ? [...new Set(
            localItems.filter(id => typeof id === "string")
        )]
        : [];


    // Migrate this browser's existing favourites once.

    const alreadyMigrated =
        localStorage.getItem(migrationKey) === "true";


    if (!alreadyMigrated && validLocalItems.length > 0) {

        const rows = validLocalItems.map(id => ({

            user_id: user.id,
            opportunity_id: id

        }));


        const { error: migrationError } =
            await supabaseClient
                .from("saved_opportunities")
                .upsert(rows, {

                    onConflict: "user_id,opportunity_id",
                    ignoreDuplicates: true

                });


        if (migrationError) {

            throw migrationError;

        }

    }


    // Fetch the cloud favourites.

    const { data, error } =
        await supabaseClient
            .from("saved_opportunities")
            .select("opportunity_id")
            .eq("user_id", user.id);


    if (error) {

        throw error;

    }


    savedItems = data.map(row => row.opportunity_id);


    // Keep a local backup, but use cloud data as the source of truth.

    setStorage(storageKey, savedItems);


    // Mark migration complete only after successful cloud loading.

    localStorage.setItem(migrationKey, "true");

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


    forgotPasswordButton.hidden = isSignup;

    authMessage.textContent = "";

    authForm.reset();

});


/* ==========================================
   FORGOT PASSWORD - SEND RESET EMAIL
========================================== */

forgotPasswordButton.addEventListener("click", async () => {

    const email =
        authEmail.value.trim().toLowerCase();


    if (!/^[^@\s]+@plaksha\.edu\.in$/.test(email)) {

        authMessage.textContent =
            "Enter your Plaksha email address first.";

        authEmail.focus();

        return;

    }


    forgotPasswordButton.disabled = true;

    authMessage.textContent =
        "Sending password reset email...";


    try {

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo:
                        window.location.origin +
                        window.location.pathname
                }
            );


        if (error) throw error;


        authMessage.textContent =
            "If an account exists for this email, a password reset link has been sent. Please check your inbox.";


    } catch (error) {

        authMessage.textContent =
            error.message ||
            "Could not send the reset email.";

    } finally {

        forgotPasswordButton.disabled = false;

    }

});


/* ==========================================
   RESET PASSWORD FORM
========================================== */

resetForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const newPassword = newPasswordInput.value;

    const confirmPassword = confirmPasswordInput.value;


    if (newPassword.length < 8) {

        resetMessage.textContent =
            "Your password must have at least 8 characters.";

        return;

    }


    if (newPassword !== confirmPassword) {

        resetMessage.textContent =
            "The passwords do not match.";

        return;

    }


    resetSubmit.disabled = true;

    resetMessage.textContent =
        "Updating your password...";


    try {

        const { error } =
            await supabaseClient.auth.updateUser({

                password: newPassword

            });


        if (error) throw error;


        resetMessage.textContent =
            "Password updated successfully. Please sign in with your new password.";


        await supabaseClient.auth.signOut();

        showLoginScreen();


        authMessage.textContent =
            "Your password has been updated. You can now sign in.";


    } catch (error) {

        resetMessage.textContent =
            error.message ||
            "Could not update your password.";

    } finally {

        resetSubmit.disabled = false;

    }

});


/* ==========================================
   SIGN UP AND SIGN IN
========================================== */

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const email =
        authEmail.value.trim().toLowerCase();

    const password = authPassword.value;

    const name = authName.value.trim();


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
            error.message ||
            "Something went wrong. Please try again.";

    } finally {

        authSubmit.disabled = false;

    }

});


/* ==========================================
   SHOW DASHBOARD
========================================== */

async function showDashboard(user) {

    if (!user) return;

    if (isPasswordRecovery) return;


    if (
        dashboardUserId === user.id &&
        !dashboard.hidden
    ) {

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


    localStorage.setItem(
        visitKey,
        now.toISOString()
    );


    // Load favourites from Supabase.

    try {

        await loadSavedItemsFromCloud(user);

    } catch (error) {

        console.error(
            "Cloud favourites could not be loaded:",
            error
        );


        authMessage.textContent =
            "Your dashboard opened, but saved opportunities could not sync. Please check your connection and refresh.";


        // Fall back to this browser's local backup.

        const storedItems = getStorage(
            `campusSaved_${user.id}`,
            []
        );


        savedItems = Array.isArray(storedItems)
            ? storedItems.filter(id => typeof id === "string")
            : [];

    }


    // Render dashboard.

    displayDeadlineReminders();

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


/* ==========================================
   AUTHENTICATION STATE LISTENER
========================================== */

supabaseClient.auth.onAuthStateChange((event, session) => {

    if (event === "PASSWORD_RECOVERY") {

        showPasswordRecovery();

        return;

    }


    if (event === "SIGNED_IN" && session) {

        if (!isPasswordRecovery) {

            showDashboard(session.user);

        }

    }


    if (event === "SIGNED_OUT") {

        currentUser = null;

        dashboardUserId = null;

        savedItems = [];


        dashboard.hidden = true;

        authScreen.hidden = false;


        if (!isPasswordRecovery) {

            authForm.reset();

            authMessage.textContent = "";

        }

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

        toggleSaved(item.id, saveButton);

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


    // Refresh reminders whenever opportunities are rendered.

    displayDeadlineReminders();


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

async function toggleSaved(id, button) {

    if (!currentUser) return;


    const wasSaved = savedItems.includes(id);


    // Prevent repeated clicks while the cloud request is running.

    if (button) {

        button.disabled = true;

    }


    // Update the screen immediately.

    if (wasSaved) {

        savedItems = savedItems.filter(
            savedId => savedId !== id
        );

    } else {

        savedItems.push(id);

    }


    displayOpportunities();

    displaySaved();

    updateStats();


    try {

        if (wasSaved) {

            const { error } =
                await supabaseClient
                    .from("saved_opportunities")
                    .delete()
                    .eq("user_id", currentUser.id)
                    .eq("opportunity_id", id);


            if (error) throw error;

        } else {

            const { error } =
                await supabaseClient
                    .from("saved_opportunities")
                    .upsert(

                        {
                            user_id: currentUser.id,
                            opportunity_id: id
                        },

                        {
                            onConflict: "user_id,opportunity_id",
                            ignoreDuplicates: true
                        }

                    );


            if (error) throw error;

        }


        saveCurrentItems();

    } catch (error) {

        console.error(
            "Could not update cloud favourites:",
            error
        );


        // Restore the previous state if the cloud update failed.

        if (wasSaved) {

            savedItems.push(id);

        } else {

            savedItems = savedItems.filter(
                savedId => savedId !== id
            );

        }


        displayOpportunities();

        displaySaved();

        updateStats();


        alert(
            "Your saved opportunities could not be updated. Please check your internet connection and try again."
        );

    }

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

            toggleSaved(item.id, removeButton);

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

    const today = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    const oneDay = 1000 * 60 * 60 * 24;


    const closingSoon =
        activeOpportunities.filter(item => {

            const deadlineDay =
                new Date(item.deadlineDate + "T00:00:00");


            const daysLeft =
                Math.round(
                    (deadlineDay - today) / oneDay
                );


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
