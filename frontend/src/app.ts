const root = document.getElementById("app");
let splashTimer: number | undefined;

function renderSplashScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="splash" aria-label="medical-app opening screen">
            <div class="brand">
                <img
                    class="logo"
                    src="/assets/logo.png"
                    alt="Medical cross logo"
                >
                <h1>medical-app</h1>
                <p>Dermatology Center</p>
            </div>
            <button class="splash-skip" type="button" id="continue-button">
                Continue
            </button>
        </main>
    `;

    document.getElementById("continue-button")?.addEventListener(
        "click",
        openWelcomeScreen
    );

    splashTimer = window.setTimeout(openWelcomeScreen, 1800);
}

function openWelcomeScreen(): void {
    window.clearTimeout(splashTimer);
    window.location.hash = "welcome";
    renderWelcomeScreen();
}

function renderWelcomeScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="welcome" aria-labelledby="welcome-title">
            <div class="welcome-brand brand">
                <img
                    class="logo"
                    src="/assets/logo.png"
                    alt="Medical cross logo"
                >
                <h1 id="welcome-title">medical-app</h1>
                <p>Dermatology Center</p>
            </div>

            <section class="welcome-actions" aria-label="Get started">
                <p class="welcome-description">
                    Find dermatology specialists and plan your next appointment
                    in our educational demo.
                </p>
                <button class="primary-button" id="login-button" type="button">
                    Log In
                </button>
                <button class="secondary-button" id="register-button" type="button">
                    Sign Up
                </button>
                <p class="stage-message" id="stage-message" role="status" aria-live="polite"></p>
            </section>
        </main>
    `;

    document.getElementById("login-button")?.addEventListener("click", () => {
        window.location.hash = "login";
    });

    document.getElementById("register-button")?.addEventListener("click", () => {
        window.location.hash = "register";
    });
}

function showStageMessage(message: string): void {
    const messageElement = document.getElementById("stage-message");

    if (messageElement) {
        messageElement.textContent = message;
    }
}

function renderLoginScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="auth-screen" aria-labelledby="login-title">
            <header class="auth-header">
                <a class="back-link" href="#welcome" aria-label="Go back">‹</a>
                <h1 id="login-title">Log In</h1>
            </header>

            <section class="auth-intro">
                <h2>Welcome</h2>
                <p>Sign in to manage your appointments and favorite doctors.</p>
                <p class="demo-notice">Educational demo. Use fictional information and a unique demo password.</p>
            </section>

            <form class="auth-form" id="login-form">
                <label for="login-identifier">Email or Mobile Number</label>
                <input id="login-identifier" type="text" autocomplete="off"
                    placeholder="example@example.com" required>

                <label for="login-password">Password</label>
                <div class="password-field">
                    <input id="login-password" type="password" autocomplete="off"
                        placeholder="Enter demo password" minlength="8" maxlength="128" required>
                    <button id="toggle-password" type="button"
                        aria-controls="login-password" aria-pressed="false">Show</button>
                </div>

                <button class="text-button forgot-password" id="forgot-password"
                    type="button">Forgot Password?</button>
                <button class="primary-button" type="submit">Log In</button>
                <p class="stage-message" id="stage-message" role="status"></p>
            </form>

            <p class="auth-footer">
                Don't have an account?
                <button class="text-button" id="register-link" type="button">Sign Up</button>
            </p>
        </main>
    `;

    const password = document.getElementById("login-password") as HTMLInputElement;
    const toggle = document.getElementById("toggle-password") as HTMLButtonElement;

    toggle.addEventListener("click", () => {
        const visible = password.type === "password";
        password.type = visible ? "text" : "password";
        toggle.textContent = visible ? "Hide" : "Show";
        toggle.setAttribute("aria-pressed", String(visible));
    });

    document.getElementById("login-form")?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const identifier = document.getElementById("login-identifier") as HTMLInputElement;
        const submit = (event.currentTarget as HTMLFormElement).querySelector<HTMLButtonElement>('button[type="submit"]');
        if (submit) submit.disabled = true;
        try {
            await apiRequest("/api/login", "POST", {
                identifier: identifier.value,
                password: password.value,
            });
            window.location.hash = "home";
        } catch (error) {
            showStageMessage(error instanceof Error ? error.message : "Unable to sign in.");
        } finally {
            password.value = "";
            if (submit) submit.disabled = false;
        }
    });

    document.getElementById("forgot-password")?.addEventListener("click", () => {
        showStageMessage("Email password recovery is not available in this educational demo.");
    });

    document.getElementById("register-link")?.addEventListener("click", () => {
        window.location.hash = "register";
    });
}

function renderRegisterScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="auth-screen register-screen" aria-labelledby="register-title">
            <header class="auth-header">
                <a class="back-link" href="#welcome" aria-label="Go back">‹</a>
                <h1 id="register-title">New Account</h1>
            </header>

            <p class="demo-notice register-notice">
                Educational demo. Use fictional information only.
            </p>

            <form class="auth-form register-form" id="register-form">
                <label for="register-name">Full name</label>
                <input id="register-name" name="name" type="text"
                    placeholder="Jane Doe" minlength="2" maxlength="100"
                    autocomplete="off" required>

                <label for="register-password">Password</label>
                <div class="password-field">
                    <input id="register-password" name="password" type="password"
                        placeholder="At least 8 characters" minlength="8"
                        maxlength="128" autocomplete="new-password" required>
                    <button id="register-toggle-password" type="button"
                        aria-controls="register-password" aria-pressed="false">Show</button>
                </div>

                <label for="register-email">Email</label>
                <input id="register-email" name="email" type="email"
                    placeholder="jane@example.com" maxlength="254"
                    autocomplete="off" required>

                <label for="register-phone">Mobile Number</label>
                <input id="register-phone" name="phone" type="tel"
                    placeholder="+1 202 555 0100" maxlength="25"
                    autocomplete="off" inputmode="tel" required>

                <label for="register-birth">Date Of Birth</label>
                <input id="register-birth" name="birth_date" type="date"
                    autocomplete="off" required>

                <p class="register-disclaimer">
                    Your fictional demo account is stored in the project database.
                    Do not enter real personal or medical information.
                </p>

                <button class="primary-button" type="submit">Sign Up</button>
                <p class="stage-message" id="stage-message" role="status"
                    aria-live="polite"></p>
            </form>

            <p class="auth-footer">
                Already have an account?
                <a class="text-link" href="#login">Log In</a>
            </p>
        </main>
    `;

    const form = document.getElementById("register-form") as HTMLFormElement;
    const name = document.getElementById("register-name") as HTMLInputElement;
    const password = document.getElementById("register-password") as HTMLInputElement;
    const phone = document.getElementById("register-phone") as HTMLInputElement;
    const birthDate = document.getElementById("register-birth") as HTMLInputElement;
    const toggle = document.getElementById("register-toggle-password") as HTMLButtonElement;

    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
    birthDate.max = localDate.toISOString().slice(0, 10);

    toggle.addEventListener("click", () => {
        const visible = password.type === "password";
        password.type = visible ? "text" : "password";
        toggle.textContent = visible ? "Hide" : "Show";
        toggle.setAttribute("aria-pressed", String(visible));
    });

    form.addEventListener("input", () => {
        name.setCustomValidity("");
        phone.setCustomValidity("");
        birthDate.setCustomValidity("");
        showStageMessage("");
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (name.value.trim().length < 2) {
            name.setCustomValidity("Enter at least two characters.");
            name.reportValidity();
            return;
        }

        const phoneDigits = phone.value.replace(/\D/g, "");
        if (!/^\+?[\d\s().-]+$/.test(phone.value) ||
            phoneDigits.length < 7 || phoneDigits.length > 15) {
            phone.setCustomValidity("Enter a valid demo phone number.");
            phone.reportValidity();
            return;
        }

        if (birthDate.value > birthDate.max) {
            birthDate.setCustomValidity("Date of birth cannot be in the future.");
            birthDate.reportValidity();
            return;
        }

        const email = document.getElementById("register-email") as HTMLInputElement;
        const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
        if (submit) submit.disabled = true;
        try {
            await apiRequest("/api/register", "POST", {
                name: name.value.trim(),
                email: email.value.trim(),
                password: password.value,
                phone: phone.value,
                birth: birthDate.value,
            });
            form.reset();
            window.location.hash = "home";
        } catch (error) {
            showStageMessage(error instanceof Error ? error.message : "Unable to create account.");
        } finally {
            password.value = "";
            password.type = "password";
            toggle.textContent = "Show";
            toggle.setAttribute("aria-pressed", "false");
            if (submit) submit.disabled = false;
        }
    });
}

