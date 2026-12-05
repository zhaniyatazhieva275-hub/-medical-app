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
            window.location.hash = "account";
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
            window.location.hash = "account";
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

async function renderAccountScreen(): Promise<void> {
    if (!root) return;
    root.innerHTML = `
        <main class="auth-screen" aria-labelledby="account-title">
            <header class="auth-header">
                <h1 id="account-title">My Account</h1>
            </header>
            <section class="auth-intro">
                <h2 id="account-name">Loading account...</h2>
                <p id="account-email"></p>
                <p>Your demo account is ready. The home page will be added next.</p>
            </section>
            <button class="primary-button" id="logout-button" type="button">Log Out</button>
            <p class="stage-message" id="stage-message" role="status"></p>
        </main>
    `;
    try {
        const user = await apiRequest("/api/me");
        if (window.location.hash !== "#account") return;
        const nameElement = document.getElementById("account-name");
        const emailElement = document.getElementById("account-email");
        if (nameElement) nameElement.textContent = user.name;
        if (emailElement) emailElement.textContent = user.email;
    } catch {
        if (window.location.hash === "#account") window.location.hash = "login";
        return;
    }

    document.getElementById("logout-button")?.addEventListener("click", async () => {
        try {
            await apiRequest("/api/logout", "POST");
            window.location.hash = "welcome";
        } catch (error) {
            showStageMessage(error instanceof Error ? error.message : "Logout failed.");
        }
    });
}

function renderCurrentScreen(): void {
    window.clearTimeout(splashTimer);

    switch (window.location.hash) {
        case "#welcome":
            renderWelcomeScreen();
            break;
        case "#login":
            renderLoginScreen();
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