async function apiRequest(path: string, method = "GET", body?: object): Promise<any> {
    let response: Response;
    try {
        response = await fetch(path, {
            method,
            credentials: "same-origin",
            headers: body ? { "Content-Type": "application/json" } : {},
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Cannot connect to the server. Check that FastAPI is running.");
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(typeof data.detail === "string" ? data.detail : "Request failed. Check the entered values.");
    }
    return data;
}

interface DemoAccount {
    id: string;
    name: string;
    email: string;
    phone: string;
    birth: string;
    notifications: number;
}

function accountHeader(title: string, back = "#account"): string {
    return `<header class="catalog-header"><a class="back-link" href="${back}" aria-label="Go back">‹</a><h1>${title}</h1><span></span></header>`;
}

function accountNavigation(): string {
    return `<nav class="home-nav" aria-label="Main navigation">
        <a href="#home">${homeIcon("home")}<span>Home</span></a>
        <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
        <a href="#account" class="active" aria-current="page">${homeIcon("user")}<span>Profile</span></a>
        <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
    </nav>`;
}

function accountMenuItem(label: string, icon: string, href: string): string {
    return `<a class="account-menu-item" href="${href}"><span class="account-menu-icon">${homeIcon(icon)}</span><span>${label}</span><span aria-hidden="true">›</span></a>`;
}

function accountText(id: string, value: string): void {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

async function loadAccount(route: string): Promise<DemoAccount | null> {
    try {
        const user = await apiRequest("/api/me");
        return window.location.hash === route ? user : null;
    } catch (error) {
        if (window.location.hash === route) {
            if (error instanceof Error && error.message === "Please log in.") {
                window.location.hash = "login";
            } else {
                accountText("account-feedback", error instanceof Error ? error.message : "Unable to load account.");
            }
        }
        return null;
    }
}

async function renderAccountScreen(): Promise<void> {
    if (!root) return;
    const route = "#account";
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("My Profile", "#home")}
        <section class="account-identity">
            <div class="account-avatar" id="account-avatar">${homeIcon("user")}</div>
            <h2 id="account-name">Loading...</h2>
            <p id="account-email"></p>
        </section>
        <section class="account-menu" aria-label="Profile menu">
            ${accountMenuItem("Profile", "user", "#edit-profile")}
            ${accountMenuItem("Favorite", "heart", "#favorites")}
            ${accountMenuItem("Payment Method", "wallet", "#payment")}
            ${accountMenuItem("Privacy Policy", "shield", "#privacy")}
            ${accountMenuItem("Settings", "settings", "#settings")}
            ${accountMenuItem("Help", "help", "#help")}
            <button type="button" class="account-menu-item" id="logout-button"><span class="account-menu-icon">${homeIcon("logout")}</span><span>Logout</span><span>›</span></button>
        </section>
        <p class="account-feedback" id="account-feedback" role="status"></p>
        <dialog class="account-dialog" id="logout-dialog">
            <h2>Logout</h2><p>Are you sure you want to log out?</p>
            <div class="account-dialog-actions"><button class="secondary-button" id="keep-session">Cancel</button><button class="primary-button" id="confirm-logout">Yes, Logout</button></div>
            <p class="account-feedback" id="logout-feedback" role="status"></p>
        </dialog>
        ${accountNavigation()}
    </main>`;
    const user = await loadAccount(route);
    if (!user) return;
    accountText("account-avatar", user.name.trim().charAt(0).toUpperCase());
    accountText("account-name", user.name);
    accountText("account-email", user.email);
    const dialog = document.getElementById("logout-dialog") as HTMLDialogElement;
    document.getElementById("logout-button")?.addEventListener("click", () => dialog.showModal());
    document.getElementById("keep-session")?.addEventListener("click", () => dialog.close());
    const confirm = document.getElementById("confirm-logout") as HTMLButtonElement;
    confirm.addEventListener("click", async () => {
        confirm.disabled = true;
        try {
            await apiRequest("/api/logout", "POST");
            window.location.hash = "welcome";
        } catch (error) {
            accountText("logout-feedback", error instanceof Error ? error.message : "Logout failed.");
            confirm.disabled = false;
        }
    });
}

async function renderPrivacyScreen(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Privacy Policy")}
        <article class="account-copy"><h2>Educational demonstration</h2>
        <p>medical-app is a student project, not a clinic, medical service or payment provider.</p>
        <h2>Demo data</h2><p>The project stores demo account details, bookings, favorites, reviews and messages in its database. Use fictional information only. Never enter real medical, identity or bank details.</p>
        <h2>Access</h2><p>Account records are linked to the signed-in user. Passwords are hashed and session cookies are used for authentication. This prototype is not intended for production use.</p>
        <h2>Medical information</h2><p>All doctors and chat replies are fictional. No diagnoses, treatment or real appointments are provided.</p></article>
        <p class="account-feedback" id="account-feedback" role="status"></p>
        ${accountNavigation()}
    </main>`;
    await loadAccount("#privacy");
}

interface HomeDoctor {
    id: string;
    experience: number;
    focus: string;
    name: string;
    specialty: string;
    gender: "Male" | "Female";
    avatar: string;
    rating: string;
}

const homeDoctors: HomeDoctor[] = [
    {
        id: "olivia",
        experience: 20,
        focus: "Skin care and the relationship between hormones and skin.",
        name: "Dr. Olivia Turner, M.D.",
        specialty: "Dermato-Endocrinology",
        gender: "Female",
        avatar: "olivia.webp",
        rating: "5.0",
    },
    {
        id: "alex",
        experience: 15,
        focus: "Genetics and research into inherited skin conditions.",
        name: "Dr. Alexander Bennett, Ph.D.",
        specialty: "Dermato-Genetics",
        gender: "Male",
        avatar: "alex.webp",
        rating: "4.5",
    },
    {
        id: "sophia",
        experience: 12,
        focus: "Cosmetic dermatology and skin-related biomaterials research.",
        name: "Dr. Sophia Martinez, Ph.D.",
        specialty: "Cosmetic Bioengineering",
        gender: "Female",
        avatar: "sophia.webp",
        rating: "5.0",
    },
    {
        id: "michael",
        experience: 18,
        focus: "Sun-related skin changes and preventive skin care.",
        name: "Dr. Michael Davidson, M.D.",
        specialty: "Solar Dermatology",
        gender: "Male",
        avatar: "michael.webp",
        rating: "4.8",
    },
];

const homeIcons: Record<string, string> = {
    home: '<path d="m3 10 9-7 9 7v10H3z M9 20v-7h6v7"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2m3 0h2m3 0h2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
    doctor: '<path d="M4 3v6a5 5 0 0 0 10 0V3M4 3h3m4 0h3M9 14v3a4 4 0 0 0 8 0v-3"/><circle cx="17" cy="11" r="3"/>',
    wallet: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-5 4h2"/>',
    shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/><path d="m9 12 2 2 4-4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>',
    logout: '<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h13"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
};

function homeIcon(name: string): string {
    return `<svg class="home-icon" viewBox="0 0 24 24" aria-hidden="true">${homeIcons[name]}</svg>`;
}

function homeDate(offset: number): Date {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date;
}

function renderHomeDoctors(query = ""): void {
    const list = document.getElementById("home-doctors");
    if (!list) {
        return;
    }

    const search = query.trim().toLowerCase();
    const filtered = homeDoctors.filter((doctor) => {
        const description = `${doctor.name} ${doctor.specialty} ${doctor.gender}`;
        return description.toLowerCase().includes(search);
    });

    list.innerHTML = filtered.map((doctor) => `
        <article class="home-doctor-card">
            <img class="home-portrait" src="/assets/${doctor.avatar}"
                alt="${doctor.gender} doctor avatar">
            <div class="home-doctor-content">
                <div class="home-doctor-name">
                    <a class="home-doctor-link" href="#doctor/${doctor.id}"><strong>${doctor.name}</strong></a>
                    <span>${doctor.specialty}</span>
                </div>
                <div class="home-doctor-meta">
                    <span>★ ${doctor.rating}</span>
                    <span>${doctor.gender}</span>
                    <a class="home-doctor-info-link" href="#doctor/${doctor.id}">Info</a>
                    ${favoriteButton(doctor.id)}
                </div>
            </div>
        </article>
    `).join("");

    if (filtered.length === 0) {
        list.innerHTML = '<p class="home-empty">No doctors match your search.</p>';
    }
}

function renderHomeCalendar(offset = 0): void {
    const days = document.getElementById("home-days");
    const dateLabel = document.getElementById("home-date-label");
    if (!days || !dateLabel) {
        return;
    }

    days.innerHTML = Array.from({ length: 6 }, (_, index) => {
        const date = homeDate(index);
        const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
        return `
            <button type="button" class="home-day ${index === offset ? "selected" : ""}"
                data-home-day="${index}" aria-pressed="${index === offset}">
                <strong>${date.getDate()}</strong>
                <span>${weekday.toUpperCase()}</span>
            </button>
        `;
    }).join("");

    dateLabel.textContent = homeDate(offset).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
    }) + (offset === 0 ? " · Today" : "");

    void loadHomeAppointments(profileDateKey(homeDate(offset)));

    days.querySelectorAll<HTMLButtonElement>("[data-home-day]").forEach((button) => {
        button.addEventListener("click", () => {
            renderHomeCalendar(Number(button.dataset.homeDay));
        });
    });
}

function homeFeatureMessage(message: string): void {
    const status = document.getElementById("home-status");
    if (status) {
        status.textContent = message;
    }
}

async function renderHomeScreen(): Promise<void> {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="home-screen" aria-labelledby="home-title">
            <header class="home-header">
                <div id="home-avatar" class="home-user-avatar" aria-hidden="true">${homeIcon("user")}</div>
                <div class="home-greeting">
                    <span>Hi, Welcome Back</span>
                    <h1 id="home-title">Loading...</h1>
                </div>
                <button class="home-round notification-bell" id="notification-shortcut"
                    type="button" aria-label="Notifications">${homeIcon("bell")}<span id="notification-count" hidden></span></button>
                <a class="home-round" href="#settings" aria-label="Settings">${homeIcon("settings")}</a>
            </header>

            <div class="home-tools">
                <button type="button" id="home-doctor-shortcut">${homeIcon("doctor")}Doctors</button>
                <button type="button" id="home-favorite-shortcut">
                    ${homeIcon("heart")}Favorite
                </button>
                <label class="home-search" for="home-search">
                    <input id="home-search" type="search" placeholder="Search doctors" aria-label="Search doctors">
                    ${homeIcon("search")}
                </label>
            </div>

            <section class="home-calendar" aria-label="Your schedule">
                <div id="home-days" class="home-days"></div>
                <div class="home-schedule-box">
                    <h2 id="home-date-label"></h2>
                    <div id="home-appointments" aria-live="polite"></div>
                </div>
            </section>

            <section class="home-specialists" aria-label="Doctor previews">
                <h2>Our specialists</h2>
                <div id="home-doctors" class="home-doctors"></div>
                <p class="home-disclaimer">Illustrative profiles and ratings. Educational demo, not a medical service.</p>
            </section>
            <p id="home-status" class="home-status" role="status" aria-live="polite"></p>

            <nav class="home-nav" aria-label="Main navigation">
                <button type="button" class="active" id="home-nav-home" aria-current="page">${homeIcon("home")}<span>Home</span></button>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;

    try {
        const user = await apiRequest("/api/me");
        if (window.location.hash !== "#home") {
            return;
        }
        const title = document.getElementById("home-title");
        if (title) {
            title.textContent = user.name;
        }
        const avatar = document.getElementById("home-avatar");
        if (avatar && typeof user.name === "string" && user.name.trim()) {
            avatar.textContent = user.name.trim().charAt(0).toUpperCase();
        }
    } catch {
        if (window.location.hash === "#home") {
            window.location.hash = "login";
        }
        return;
    }

    await loadFavorites();
    if (window.location.hash !== "#home") return;
    renderHomeCalendar();
    renderHomeDoctors();
    document.getElementById("notification-shortcut")?.addEventListener("click", () => {
        window.location.hash = "notifications";
    });
    void updateNotificationCount();
    document.getElementById("home-favorite-shortcut")?.addEventListener("click", () => {
        window.location.hash = "favorites";
    });

    const search = document.getElementById("home-search") as HTMLInputElement;
    search.addEventListener("input", () => renderHomeDoctors(search.value));
    document.getElementById("home-doctor-shortcut")?.addEventListener("click", () => {
        window.location.hash = "doctors";
    });
    document.getElementById("home-nav-home")?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.querySelectorAll<HTMLButtonElement>("[data-home-feature]").forEach((button) => {
        button.addEventListener("click", () => homeFeatureMessage(button.dataset.homeFeature || ""));
    });
}

// Doctors catalog: all filters operate on the shared demo doctor profiles.
type DoctorSort = "name" | "rating";
type DoctorGender = "All" | "Male" | "Female";

interface DoctorFilters {
    query: string;
    gender: DoctorGender;
    sort: DoctorSort;
}

function filterDoctors(filters: DoctorFilters): HomeDoctor[] {
    const query = filters.query.trim().toLowerCase();

    return homeDoctors.filter((doctor) => {
        const searchable = `${doctor.name} ${doctor.specialty}`.toLowerCase();
        const matchesGender = filters.gender === "All" || doctor.gender === filters.gender;
        return matchesGender && searchable.includes(query);
    }).sort((first, second) => {
        if (filters.sort === "rating") {
            const difference = Number(second.rating) - Number(first.rating);
            if (difference !== 0) {
                return difference;
            }
        }
        return first.name.localeCompare(second.name);
    });
}

function renderDoctorResults(filters: DoctorFilters): void {
    const list = document.getElementById("doctor-results");
    const count = document.getElementById("doctor-count");
    if (!list || !count) {
        return;
    }

    const doctors = filterDoctors(filters);
    count.textContent = `${doctors.length} ${doctors.length === 1 ? "doctor" : "doctors"}`;

    if (doctors.length === 0) {
        list.innerHTML = `
            <div class="doctor-empty">
                <strong>No doctors found</strong>
                <p>Try another name, specialty or filter.</p>
            </div>
        `;
        return;
    }

    list.innerHTML = doctors.map((doctor) => `
        <article class="catalog-card">
            <div class="catalog-card-top">
                <img class="catalog-portrait" src="/assets/${doctor.avatar}"
                    alt="Illustrated avatar of ${doctor.name}">
                <div class="catalog-card-info">
                    <h2>${doctor.name}</h2>
                    <p>${doctor.specialty}</p>
                    <div class="catalog-meta">
                        <span>★ ${doctor.rating}</span>
                        <span>${doctor.gender}</span>
                    </div>
                </div>
            </div>
            <div class="catalog-details">
                <a class="doctor-info-link" href="#doctor/${doctor.id}">Info</a>
                <a class="doctor-info-link" href="#schedule/${doctor.id}">Schedule</a>
                ${favoriteButton(doctor.id)}
            </div>
        </article>
    `).join("");
}

async function renderDoctorsScreen(): Promise<void> {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="home-screen doctors-screen" aria-labelledby="doctors-title">
            <header class="catalog-header">
                <a href="#home" class="back-link" aria-label="Back to Home">‹</a>
                <h1 id="doctors-title">Doctors</h1>
                <span class="catalog-header-icon">${homeIcon("doctor")}</span>
            </header>
            <p class="catalog-loading" role="status">Loading doctors...</p>
        </main>
    `;

    try {
        await apiRequest("/api/me");
    } catch (error) {
        if (window.location.hash === "#doctors") {
            window.location.hash = "login";
        }
        return;
    }

    if (window.location.hash !== "#doctors") {
        return;
    }

    root.innerHTML = `
        <main class="home-screen doctors-screen" aria-labelledby="doctors-title">
            <header class="catalog-header">
                <a href="#home" class="back-link" aria-label="Back to Home">‹</a>
                <h1 id="doctors-title">Doctors</h1>
                <span class="catalog-header-icon">${homeIcon("doctor")}</span>
            </header>
            <section class="catalog-controls" aria-label="Doctor filters">
                <label class="home-search catalog-search" for="doctor-search">
                    ${homeIcon("search")}
                    <input id="doctor-search" type="search" placeholder="Search doctors"
                        aria-label="Search by doctor or specialty">
                </label>
                <div class="catalog-filter-row" aria-label="Sort by">
                    <span>Sort by</span>
                    <button type="button" data-sort="name" aria-pressed="true">A–Z</button>
                    <button type="button" data-sort="rating" aria-pressed="false">★ Rating</button>
                </div>
                <div class="catalog-filter-row" aria-label="Filter by gender">
                    <span>Gender</span>
                    <button type="button" data-gender="All" aria-pressed="true">All</button>
                    <button type="button" data-gender="Female" aria-pressed="false">Female</button>
                    <button type="button" data-gender="Male" aria-pressed="false">Male</button>
                </div>
                <div class="catalog-count-row">
                    <span id="doctor-count" role="status" aria-live="polite"></span>
                    <button type="button" class="text-button" id="doctor-reset">Clear filters</button>
                </div>
            </section>
            <section id="doctor-results" class="catalog-results" aria-label="Doctor list"></section>
            <p class="catalog-notice">Illustrative profiles and ratings. Educational demo, not a medical service.</p>
            <p id="home-status" class="home-status" role="status"></p>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;

    await loadFavorites();
    if (window.location.hash !== "#doctors") return;
    const filters: DoctorFilters = {
        query: "",
        gender: "All",
        sort: "name",
    };
    const search = document.getElementById("doctor-search") as HTMLInputElement;
    const sortButtons = document.querySelectorAll<HTMLButtonElement>("[data-sort]");
    const genderButtons = document.querySelectorAll<HTMLButtonElement>("[data-gender]");

    function updateResults(): void {
        sortButtons.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.sort === filters.sort));
        });
        genderButtons.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.gender === filters.gender));
        });
        renderDoctorResults(filters);
    }

    search.addEventListener("input", () => {
        filters.query = search.value;
        updateResults();
    });

    sortButtons.forEach((button) => {
        button.addEventListener("click", () => {
            filters.sort = button.dataset.sort as DoctorSort;
            updateResults();
        });
    });

    genderButtons.forEach((button) => {
        button.addEventListener("click", () => {
            filters.gender = button.dataset.gender as DoctorGender;
            updateResults();
        });
    });

    document.getElementById("doctor-reset")?.addEventListener("click", () => {
        filters.query = "";
        filters.gender = "All";
        filters.sort = "name";
        search.value = "";
        updateResults();
    });

    document.querySelectorAll<HTMLButtonElement>("[data-catalog-feature]").forEach((button) => {
        button.addEventListener("click", () => {
            homeFeatureMessage(button.dataset.catalogFeature || "");
        });
    });

    updateResults();
}

// Doctor profile: calendar dates are previews until booking is implemented.
function getDoctorById(id: string): HomeDoctor | undefined {
    return homeDoctors.find((doctor) => doctor.id === id);
}

function profileDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function renderProfileCalendar(month: Date, selected: string): void {
    const calendar = document.getElementById("profile-calendar");
    if (!calendar) {
        return;
    }

    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const firstDay = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
    const dayCount = new Date(year, monthIndex + 1, 0).getDate();
    const today = profileDateKey(new Date());
    const currentMonth = new Date();
    const atCurrentMonth = year === currentMonth.getFullYear()
        && monthIndex === currentMonth.getMonth();

    const days = Array.from({ length: dayCount }, (_, index) => {
        const day = index + 1;
        const date = new Date(year, monthIndex, day);
        const key = profileDateKey(date);
        return `
            <button type="button" class="profile-day"
                data-profile-date="${key}" aria-pressed="${key === selected}"
                ${key < today ? "disabled" : ""}>
                ${day}
            </button>
        `;
    }).join("");

    calendar.innerHTML = `
        <div class="profile-month-heading">
            <button type="button" id="profile-prev-month" aria-label="Previous month"
                ${atCurrentMonth ? "disabled" : ""}>‹</button>
            <h2>${month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h2>
            <button type="button" id="profile-next-month" aria-label="Next month">›</button>
        </div>
        <div class="profile-weekdays" aria-hidden="true">
            ${["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => `<span>${day}</span>`).join("")}
        </div>
        <div class="profile-days">
            ${'<span aria-hidden="true"></span>'.repeat(firstDay)}
            ${days}
        </div>
        <p class="profile-date-note" role="status">Selected date: ${selected}. Select Schedule to view free times.</p>
    `;

    document.getElementById("profile-prev-month")?.addEventListener("click", () => {
        renderProfileCalendar(new Date(year, monthIndex - 1, 1), selected);
    });
    document.getElementById("profile-next-month")?.addEventListener("click", () => {
        renderProfileCalendar(new Date(year, monthIndex + 1, 1), selected);
    });
    calendar.querySelectorAll<HTMLButtonElement>("[data-profile-date]").forEach((button) => {
        button.addEventListener("click", () => {
            renderProfileCalendar(month, button.dataset.profileDate || selected);
        });
    });
}

async function renderDoctorProfile(id: string): Promise<void> {
    if (!root) {
        return;
    }

    const route = window.location.hash;
    root.innerHTML = `
        <main class="home-screen doctor-profile-screen">
            <p class="catalog-loading" role="status">Loading doctor profile...</p>
        </main>
    `;

    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) {
            window.location.hash = "login";
        }
        return;
    }

    if (window.location.hash !== route) {
        return;
    }

    await loadFavorites();
    if (window.location.hash !== route) return;
    const doctor = getDoctorById(id);
    if (!doctor) {
        root.innerHTML = `
            <main class="home-screen doctor-profile-screen">
                <div class="doctor-empty">
                    <h1>Doctor not found</h1>
                    <a class="doctor-info-link" href="#doctors">Back to doctors</a>
                </div>
            </main>
        `;
        return;
    }

    root.innerHTML = `
        <main class="home-screen doctor-profile-screen" aria-labelledby="profile-title">
            <header class="catalog-header">
                <a class="back-link" href="#doctors" aria-label="Back to doctors">‹</a>
                <h1 id="profile-title">Doctor Info</h1>
                ${favoriteButton(doctor.id)}
            </header>
            <section class="profile-doctor-card" aria-label="Doctor information">
                <div class="profile-doctor-top">
                    <img class="profile-portrait" src="/assets/${doctor.avatar}"
                        alt="Illustrated avatar of ${doctor.name}">
                    <div class="profile-focus">
                        <span class="profile-experience">${doctor.experience} years experience</span>
                        <p><strong>Focus:</strong> ${doctor.focus}</p>
                    </div>
                </div>
                <div class="profile-identity">
                    <h2>${doctor.name}</h2>
                    <p>${doctor.specialty}</p>
                </div>
                <div class="catalog-meta profile-meta">
                    <span>★ ${doctor.rating}</span>
                    <span>${doctor.gender}</span>
                    <span>Demo profile</span>
                </div>
                <button class="profile-schedule-button" id="profile-schedule" type="button">
                    ${homeIcon("calendar")} Schedule
                </button>
                <a class="profile-chat-button" href="#message/${doctor.id}">${homeIcon("chat")} Message</a>
            </section>
            <section class="profile-description">
                <h2>Profile</h2>
                <p>${doctor.name} is a fictional specialist in ${doctor.specialty} for the medical-app educational project.</p>
                <h2>Career Path</h2>
                <p>The example profile represents ${doctor.experience} years of professional experience in dermatology-related practice and research.</p>
                <h2>Highlights</h2>
                <p>${doctor.focus} The displayed experience and ratings are illustrative, not verified credentials.</p>
            </section>
            <section id="profile-calendar" class="profile-calendar" aria-label="Calendar preview"></section>
            <p class="catalog-notice">Educational demo, not a medical service. Scheduling creates a local demo booking.</p>
            <p id="home-status" class="home-status" role="status"></p>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;

    const today = new Date();
    renderProfileCalendar(new Date(today.getFullYear(), today.getMonth(), 1), profileDateKey(today));

    function openCalendar(): void {
        const selected = document.querySelector<HTMLButtonElement>('[data-profile-date][aria-pressed="true"]');
        window.location.hash = `schedule/${doctor.id}/${selected?.dataset.profileDate || profileDateKey(today)}`;
    }

    document.getElementById("profile-schedule")?.addEventListener("click", openCalendar);
    document.querySelectorAll<HTMLButtonElement>("[data-profile-feature]").forEach((button) => {
        button.addEventListener("click", () => homeFeatureMessage(button.dataset.profileFeature || ""));
    });
}

// Favorites are stored per authenticated account on the server.
type FavoriteKind = "doctors" | "services";
let savedFavorites: Record<FavoriteKind, string[]> = { doctors: [], services: [] };
let favoriteDataReady = false;

async function loadFavorites(): Promise<void> {
    favoriteDataReady = false;
    savedFavorites = { doctors: [], services: [] };
    try {
        const data = await apiRequest("/api/favorites");
        savedFavorites = { doctors: data.doctors, services: data.services };
        favoriteDataReady = true;
    } catch (error) {
        homeFeatureMessage(error instanceof Error ? error.message : "Unable to load favorites.");
    }
}

function favoriteButton(id: string, kind: FavoriteKind = "doctors"): string {
    const saved = savedFavorites[kind].includes(id);
    return `
        <button type="button" class="favorite-toggle" data-favorite-id="${id}"
            data-favorite-kind="${kind}" aria-pressed="${saved}"
            aria-label="${saved ? "Remove from favorites" : "Add to favorites"}"
            ${favoriteDataReady ? "" : "disabled"}>
            ${homeIcon("heart")}
        </button>
    `;
}

let favoriteTab: FavoriteKind = "doctors";

function renderFavoriteResults(): void {
    const list = document.getElementById("favorite-results");
    if (!list) {
        return;
    }
    document.querySelectorAll<HTMLButtonElement>("[data-favorite-tab]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.favoriteTab === favoriteTab));
    });
    if (!favoriteDataReady) {
        list.innerHTML = '<p class="doctor-empty">Favorites could not be loaded. Reopen this page to retry.</p>';
        return;
    }
    if (favoriteTab === "services") {
        list.innerHTML = homeDoctors.map((doctor) => `
            <article class="favorite-service-card">
                <div class="favorite-service-header">
                    <h2>${doctor.specialty}</h2>
                    ${favoriteButton(doctor.id, "services")}
                </div>
                <p>${doctor.focus}</p>
                <a class="doctor-info-link" href="#doctor/${doctor.id}">View doctor</a>
            </article>
        `).join("");
        return;
    }
    const doctors = homeDoctors.filter((doctor) => savedFavorites.doctors.includes(doctor.id));
    if (doctors.length === 0) {
        list.innerHTML = `
            <div class="doctor-empty">
                <strong>No favorite doctors yet</strong>
                <p>Tap the heart on a doctor's card to save their profile.</p>
                <a class="doctor-info-link" href="#doctors">Browse doctors</a>
            </div>
        `;
        return;
    }
    list.innerHTML = doctors.map((doctor) => `
        <article class="catalog-card">
            <div class="catalog-card-top">
                <img class="catalog-portrait" src="/assets/${doctor.avatar}"
                    alt="Illustrated ${doctor.gender} doctor avatar">
                <div class="catalog-card-info">
                    <h2>${doctor.name}</h2>
                    <p>${doctor.specialty}</p>
                    <div class="catalog-meta"><span>★ ${doctor.rating}</span><span>${doctor.gender}</span></div>
                </div>
            </div>
            <div class="catalog-details">
                <a class="doctor-info-link" href="#doctor/${doctor.id}">Info</a>
                <a class="doctor-info-link" href="#schedule/${doctor.id}">Schedule</a>
                ${favoriteButton(doctor.id)}
            </div>
        </article>
    `).join("");
}

async function renderFavoritesScreen(): Promise<void> {
    if (!root) {
        return;
    }
    root.innerHTML = '<main class="home-screen"><p class="catalog-loading">Loading favorites...</p></main>';
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === "#favorites") window.location.hash = "login";
        return;
    }
    await loadFavorites();
    if (window.location.hash !== "#favorites") return;
    root.innerHTML = `
        <main class="home-screen favorites-screen" aria-labelledby="favorites-title">
            <header class="catalog-header">
                <a class="back-link" href="#home" aria-label="Back to Home">‹</a>
                <h1 id="favorites-title">Favorite</h1>
                <span class="catalog-header-icon">${homeIcon("heart")}</span>
            </header>
            <div class="favorite-tabs" aria-label="Favorite categories">
                <button type="button" data-favorite-tab="doctors">Doctors</button>
                <button type="button" data-favorite-tab="services">Services</button>
            </div>
            <section id="favorite-results" class="catalog-results" aria-label="Favorites"></section>
            <p class="catalog-notice">Illustrative profiles and service descriptions. Educational demo, not a medical service.</p>
            <p id="home-status" class="home-status" role="status"></p>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;
    document.querySelectorAll<HTMLButtonElement>("[data-favorite-tab]").forEach((button) => {
        button.addEventListener("click", () => {
            favoriteTab = button.dataset.favoriteTab as FavoriteKind;
            renderFavoriteResults();
        });
    });
    document.querySelectorAll<HTMLButtonElement>("[data-favorite-feature]").forEach((button) => {
        button.addEventListener("click", () => homeFeatureMessage(button.dataset.favoriteFeature || ""));
    });
    renderFavoriteResults();
}

const pendingFavorites = new Set<string>();
root?.addEventListener("click", async (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("[data-favorite-id]");
    if (!button || !favoriteDataReady) return;
    const id = button.dataset.favoriteId || "";
    const kind = button.dataset.favoriteKind as FavoriteKind;
    const key = `${kind}/${id}`;
    if (pendingFavorites.has(key)) return;
    const saved = !savedFavorites[kind].includes(id);
    const route = window.location.hash;
    pendingFavorites.add(key);
    button.disabled = true;
    try {
        await apiRequest(`/api/favorites/${kind}/${id}`, "PUT", { saved });
        if (window.location.hash !== route) return;
        savedFavorites[kind] = saved
            ? [...new Set([...savedFavorites[kind], id])]
            : savedFavorites[kind].filter((value) => value !== id);
        if (route === "#favorites") {
            renderFavoriteResults();
        } else {
            root.querySelectorAll<HTMLButtonElement>("[data-favorite-id]").forEach((item) => {
                if (item.dataset.favoriteId === id && item.dataset.favoriteKind === kind) {
                    item.setAttribute("aria-pressed", String(saved));
                    item.setAttribute("aria-label", saved ? "Remove from favorites" : "Add to favorites");
                }
            });
        }
        homeFeatureMessage(saved ? "Saved to favorites." : "Removed from favorites.");
    } catch (error) {
        homeFeatureMessage(error instanceof Error ? error.message : "Unable to update favorites.");
    } finally {
        pendingFavorites.delete(key);
        button.disabled = false;
    }
});

// Schedule: a local educational booking, not an actual medical appointment.
interface BookingSlot {
    time: string;
    available: boolean;
}

interface SavedAppointment {
    id: string;
    doctor_id: string;
    doctor_name: string;
    specialty: string;
    appointment_date: string;
    appointment_time: string;
    status: string;
}

async function loadHomeAppointments(day: string): Promise<void> {
    const panel = document.getElementById("home-appointments");
    if (!panel) return;
    panel.dataset.day = day;
    panel.textContent = "Loading schedule...";
    try {
        const appointments: SavedAppointment[] = await apiRequest("/api/appointments");
        if (!panel.isConnected || panel.dataset.day !== day) return;
        const selected = appointments.filter((item) =>
            item.appointment_date === day && item.status === "upcoming"
        );
        panel.replaceChildren();
        if (selected.length === 0) {
            const empty = document.createElement("p");
            empty.className = "schedule-empty";
            empty.textContent = "No appointments on this date.";
            panel.append(empty);
        }
        for (const appointment of selected) {
            const line = document.createElement("div");
            line.className = "home-timeline";
            const time = document.createElement("span");
            time.textContent = appointment.appointment_time;
            const card = document.createElement("a");
            card.className = "home-appointment-link";
            card.href = `#appointment/${encodeURIComponent(appointment.id)}`;
            card.textContent = `${appointment.doctor_name} · ${appointment.specialty}`;
            line.append(time, card);
            panel.append(line);
        }
    } catch {
        if (panel.isConnected && panel.dataset.day === day) {
            panel.textContent = "Could not load your schedule.";
        }
    }
}

async function renderScheduleScreen(id = "", requestedDay = ""): Promise<void> {
    if (!root) return;
    const route = window.location.hash;
    root.innerHTML = '<main class="home-screen"><p class="catalog-loading">Loading schedule...</p></main>';
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) window.location.hash = "login";
        return;
    }
    if (window.location.hash !== route) return;

    const today = profileDateKey(new Date());
    const limit = profileDateKey(homeDate(90));
    let selectedDay = /^\d{4}-\d{2}-\d{2}$/.test(requestedDay)
        && requestedDay >= today && requestedDay <= limit ? requestedDay : today;
    let doctor = getDoctorById(id) || homeDoctors[0];
    let selectedTime = "";
    let requestNumber = 0;
    let submitting = false;

    root.innerHTML = `
        <main class="home-screen booking-screen" aria-labelledby="booking-title">
            <header class="catalog-header">
                <a class="back-link" href="#doctor/${doctor.id}" aria-label="Back to doctor">‹</a>
                <h1 id="booking-title">Schedule</h1>
                <span class="catalog-header-icon">${homeIcon("calendar")}</span>
            </header>
            <p class="booking-demo">Educational demo · Fictional doctors only. Do not enter real patient or medical information.</p>
            <section class="booking-doctor" id="booking-doctor"></section>
            <form id="booking-form" class="booking-form">
                <label class="booking-label" for="booking-doctor-select">Choose doctor</label>
                <select id="booking-doctor-select">
                    ${homeDoctors.map((item) => `<option value="${item.id}">${item.name}</option>`).join("")}
                </select>
                <section class="booking-calendar">
                    <label class="booking-label" for="booking-day">Appointment date</label>
                    <input id="booking-day" type="date" min="${today}" max="${limit}" value="${selectedDay}" required>
                    <div id="booking-days" class="home-days" aria-label="Upcoming dates"></div>
                </section>
                <section class="booking-section">
                    <h2>Available Time</h2>
                    <p class="booking-hint">30-minute demo slots · Monday–Saturday</p>
                    <div id="booking-slots" class="booking-slots" aria-label="Available time slots"></div>
                </section>
                <section class="booking-section">
                    <h2>Patient Details</h2>
                    <div class="booking-choice">
                        <label><input type="radio" name="booking-for" value="self" checked> Yourself</label>
                        <label><input type="radio" name="booking-for" value="another"> Another Person</label>
                    </div>
                    <label class="booking-label" for="booking-name">Fictional patient name</label>
                    <input id="booking-name" maxlength="100" minlength="2" value="Demo Patient" required>
                    <label class="booking-label" for="booking-age">Example age (optional)</label>
                    <input id="booking-age" type="number" min="0" max="120" step="1" placeholder="30">
                    <label class="booking-label" for="booking-gender">Gender (optional)</label>
                    <select id="booking-gender"><option value="">Not specified</option><option>Male</option><option>Female</option><option>Other</option></select>
                    <label class="booking-label" for="booking-note">Demo note (optional)</label>
                    <textarea id="booking-note" maxlength="300" rows="3" placeholder="Example: Demo consultation. No real health information."></textarea>
                </section>
                <p id="booking-status" class="home-status" role="status" aria-live="polite"></p>
                <button class="primary-button booking-submit" id="booking-submit" type="submit" disabled>Confirm Appointment</button>
            </form>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a class="active" href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;

    const form = document.getElementById("booking-form") as HTMLFormElement;
    const doctorSelect = document.getElementById("booking-doctor-select") as HTMLSelectElement;
    const dayInput = document.getElementById("booking-day") as HTMLInputElement;
    const status = document.getElementById("booking-status") as HTMLElement;
    const slots = document.getElementById("booking-slots") as HTMLElement;
    const submit = document.getElementById("booking-submit") as HTMLButtonElement;
    const dayButtons = document.getElementById("booking-days") as HTMLElement;
    doctorSelect.value = doctor.id;

    function showDoctor(): void {
        const panel = document.getElementById("booking-doctor");
        if (!panel) return;
        panel.innerHTML = `
            <img src="/assets/${doctor.avatar}" alt="Doctor avatar">
            <div><strong>${doctor.name}</strong><p>${doctor.specialty}</p><span>★ ${doctor.rating} · ${doctor.gender}</span></div>
        `;
    }

    function showDays(): void {
        const [year, month, day] = selectedDay.split("-").map(Number);
        const center = new Date(year, month - 1, day);
        dayButtons.innerHTML = Array.from({ length: 6 }, (_, index) => {
            const current = new Date(center);
            current.setDate(current.getDate() + index);
            const key = profileDateKey(current);
            return `<button class="home-day ${key === selectedDay ? "selected" : ""}" type="button" data-booking-day="${key}" aria-pressed="${key === selectedDay}" ${key > limit ? "disabled" : ""}><strong>${current.getDate()}</strong><span>${current.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()}</span></button>`;
        }).join("");
        dayButtons.querySelectorAll<HTMLButtonElement>("[data-booking-day]").forEach((button) => {
            button.addEventListener("click", () => {
                dayInput.value = button.dataset.bookingDay || selectedDay;
                changeDate();
            });
        });
    }

    async function loadSlots(): Promise<void> {
        const number = ++requestNumber;
        selectedTime = "";
        submit.disabled = true;
        slots.textContent = "Loading available times...";
        status.textContent = "";
        try {
            const data = await apiRequest(`/api/doctors/${doctor.id}/availability?day=${encodeURIComponent(selectedDay)}`);
            if (number !== requestNumber || !form.isConnected) return;
            const values: BookingSlot[] = data.slots;
            slots.innerHTML = values.map((slot) => `<button class="booking-slot" type="button" data-slot="${slot.time}" aria-pressed="false" ${slot.available ? "" : "disabled"}>${slot.time}</button>`).join("");
            if (!values.some((slot) => slot.available)) {
                status.textContent = "No free times for this date. Choose another day.";
            }
            slots.querySelectorAll<HTMLButtonElement>("[data-slot]").forEach((button) => {
                button.addEventListener("click", () => {
                    selectedTime = button.dataset.slot || "";
                    slots.querySelectorAll<HTMLButtonElement>("[data-slot]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
                    submit.disabled = !selectedTime || submitting;
                });
            });
        } catch (error) {
            if (number !== requestNumber || !form.isConnected) return;
            slots.textContent = "Unavailable";
            status.textContent = error instanceof Error ? error.message : "Unable to load times.";
        }
    }

    function changeDate(): void {
        if (!dayInput.validity.valid) {
            submit.disabled = true;
            selectedTime = "";
            slots.textContent = "Choose a valid date.";
            requestNumber++;
            return;
        }
        selectedDay = dayInput.value;
        showDays();
        void loadSlots();
    }

    doctorSelect.addEventListener("change", () => {
        doctor = getDoctorById(doctorSelect.value) || homeDoctors[0];
        const back = document.querySelector<HTMLAnchorElement>(".booking-screen .back-link");
        if (back) back.href = `#doctor/${doctor.id}`;
        showDoctor();
        void loadSlots();
    });
    dayInput.addEventListener("change", changeDate);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (submitting || !selectedTime || !form.reportValidity()) return;
        const value = (key: string) => (document.getElementById(key) as HTMLInputElement).value;
        const age = value("booking-age");
        const bookingFor = new FormData(form).get("booking-for");
        submitting = true;
        submit.disabled = true;
        const payload = {
            doctor_id: doctor.id,
            appointment_date: selectedDay,
            appointment_time: selectedTime,
            booking_for: bookingFor,
            patient_name: value("booking-name").trim(),
            age: age === "" ? null : Number(age),
            gender: value("booking-gender"),
            note: value("booking-note"),
        };
        // Freeze the form while a reservation request is pending.
        const controls = Array.from(form.querySelectorAll<HTMLInputElement | HTMLButtonElement | HTMLSelectElement | HTMLTextAreaElement>("input, button, select, textarea"));
        const previousStates = controls.map((control) => control.disabled);
        controls.forEach((control) => control.disabled = true);
        try {
            const saved: { id: string } = await apiRequest(
                "/api/appointments", "POST", payload
            );
            if (!form.isConnected) return;
            window.location.hash = `appointment/${encodeURIComponent(saved.id)}`;
        } catch (error) {
            if (!form.isConnected) return;
            submitting = false;
            controls.forEach((control, index) => control.disabled = previousStates[index]);
            await loadSlots();
            status.textContent = error instanceof Error ? error.message : "Unable to book appointment.";
        }
    });
    showDoctor();
    showDays();
    void loadSlots();
}

interface AppointmentDetails extends SavedAppointment {
    booking_for: "self" | "another";
    patient_name: string;
    age: number | null;
    gender: string;
    note: string;
}

async function renderAppointmentDetails(id: string): Promise<void> {
    if (!root) return;
    const route = window.location.hash;
    root.innerHTML = `
        <main class="home-screen appointment-screen">
            <header class="catalog-header">
                <a class="back-link" href="#appointments" aria-label="Back to appointments">‹</a>
                <h1>Your Appointment</h1>
                <span class="catalog-header-icon">${homeIcon("calendar")}</span>
            </header>
            <p id="appointment-loading" class="catalog-loading">Loading appointment...</p>
        </main>
    `;

    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) window.location.hash = "login";
        return;
    }

    let appointment: AppointmentDetails;
    try {
        appointment = await apiRequest(`/api/appointments/${encodeURIComponent(id)}`);
    } catch (error) {
        if (window.location.hash !== route) return;
        const loading = document.getElementById("appointment-loading");
        if (loading) {
            loading.textContent = error instanceof Error ? error.message : "Appointment unavailable.";
        }
        return;
    }
    if (window.location.hash !== route) return;

    const doctor = getDoctorById(appointment.doctor_id);
    const upcoming = appointment.status === "upcoming";

    root.innerHTML = `
        <main class="home-screen appointment-screen" aria-labelledby="appointment-title">
            <header class="catalog-header">
                <a class="back-link" href="#appointments" aria-label="Back to appointments">‹</a>
                <h1 id="appointment-title">Your Appointment</h1>
                <span class="catalog-header-icon">${homeIcon("calendar")}</span>
            </header>
            <p class="booking-demo">Educational demo only · Not a real medical appointment.</p>
            <section class="booking-doctor">
                ${doctor ? `<img src="/assets/${doctor.avatar}" alt="Doctor avatar">` : ""}
                <div>
                    <strong id="appointment-doctor"></strong>
                    <p id="appointment-specialty"></p>
                    ${doctor ? `<span>★ ${doctor.rating} · ${doctor.gender}</span>` : ""}
                </div>
            </section>
            <section class="appointment-section appointment-time-section">
                <div>
                    <p class="appointment-date" id="appointment-date"></p>
                    <p id="appointment-time"></p>
                </div>
                <span class="appointment-status" id="appointment-state" role="status"></span>
            </section>
            <section class="appointment-section">
                <h2>Patient Details</h2>
                <dl class="appointment-fields">
                    <div><dt>Booking For</dt><dd id="appointment-for"></dd></div>
                    <div><dt>Full Name</dt><dd id="appointment-name"></dd></div>
                    <div><dt>Age</dt><dd id="appointment-age"></dd></div>
                    <div><dt>Gender</dt><dd id="appointment-gender"></dd></div>
                    <div><dt>Duration</dt><dd>30 minutes</dd></div>
                </dl>
            </section>
            <section class="appointment-section appointment-note-section">
                <h2>Demo Note</h2>
                <p id="appointment-note"></p>
            </section>
            <section class="appointment-actions">
                <p id="appointment-feedback" class="home-status" role="status"></p>
                ${upcoming ? `<a class="primary-button" href="#payment/${encodeURIComponent(id)}">Demo Payment</a>` : ""}
                ${upcoming ? `
                    <button id="appointment-cancel" class="secondary-button" type="button">Cancel Appointment</button>
                    <div id="cancel-confirmation" class="appointment-confirmation" hidden>
                        <p>Cancel this demo appointment? This releases your reservation.</p>
                        <button id="keep-appointment" class="secondary-button" type="button">Keep Appointment</button>
                        <button id="confirm-cancel" class="primary-button" type="button">Yes, Cancel</button>
                    </div>
                ` : ""}
                ${appointment.status === "completed" ? `<a class="secondary-button" href="#review/${encodeURIComponent(id)}">Add / View Review</a>` : ""}
                <a class="primary-button" href="#appointments">All Appointments</a>
            </section>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a class="active" href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;

    function showText(elementId: string, value: string): void {
        const element = document.getElementById(elementId);
        if (element) element.textContent = value;
    }

    showText("appointment-doctor", appointment.doctor_name);
    showText("appointment-specialty", appointment.specialty);
    showText("appointment-date", appointment.appointment_date);
    showText("appointment-time", `${appointment.appointment_time} · 30 minutes`);
    showText("appointment-state", appointment.status);
    showText("appointment-for", appointment.booking_for === "self" ? "Yourself" : "Another Person");
    showText("appointment-name", appointment.patient_name);
    showText("appointment-age", appointment.age === null ? "Not specified" : String(appointment.age));
    showText("appointment-gender", appointment.gender || "Not specified");
    showText("appointment-note", appointment.note || "No demo note provided.");

    const cancel = document.getElementById("appointment-cancel") as HTMLButtonElement | null;
    const confirmation = document.getElementById("cancel-confirmation");
    const keep = document.getElementById("keep-appointment") as HTMLButtonElement | null;
    const confirm = document.getElementById("confirm-cancel") as HTMLButtonElement | null;
    if (!cancel || !confirmation || !keep || !confirm) return;

    cancel.addEventListener("click", () => {
        confirmation.hidden = false;
        cancel.hidden = true;
        keep.focus();
    });
    keep.addEventListener("click", () => {
        confirmation.hidden = true;
        cancel.hidden = false;
        cancel.focus();
    });
    confirm.addEventListener("click", async () => {
        confirm.disabled = true;
        keep.disabled = true;
        try {
            await apiRequest(`/api/appointments/${encodeURIComponent(id)}/cancel`, "PATCH");
            if (window.location.hash !== route) return;
            await renderAppointmentDetails(id);
            if (window.location.hash === route) {
                showText("appointment-feedback", "Demo appointment cancelled. Your reservation has been released.");
            }
        } catch (error) {
            if (!confirm.isConnected) return;
            showText("appointment-feedback", error instanceof Error ? error.message : "Cancellation failed.");
            confirm.disabled = false;
            keep.disabled = false;
        }
    });
}

// Appointment history: only the authenticated user's demo bookings are shown.
type HistoryStatus = "completed" | "upcoming" | "cancelled";

function historyDateLabel(value: string): string {
    const parsed = new Date(`${value}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }
    return parsed.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function renderAppointmentHistory(items: SavedAppointment[], status: HistoryStatus): void {
    const list = document.getElementById("history-list");
    if (!list) {
        return;
    }
    const filtered = items.filter((item) => item.status === status);
    filtered.sort((first, second) => {
        const order = `${first.appointment_date} ${first.appointment_time}`
            .localeCompare(`${second.appointment_date} ${second.appointment_time}`);
        return status === "upcoming" ? order : -order;
    });
    list.replaceChildren();
    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "history-empty";
        empty.textContent = `No ${status} appointments yet.`;
        list.append(empty);
        return;
    }
    for (const item of filtered) {
        const doctor = getDoctorById(item.doctor_id);
        const card = document.createElement("article");
        card.className = "history-card";
        card.innerHTML = `
            <div class="history-doctor">
                ${doctor ? `<img src="/assets/${doctor.avatar}" alt="Doctor avatar">` : ""}
                <div class="history-doctor-copy">
                    <h2></h2>
                    <p></p>
                    <span class="history-rating">${doctor ? `★ ${doctor.rating} · ${doctor.gender}` : "Demo doctor"}</span>
                </div>
            </div>
            <div class="history-meta">
                <span class="history-date"></span>
                <span class="history-time"></span>
            </div>
            <div class="history-card-actions">
                <a class="primary-button history-details">Details</a>
                ${status !== "upcoming" ? '<a class="secondary-button history-rebook">Re-Book</a>' : ""}
                ${status === "completed" ? '<a class="primary-button history-review">Review</a>' : ""}
            </div>
        `;
        card.querySelector("h2")!.textContent = item.doctor_name;
        card.querySelector("p")!.textContent = item.specialty;
        card.querySelector(".history-date")!.textContent = historyDateLabel(item.appointment_date);
        card.querySelector(".history-time")!.textContent = `${item.appointment_time} · 30 min`;
        const details = card.querySelector<HTMLAnchorElement>(".history-details")!;
        details.href = `#appointment/${encodeURIComponent(item.id)}`;
        const rebook = card.querySelector<HTMLAnchorElement>(".history-rebook");
        if (rebook) {
            rebook.href = `#schedule/${encodeURIComponent(item.doctor_id)}`;
        }
        const review = card.querySelector<HTMLAnchorElement>(".history-review");
        if (review) {
            review.href = `#review/${encodeURIComponent(item.id)}`;
        }
        list.append(card);
    }
}

async function renderAppointmentsScreen(): Promise<void> {
    if (!root) {
        return;
    }
    const route = window.location.hash;
    root.innerHTML = `
        <main class="home-screen history-screen" aria-labelledby="history-title">
            <header class="catalog-header">
                <a class="back-link" href="#home" aria-label="Back to home">‹</a>
                <h1 id="history-title">All Appointments</h1>
                <span class="catalog-header-icon">${homeIcon("calendar")}</span>
            </header>
            <div class="history-tabs" aria-label="Filter appointments">
                <button type="button" data-history-status="completed" aria-pressed="false">Complete</button>
                <button type="button" data-history-status="upcoming" aria-pressed="true">Upcoming</button>
                <button type="button" data-history-status="cancelled" aria-pressed="false">Cancelled</button>
            </div>
            <p class="booking-demo">Educational demo · Elapsed bookings are marked complete automatically. This is not a record of medical care.</p>
            <section id="history-list" class="history-list" aria-live="polite">
                <p class="catalog-loading">Loading appointments...</p>
            </section>
            <a class="primary-button history-new" href="#schedule">Book Appointment</a>
            <p id="history-feedback" class="home-status" role="status"></p>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a class="active" href="#appointments" aria-current="page">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) {
            window.location.hash = "login";
        }
        return;
    }
    if (window.location.hash !== route) {
        return;
    }
    let items: SavedAppointment[];
    try {
        items = await apiRequest("/api/appointments");
    } catch (error) {
        if (window.location.hash === route) {
            const list = document.getElementById("history-list");
            if (list) {
                list.textContent = error instanceof Error ? error.message : "Unable to load appointments.";
            }
        }
        return;
    }
    if (window.location.hash !== route) {
        return;
    }
    const tabs = document.querySelectorAll<HTMLButtonElement>("[data-history-status]");
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const status = tab.dataset.historyStatus as HistoryStatus;
            tabs.forEach((button) => {
                button.setAttribute("aria-pressed", String(button === tab));
            });
            renderAppointmentHistory(items, status);
        });
    });
    const initialStatus: HistoryStatus = route === "#appointments/completed" ? "completed" : "upcoming";
    tabs.forEach((tab) => {
        tab.setAttribute("aria-pressed", String(tab.dataset.historyStatus === initialStatus));
    });
    renderAppointmentHistory(items, initialStatus);
}

interface SavedReview {
    rating: number;
    comment: string;
    created_at: number;
}

async function renderReviewScreen(id: string): Promise<void> {
    if (!root) {
        return;
    }
    const route = window.location.hash;
    const endpoint = `/api/appointments/${encodeURIComponent(id)}`;
    root.innerHTML = `
        <main class="home-screen review-screen">
            <header class="catalog-header">
                <a class="back-link" href="#appointments/completed" aria-label="Back to completed appointments">‹</a>
                <h1>Review</h1>
                <span></span>
            </header>
            <p id="review-loading" class="catalog-loading">Loading review...</p>
        </main>
    `;
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) {
            window.location.hash = "login";
        }
        return;
    }
    let appointment: AppointmentDetails;
    let saved: SavedReview | null;
    try {
        appointment = await apiRequest(endpoint);
        saved = await apiRequest(`${endpoint}/review`);
    } catch (error) {
        if (window.location.hash === route) {
            const loading = document.getElementById("review-loading");
            if (loading) {
                loading.textContent = error instanceof Error ? error.message : "Review unavailable.";
            }
        }
        return;
    }
    if (window.location.hash !== route) {
        return;
    }
    const doctor = getDoctorById(appointment.doctor_id);
    root.innerHTML = `
        <main class="home-screen review-screen" aria-labelledby="review-title">
            <header class="catalog-header">
                <a class="back-link" href="#appointments/completed" aria-label="Back to completed appointments">‹</a>
                <h1 id="review-title">Review</h1>
                <span></span>
            </header>
            <p class="booking-demo">Educational demo · Rate the fictional appointment experience. Do not include personal or medical information.</p>
            <section class="review-doctor">
                ${doctor ? `<img src="/assets/${doctor.avatar}" alt="Doctor avatar">` : ""}
                <h2 id="review-doctor-name"></h2>
                <p id="review-specialty"></p>
                <p class="review-date" id="review-date"></p>
            </section>
            <form id="review-form" class="review-form">
                <fieldset class="review-stars">
                    <legend>Your rating</legend>
                    <div class="review-star-row">
                        ${[1, 2, 3, 4, 5].map((value) => `
                            <button type="button" class="review-star" data-rating="${value}" aria-label="${value} out of 5 stars" aria-pressed="false">☆</button>
                        `).join("")}
                    </div>
                    <p id="review-rating-label" class="review-rating-label" aria-live="polite">Select a rating</p>
                </fieldset>
                <label for="review-comment">Your comment (optional)</label>
                <textarea id="review-comment" rows="6" maxlength="500" placeholder="Enter your comment here..."></textarea>
                <p class="review-count" id="review-count">0 / 500</p>
                <p class="home-status" id="review-feedback" role="status"></p>
                <button class="primary-button" type="submit" id="review-submit" disabled>Add Review</button>
                <a class="secondary-button review-back" href="#appointments/completed">Back to appointments</a>
            </form>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a class="active" href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;
    document.getElementById("review-doctor-name")!.textContent = appointment.doctor_name;
    document.getElementById("review-specialty")!.textContent = appointment.specialty;
    document.getElementById("review-date")!.textContent = historyDateLabel(appointment.appointment_date);
    const form = document.getElementById("review-form") as HTMLFormElement;
    const comment = document.getElementById("review-comment") as HTMLTextAreaElement;
    const submit = document.getElementById("review-submit") as HTMLButtonElement;
    const feedback = document.getElementById("review-feedback")!;
    const ratingLabel = document.getElementById("review-rating-label")!;
    const count = document.getElementById("review-count")!;
    const stars = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-rating]"));
    let rating = saved?.rating ?? 0;
    let locked = saved !== null;
    function refreshRating(): void {
        for (const star of stars) {
            const value = Number(star.dataset.rating);
            star.textContent = value <= rating ? "★" : "☆";
            star.setAttribute("aria-pressed", String(value === rating));
            star.disabled = locked;
        }
        ratingLabel.textContent = rating ? `${rating} / 5 stars` : "Select a rating";
        submit.disabled = locked || rating === 0;
        submit.textContent = locked ? "Review saved" : "Add Review";
        comment.readOnly = locked;
        count.textContent = `${comment.value.length} / 500`;
    }
    if (saved) {
        comment.value = saved.comment;
        feedback.textContent = "You have already reviewed this demo appointment.";
    }
    for (const star of stars) {
        star.addEventListener("click", () => {
            if (!locked) {
                rating = Number(star.dataset.rating);
                refreshRating();
            }
        });
    }
    comment.addEventListener("input", () => {
        count.textContent = `${comment.value.length} / 500`;
    });
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (locked || !rating || submit.disabled) {
            return;
        }
        submit.disabled = true;
        try {
            const result: SavedReview = await apiRequest(`${endpoint}/review`, "POST", {
                rating,
                comment: comment.value.trim(),
            });
            if (window.location.hash !== route) {
                return;
            }
            rating = result.rating;
            comment.value = result.comment;
            locked = true;
            feedback.textContent = "Your demo review has been saved.";
        } catch (error) {
            if (window.location.hash === route) {
                feedback.textContent = error instanceof Error ? error.message : "Unable to save review.";
            }
        } finally {
            if (window.location.hash === route) {
                refreshRating();
            }
        }
    });
    refreshRating();
}

interface ChatMessage {
    id: string;
    sender: "user" | "demo";
    body: string;
    created_at: number;
}

function messageNavigation(): string {
    return `
        <nav class="home-nav" aria-label="Main navigation">
            <a href="#home">${homeIcon("home")}<span>Home</span></a>
            <a href="#messages" class="active" aria-current="page">${homeIcon("chat")}<span>Messages</span></a>
            <a href="#account">${homeIcon("user")}<span>Profile</span></a>
            <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
        </nav>
    `;
}

async function renderMessagesScreen(): Promise<void> {
    if (!root) return;
    const route = "#messages";
    root.innerHTML = `<main class="home-screen"><p role="status">Loading messages...</p></main>`;
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) window.location.hash = "login";
        return;
    }
    if (window.location.hash !== route) return;
    root.innerHTML = `
        <main class="home-screen messages-screen" aria-labelledby="messages-title">
            <header class="catalog-header">
                <a class="back-link" href="#home" aria-label="Back to Home">‹</a>
                <h1 id="messages-title">Messages</h1>
                <span class="catalog-header-icon">${homeIcon("chat")}</span>
            </header>
            <p class="chat-notice">Demo conversations only. No real doctors are connected. Use fictional test messages, not personal or medical information.</p>
            <section class="message-list" aria-label="Doctor conversations">
                ${homeDoctors.map((doctor) => `
                    <a class="message-contact" href="#message/${doctor.id}">
                        <img src="/assets/${doctor.avatar}" alt="Illustrated doctor avatar">
                        <div>
                            <strong>${doctor.name}</strong>
                            <span>${doctor.specialty}</span>
                            <small>Open demo conversation</small>
                        </div>
                        <span aria-hidden="true">›</span>
                    </a>
                `).join("")}
            </section>
            ${messageNavigation()}
        </main>
    `;
}

function appendChatMessage(list: HTMLElement, message: ChatMessage): void {
    const article = document.createElement("article");
    article.className = `chat-entry ${message.sender === "user" ? "outgoing" : "incoming"}`;
    const label = document.createElement("small");
    label.textContent = message.sender === "user" ? "You" : "Automated demo";
    const bubble = document.createElement("p");
    bubble.textContent = message.body;
    const timestamp = document.createElement("time");
    const date = new Date(message.created_at);
    timestamp.dateTime = date.toISOString();
    timestamp.textContent = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    article.append(label, bubble, timestamp);
    list.append(article);
}

async function renderChatScreen(id: string): Promise<void> {
    if (!root) return;
    const route = window.location.hash;
    const doctor = getDoctorById(id);
    if (!doctor) {
        window.location.hash = "messages";
        return;
    }
    root.innerHTML = `<main class="home-screen"><p role="status">Loading conversation...</p></main>`;
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) window.location.hash = "login";
        return;
    }
    if (window.location.hash !== route) return;
    root.innerHTML = `
        <main class="home-screen chat-screen" aria-labelledby="chat-title">
            <header class="chat-header">
                <a href="#messages" aria-label="Back to messages">‹</a>
                <img src="/assets/${doctor.avatar}" alt="Illustrated doctor avatar">
                <div><h1 id="chat-title">${doctor.name}</h1><small>Demo chat · automated replies</small></div>
            </header>
            <p class="chat-notice">Educational demo. Do not enter real personal or health information. This is not a medical consultation.</p>
            <section id="chat-list" class="chat-list" aria-label="Conversation" aria-live="polite"></section>
            <p id="chat-feedback" class="home-status" role="status"></p>
            <form id="chat-form" class="chat-form">
                <label for="chat-input" class="chat-input-label">Test message</label>
                <textarea id="chat-input" rows="2" maxlength="500" placeholder="Write a fictional test message..." required></textarea>
                <button type="submit" aria-label="Send message" disabled>➤</button>
            </form>
            ${messageNavigation()}
        </main>
    `;
    const list = document.getElementById("chat-list");
    const feedback = document.getElementById("chat-feedback");
    const form = document.getElementById("chat-form") as HTMLFormElement;
    const input = document.getElementById("chat-input") as HTMLTextAreaElement;
    const send = form.querySelector("button") as HTMLButtonElement;
    if (!list || !feedback) return;
    const endpoint = `/api/messages/${doctor.id}`;
    try {
        const messages: ChatMessage[] = await apiRequest(endpoint);
        if (window.location.hash !== route) return;
        messages.forEach((message) => appendChatMessage(list, message));
        if (!messages.length) feedback.textContent = "Start a demo conversation.";
        list.scrollTop = list.scrollHeight;
        send.disabled = false;
    } catch (error) {
        feedback.textContent = error instanceof Error ? error.message : "Unable to load messages.";
        return;
    }
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = input.value.trim();
        if (!body || send.disabled) return;
        send.disabled = true;
        feedback.textContent = "";
        try {
            const messages: ChatMessage[] = await apiRequest(endpoint, "POST", { body });
            if (window.location.hash !== route) return;
            messages.forEach((message) => appendChatMessage(list, message));
            input.value = "";
            list.scrollTop = list.scrollHeight;
        } catch (error) {
            feedback.textContent = error instanceof Error ? error.message : "Unable to send message.";
        } finally {
            send.disabled = false;
        }
    });
}

interface AppNotification {
    id: string;
    kind: "booking" | "cancellation" | "message";
    title: string;
    body: string;
    target_id: string;
    created_at: number;
    is_read: number;
}

interface NotificationFeed {
    items: AppNotification[];
    unread: number;
}

async function updateNotificationCount(): Promise<void> {
    try {
        const feed: NotificationFeed = await apiRequest("/api/notifications");
        if (window.location.hash !== "#home") return;
        const badge = document.getElementById("notification-count");
        if (badge) {
            badge.hidden = feed.unread === 0;
            badge.textContent = feed.unread > 99 ? "99+" : String(feed.unread);
        }
    } catch {
        // The rest of Home remains usable if the notification feed is unavailable.
    }
}

function notificationDay(timestamp: number): string {
    const day = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (day.toDateString() === today.toDateString()) return "Today";
    if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
    return day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

async function renderNotificationsScreen(): Promise<void> {
    if (!root) return;
    const route = window.location.hash;
    root.innerHTML = `
        <main class="home-screen notification-screen" aria-labelledby="notification-title">
            <header class="catalog-header">
                <a class="back-link" href="#home" aria-label="Back to home">‹</a>
                <h1 id="notification-title">Notification</h1>
                <span class="notification-news" id="notification-news">News</span>
            </header>
            <div class="notification-tools">
                <p>In-app updates for your demo account.</p>
                <button id="notification-read-all" type="button" disabled>Mark all</button>
            </div>
            <div id="notification-list" class="notification-list" aria-live="polite">Loading notifications...</div>
            <p id="notification-feedback" class="home-status" role="status"></p>
            <nav class="home-nav" aria-label="Main navigation">
                <a href="#home">${homeIcon("home")}<span>Home</span></a>
                <a href="#messages">${homeIcon("chat")}<span>Messages</span></a>
                <a href="#account">${homeIcon("user")}<span>Profile</span></a>
                <a href="#appointments">${homeIcon("calendar")}<span>Appointments</span></a>
            </nav>
        </main>
    `;
    const list = document.getElementById("notification-list")!;
    const feedback = document.getElementById("notification-feedback")!;
    const markAll = document.getElementById("notification-read-all") as HTMLButtonElement;
    try {
        await apiRequest("/api/me");
    } catch {
        if (window.location.hash === route) window.location.hash = "login";
        return;
    }
    if (window.location.hash !== route) return;

    async function loadFeed(): Promise<void> {
        const feed: NotificationFeed = await apiRequest("/api/notifications");
        if (window.location.hash !== route) return;
        list.replaceChildren();
        const news = document.getElementById("notification-news");
        if (news) news.textContent = feed.unread ? `News · ${feed.unread}` : "News";
        markAll.disabled = feed.unread === 0;
        if (feed.items.length === 0) {
            list.textContent = "No notifications yet. Your demo bookings and chat updates will appear here.";
            return;
        }
        let previousDay = "";
        for (const notification of feed.items) {
            const day = notificationDay(notification.created_at);
            if (day !== previousDay) {
                const label = document.createElement("h2");
                label.className = "notification-day";
                label.textContent = day;
                list.append(label);
                previousDay = day;
            }
            const entry = document.createElement("button");
            entry.type = "button";
            entry.className = `notification-entry ${notification.is_read ? "" : "unread"}`;
            const icon = document.createElement("span");
            icon.className = "notification-icon";
            icon.innerHTML = homeIcon(notification.kind === "message" ? "chat" : "calendar");
            const content = document.createElement("span");
            content.className = "notification-content";
            const title = document.createElement("strong");
            title.textContent = notification.title;
            const body = document.createElement("span");
            body.textContent = notification.body;
            const time = document.createElement("small");
            time.textContent = new Date(notification.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            content.append(title, body, time);
            entry.append(icon, content);
            entry.addEventListener("click", async () => {
                entry.disabled = true;
                feedback.textContent = "";
                try {
                    await apiRequest(`/api/notifications/${encodeURIComponent(notification.id)}/read`, "PATCH");
                    if (window.location.hash !== route) return;
                    const target = encodeURIComponent(notification.target_id);
                    window.location.hash = notification.kind === "message" ? `message/${target}` : `appointment/${target}`;
                } catch (error) {
                    feedback.textContent = error instanceof Error ? error.message : "Unable to open notification.";
                    entry.disabled = false;
                }
            });
            list.append(entry);
        }
    }

    markAll.addEventListener("click", async () => {
        markAll.disabled = true;
        feedback.textContent = "";
        try {
            await apiRequest("/api/notifications/read-all", "PATCH");
            await loadFeed();
        } catch (error) {
            feedback.textContent = error instanceof Error ? error.message : "Unable to mark notifications.";
            markAll.disabled = false;
        }
    });
    try {
        await loadFeed();
    } catch (error) {
        list.textContent = error instanceof Error ? error.message : "Unable to load notifications.";
    }
}

async function renderEditProfileScreen(): Promise<void> {
    if (!root) return;
    const route = "#edit-profile";
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Profile")}
        <section class="account-identity"><div id="edit-avatar" class="account-avatar">${homeIcon("user")}</div><p>Use fictional details for this demo.</p></section>
        <form id="edit-profile-form" class="account-form">
            <label>Full Name<input name="name" required minlength="2" maxlength="100" autocomplete="off"></label>
            <label>Phone Number<input name="phone" type="tel" maxlength="25" autocomplete="off"></label>
            <label>Email<input name="email" type="email" required maxlength="254" autocomplete="off"></label>
            <label>Date Of Birth<input name="birth" type="date" max="${profileDateKey(new Date())}"></label>
            <button class="primary-button" type="submit" disabled>Update Profile</button>
        </form>
        <p id="account-feedback" class="account-feedback" role="status"></p>
        ${accountNavigation()}
    </main>`;
    const user = await loadAccount(route);
    if (!user) return;
    const form = document.getElementById("edit-profile-form") as HTMLFormElement;
    const submit = form.querySelector("button") as HTMLButtonElement;
    for (const key of ["name", "phone", "email", "birth"] as const) {
        (form.elements.namedItem(key) as HTMLInputElement).value = user[key];
    }
    accountText("edit-avatar", user.name.trim().charAt(0).toUpperCase());
    submit.disabled = false;
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submit.disabled = true;
        accountText("account-feedback", "Saving...");
        const data = Object.fromEntries(new FormData(form));
        try {
            const saved: DemoAccount = await apiRequest("/api/me", "PATCH", data);
            if (!form.isConnected) return;
            for (const key of ["name", "phone", "email", "birth"] as const) {
                (form.elements.namedItem(key) as HTMLInputElement).value = saved[key];
            }
            accountText("edit-avatar", saved.name.trim().charAt(0).toUpperCase());
            accountText("account-feedback", "Profile updated successfully.");
        } catch (error) {
            if (form.isConnected) accountText("account-feedback", error instanceof Error ? error.message : "Unable to save profile.");
        } finally {
            submit.disabled = false;
        }
    });
}

async function renderSettingsScreen(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Settings")}
        <section class="account-menu">
            ${accountMenuItem("Notification Setting", "bell", "#notification-settings")}
            ${accountMenuItem("Password Manager", "shield", "#password-manager")}
            ${accountMenuItem("Delete Account", "user", "#delete-account")}
        </section>
        <p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    await loadAccount("#settings");
}

async function renderNotificationSettings(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Notification Setting", "#settings")}
        <section class="account-copy"><label class="account-switch-row">General Notification<input id="notification-enabled" type="checkbox" role="switch" disabled></label>
            <p>Turn new in-app booking and chat notifications on or off. Existing notifications remain in your history.</p>
            <p>Sound, calls, vibration and promotional notifications are not supported in this demo.</p>
        </section><p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    const user = await loadAccount("#notification-settings");
    if (!user) return;
    const toggle = document.getElementById("notification-enabled") as HTMLInputElement;
    toggle.checked = Boolean(user.notifications);
    toggle.disabled = false;
    toggle.addEventListener("change", async () => {
        const desired = toggle.checked;
        toggle.disabled = true;
        try {
            await apiRequest("/api/settings/notifications", "PATCH", { enabled: desired });
            if (toggle.isConnected) accountText("account-feedback", "Preference saved.");
        } catch (error) {
            toggle.checked = !desired;
            if (toggle.isConnected) accountText("account-feedback", error instanceof Error ? error.message : "Unable to save.");
        } finally { toggle.disabled = false; }
    });
}

async function renderPasswordManager(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Password Manager", "#settings")}
        <form id="password-change-form" class="account-form">
            <label>Current Password<input name="current_password" type="password" required maxlength="128" autocomplete="current-password"></label>
            <label>New Password<input name="new_password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
            <label>Confirm New Password<input name="confirmation" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
            <button class="primary-button" type="submit" disabled>Change Password</button>
        </form><p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    if (!await loadAccount("#password-manager")) return;
    const form = document.getElementById("password-change-form") as HTMLFormElement;
    const submit = form.querySelector("button") as HTMLButtonElement;
    submit.disabled = false;
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        if (data.new_password !== data.confirmation) {
            accountText("account-feedback", "Passwords do not match."); return;
        }
        submit.disabled = true;
        try {
            await apiRequest("/api/settings/password", "POST", { current_password: data.current_password, new_password: data.new_password });
            form.reset();
            if (form.isConnected) accountText("account-feedback", "Password updated. Other sessions have been signed out.");
        } catch (error) {
            if (form.isConnected) accountText("account-feedback", error instanceof Error ? error.message : "Unable to update password.");
        } finally { submit.disabled = false; }
    });
}

async function renderDeleteAccount(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen">
        ${accountHeader("Delete Account", "#settings")}
        <p class="account-copy">Permanently remove this demo account, including its bookings, favorites, messages and reviews. This cannot be undone.</p>
        <form id="delete-account-form" class="account-form">
            <label>Current Password<input name="password" type="password" required maxlength="128" autocomplete="current-password"></label>
            <label>Type DELETE to confirm<input name="confirmation" required autocomplete="off" pattern="DELETE"></label>
            <button class="primary-button" type="submit" disabled>Delete Demo Account</button>
        </form><p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    if (!await loadAccount("#delete-account")) return;
    const form = document.getElementById("delete-account-form") as HTMLFormElement;
    const submit = form.querySelector("button") as HTMLButtonElement;
    submit.disabled = false;
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submit.disabled = true;
        try {
            await apiRequest("/api/settings/delete-account", "POST", Object.fromEntries(new FormData(form)));
            window.location.hash = "welcome";
        } catch (error) {
            if (form.isConnected) accountText("account-feedback", error instanceof Error ? error.message : "Unable to delete account.");
        } finally { submit.disabled = false; }
    });
}

interface DemoPaymentItem {
    id: string;
    doctor_id: string;
    doctor_name: string;
    appointment_date: string;
    appointment_time: string;
    status: string;
    price: number;
    paid: boolean;
    payment_id: string | null;
}

async function renderPaymentScreen(id = ""): Promise<void> {
    if (!root) return;
    const route = window.location.hash;
    root.innerHTML = `<main class="home-screen account-screen payment-screen">
        ${accountHeader(id ? "Payment" : "Payment Method", id ? "#appointments" : "#account")}
        <p class="booking-demo">Simulation only · No real money, cards or bank details.</p>
        <section id="payment-content" class="account-copy">Loading...</section>
        <p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    if (!await loadAccount(route)) return;
    const content = document.getElementById("payment-content")!;
    try {
        const items: DemoPaymentItem[] = await apiRequest("/api/demo-payments");
        if (!content.isConnected) return;
        content.replaceChildren();
        if (!id) {
            const title = document.createElement("h2");
            title.textContent = "Demo appointments"; content.append(title);
            if (!items.length) content.append("No appointments available for demo payment.");
            for (const item of items) {
                const link = document.createElement("a");
                link.className = "payment-list-item";
                link.href = `#payment/${encodeURIComponent(item.id)}`;
                const name = document.createElement("strong");
                name.textContent = item.doctor_name;
                const text = document.createElement("span");
                text.textContent = `${item.appointment_date} · ${item.appointment_time} · $${item.price}.00 demo · ${item.paid ? "Paid (demo)" : item.status}`;
                link.append(name, text); content.append(link);
            }
            return;
        }
        const item = items.find((entry) => entry.id === id);
        if (!item) { content.textContent = "Appointment not found or unavailable."; return; }
        const doctor = getDoctorById(item.doctor_id);
        content.innerHTML = `<div class="payment-total"><span>Demo total</span><strong>$${item.price}.00</strong><small>Not a real charge</small></div>
            <section class="payment-summary">${doctor ? `<img src="/assets/${doctor.avatar}" alt="Fictional doctor avatar">` : ""}<div><strong id="payment-doctor"></strong><p id="payment-date"></p></div></section>
            <div class="payment-method"><span class="account-menu-icon">${homeIcon("wallet")}</span><div><strong>Demo payment method</strong><p>No card or bank account required.</p></div></div>
            <p id="payment-state"></p><button class="primary-button payment-pay" id="demo-pay-button" type="button">Simulate Payment</button>`;
        accountText("payment-doctor", item.doctor_name);
        accountText("payment-date", `${item.appointment_date} · ${item.appointment_time}`);
        const button = document.getElementById("demo-pay-button") as HTMLButtonElement;
        function showPaid(): void {
            accountText("payment-state", "✓ Demo payment successful. No money was charged.");
            button.hidden = true;
        }
        if (item.paid) { showPaid(); return; }
        if (item.status !== "upcoming") { button.hidden = true; accountText("payment-state", "Only upcoming demo appointments can be paid."); return; }
        button.addEventListener("click", async () => {
            button.disabled = true;
            try {
                await apiRequest(`/api/demo-payments/${encodeURIComponent(id)}`, "POST");
                if (button.isConnected) showPaid();
            } catch (error) {
                if (button.isConnected) accountText("account-feedback", error instanceof Error ? error.message : "Demo payment failed.");
                button.disabled = false;
            }
        });
    } catch (error) {
        if (content.isConnected) content.textContent = error instanceof Error ? error.message : "Unable to load demo payments.";
    }
}

interface HelpEntry {
    category: string;
    question: string;
    answer: string;
}

const helpEntries: HelpEntry[] = [
    { category: "General", question: "What is medical-app?", answer: "An educational student project demonstrating an appointment and account interface. All doctors and services are fictional." },
    { category: "General", question: "How do I edit my profile?", answer: "Open My Profile, select Profile, edit your fictional details and select Update Profile." },
    { category: "General", question: "How do I change my password?", answer: "Open Settings and Password Manager. Enter the current demo password and a new password. Other sessions are signed out." },
    { category: "Services", question: "How do I book an appointment?", answer: "Choose a doctor, open Schedule, pick a date and free time, and confirm with fictional patient details." },
    { category: "Services", question: "Can I cancel an appointment?", answer: "Open All Appointments, select an upcoming booking, open Details, and confirm Cancel Appointment." },
    { category: "Services", question: "Are payments real?", answer: "No. Demo payments only save a simulated receipt. No money is charged and no card or bank details are requested." },
    { category: "Services", question: "Can I contact a real doctor?", answer: "No. All chat replies are automated demonstration messages. Contact a qualified healthcare professional for real medical concerns." },
    { category: "General", question: "How do I delete my demo account?", answer: "Open Settings and Delete Account. Confirm your current password and type DELETE. The demo account and its linked records are removed." },
];

async function renderHelpScreen(): Promise<void> {
    if (!root) return;
    root.innerHTML = `<main class="home-screen account-screen help-screen">
        <header class="help-banner">${accountHeader("Help Center")}<p>How Can We Help You?</p><label class="help-search">${homeIcon("search")}<input id="help-search" type="search" placeholder="Search FAQ" aria-label="Search help"></label></header>
        <div class="help-tabs" aria-label="Help section"><button type="button" data-help-tab="faq" class="active" aria-pressed="true">FAQ</button><button type="button" data-help-tab="contact" aria-pressed="false">Contact Us</button></div>
        <div id="help-categories" class="help-tabs help-categories"><button type="button" data-help-category="All" class="active" aria-pressed="true">Popular Topic</button><button type="button" data-help-category="General" aria-pressed="false">General</button><button type="button" data-help-category="Services" aria-pressed="false">Services</button></div>
        <section id="help-results" class="help-results" aria-live="polite"></section>
        <p id="account-feedback" class="account-feedback" role="status"></p>${accountNavigation()}
    </main>`;
    if (!await loadAccount("#help")) return;
    const search = document.getElementById("help-search") as HTMLInputElement;
    const results = document.getElementById("help-results")!;
    const categories = document.getElementById("help-categories")!;
    let tab = "faq";
    let category = "All";
    function draw(): void {
        results.replaceChildren();
        categories.hidden = tab !== "faq";
        search.disabled = tab !== "faq";
        if (tab === "contact") {
            const heading = document.createElement("h2"); heading.textContent = "Demo support";
            const info = document.createElement("p"); info.textContent = "This student project has no live customer service, social media accounts or clinic hotline. For project questions, contact the project team through your course.";
            results.append(heading, info); return;
        }
        const query = search.value.trim().toLowerCase();
        const filtered = helpEntries.filter((entry) => (category === "All" || entry.category === category) && `${entry.question} ${entry.answer}`.toLowerCase().includes(query));
        if (!filtered.length) { results.textContent = "No matching questions."; return; }
        for (const entry of filtered) {
            const detail = document.createElement("details");
            const question = document.createElement("summary"); question.textContent = entry.question;
            const answer = document.createElement("p"); answer.textContent = entry.answer;
            detail.append(question, answer); results.append(detail);
        }
    }
    function select(button: HTMLButtonElement, selector: string): void {
        document.querySelectorAll<HTMLButtonElement>(selector).forEach((item) => {
            item.classList.toggle("active", item === button);
            item.setAttribute("aria-pressed", String(item === button));
        });
    }
    document.querySelectorAll<HTMLButtonElement>("[data-help-tab]").forEach((button) => button.addEventListener("click", () => {
        tab = button.dataset.helpTab || "faq"; select(button, "[data-help-tab]"); draw();
    }));
    document.querySelectorAll<HTMLButtonElement>("[data-help-category]").forEach((button) => button.addEventListener("click", () => {
        category = button.dataset.helpCategory || "All"; select(button, "[data-help-category]"); draw();
    }));
    search.addEventListener("input", draw);
    draw();
}

function renderCurrentScreen(): void {
    window.clearTimeout(splashTimer);

    const hash = window.location.hash;
    if (hash.startsWith("#payment/")) {
        void renderPaymentScreen(hash.slice("#payment/".length));
        return;
    }
    if (hash.startsWith("#message/")) {
        void renderChatScreen(hash.slice("#message/".length));
        return;
    }
    if (hash.startsWith("#review/")) {
        void renderReviewScreen(hash.slice("#review/".length));
        return;
    }
    if (hash.startsWith("#appointment/")) {
        void renderAppointmentDetails(hash.slice("#appointment/".length));
        return;
    }

    if (hash.startsWith("#doctor/")) {
        void renderDoctorProfile(hash.slice("#doctor/".length));
        return;
    }

    if (hash === "#schedule" || hash.startsWith("#schedule/")) {
        const [, doctor, day] = hash.split("/");
        void renderScheduleScreen(doctor, day);
        return;
    }

    switch (hash) {
        case "#delete-account":
            void renderDeleteAccount();
            break;
        case "#password-manager":
            void renderPasswordManager();
            break;
        case "#notification-settings":
            void renderNotificationSettings();
            break;
        case "#edit-profile":
            void renderEditProfileScreen();
            break;
        case "#settings":
            void renderSettingsScreen();
            break;
        case "#payment":
            void renderPaymentScreen();
            break;
        case "#help":
            void renderHelpScreen();
            break;
        case "#privacy":
            void renderPrivacyScreen();
            break;
        case "#notifications":
            void renderNotificationsScreen();
            break;
        case "#messages":
            void renderMessagesScreen();
            break;
        case "#appointments/completed":
        case "#appointments":
            void renderAppointmentsScreen();
            break;
        case "#welcome":
            renderWelcomeScreen();
            break;
        case "#login":
            renderLoginScreen();
            break;
        case "#home":
            void renderHomeScreen();
            break;
        case "#favorites":
            void renderFavoritesScreen();
            break;
        case "#doctors":
            void renderDoctorsScreen();
            break;
        case "#account":
            void renderAccountScreen();
            break;
        case "#register":
            renderRegisterScreen();
            break;
        default:
            renderSplashScreen();
    }
}

window.addEventListener("hashchange", renderCurrentScreen);
renderCurrentScreen();
